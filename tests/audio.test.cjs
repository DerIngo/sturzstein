"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { AudioController, eventsForStep } = require("../js/audio.js");
const Tempo = require("../js/tempo.js");
const Sim = require("../js/simulation.js");
require("../js/replay.js");
require("../js/rewind.js");
require("../js/session.js");
const original = require("../levels/einstieg.json");

function context() {
  const parameter = () => ({
    calls: [],
    setValueAtTime(...args) { this.calls.push(["set", ...args]); },
    linearRampToValueAtTime(...args) { this.calls.push(["attack", ...args]); },
    exponentialRampToValueAtTime(...args) { this.calls.push(["ramp", ...args]); },
  });
  const node = () => ({ connect() {}, disconnect() { this.disconnected = true; } });
  const fake = {
    sources: [], gains: [], filters: [], buffers: [],
    state: "running", currentTime: 0, destination: {}, sampleRate: 48000,
    createOscillator() {
      const source = { ...node(), frequency: parameter(), starts: [], stops: [],
        start(time) { this.starts.push(time); }, stop(time) { this.stops.push(time); } };
      this.sources.push(source);
      return source;
    },
    createBufferSource() { const source = this.createOscillator(); delete source.frequency; return source; },
    createGain() { const gain = { ...node(), gain: parameter() }; this.gains.push(gain); return gain; },
    createBiquadFilter() {
      const filter = { ...node(), frequency: parameter(), Q: parameter() };
      this.filters.push(filter);
      return filter;
    },
    createBuffer(channels, length, sampleRate) {
      const samples = new Float32Array(length);
      const buffer = { channels, length, sampleRate, getChannelData: () => samples };
      this.buffers.push(buffer);
      return buffer;
    },
    resume() { this.state = "running"; return Promise.resolve(); },
    suspend() { this.state = "suspended"; return Promise.resolve(); },
    close() { this.state = "closed"; return Promise.resolve(); },
  };
  return fake;
}

function state(map = ["#######", "#@.*X.#", "#.....#", "#.....#", "#######"]) {
  const pack = structuredClone(original);
  Object.assign(pack.levels[0], { width: map[0].length, height: map.length, map, quota: 1, timeLimit: 120 });
  return Sim.createState(pack, pack.levels[0].id);
}
function forward(s, command = { direction: null, grab: false }) {
  const before = structuredClone(s);
  const emitted = [];
  Sim.step(s, command, (event) => emitted.push(event));
  return eventsForStep(before, s, emitted, command);
}

test("Freigabe, Stummschaltung und Pegel wirken ohne Warteschlange, auch auf laufende Klänge", async () => {
  const fake = context();
  const player = new AudioController(() => fake);
  player.play("gem");
  assert.equal(fake.sources.length, 0);
  assert.equal(await player.unlock(), true);
  player.play("gem");
  assert.equal(player.voices.size, 1);
  player.setVolume(0.6);
  assert.deepEqual(fake.gains[0].gain.calls.at(-1), ["set", 0.6 * 0.18, 0]);
  player.setVolume("ungültig");
  assert.equal(player.volume, 0.6);
  player.setMuted(true);
  assert.equal(player.voices.size, 0);
  assert.ok(fake.sources.every((source) => source.disconnected && source.stops.includes(undefined)));
  player.play("explosion");
  player.setMuted(false);
  assert.equal(player.voices.size, 0);
  player.play("gem");
  player.setVolume(0);
  assert.equal(player.voices.size, 0);
  player.play("win");
  assert.equal(player.voices.size, 0);
  player.setVolume(2);
  assert.equal(player.volume, 1);
  player.play("unbekannt");
  assert.equal(player.voices.size, 0);
  player.close();
});

test("ADRs, Filter, Rauschmischung und verschiedene Tonfolgen werden zeitlich geplant", async () => {
  const fake = context();
  fake.currentTime = 5;
  const player = new AudioController(() => fake);
  await player.unlock();
  const signatures = new Set();
  for (const event of ["dig", "gem", "push", "amoeba", "wall", "exit", "win", "loss", "explosion", "impact"]) {
    player.play(event);
    const voice = [...player.voices][0];
    const oscillator = voice.sources[0];
    const notes = oscillator.frequency.calls;
    signatures.add(JSON.stringify([oscillator.type, notes]));
    assert.ok(notes.length >= 2, event);
    assert.equal(notes[0][2], 5);
    assert.ok(notes.every((note, index) => !index || note[2] > notes[index - 1][2]));
    const gain = voice.nodes.find((node) => node.gain).gain;
    assert.deepEqual(gain.calls.slice(0, 4).map((call) => call[0]), ["set", "attack", "ramp", "ramp"]);
    assert.ok(gain.calls[1][1] > gain.calls[2][1]);
    assert.equal(gain.calls[3][1], 0.0001);
    assert.ok(gain.calls.slice(0, 4).every((call, index, calls) => !index || call[2] > calls[index - 1][2]));
    if (["explosion", "impact"].includes(event)) {
      assert.equal(voice.sources.length, 2);
      assert.equal(voice.sources[1].buffer, fake.buffers[0]);
      assert.equal(voice.sources[1].loop, true);
      assert.equal(voice.nodes[0].type, "lowpass");
    }
    player.silence();
  }
  assert.equal(signatures.size, 10);
  player.close();
});

test("kleiner Rauschpuffer wird einmal je Kontext deterministisch und ohne Simulationszufall erzeugt", async () => {
  const first = context();
  const second = context();
  const a = new AudioController(() => first);
  const b = new AudioController(() => second);
  await a.unlock();
  await b.unlock();
  a.play("explosion");
  a.suspend();
  await a.unlock();
  a.play("impact");
  assert.equal(first.buffers.length, 1);
  assert.equal(first.buffers[0].length, 24000);
  const samples = first.buffers[0].getChannelData(0);
  assert.deepEqual(samples, second.buffers[0].getChannelData(0));
  assert.ok(samples.every((sample) => sample >= -1 && sample <= 1));
  assert.ok(samples.some((sample) => Math.abs(sample) > 0.5));
  a.close();
  b.close();
});

test("vier Ereignisstimmen: Explosion und Ergebnisse verdrängen unwichtige; Gleichrangiges wartet nicht", async () => {
  const fake = context();
  const player = new AudioController(() => fake);
  await player.unlock();
  for (let index = 0; index < 4; index++) player.play("dig");
  const removed = [...player.voices][0];
  player.play("dig");
  assert.equal(fake.sources.length, 4);
  for (const event of ["explosion", "win", "loss", "exit"]) player.play(event);
  assert.equal(player.voices.size, 4);
  assert.deepEqual([...player.voices].map((voice) => voice.event), ["explosion", "win", "loss", "exit"]);
  assert.ok(removed.sources.every((source) => source.disconnected));
  assert.ok(removed.nodes.every((node) => node.disconnected));
  player.play("warning");
  player.play("push");
  assert.equal(player.voices.size, 4);
  assert.ok(![...player.voices].some((voice) => ["warning", "push"].includes(voice.event)));
  player.silence();
  assert.equal(player.voices.size, 0);
  assert.ok(fake.sources.every((source) => source.disconnected));
  player.close();
});

test("natürliches Ende, Fehler und Aufräumtimer geben sämtliche Stimmenknoten frei", async (t) => {
  const timers = [];
  t.mock.method(globalThis, "setTimeout", (callback) => { timers.push(callback); return 0; });
  const fake = context();
  const messages = [];
  const player = new AudioController(() => fake, { onStatus: (message) => messages.push(message) });
  await player.unlock();
  player.play("impact");
  const sources = [...player.voices][0].sources;
  sources[0].onended();
  assert.equal(player.voices.size, 1);
  sources[1].onended();
  assert.equal(player.voices.size, 0);
  player.play("explosion");
  timers.at(-1)();
  assert.equal(player.voices.size, 0);
  fake.createBufferSource = () => { throw new Error("Rauschquelle gesperrt"); };
  player.play("explosion");
  assert.equal(player.voices.size, 0);
  assert.ok(fake.sources.every((source) => source.disconnected));
  assert.match(messages.at(-1), /Rauschquelle gesperrt/);
  player.close();
});

test("fehlendes oder blockiertes Audio meldet die Einschränkung statt den Spielablauf zu beenden", async () => {
  const messages = [];
  const unavailable = new AudioController(() => null, { onStatus: (message) => messages.push(message) });
  assert.equal(await unavailable.unlock(), false);
  assert.match(messages.at(-1), /nicht unterstützt/);
  const blocked = new AudioController(() => ({ state: "suspended", resume: () => Promise.reject(new Error("gesperrt")) }),
    { onStatus: (message) => messages.push(message) });
  assert.equal(await blocked.unlock(), false);
  assert.match(messages.at(-1), /gesperrt/);
});

test("Tondauern, Notenabstände und Aufräumreserve folgen jeder Tempostufe", async (t) => {
  const timers = [];
  t.mock.method(globalThis, "setTimeout", (_, delay) => { timers.push(delay); return 0; });
  for (const stage of Tempo.stages) {
    const fake = context();
    const player = new AudioController(() => fake, { tempo: stage.id });
    await player.unlock();
    for (const [event, ticks] of Object.entries({
      dig: 0.6, gem: 1.1, push: 0.9, fall: 0.6, impact: 1.2, explosion: 2.4,
      amoeba: 1.2, wall: 1.35, blocked: 0.7, exit: 1.95, warning: 0.6, win: 4, loss: 4,
    })) {
      player.play(event);
      const duration = ticks * stage.tickMs / 1000;
      assert.ok(Math.abs(fake.sources.at(-1).stops.at(-1) - duration) < 1e-12, event);
      assert.ok(Math.abs(timers.at(-1) - duration * 1000 - stage.audioTailMs) < 1e-9, event);
      player.silence();
    }
    player.play("gem");
    player.setTempo("normal");
    assert.equal(player.voices.size, 0);
    player.close();
  }
});

test("Ereigniszuordnung: Graben, Quote einmalig, Sieg, Niederlage, korrektes Schieben und Felsaufschlag", () => {
  const s = state();
  assert.deepEqual(forward(s, { direction: "right", grab: false }), ["dig"]);
  assert.deepEqual(forward(s, { direction: "right", grab: true }), ["gem", "exit"]);
  assert.deepEqual(forward(s, { direction: "right", grab: false }), []);
  assert.deepEqual(forward(s, { direction: "right", grab: false }), ["win"]);
  assert.deepEqual(forward(s), []);
  const push = state(["#######", "#@O  X#", "#+++++#", "#.....#", "#######"]);
  assert.deepEqual(forward(push, { direction: "right", grab: false }), []);
  assert.deepEqual(forward(push, { direction: "right", grab: false }), ["push"]);
  const falling = state(["#######", "#@.O.X#", "#.. ..#", "#..+..#", "#######"]);
  assert.deepEqual(forward(falling), ["fall"]);
  assert.deepEqual(forward(falling), ["impact"]);
  assert.deepEqual(forward(falling), []);
  const lost = state();
  lost.remainingTicks = 1;
  assert.deepEqual(forward(lost), ["loss"]);
});

test("Mechanikereignisse pro Tick gebündelt, auch Amöbenumwandlung und wiederholte Wandausgabe", () => {
  const before = state();
  const after = structuredClone(before);
  after.tick++;
  const emitted = ["explosion", "explosion", "amoebaGrowth", "amoebaToRocks", "amoebaToGems", "magicWallConversion", "magicWallConversion"];
  assert.deepEqual(eventsForStep(before, after, emitted.map((type) => ({ type, count: 10 }))), ["explosion", "amoeba", "wall"]);
  after.board[10] = { type: "magicWall", id: 100, blockedAt: after.tick };
  before.board[10] = { type: "magicWall", id: 100, blockedAt: null };
  assert.deepEqual(eventsForStep(before, after), ["blocked"]);
});

test("Zeitwarnung genau einmal je letzter Höhlensekunde, keine Nachholung nach Pause oder Rückspulen", async () => {
  const fake = context();
  const player = new AudioController(() => fake);
  await player.unlock();
  const s = state();
  s.remainingTicks = 112;
  const seconds = [];
  while (s.remainingTicks > 0) {
    if (forward(s).includes("warning")) seconds.push(s.remainingTicks);
  }
  assert.deepEqual(seconds, [100, 90, 80, 70, 60, 50, 40, 30, 20, 10]);
  const paused = state();
  paused.remainingTicks = 81;
  assert.deepEqual(eventsForStep(paused, paused), []);
  player.play("warning");
  player.suspend();
  assert.equal(player.voices.size, 0);
  player.play("warning");
  await player.unlock();
  assert.equal(player.voices.size, 0);
  const restored = structuredClone(paused);
  restored.remainingTicks = 95;
  restored.tick -= 14;
  assert.deepEqual(eventsForStep(paused, restored), []);
  assert.deepEqual(forward(restored), []);
  for (let index = 0; index < 3; index++) assert.deepEqual(forward(restored), []);
  assert.deepEqual(forward(restored), ["warning"]);
  const skipped = { ...paused, tick: paused.tick + 20, remainingTicks: 61 };
  assert.deepEqual(eventsForStep(paused, skipped), []);
  player.silence();
  assert.equal(player.voices.size, 0);
  player.close();
});

test("Session leitet Audio additiv ab; Zustand, Recorder und Rückspulverlauf bleiben identisch", () => {
  const pack = structuredClone(original);
  Object.assign(pack.levels[0], { width: 7, height: 5, map: ["#######", "#@.*X.#", "#.....#", "#.....#", "#######"], quota: 1 });
  const session = globalThis.Sturzstein.Session.create(pack, pack.levels[0]);
  const control = structuredClone(session.state);
  const heard = [];
  const commands = ["right", "right", "right"].map((direction) => ({ direction, grab: false }));
  for (const command of commands) {
    globalThis.Sturzstein.Session.step({ ...session, input: { sample: () => command }, audio: { play: (event) => heard.push(event) } });
    Sim.step(control, command);
    assert.deepEqual(session.state, control);
  }
  assert.deepEqual(heard, ["dig", "gem", "exit", "win"]);
  assert.deepEqual(globalThis.Sturzstein.Replay.play(pack, session.recorder.replay).state, control);
  assert.equal(session.history.back().tick, 2);
});
