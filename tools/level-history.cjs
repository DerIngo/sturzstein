"use strict";
const fs = require("node:fs");
const path = require("node:path");
const Levels = require("../js/levels.js");
const Content = require("../js/level-content.js");
const history = require("../js/level-history.js");
const root = path.join(__dirname, "..");
const key = (entry) => `${entry.packId}/${entry.levelId}/${entry.revision}`;

function validateHistory(entries) {
  const seen = new Set();
  for (const entry of entries) {
    if (!entry || Object.keys(entry).sort().join() !== "content,fingerprint,levelId,packId,revision"
      || typeof entry.packId !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(entry.packId)
      || typeof entry.levelId !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(entry.levelId)
      || !Number.isInteger(entry.revision) || entry.revision < 1 || entry.revision > 2147483647
      || typeof entry.content !== "string"
      || Content.content(JSON.parse(entry.content)) !== entry.content
      || Content.fingerprint(entry.content) !== entry.fingerprint || seen.has(key(entry))) {
      throw new Error("Ungültige oder doppelte Levelhistorie.");
    }
    Levels.validatePack({
      formatVersion: 1, id: entry.packId, title: "Historie", author: "Sturzstein",
      revision: 1, source: "Revisionshistorie", license: "Eigener Projektinhalt",
      levels: [{ ...JSON.parse(entry.content), id: entry.levelId, revision: entry.revision,
        name: "Historie", description: "Historie", difficulty: 1 }],
    });
    seen.add(key(entry));
  }
}
function updateHistory(packs, entries) {
  validateHistory(entries);
  const next = structuredClone(entries);
  for (const pack of packs) for (const level of pack.levels) {
    const revisions = next.filter((entry) => entry.packId === pack.id && entry.levelId === level.id);
    if (revisions.some((entry) => entry.revision > level.revision)) {
      throw new Error(`${pack.id}/${level.id}: Levelrevision darf nicht sinken.`);
    }
    const content = Content.content(level);
    const entry = { packId: pack.id, levelId: level.id, revision: level.revision,
      fingerprint: Content.fingerprint(content), content };
    const previous = revisions.find((item) => item.revision === level.revision);
    if (previous && previous.content !== content) {
      throw new Error(`${key(entry)}: Spielinhalt geändert; höhere Levelrevision erforderlich.`);
    }
    if (!previous) next.push(entry);
  }
  return next.sort((a, b) => a.packId.localeCompare(b.packId, "en")
    || a.levelId.localeCompare(b.levelId, "en") || a.revision - b.revision);
}
function checkHistory(packs, entries = history) {
  const next = updateHistory(packs, entries);
  if (next.length !== entries.length) {
    throw new Error("Levelhistorie unvollständig. Neue Revisionen mit node tools/level-history.cjs --update aufnehmen.");
  }
}
function writeHistory(entries) {
  validateHistory(entries);
  const text = `(function (root) {\n  "use strict";\n`
    + `  // Generiert mit node tools/level-history.cjs --update; alte Einträge nicht ändern.\n`
    + `  const entries = Object.freeze(${JSON.stringify(entries, null, 2)}.map(Object.freeze));\n`
    + `  (root.Sturzstein ??= {}).levelHistory = entries;\n`
    + `  if (typeof module !== "undefined" && module.exports) module.exports = entries;\n`
    + `})(globalThis);\n`;
  fs.writeFileSync(path.join(root, "js", "level-history.js"), text);
}
function readPacks() {
  return fs.readdirSync(path.join(root, "levels")).filter((name) => name.endsWith(".json")).sort()
    .map((name) => Levels.parsePack(fs.readFileSync(path.join(root, "levels", name), "utf8"), name));
}
if (require.main === module) {
  if (process.argv.length !== 3 || process.argv[2] !== "--update") {
    throw new Error("Aufruf: node tools/level-history.cjs --update");
  }
  const next = updateHistory(readPacks(), history);
  writeHistory(next);
  console.log(`Levelhistorie: ${next.length} Einträge; bestehende Revisionen unverändert.`);
}
module.exports = { validateHistory, updateHistory, checkHistory, writeHistory, readPacks };
