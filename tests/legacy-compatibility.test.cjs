"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Sim = require("../js/simulation.js");
const Replay = require("../js/replay.js");
const Storage = require("../js/storage.js");
const Content = require("../js/level-content.js");
const { RewindHistory } = require("../js/rewind.js");
const fixture = require("./fixtures/b287998.json");
const pack = { ...fixture.pack, levels: fixture.pack.levels.map((level) => ({ ...level, revision: 2 })) };

function disk(profile) {
  return {
    text: JSON.stringify(profile),
    getItem() { return this.text; },
    setItem(key, text) { this.text = text; },
  };
}
const load = (memory, source = pack) => new Storage.SaveStore(() => memory, [source], () => {});

for (const { levelId, profile, replay } of fixture.cases) {
  test(`${levelId}: echter b287998-Spielstand, Bestwert und Replay bleiben unter Revision 2 nutzbar`, () => {
    const memory = disk(profile), original = memory.text;
    const store = load(memory);
    const level = pack.levels.find((entry) => entry.id === levelId);
    assert.equal(Content.content(level), Content.content(fixture.pack.levels.find((entry) => entry.id === levelId)));
    assert.equal(level.revision, 2);
    assert.equal(store.blocked, false);
    assert.equal(memory.text, original);
    assert.deepEqual(store.restored.state, profile.session.state);
    assert.deepEqual(store.restored.recorder.replay, profile.session.replay);
    assert.deepEqual(store.data.bests, profile.bests.map((best) => ({ ...best, tempo: "fast" })));
    assert.equal(Storage.bestFor(store.data, pack, level, false).levelRevision, 1);
    assert.deepEqual(store.data.progress.find((entry) => entry.levelId === levelId),
      profile.progress.find((entry) => entry.levelId === levelId));
    assert.deepEqual(Replay.play(pack, profile.session.replay, { requireWin: false }).state, profile.session.state);
    assert.equal(store.persist(), true);
    const restored = load(memory).restored;
    const history = new RewindHistory(restored.state);
    const before = structuredClone(restored.state);
    const commands = replay.inputs.flatMap(({ ticks, direction, grab }) =>
      Array.from({ length: ticks }, () => ({ direction, grab })));
    const command = commands[restored.state.tick];
    Sim.step(restored.state, restored.recorder.record(command));
    history.push(restored.state, command);
    assert.deepEqual(history.back(), before);
    const result = Replay.play(pack, replay);
    for (const input of commands.slice(restored.state.tick)) Sim.step(restored.state, restored.recorder.record(input));
    assert.deepEqual(restored.state, result.state);
    assert.equal(result.state.status, "won");
    assert.equal(result.state.levelRevision, 1);
    assert.equal(result.state.score, profile.bests[0].score);
    assert.equal(result.state.tick, profile.bests[0].ticks);
    assert.deepEqual(Replay.play(pack, restored.recorder.replay).state, result.state);
    store.capture(pack, restored.state, restored.recorder, restored.tempo);
    assert.equal(load(memory).data.session, null);
    assert.equal(Storage.bestFor(load(memory).data, pack, level, false).score, result.state.score);
  });
}

test("Revision-1- und Revision-2-Bestwerte bleiben erhalten; Anzeige wählt klassenweise das beste Ergebnis", () => {
  const { profile } = fixture.cases[0];
  const memory = disk(profile);
  const store = load(memory);
  const old = store.data.bests[0];
  const level = pack.levels[0];
  const currentReplay = { ...fixture.cases[0].replay, levelRevision: 2 };
  store.capture(pack, Replay.play(pack, currentReplay).state, Replay.Recorder.fromReplay(pack, currentReplay));
  assert.equal(load(memory).data.bests.length, 2);
  assert.deepEqual(old, { ...profile.bests[0], tempo: "fast" });
  const current = store.data.bests.find((entry) => entry.levelRevision === 2);
  current.ticks++;
  store.data.bests.push({ ...current, tempo: "calm", score: old.score + 100 },
    { ...current, usedRewind: true, score: old.score + 200 });
  assert.equal(Storage.bestFor(store.data, pack, level, false), old);
  current.ticks = old.ticks - 1;
  assert.equal(Storage.bestFor(store.data, pack, level, false), current);
  old.score++;
  assert.equal(Storage.bestFor(store.data, pack, level, false), old);
  const previous = structuredClone(store.data.bests);
  store.capture(pack, Replay.play(pack, currentReplay).state, Replay.Recorder.fromReplay(pack, currentReplay));
  assert.deepEqual(store.data.bests, previous);
  assert.equal(Storage.bestFor(store.data, pack, level, true).score, current.score + 200);
  assert.equal(Storage.bestFor(store.data, pack, level, false, "calm").score, current.score + 100);
});

test("Geänderte Karte oder unbelegte Revision sperrt alte Partien und Replays, ohne Daten zu überschreiben", (t) => {
  t.mock.method(console, "warn", () => {});
  for (const { profile, replay, levelId } of fixture.cases) {
    for (const change of [
      (level) => { level.map[1] = level.map[1].replace(".", " "); },
      (level) => { level.revision++; },
    ]) {
      const source = structuredClone(pack);
      const level = source.levels.find((entry) => entry.id === levelId);
      change(level);
      const memory = disk(profile), text = memory.text;
      const store = load(memory, source);
      assert.equal(store.blocked, true);
      assert.equal(store.persist(), false);
      assert.equal(memory.text, text);
      assert.equal(Storage.bestFor(store.data, source, level, false), null);
      assert.throws(() => Replay.play(source, replay), /levelRevision.*inkompatibel/);
    }
  }
});

test("Äquivalenz lockert weder Zustands-/Replaygleichheit noch Raster-, Seed- und Feldvalidierung", () => {
  const { profile } = fixture.cases[0];
  for (const change of [
    (session) => { session.state.levelRevision = 2; },
    (session) => { session.replay.seed++; },
    (session) => { session.state.board[0].type = "empty"; },
    (session) => { session.state.parameters.magicWallTicks++; },
    (session) => { session.state.unbekannt = true; },
    (session) => { session.state.remainingTicks++; },
  ]) {
    const session = structuredClone(profile.session);
    change(session);
    assert.throws(() => Storage.restoreSession(session, [pack]), /Speicherdaten|Replay/);
  }
});
