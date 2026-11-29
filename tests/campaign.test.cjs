"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const Campaign = require("../tools/campaign.cjs");
const Sim = require("../js/simulation.js");
const Replay = require("../js/replay.js");
const sourcePack = require("../levels/einstieg.json");

function setTile(level, x, y, symbol) {
  const row = [...level.map[y]];
  row[x] = symbol;
  level.map[y] = row.join("");
}

function resize(level, width, height) {
  level.map = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) =>
      x === width - 1 || y === height - 1 ? "#" : level.map[y]?.[x] ?? "#").join(""));
  Object.assign(level, { width, height });
}

function route(replay, ticks, pushing = true, level = null) {
  const detour = level && level.width > 20 ? [
    { ticks: 2, direction: "left", grab: false },
    { ticks: level.height - 3, direction: "down", grab: false },
    { ticks: level.width - 4, direction: "right", grab: false },
    { ticks: level.width - 4, direction: "left", grab: false },
    { ticks: level.height - 3, direction: "up", grab: false },
    { ticks: 1, direction: "left", grab: false },
  ] : [{ ticks: pushing ? 3 : 2, direction: "left", grab: false }];
  const moves = detour.reduce((sum, command) => sum + command.ticks, pushing ? 2 : 0);
  replay.inputs = [
    { ticks: ticks - moves, direction: null, grab: false },
    ...(pushing ? [{ ticks: 2, direction: "right", grab: false }] : []),
    ...detour,
  ];
}

// Abgeschlossene Mechanikkammern neben einer sicheren Route: Regelfixture, kein Leveldesignvorbild.
function fixture() {
  const pack = { ...structuredClone(sourcePack), id: "synthetisch", levels: [] };
  const replays = {};
  for (let i = 0; i < 20; i++) {
    const level = {
      ...structuredClone(sourcePack.levels[0]), id: `hoehle-${i + 1}`, revision: 1,
      width: 16, height: 10, timeLimit: i === 19 ? 150 : 90, quota: 0, seed: i, difficulty: Math.floor(i / 4) + 1,
      parameters: { amoebaGrowthTicks: 1, amoebaMaxCells: 200, magicWallTicks: 20 },
      map: Array.from({ length: 10 }, () => "#".repeat(16)),
    };
    for (let x = 1; x < 7; x++) setTile(level, x, 1, " ");
    for (const [x, y, symbol] of [
      [1, 1, "X"], [3, 1, "@"], [6, 1, "."], [10, 3, "O"], [12, 3, "O"],
      ...(i >= 1 ? [[4, 1, "O"]] : []),
      ...(i === 0 || i >= 4 ? [[10, 4, " "]] : []),
      ...(i >= 2 ? [[10, 5, "u"]] : []),
      ...(i >= 3 ? [[8, 7, "U"]] : []),
      ...(i >= 5 ? [[13, 7, "A"], [12, 7, " "]] : []),
      ...(i >= 6 ? [[13, 2, "*"], [13, 3, " "], [13, 4, "M"], [13, 5, " "]] : []),
    ]) setTile(level, x, y, symbol);
    if (i >= 15) {
      resize(level, i === 19 ? 64 : 26, i === 19 ? 32 : 15);
      for (let y = 2; y < level.height - 1; y++) setTile(level, 2, y, " ");
      for (let x = 2; x < level.width - 1; x++) setTile(level, x, level.height - 2, " ");
      for (let y = 2; y < level.height - 3; y++) {
        for (let x = 17; x < level.width - 2; x++) setTile(level, x, y, "*");
      }
    }
    pack.levels.push(level);
    const replay = {
      formatVersion: 2, packId: pack.id, levelId: level.id, levelRevision: 1,
      ruleVersion: 1, seed: i, usedRewind: false, inputs: [],
    };
    route(replay, i < 10 ? 90 : i === 19 ? 600 : 180, i >= 1, level);
    replays[level.id] = replay;
  }
  return { pack, replays };
}

const analyze = ({ pack, replays }, options) =>
  Campaign.analyzePack(pack, (level) => replays[level.id], options);
const rules = (report) => report.violations.map((violation) => violation.rule);
const replace = (level, symbol, replacement = "#") => {
  level.map = level.map.map((row) => row.replaceAll(symbol, replacement));
};

test("Synthetische Kampagne erfüllt alle Regeln; Analyse bleibt rein und berichtet tatsächliche Ereignisse", () => {
  const data = fixture();
  const before = structuredClone(data);
  const report = analyze(data);
  assert.deepEqual(report.violations, []);
  assert.deepEqual(data, before);
  assert.deepEqual(analyze(data), report);
  assert.deepEqual(report.standardView, { width: 20, height: 12 });
  assert.equal(report.summary.largeLevels, 5);
  assert.equal(report.summary.large64Levels, 1);
  assert.equal(report.summary.firstHalfMean, 90);
  assert.equal(report.summary.secondHalfMean, 222);
  assert.equal(report.rows[0].events.rockFall, 1);
  assert.equal(report.rows[1].events.push, 1);
  assert.equal(report.rows[4].events.explosion, 1);
  assert.equal(report.rows[4].events.enemyDestroyed, 1);
  assert.equal(report.rows[5].events.amoebaGrowth, 1);
  assert.equal(report.rows[5].events.amoebaToGems, 2);
  assert.equal(report.rows[6].events.magicWallConversion, 1);
  assert.equal(report.rows[6].events.gemFall, 1);
  assert.match(Campaign.formatReport(report), /Regelverstöße \(0\)/);
});

for (const [rule, change] of [
  ["level-count", ({ pack }) => pack.levels.splice(8, 1)],
  ["difficulty", ({ pack }) => { pack.levels[9].difficulty = 1; }],
  ["introduction", ({ pack }) => setTile(pack.levels[4], 13, 7, "A")],
  ["mechanic-coverage", ({ pack, replays }) => {
    for (const [i, level] of pack.levels.entries()) route(replays[level.id], i < 10 ? 90 : 180, false);
  }],
  ["combination", ({ pack, replays }) => {
    const level = pack.levels[10];
    for (const symbol of "OuUAM*") replace(level, symbol);
    setTile(level, 4, 1, " ");
    setTile(level, 12, 3, "O");
    route(replays[level.id], 180, false);
  }],
  ["rock-frequency", ({ pack, replays }) => {
    for (let i = 7; i < 12; i++) {
      const level = pack.levels[i];
      replace(level, "O", " ");
      route(replays[level.id], i < 10 ? 90 : 180, false);
    }
  }],
  ["amoeba-frequency", ({ pack }) => {
    pack.levels.slice(7).forEach((level) => replace(level, "A"));
  }],
  ["wall-frequency", ({ pack }) => {
    pack.levels.slice(8).forEach((level) => replace(level, "M"));
  }],
  ["large-count", ({ pack }) => resize(pack.levels[15], 16, 10)],
  ["large-dimensions", ({ pack }) => resize(pack.levels[19], 26, 15)],
  ["duration-growth", ({ pack, replays }) => {
    pack.levels.slice(10).forEach((level) => route(replays[level.id], 90));
  }],
  ["final-duration", ({ pack, replays }) => route(replays[pack.levels[19].id], 90)],
  ["time-usage", ({ pack, replays }) => route(replays[pack.levels[8].id], 89)],
  ["time-limit", ({ pack }) => { pack.levels[8].timeLimit = 44; }],
  ["object-density", ({ pack }) => { pack.levels[15].map = pack.levels[15].map.map((row) => row.replaceAll("*", "#")); }],
  ["gem-choice", ({ pack }) => {
    const level = pack.levels[8];
    for (const symbol of "A*U") replace(level, symbol);
    level.quota = 1;
    setTile(level, 2, 1, "*");
  }],
  ["route-quadrants", ({ pack, replays }) => route(replays[pack.levels[15].id], 180)],
  ["time-reserve", ({ pack, replays }) => {
    pack.levels[8].timeLimit = 10;
    route(replays[pack.levels[8].id], 70);
  }],
  ["replay", ({ pack, replays }) => { delete replays[pack.levels[8].id]; }],
]) {
  test(`Regel ${rule} erkennt den gezielten Verstoß im synthetischen Pack`, () => {
    const data = fixture();
    change(data);
    const report = analyze(data);
    assert.ok(rules(report).includes(rule), JSON.stringify(report.violations));
    if (rule !== "replay") assert.ok(!rules(report).includes("replay"), JSON.stringify(report.violations));
  });
}

test("Zeitnutzung: Grenzen sind einschließlich, Obergrenze und Mindestreserve bleiben unabhängig", () => {
  for (const [ticks, difficulty, expected] of [
    [90, 1, false], [89, 1, true], [315, 1, false], [315, 2, false],
    [316, 2, true], [450, 3, false], [451, 5, true],
  ]) {
    const data = fixture();
    const level = data.pack.levels[8];
    level.difficulty = difficulty;
    route(data.replays[level.id], ticks);
    const rowViolations = analyze(data).violations.filter((item) => item.levelId === level.id);
    assert.equal(rowViolations.some((item) => item.rule === "time-usage"), expected);
    assert.ok(!rowViolations.some((item) => item.rule === "time-reserve"));
  }
  for (const [ticks, expected] of [[100, false], [101, true]]) {
    const data = fixture();
    const level = data.pack.levels[8];
    level.timeLimit = 30;
    route(data.replays[level.id], ticks);
    const violations = analyze(data).violations.filter(item => item.levelId === level.id);
    assert.equal(violations.some(item => item.rule === "time-reserve"), expected);
    assert.ok(!violations.some(item => item.rule === "time-usage"));
  }
});

test("Dichte zählt Innenzellen einschließlich Mauern im Nenner; genau zwölf Prozent genügen", () => {
  const level = { ...sourcePack.levels[0], width: 22, height: 12, quota: 0,
    map: Array.from({ length: 12 }, () => "#".repeat(22)) };
  setTile(level, 1, 1, "@");
  setTile(level, 2, 1, "X");
  for (let n = 0; n < 24; n++) setTile(level, n % 20 + 1, 3 + Math.floor(n / 20), "*");
  const pack = { ...sourcePack, levels: [level] };
  const recorder = new Replay.Recorder(pack, level.id);
  recorder.record({ direction: "right", grab: false });
  const report = () => Campaign.analyzePack(pack, () => recorder.replay);
  assert.equal(report().rows[0].objectDensity, 0.12);
  assert.ok(!rules(report()).includes("object-density"));
  setTile(level, 20, 3, "+");
  assert.equal(report().rows[0].interiorCells, 200);
  assert.equal(report().rows[0].objectCount, 23);
  assert.ok(rules(report()).includes("object-density"));
});

test("Finale unter sechzig Höhlensekunden wird auch als mit Abstand längste Lösung abgewiesen", () => {
  const data = fixture();
  const level = data.pack.levels.at(-1);
  route(data.replays[level.id], 599, true, level);
  assert.deepEqual(rules(analyze(data)), ["final-duration"]);
  delete data.replays[data.pack.levels[0].id];
  assert.ok(rules(analyze(data)).includes("final-duration"));
});

test("Referenzansicht: Gleichstand ist nicht groß; Überschreiten einer Dimension genügt", () => {
  const data = fixture();
  for (const [width, height, expected] of [[20, 12, false], [21, 12, true], [20, 13, true]]) {
    resize(data.pack.levels[0], width, height);
    assert.equal(analyze(data).rows[0].largerThanView, expected);
  }
});

test("Beide Gegnerarten zählen in der zweiten Hälfte zusammen nur als eine Mechanikfamilie", () => {
  const data = fixture();
  const level = data.pack.levels[10];
  for (const symbol of "OAM*") replace(level, symbol);
  setTile(level, 4, 1, " ");
  route(data.replays[level.id], 180, false);
  const row = analyze(data).rows[10];
  assert.deepEqual(row.mechanics, ["beetles", "butterflies"]);
  assert.equal(row.mechanicCount, 1);
});

test("Ein fehlender Mechaniknachweis wird nicht aus einem falschen oder erfolglosen Replay abgeleitet", () => {
  for (const corrupt of [
    (replay) => { replay.seed++; },
    (replay) => { replay.levelId = "hoehle-2"; },
    (replay) => { replay.inputs = [{ ticks: 5, direction: null, grab: false }]; },
    (replay) => { replay.inputs.push({ ticks: 1, direction: null, grab: false }); },
    (replay) => { replay.inputs[0].direction = "diagonal"; },
  ]) {
    const data = fixture();
    corrupt(data.replays["hoehle-1"]);
    const report = analyze(data);
    assert.equal(report.rows[0].ticks, null);
    assert.ok(report.rows[0].replayError);
    assert.ok(rules(report).includes("replay"));
    assert.equal(report.summary.firstHalfMean, null);
    assert.equal(report.rows[0].events, null);
    assert.match(Campaign.formatReport(report), /FEHLER.*nicht auswertbar/);
  }
});

test("Die Nachkalibrierung erlaubt auch für historische Zeitausnahmen keine Unterschreitung", () => {
  const data = fixture();
  route(data.replays["hoehle-1"], 20, false);
  const exception = {
    packId: data.pack.id, levelId: "hoehle-1", revision: 1,
    reason: "Frühere Ausnahmeregel.", minUsage: 0.01,
  };
  const report = analyze(data, { timeExceptions: [exception] });
  assert.ok(rules(report).includes("time-exception"));
  assert.ok(rules(report).includes("time-usage"));
});

function observe(map, inputs, changes = {}) {
  const pack = fixture().pack;
  const level = pack.levels[0];
  Object.assign(level, { map, width: map[0].length, height: map.length }, changes);
  const actual = Sim.createState(pack, level.id);
  const baseline = structuredClone(actual);
  const events = [];
  for (const input of inputs) {
    Sim.step(actual, input, (event) => events.push(event));
    Sim.step(baseline, input);
    assert.deepEqual(actual, baseline, "Beobachtung verändert keinen Zustand, Seed oder ID-Zähler");
  }
  return events.reduce((counts, event) => {
    counts[event.type] = (counts[event.type] ?? 0) + event.count;
    return counts;
  }, {});
}
const neutral = { direction: null, grab: false };

test("Ereignisausgabe erfasst Wachstum und sofortige Umwandlung innerhalb desselben Ticks", () => {
  const map = ["#########", "#@X+++++#", "#+A.+A++#", "#+++++++#", "#########"];
  for (const [limit, expected] of [
    [1, { amoebaToRocks: 2 }],
    [2, { amoebaGrowth: 1, amoebaToRocks: 3 }],
    [3, { amoebaGrowth: 1, amoebaToGems: 3 }],
  ]) {
    assert.deepEqual(observe(map, [neutral], { parameters: { amoebaGrowthTicks: 1, amoebaMaxCells: limit } }), expected);
  }
});

test("Ketten zählen jedes Explosionszentrum und jeden zerstörten Gegner nur einmal", () => {
  const map = ["#########", "#@X######", "###O#####", "### #####", "###uU####", "#########", "#########"];
  assert.deepEqual(observe(map, Array(7).fill(neutral)), { rockFall: 1, enemyDestroyed: 2, explosion: 2 });
});

test("Fall und Abrollen zählen Bewegungen, Schieben erst den Erfolg; terminale Ticks erzeugen nichts", () => {
  const map = ["########", "#@ O  X#", "## O####", "########", "########"];
  assert.deepEqual(observe(map, [neutral, neutral]), { rockFall: 1 });
  const pushMap = ["########", "#X @O  #", "########", "########", "########"];
  const right = { direction: "right", grab: false };
  const left = { direction: "left", grab: false };
  assert.deepEqual(observe(pushMap, [right]), {});
  assert.deepEqual(observe(pushMap, [right, right, left, left, left, right]), { push: 1 });
});

test("Blockierte und abgelaufene Wand sowie ruhende Objekte erzeugen keine Wandumwandlung", () => {
  const map = ["#########", "#@X######", "###O#O###", "### # ###", "###M#M###", "### #####", "#########"];
  const events = observe(map, Array(4).fill(neutral), { parameters: { magicWallTicks: 1 } });
  assert.equal(events.magicWallConversion, 1);
  assert.equal(events.rockFall, 2);
  const spent = ["#########", "#@X##O###", "###O# ###", "### # ###", "###M#M###", "### # ###", "#########"];
  const delayed = observe(spent, Array(4).fill(neutral), { parameters: { magicWallTicks: 1 } });
  assert.equal(delayed.magicWallConversion, 1);
  assert.equal(delayed.rockFall, 3);
  const resting = ["#######", "#@X####", "###O###", "###M###", "### ###", "#######"];
  assert.deepEqual(observe(resting, [neutral]), {});
});

test("Optionale Ereignisausgabe lässt alle aktuellen Lösungen vollständig unverändert", () => {
  for (const level of sourcePack.levels) {
    const replay = require(`../replays/${sourcePack.id}/${level.id}.json`);
    const events = [];
    assert.deepEqual(Replay.play(sourcePack, replay, { onEvent: (event) => events.push(event) }),
      Replay.play(sourcePack, replay));
  }
});

test("CLI bestätigt die Kampagne auch strikt und akzeptiert keine unbekannten Optionen", () => {
  const run = (...args) => spawnSync(process.execPath, ["tools/campaign.cjs", ...args], { encoding: "utf8" });
  const report = run();
  assert.equal(report.status, 0, report.stderr);
  assert.match(report.stdout, /Regelverstöße/);
  assert.equal(run("--strict").status, 0);
  const json = run("levels/einstieg.json", "--json");
  assert.equal(json.status, 0);
  assert.equal(JSON.parse(json.stdout).rows.length, sourcePack.levels.length);
  assert.deepEqual(JSON.parse(json.stdout).violations, []);
  assert.equal(run("--strcit").status, 1);
});

test("Routenwerkzeug verbindet sichere Wegpunkte erst nach explizitem Zwei-Tick-Schub zu einem Sieg", () => {
  const { runner } = require("../tools/route.cjs");
  const pack = { ...sourcePack, levels: [{ ...sourcePack.levels[0], width: 8, height: 5, quota: 0,
    map: ["########", "#@O   X#", "#.. ...#", "#......#", "########"] }] };
  const blocked = runner(pack, pack.levels[0].id);
  assert.throws(() => blocked.go(2, 1), /Kein sicherer Weg/);
  assert.equal(blocked.state.tick, 0);
  const route = runner(pack, pack.levels[0].id);
  const replay = route.run([
    { direction: "right", ticks: 2 },
    { direction: null, ticks: 1 },
    [6, 1],
  ]);
  assert.equal(Replay.play(pack, replay).state.status, "won");
  assert.deepEqual(Replay.play(pack, replay).state, route.state);
});

test("Routenwerkzeug umgeht einen sofort tödlichen ersten BFS-Schritt unter einen fallenden Fels", () => {
  const { runner } = require("../tools/route.cjs");
  const pack = { ...sourcePack, levels: [{ ...sourcePack.levels[0], width: 9, height: 7, quota: 0,
    map: ["#########", "#.......#", "#...O...#", "#.......#", "#..@.X..#", "#.......#", "#########"] }] };
  const route = runner(pack, pack.levels[0].id);
  route.input();
  route.go(5, 4);
  assert.equal(Replay.play(pack, route.recorder.replay).state.status, "won");
});
