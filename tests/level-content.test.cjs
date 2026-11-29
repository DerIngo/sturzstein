"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Content = require("../js/level-content.js");
const History = require("../tools/level-history.cjs");
const history = require("../js/level-history.js");
const pack = require("../levels/einstieg.json");

test("Spielinhalt und Fingerabdruck ignorieren Metadaten, Schlüsselfolge und ausgeschriebene Standards", () => {
  const level = structuredClone(pack.levels[0]);
  const changed = Object.fromEntries(Object.entries(level).reverse());
  Object.assign(changed, { name: "Anderer Name", description: "Anderer Text", difficulty: 5,
    parameters: { magicWallTicks: 200, amoebaMaxCells: 200, amoebaGrowthTicks: 10 } });
  assert.equal(Content.content(changed), Content.content(level));
  assert.equal(Content.fingerprint(Content.content(changed)), Content.fingerprint(Content.content(level)));
  assert.equal(Content.fingerprint("hello"), "a430d84680aabd0b");
  assert.doesNotThrow(() => History.checkHistory([{ ...pack, title: "Metadaten", levels: [changed] }]));
});

test("Check und Aktualisierungswerkzeug verlangen für jedes spielrelevante Feld eine höhere Revision", () => {
  for (const change of [
    (level) => { level.map[1] = level.map[1].replace(".", " "); },
    ...["width", "height", "timeLimit", "quota", "seed", "ruleVersion"].map((key) => (level) => { level[key]++; }),
    ...["amoebaGrowthTicks", "amoebaMaxCells", "magicWallTicks"].map((key) => (level) => {
      level.parameters = JSON.parse(Content.content(level)).parameters;
      level.parameters[key]++;
    }),
  ]) {
    const changed = structuredClone(pack);
    change(changed.levels[0]);
    assert.throws(() => History.checkHistory([changed]), /höhere Levelrevision/);
    assert.throws(() => History.updateHistory([changed], history), /höhere Levelrevision/);
  }
  const next = structuredClone(pack);
  next.levels[0].revision++;
  next.levels[0].seed++;
  assert.throws(() => History.checkHistory([next]), /unvollständig/);
  const updated = History.updateHistory([next], history);
  assert.equal(updated.length, history.length + 1);
  assert.ok(history.every((entry) => updated.some((item) => Content.canonical(item) === Content.canonical(entry))));
  assert.doesNotThrow(() => History.checkHistory([next], updated));
  assert.throws(() => History.updateHistory([pack], updated), /nicht sinken/);
});

test("Historie weist geänderte Fingerabdrücke, Inhalte und doppelte Identitäten ab", () => {
  const broken = structuredClone(history);
  broken[0].fingerprint = "0000000000000000";
  assert.throws(() => History.validateHistory(broken), /Levelhistorie/);
  assert.throws(() => History.validateHistory([...history, history[0]]), /Levelhistorie/);
  const invalid = structuredClone(history[0]);
  const content = JSON.parse(invalid.content);
  content.seed = -1;
  invalid.content = Content.canonical(content);
  invalid.fingerprint = Content.fingerprint(invalid.content);
  assert.throws(() => History.validateHistory([invalid]), /seed/);
});

test("Äquivalenz verlangt beide belegten Revisionen und exakten Spielinhalt, nicht nur IDs", () => {
  const entry = history.find((item) => item.packId === pack.id && item.levelId === "erste-schritte" && item.revision === 2);
  const level = { ...JSON.parse(entry.content), id: entry.levelId, revision: 2 };
  assert.equal(Content.compatibleRevision(pack.id, level, 1), true);
  assert.equal(Content.compatibleRevision("anderes-pack", level, 1), false);
  assert.equal(Content.compatibleRevision(pack.id, { ...level, revision: 3 }, 1), false);
  assert.equal(Content.compatibleRevision(pack.id, { ...level, revision: 1 }, 2), false);
  level.map[1] = level.map[1].replace(".", " ");
  assert.equal(Content.compatibleRevision(pack.id, level, 1), false);
});
