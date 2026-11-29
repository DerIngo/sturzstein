"use strict";

const fs = require("node:fs");
const path = require("node:path");
const Levels = require("../js/levels.js");
const Replay = require("../js/replay.js");
const Tempo = require("../js/tempo.js");
const { STANDARD_VIEW, RULES, TIME_EXCEPTIONS } = require("./campaign-rules.cjs");

const elements = Object.freeze({
  rocks: ["Felsen", "O"], gems: ["Edelsteine", "*"], beetles: ["Glutkäfer", "urdl"],
  butterflies: ["Kristallfalter", "URDL"], amoeba: ["Amöbe", "A"],
  magicWall: ["Umwandlungswand", "M"], earth: ["Erde", "."],
});
const eventLabels = Object.freeze({
  rockFall: "Felsfall", gemFall: "Edelsteinfall", push: "Schieben", explosion: "Explosion",
  enemyDestroyed: "Gegnerzerstörung", amoebaGrowth: "Amöbenwachstum",
  amoebaToGems: "Amöbe→Edelsteine", amoebaToRocks: "Amöbe→Felsen",
  magicWallConversion: "Wandumwandlung",
});
const mechanicLabels = Object.freeze({
  rocks: "Felsen", pushing: "Schieben", beetles: "Glutkäfer", butterflies: "Kristallfalter",
  explosions: "Explosion", amoeba: "Amöbe", magicWall: "Umwandlungswand",
});
const emptyEvents = () => Object.fromEntries(Object.keys(eventLabels).map((key) => [key, 0]));
const mean = (rows) => rows.reduce((sum, row) => sum + row.ticks, 0) / rows.length;

function mechanics(row) {
  const { tiles } = row;
  const events = row.events ?? emptyEvents();
  return [
    (tiles.rocks || events.rockFall || events.amoebaToRocks) && "rocks",
    events.push && "pushing", tiles.beetles && "beetles", tiles.butterflies && "butterflies",
    events.explosion && "explosions", tiles.amoeba && "amoeba", tiles.magicWall && "magicWall",
  ].filter(Boolean);
}

function analyzePack(value, loadReplay, { timeExceptions = TIME_EXCEPTIONS } = {}) {
  const pack = Levels.validatePack(value);
  const violations = [];
  function fail(rule, message, levelId = null) { violations.push({ rule, levelId, message }); }
  const rows = pack.levels.map((level) => {
    const map = level.map.join("");
    const tiles = Object.fromEntries(Object.entries(elements).map(([key, [, symbols]]) =>
      [key, [...map].filter((symbol) => symbols.includes(symbol)).length]));
    const row = {
      id: level.id, name: level.name, revision: level.revision, difficulty: level.difficulty,
      width: level.width, height: level.height, timeLimit: level.timeLimit, tiles,
      largerThanView: level.width > STANDARD_VIEW.width || level.height > STANDARD_VIEW.height,
      ticks: null, timeUsage: null, remainingSeconds: null, replayError: null,
      events: null, timeException: null,
    };
    try {
      const source = loadReplay(level, pack);
      if (!source) throw new Error("Lösungsreplay fehlt.");
      const replay = typeof source === "string" ? Replay.parseReplay(source) : Replay.validateReplay(source);
      if (replay.levelId !== level.id) throw new Error(`Falsche Level-ID: ${replay.levelId}, erwartet ${level.id}.`);
      const events = emptyEvents();
      const result = Replay.play(pack, replay, { onEvent(event) { events[event.type] += event.count; } });
      row.events = events;
      row.ticks = result.ticks;
      row.timeUsage = result.ticks / (level.timeLimit * Tempo.CAVE_TICKS_PER_SECOND);
      row.remainingSeconds = result.remainingSeconds;
    } catch (error) {
      row.replayError = error.message;
      fail("replay", `${level.id}: ${error.message}`, level.id);
    }
    row.mechanics = mechanics(row);
    // Beide Gegnerarten werden getrennt eingeführt, zählen aber als eine Mechanikfamilie.
    row.mechanicCount = new Set(row.mechanics.map((key) =>
      ["beetles", "butterflies"].includes(key) ? "enemies" : key)).size;
    return row;
  });

  const exceptions = new Map();
  for (const entry of timeExceptions.filter((entry) => entry.packId === pack.id)) {
    const row = rows.find((row) => row.id === entry.levelId);
    if (!row || row.revision !== entry.revision || exceptions.has(entry.levelId)
      || typeof entry.reason !== "string" || !entry.reason.trim()
      || !Number.isFinite(entry.minUsage) || entry.minUsage < 0 || entry.minUsage >= RULES.minTimeUsage) {
      fail("time-exception", `Ungültige, doppelte oder veraltete Zeitausnahme für ${entry.levelId}.`, entry.levelId);
    } else {
      exceptions.set(entry.levelId, entry);
      row.timeException = { reason: entry.reason, minUsage: entry.minUsage };
    }
  }
  if (rows.length < RULES.minLevels) fail("level-count", `Nur ${rows.length} Level; mindestens ${RULES.minLevels} erforderlich.`);
  const introduced = new Set();
  const half = Math.floor(rows.length / 2);
  for (const [index, row] of rows.entries()) {
    if (index && row.difficulty < rows[index - 1].difficulty) {
      fail("difficulty", `${row.id}: Schwierigkeit ${row.difficulty} fällt gegenüber ${rows[index - 1].difficulty}.`, row.id);
    }
    const fresh = row.mechanics.filter((key) => !introduced.has(key));
    if (fresh.length > 1) {
      fail("introduction", `${row.id}: gleichzeitig neu statt einzeln eingeführt: ${fresh.map((key) => mechanicLabels[key]).join(", ")}.`, row.id);
    }
    fresh.forEach((key) => introduced.add(key));
    if (index >= half && row.mechanicCount < RULES.minSecondHalfMechanics) {
      fail("combination", `${row.id}: nur ${row.mechanicCount} Mechanikfamilien in der zweiten Hälfte; mindestens ${RULES.minSecondHalfMechanics}.`, row.id);
    }
    if (row.ticks !== null) {
      const minimum = exceptions.get(row.id)?.minUsage ?? RULES.minTimeUsage;
      if (row.timeUsage < minimum || row.timeUsage > RULES.maxTimeUsage) {
        fail("time-usage", `${row.id}: ${(row.timeUsage * 100).toFixed(1)} % Zeitnutzung; erwartet ${minimum * 100}–${RULES.maxTimeUsage * 100} %.`, row.id);
      }
      if (row.remainingSeconds < RULES.minRemainingSeconds) {
        fail("time-reserve", `${row.id}: nur ${row.remainingSeconds.toFixed(1)} s Reserve; mindestens ${RULES.minRemainingSeconds} s.`, row.id);
      }
    }
  }
  for (const key of Object.keys(mechanicLabels)) {
    if (!introduced.has(key)) fail("mechanic-coverage", `Keine Einführung für ${mechanicLabels[key]} vorhanden.`);
  }
  const summary = {
    levels: rows.length,
    rockLevels: rows.filter((row) => row.tiles.rocks > 0).length,
    amoebaLevels: rows.filter((row) => row.tiles.amoeba > 0).length,
    magicWallLevels: rows.filter((row) => row.tiles.magicWall > 0).length,
    largeLevels: rows.filter((row) => row.largerThanView).length,
    large64Levels: rows.filter((row) => row.width >= RULES.largeWidth && row.height >= RULES.largeHeight).length,
    firstHalfMean: null, secondHalfMean: null, finalThreshold: null,
  };
  for (const [rule, actual, minimum, label] of [
    ["rock-frequency", summary.rockLevels, Math.ceil(rows.length * RULES.minRockFraction), "Level mit Felsen"],
    ["amoeba-frequency", summary.amoebaLevels, RULES.minAmoebaLevels, "Level mit Amöbe"],
    ["wall-frequency", summary.magicWallLevels, RULES.minMagicWallLevels, "Level mit Umwandlungswand"],
    ["large-count", summary.largeLevels, RULES.minLargeLevels, "Level größer als die Standardansicht"],
    ["large-dimensions", summary.large64Levels, RULES.minLarge64Levels, `Level ab ${RULES.largeWidth}×${RULES.largeHeight}`],
  ]) {
    if (actual < minimum) fail(rule, `${label}: ${actual}; mindestens ${minimum} erforderlich.`);
  }
  if (half > 0 && rows.every((row) => row.ticks !== null)) {
    summary.firstHalfMean = mean(rows.slice(0, half));
    summary.secondHalfMean = mean(rows.slice(half));
    if (summary.secondHalfMean < summary.firstHalfMean * RULES.minDurationGrowth) {
      fail("duration-growth", `Lösungsdauer Ø erste/zweite Hälfte: ${summary.firstHalfMean.toFixed(1)}/${summary.secondHalfMean.toFixed(1)} Ticks; Faktor mindestens ${RULES.minDurationGrowth}.`);
    }
    const sorted = rows.map((row) => row.ticks).sort((a, b) => b - a);
    summary.finalThreshold = sorted[Math.ceil(rows.length * RULES.finalLongestFraction) - 1];
    if (rows.at(-1).ticks < summary.finalThreshold) {
      fail("final-duration", `Schlusslevel: ${rows.at(-1).ticks} Ticks; längstes Viertel beginnt bei ${summary.finalThreshold} Ticks.`, rows.at(-1).id);
    }
  }
  return { packId: pack.id, title: pack.title, standardView: STANDARD_VIEW, rows, summary, violations };
}

function formatReport(report) {
  const lines = [
    `## Kampagnenbericht: ${report.title} (${report.packId})`,
    "",
    `Standardansicht: ${STANDARD_VIEW.width}×${STANDARD_VIEW.height} Kacheln (Referenz, geräteabhängige Kamera nicht geprüft).`,
    "Inhalt: F/E/G/K/A/W/Er = Felsen/Edelsteine/Glutkäfer/Kristallfalter/Amöbe/Umwandlungswand/Erde (Startzellen).",
    "Ereignisse zählen Objektbewegungen, Schubaktionen, Explosionszentren bzw. betroffene Zellen, nicht verstrichene Ticks.",
    "",
    "| # | Höhle | Maße | F/E/G/K/A/W/Er | Lösungsticks | Zeitnutzung | Größer | Ereignisse im Lösungsreplay |",
    "|---:|---|---|---|---:|---:|---|---|",
  ];
  const text = (value) => String(value).replace(/[|\r\n]/g, " ");
  report.rows.forEach((row, index) => {
    const events = row.events === null ? "nicht auswertbar"
      : Object.entries(row.events).filter(([, count]) => count)
        .map(([key, count]) => `${eventLabels[key]}: ${count}`).join(", ") || "keine";
    lines.push(`| ${index + 1} | ${text(row.name)} | ${row.width}×${row.height} | ${Object.keys(elements).map((key) => row.tiles[key]).join("/")} | ${row.ticks ?? "FEHLER"} | ${row.timeUsage === null ? "–" : (row.timeUsage * 100).toFixed(1) + " %"} | ${row.largerThanView ? "ja" : "nein"} | ${events} |`);
  });
  const s = report.summary;
  lines.push("", `Gesamt: ${s.levels} Level; Felsen ${s.rockLevels}, Amöbe ${s.amoebaLevels}, Wand ${s.magicWallLevels}; große Höhlen ${s.largeLevels}, ab 64×32: ${s.large64Levels}.`);
  if (s.firstHalfMean !== null) lines.push(`Lösungsdauer Ø erste/zweite Hälfte: ${s.firstHalfMean.toFixed(1)}/${s.secondHalfMean.toFixed(1)} Ticks; Schwelle längstes Viertel: ${s.finalThreshold} Ticks.`);
  for (const row of report.rows.filter((row) => row.timeException)) {
    lines.push(`Zeitausnahme ${row.id} (Revision ${row.revision}, ab ${row.timeException.minUsage * 100} %): ${text(row.timeException.reason)}`);
  }
  lines.push("", `### Regelverstöße (${report.violations.length})`, "");
  lines.push(...(report.violations.length
    ? report.violations.map((item) => `- [${item.rule}] ${text(item.message)}`) : ["Keine."]));
  return lines.join("\n") + "\n";
}

function main(args) {
  const strict = args.includes("--strict");
  const json = args.includes("--json");
  const files = args.filter((arg) => !arg.startsWith("--"));
  if (args.some((arg) => arg.startsWith("--") && !["--strict", "--json"].includes(arg)) || files.length > 1) {
    throw new Error("Aufruf: node tools/campaign.cjs [PACK.json] [--strict] [--json]");
  }
  const root = path.join(__dirname, "..");
  const filename = files[0] ?? path.join(root, "levels", "einstieg.json");
  const pack = Levels.parsePack(fs.readFileSync(filename, "utf8"), filename);
  const report = analyzePack(pack, (level) =>
    fs.readFileSync(path.join(root, "replays", pack.id, `${level.id}.json`), "utf8"));
  console.log(json ? JSON.stringify(report, null, 2) : formatReport(report));
  return strict && report.violations.length ? 1 : 0;
}

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch (error) {
    console.error(`Kampagnenprüfung fehlgeschlagen: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { analyzePack, formatReport, main, eventLabels, mechanicLabels };
