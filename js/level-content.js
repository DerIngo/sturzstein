(function (root) {
  "use strict";
  const Levels = root.Sturzstein?.Levels ?? require("./levels.js");
  const history = root.Sturzstein?.levelHistory ?? require("./level-history.js");

  function canonical(value) {
    return JSON.stringify(value, (key, entry) =>
      entry && typeof entry === "object" && !Array.isArray(entry)
        ? Object.fromEntries(Object.keys(entry).sort().map((name) => [name, entry[name]]))
        : entry);
  }
  function content(level) {
    return canonical({
      map: level.map, width: level.width, height: level.height,
      timeLimit: level.timeLimit, quota: level.quota, seed: level.seed,
      parameters: { ...Levels.defaults, ...level.parameters }, ruleVersion: level.ruleVersion,
    });
  }
  function fingerprint(text) {
    let hash = 0xcbf29ce484222325n;
    for (const byte of new TextEncoder().encode(text)) {
      hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
    }
    return hash.toString(16).padStart(16, "0");
  }
  function compatibleRevision(packId, level, revision) {
    if (revision === level.revision) return true;
    if (!Number.isInteger(revision) || revision < 1 || revision >= level.revision) return false;
    const current = history.find((entry) => entry.packId === packId
      && entry.levelId === level.id && entry.revision === level.revision);
    const previous = history.find((entry) => entry.packId === packId
      && entry.levelId === level.id && entry.revision === revision);
    return !!current && !!previous && current.content === previous.content && current.content === content(level);
  }

  const api = Object.freeze({ canonical, content, fingerprint, compatibleRevision });
  (root.Sturzstein ??= {}).LevelContent = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
