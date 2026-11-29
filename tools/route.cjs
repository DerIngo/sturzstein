"use strict";
const fs = require("node:fs");
const Levels = require("../js/levels.js");
const Sim = require("../js/simulation.js");
const Replay = require("../js/replay.js");
const directions = [["right", 1, 0], ["down", 0, 1], ["left", -1, 0], ["up", 0, -1]];

function runner(pack, levelId) {
  const state = Sim.createState(pack, levelId);
  const recorder = new Replay.Recorder(pack, levelId);
  function input(direction = null, ticks = 1, grab = false) {
    for (let n = 0; n < ticks; n++) {
      if (state.status !== "playing") throw new Error(`${levelId}: Eingabe nach ${state.status}, Tick ${state.tick}`);
      Sim.step(state, recorder.record({ direction, grab }));
      if (state.status === "lost") throw new Error(`${levelId}: ${state.reason}, Tick ${state.tick}`);
    }
  }
  function go(x, y) {
    const target = y * state.width + x;
    for (let attempt = 0; state.playerIndex !== target; attempt++) {
      if (attempt > state.board.length * 2) throw new Error(`${levelId}: Wegpunkt ${x},${y} nicht erreicht`);
      const queue = [state.playerIndex], parent = new Map([[state.playerIndex, null]]);
      for (let i = 0; i < queue.length && !parent.has(target); i++) {
        const from = queue[i];
        for (const [direction, dx, dy] of directions) {
          const to = from + dx + dy * state.width;
          if (parent.has(to) || !["empty", "earth", "gem", "exit"].includes(state.board[to]?.type)) continue;
          if (state.board[to].type === "exit" && (to !== target || state.collected < state.quota)) continue;
          if (directions.some(([, ex, ey]) => Sim.isEnemy(state.board[to + ex + ey * state.width] ?? {}))) continue;
          if (from === state.playerIndex) {
            const preview = structuredClone(state);
            Sim.step(preview, { direction, grab: false });
            if (preview.status === "lost") continue;
          }
          parent.set(to, { from, direction });
          queue.push(to);
        }
      }
      if (!parent.has(target)) throw new Error(`${levelId}: Kein sicherer Weg von ${state.playerIndex % state.width},${Math.floor(state.playerIndex / state.width)} nach ${x},${y} (Tick ${state.tick})`);
      let next = target;
      while (parent.get(next).from !== state.playerIndex) next = parent.get(next).from;
      const direction = parent.get(next).direction;
      const preview = structuredClone(state);
      Sim.step(preview, { direction, grab: false });
      if (preview.status === "lost") throw new Error(`${levelId}: Unsicherer Schritt nach ${next % state.width},${Math.floor(next / state.width)}; explizite Route/Wartezeit nötig (Tick ${state.tick})`);
      input(direction);
    }
  }
  function run(commands) {
    for (const command of commands) {
      if (Array.isArray(command)) go(...command);
      else input(command.direction ?? null, command.ticks ?? 1, command.grab ?? false);
    }
    return recorder.replay;
  }
  return { state, recorder, input, go, run };
}

if (require.main === module) {
  try {
    const [packFile, levelId, waypointsFile, output] = process.argv.slice(2);
    if (!output || process.argv.length !== 6) throw new Error("Aufruf: node tools/route.cjs PACK.json LEVEL-ID WEGPUNKTE.json REPLAY.json");
    const pack = Levels.parsePack(fs.readFileSync(packFile, "utf8"), packFile);
    const replay = runner(pack, levelId).run(JSON.parse(fs.readFileSync(waypointsFile, "utf8")));
    const result = Replay.play(pack, replay);
    fs.writeFileSync(output, Replay.stringifyReplay(replay));
    console.log(`SIEG ${levelId}: ${result.ticks} Ticks`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { runner };
