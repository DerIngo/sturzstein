"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const FixedClock = require("../js/clock.js");
const Input = require("../js/input.js");
const Sim = require("../js/simulation.js");
const pack = require("../levels/einstieg.json");
const Tempo = require("../js/tempo.js");
const Replay = require("../js/replay.js");

for (const stage of Tempo.stages) {
  test(`${stage.label}: Tickgrenzen, Interpolation, relativer Sprungschutz und Tempowechsel ohne Tickstau`, () => {
    let ticks = 0;
    let interruptions = 0;
    const clock = new FixedClock(() => ticks++, () => interruptions++, stage.id);
    assert.equal(clock.frame(stage.tickMs / 2, true), 0.5);
    assert.equal(ticks, 0);
    assert.equal(clock.frame(stage.tickMs, true), 0);
    assert.equal(ticks, 1);
    clock.frame(stage.tickMs * 3.5, true);
    assert.equal(ticks, 3);
    assert.equal(interruptions, 0);
    clock.frame(stage.tickMs * 6.01, true);
    assert.equal(ticks, 3);
    assert.equal(interruptions, 1);
    clock.frame(stage.tickMs * 6, true);
    assert.equal(interruptions, 2);
    clock.frame(10000, false);
    for (const next of Tempo.stages) {
      clock.setTempo(next.id, 10000);
      assert.equal(clock.frame(10000 + next.tickMs - 1, true), (next.tickMs - 1) / next.tickMs);
      const before = ticks;
      clock.frame(10000 + next.tickMs, true);
      assert.equal(ticks, before + 1);
    }
  });

  test(`${stage.label}: sämtliche Lösungsreplays erreichen über die Echtzeituhr dieselben Tickzustände`, () => {
    for (const level of pack.levels) {
      const replay = require(`../replays/${pack.id}/${level.id}.json`);
      const expected = [];
      Replay.play(pack, replay, { onTick: (state) => expected.push(structuredClone(state)) });
      const inputs = replay.inputs.flatMap((block) => Array(block.ticks).fill(block));
      const actual = Sim.createState(pack, level.id);
      const recorder = new Replay.Recorder(pack, level.id);
      let index = 0;
      const clock = new FixedClock(() => {
        Sim.step(actual, recorder.record(inputs[index]));
        assert.deepEqual(actual, expected[index++], `${level.id}, Tick ${index}`);
      }, () => assert.fail("Unerwartete Pause"), stage.id);
      for (let tick = 1; tick <= inputs.length; tick++) {
        clock.frame((tick - 0.5) * stage.tickMs, true);
        clock.frame(tick * stage.tickMs, true);
      }
      assert.equal(index, inputs.length);
      assert.equal(actual.status, "won");
      assert.deepEqual(Replay.play(pack, recorder.replay).state, actual);
    }
  });
}

test("Verschiedene Renderintervalle erzeugen dieselben Tickzustände", () => {
  function run(intervals) {
    const state = Sim.createState(pack, pack.levels[0].id);
    const clock = new FixedClock(() => Sim.step(state, { direction: "right", grab: false }), () => assert.fail("Unerwartete Pause"));
    let time = 0;
    for (const delta of intervals) { time += delta; clock.frame(time, true); }
    return state;
  }
  const expected = run(Array(60).fill(100));
  assert.deepEqual(run(Array(600).fill(10)), expected);
  assert.deepEqual(run(Array(150).fill([13, 27]).flat()), expected);
});

test("Pause und Unterbrechung holen keine alten Simulationsticks nach", () => {
  let ticks = 0;
  let interruptions = 0;
  const clock = new FixedClock(() => ticks++, () => interruptions++);
  clock.frame(90, true);
  clock.frame(10000, false);
  clock.reset(11000);
  clock.frame(11010, true);
  assert.equal(ticks, 0);
  clock.frame(11100, true);
  assert.equal(ticks, 1);
  clock.frame(16000, true);
  assert.equal(ticks, 1);
  assert.equal(interruptions, 1);
});

function keyboard() {
  const handlers = {};
  const commands = [];
  const input = new Input({ addEventListener: (name, handler) => { handlers[name] = handler; } }, (command) => commands.push(command));
  function event(code, extra = {}) {
    return { code, preventDefault() { this.prevented = true; }, ...extra };
  }
  return { input, handlers, commands, event };
}
test("Kurzer Tastendruck wird gepuffert; gehaltene Richtungen sind eindeutig", () => {
  const { input, handlers, event } = keyboard();
  handlers.keydown(event("KeyD"));
  handlers.keyup(event("KeyD"));
  assert.deepEqual(input.sample(), { direction: "right", grab: false });
  assert.deepEqual(input.sample(), { direction: null, grab: false });
  handlers.keydown(event("ArrowLeft"));
  handlers.keydown(event("ArrowUp"));
  assert.equal(input.sample().direction, "up");
  handlers.keyup(event("ArrowUp"));
  assert.equal(input.sample().direction, "left");
  input.clear();
  assert.equal(input.sample().direction, null);
});
test("Aktionskombination, nicht wiederholte Menüaktionen und ungestörte Eingabefelder", () => {
  const { input, handlers, commands, event } = keyboard();
  handlers.keydown(event("ShiftLeft"));
  handlers.keydown(event("KeyD"));
  assert.deepEqual(input.sample(), { direction: "right", grab: true });
  handlers.keydown(event("KeyP"));
  handlers.keydown(event("KeyP", { repeat: true }));
  assert.deepEqual(commands, ["pause"]);
  const typing = event("KeyR", { target: { closest: () => true } });
  handlers.keydown(typing);
  assert.equal(typing.prevented, undefined);
  assert.deepEqual(commands, ["pause"]);
});

test("Native Menüknöpfe werden bei gehaltenem Enter oder Leertaste nicht wiederholt ausgelöst", () => {
  const { handlers, commands, event } = keyboard();
  const target = { closest: (selector) => selector === "button, a" };
  for (const code of ["Enter", "Space"]) {
    const initial = event(code, { target });
    handlers.keydown(initial);
    assert.equal(initial.prevented, undefined);
    const repeated = event(code, { target, repeat: true });
    handlers.keydown(repeated);
    assert.equal(repeated.prevented, true);
  }
  assert.deepEqual(commands, []);
});
