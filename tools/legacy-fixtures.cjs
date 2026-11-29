"use strict";
// Erzeugt echte Format-1-Profile ausschließlich mit dem damaligen Spielcode.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const root = path.join(__dirname, "..");
const revision = "b287998";
const read = (file) => execFileSync("git", ["show", `${revision}:${file}`], { cwd: root, encoding: "utf8" });
const context = vm.createContext({ structuredClone, TextEncoder, console });
for (const name of ["levels", "simulation", "replay", "storage"]) {
  vm.runInContext(read(`js/${name}.js`), context, { filename: `${revision}/js/${name}.js` });
}
const { Levels, Simulation, Replay, Storage } = context.Sturzstein;
const pack = Levels.parsePack(read("levels/einstieg.json"));
const cases = pack.levels.map((level) => {
  const replay = Replay.parseReplay(read(`replays/${pack.id}/${level.id}.json`));
  let text = null;
  const disk = { getItem: () => text, setItem: (key, value) => { text = value; } };
  const store = new Storage.SaveStore(() => disk, [pack], () => {});
  const won = Replay.play(pack, replay).state;
  store.capture(pack, won, Replay.Recorder.fromReplay(pack, replay));
  const state = Simulation.createState(pack, level.id);
  const recorder = new Replay.Recorder(pack, level.id);
  const commands = replay.inputs.flatMap(({ ticks, direction, grab }) =>
    Array.from({ length: ticks }, () => ({ direction, grab })));
  for (const command of commands.slice(0, 5)) {
    Simulation.step(state, recorder.record(command));
  }
  store.capture(pack, state, recorder);
  return { levelId: level.id, replay, profile: JSON.parse(text) };
});
const destination = path.join(root, "tests", "fixtures", "b287998.json");
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, JSON.stringify({ sourceCommit: revision, pack, cases }) + "\n");
console.log(`${cases.length} historische Profile und Replays aus ${revision} erzeugt.`);
