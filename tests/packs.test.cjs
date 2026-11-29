"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Packs = require("../js/packs");
const Levels = require("../js/levels");
const Storage = require("../js/storage");
const Sim = require("../js/simulation");
const Replay = require("../js/replay");
const builtin = require("../levels/einstieg.json");
const custom = () => Levels.validatePack({ ...structuredClone(builtin), id: "zusatz" });
function reverseKeys(value) {
  if (Array.isArray(value)) return value.map(reverseKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).reverse().map((key) => [key, reverseKeys(value[key])]));
  }
  return value;
}
function setup() {
  let text = null;
  const disk = { getItem: () => text, setItem: (key, value) => { text = value; } };
  return { disk, load: () => new Storage.SaveStore(() => disk, [builtin], () => {}) };
}
test("Import, Fortsetzen, kompatibles Ersetzen und Entfernen bleiben gemeinsam gespeichert", () => {
  const env = setup();
  let store = env.load();
  const pack = custom();
  assert.equal(store.importPack(pack), true);
  assert.equal(store.data.progress.filter((p) => p.packId === pack.id && p.unlocked).length, pack.levels.length);
  const state = Sim.createState(pack, pack.levels[0].id);
  const recorder = new Replay.Recorder(pack, state.levelId);
  Sim.step(state, recorder.record({ direction: "right", grab: false }));
  store.capture(pack, state, recorder);
  store = env.load();
  assert.deepEqual(store.restored.state, state);
  const reordered = structuredClone(pack);
  reordered.revision++;
  reordered.levels.reverse();
  store.importPack(reordered);
  assert.deepEqual(env.load().restored.state, state);
  const changed = structuredClone(reordered);
  changed.revision++;
  const level = changed.levels.find((l) => l.id === state.levelId);
  level.revision++; level.seed++;
  store.importPack(changed);
  assert.equal(env.load().restored, null);
  store.removePack(pack.id);
  assert.equal(env.load().packs.length, 1);
  assert.equal(env.load().data.progress.some((p) => p.packId === pack.id), false);
});
test("Schutz integrierter Packs, Revisionen und Sammlungsgrenzen", () => {
  const env = setup(), store = env.load(), pack = custom();
  assert.throws(() => store.importPack(builtin), /geschützt/);
  assert.throws(() => store.removePack(builtin.id), /geschützt/);
  store.importPack(pack);
  const bad = structuredClone(pack);
  bad.levels[0].seed++;
  bad.revision++;
  assert.throws(() => store.importPack(bad), /Levelrevision/);
  assert.throws(() => Packs.validateCollection([pack, pack], [builtin]), /Doppelte/);
  assert.throws(() => Packs.validateCollection(Array(21).fill(pack), [builtin]), /20/);
  assert.throws(() => Packs.replacement(pack, {...pack, title:"neu"}), /Packrevision/);
});
test("Gleiche Packrevision erlaubt andere Schlüsselfolgen bis in die Levelparameter", () => {
  const pack = custom();
  const reordered = reverseKeys(pack);
  assert.notEqual(JSON.stringify(pack), JSON.stringify(reordered));
  assert.doesNotThrow(() => Packs.replacement(pack, reordered));
  reordered.title += " geändert";
  assert.throws(() => Packs.replacement(pack, reordered), /Packrevision/);
});
test("Höhere Packrevision verlangt bei bloß umgeordneten Levelschlüsseln keine Levelrevision", () => {
  const pack = custom();
  const reordered = reverseKeys(pack);
  reordered.revision++;
  assert.doesNotThrow(() => Packs.replacement(pack, reordered));
  reordered.levels[0].parameters.amoebaGrowthTicks++;
  assert.throws(() => Packs.replacement(pack, reordered), /Levelrevision/);
});
test("Levelkompatibilität ignoriert Schlüsselfolgen, aber keine Parameter oder Rasterreihenfolgen", () => {
  const level = custom().levels[0];
  const reordered = reverseKeys(level);
  assert.equal(Packs.compatible(level, reordered), true);
  reordered.parameters.amoebaGrowthTicks++;
  assert.equal(Packs.compatible(level, reordered), false);
  const changedMap = reverseKeys(level);
  changedMap.map.reverse();
  assert.equal(Packs.compatible(level, changedMap), false);
  assert.ok(!Packs.compatible(level, undefined));
});
test("Metadatenersetzung mit gleicher Levelrevision erhält Partie, Fortschritt und Bestwerte", () => {
  const env = setup(), store = env.load(), pack = custom();
  store.importPack(pack);
  const level = pack.levels[0];
  const solution = require("../replays/sturzstein-einstieg/erste-schritte.json");
  const recorder = new Replay.Recorder(pack, level.id);
  const state = Sim.createState(pack, level.id);
  for (const input of solution.inputs) for (let tick = 0; tick < input.ticks; tick++) {
    Sim.step(state, recorder.record(input));
  }
  store.capture(pack, state, recorder);
  store.capture(pack, Sim.createState(pack, level.id), new Replay.Recorder(pack, level.id));
  const before = structuredClone(store.data);
  const next = reverseKeys(pack);
  next.revision++;
  next.title = "Neuer Packtitel";
  Object.assign(next.levels[0], { name: "Neuer Höhlenname", description: "Neuer Text", difficulty: 4 });
  assert.equal(Packs.compatible(level, next.levels[0]), true);
  store.importPack(next);
  const loaded = env.load();
  assert.equal(loaded.blocked, false);
  assert.deepEqual(loaded.data.progress, before.progress);
  assert.deepEqual(loaded.data.bests, before.bests);
  assert.deepEqual(loaded.data.session, before.session);
  assert.deepEqual(loaded.restored.state, before.session.state);
});
test("Speicherfehler lassen Import temporär nutzbar und schützen vorhandene Daten", () => {
  const env = setup(), store = env.load();
  store.persist();
  const old = env.disk.getItem();
  env.disk.setItem = () => { throw new Error("voll"); };
  assert.equal(store.importPack(custom()), false);
  assert.equal(store.packs.length, 2);
  assert.equal(env.disk.getItem(), old);
  assert.match(store.message, /Nicht gespeichert/);
});
test("Datei- und Sammlungsvalidierung weisen fremde Versionen, doppelte IDs und übergroße Daten ab", () => {
  const pack = custom();
  assert.throws(() => Levels.parsePack(JSON.stringify({...pack, formatVersion: 9}), "falsch.json"), /falsch.json.*Version/);
  assert.throws(() => Levels.parsePack(" ".repeat(Levels.limits.bytes + 1), "gross.json"), /gross.json.*1 MiB/);
  const duplicates = structuredClone(pack);
  duplicates.levels.push(duplicates.levels[0]);
  assert.throws(() => Packs.validateCollection([duplicates], [builtin]), /Doppelte Level-ID/);
  const large = structuredClone(pack);
  large.levels = Array.from({length:4}, (_,i) => ({...large.levels[0],id:"gross-"+i,width:128,height:128,
    map:Array.from({length:128},(_,y)=>y===0||y===127?"#".repeat(128):y===1?"#@X"+".".repeat(124)+"#":"#"+".".repeat(126)+"#")}));
  assert.throws(() => Packs.validateCollection([large,{...large,id:"zweites"},{...large,id:"drittes"}], [builtin]), /131.072/);
});
test("Beschädigte gespeicherte Sammlung sperrt Schreiben und bewahrt die Originaldaten", () => {
  const env = setup(), store = env.load();
  store.importPack(custom());
  const bad = JSON.parse(env.disk.getItem());
  bad.importedPacks.push(bad.importedPacks[0]);
  env.disk.setItem(Storage.KEY, JSON.stringify(bad));
  const original = env.disk.getItem();
  const warn = console.warn;
  console.warn = () => {};
  try {
    const loaded = env.load();
    assert.equal(loaded.blocked, true);
    assert.equal(loaded.persist(), false);
    assert.equal(env.disk.getItem(), original);
  } finally { console.warn = warn; }
});
