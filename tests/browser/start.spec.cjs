const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const Replay = require("../../js/replay.js");
const Sim = require("../../js/simulation.js");
const Tempo = require("../../js/tempo.js");
const { KEY: storageKey } = require("../../js/storage.js");
const pack = require("../../levels/einstieg.json");
const solution = require("../../replays/sturzstein-einstieg/erste-schritte.json");
const legacy = require("../fixtures/b287998.json");
const historicalPack = { ...legacy.pack, levels: legacy.pack.levels.map((level) => ({ ...level, revision: 2 })) };
const largePack = require("../fixtures/grosse-hoehle.json");
const root = path.resolve(__dirname, "../..");
let server;
let origin;

for (const protocol of ["file", "http"]) {
  test(`Revision-1-Partie aus b287998 über ${protocol}: Fortsetzen und Replay bleiben kompatibel`, async ({ page }) => {
    const { profile } = legacy.cases[1];
    await page.clock.install({ time: new Date("2030-01-03T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-03T00:00:01Z"));
    await page.addInitScript(({ profile, key, historicalPack }) => {
      window.Sturzstein = {};
      Object.defineProperty(window.Sturzstein, "packs", { get: () => [historicalPack], set() {} });
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(profile));
    }, { profile, key: storageKey, historicalPack });
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
    await expect(page.locator("#best-status")).toContainText(`${profile.bests[0].score}`);
    expect(await page.evaluate(() => {
      const { LevelContent, packs, levelHistory } = window.Sturzstein;
      const level = packs[0].levels[1];
      return LevelContent.fingerprint(LevelContent.content(level)) === levelHistory.find((entry) =>
        entry.packId === packs[0].id && entry.levelId === level.id && entry.revision === 1).fingerprint;
    })).toBe(true);
    await observeSimulation(page);
    await page.locator("#primary").click();
    await advanceTicks(page, 1, profile.session.state.tick);
    await page.keyboard.press("KeyP");
    const expected = structuredClone(profile.session.state);
    Sim.step(expected, { direction: null, grab: false });
    expect(await page.evaluate(() => window.testState)).toEqual(expected);
    const replay = await downloadReplay(page);
    expect(replay.levelRevision).toBe(1);
    expect(Replay.play(historicalPack, replay, { requireWin: false }).state).toEqual(expected);
    await page.reload();
    await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
    expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session.state, storageKey)).toEqual(expected);
  });
}

async function downloadReplay(page, activate = () => page.locator("#replay-export").click()) {
  const pending = page.waitForEvent("download");
  await activate();
  const download = await pending;
  const replay = Replay.parseReplay(await fs.promises.readFile(await download.path(), "utf8"));
  expect(download.suggestedFilename()).toBe(`${replay.packId}--${replay.levelId}.replay.json`);
  return replay;
}

async function observeSimulation(page) {
  await page.evaluate(() => {
    const original = window.Sturzstein.Simulation;
    window.Sturzstein.Simulation = {
      ...original,
      createState(...args) {
        const state = original.createState(...args);
        window.testState = structuredClone(state);
        return state;
      },
      step(...args) {
        const state = original.step(...args);
        window.testState = structuredClone(state);
        return state;
      },
    };
    const history = window.Sturzstein.Rewind.RewindHistory.prototype;
    const originalBack = history.back;
    history.back = function () {
      const state = originalBack.call(this);
      if (state) window.testState = structuredClone(state);
      return state;
    };
  });
}

async function advanceTicks(page, count, fromTick) {
  const target = (fromTick ?? await page.evaluate(() => window.testState.tick)) + count;
  const tickMs = await currentTickMs(page);
  await page.clock.runFor(Math.max(0, count * tickMs - 16));
  for (let attempt = 0; attempt < 4; attempt++) {
    if (await page.evaluate(() => window.testState?.tick) >= target) break;
    await page.clock.runFor(16);
  }
  expect(await page.evaluate(() => window.testState?.tick)).toBe(target);
}

async function rewindTicks(page, count) {
  const target = await page.evaluate(() => window.testState.tick) - count;
  const tickMs = await currentTickMs(page);
  await page.clock.runFor(Math.max(0, count * tickMs - 16));
  for (let attempt = 0; attempt < 5; attempt++) {
    if (await page.evaluate(() => window.testState.tick) <= target) break;
    await page.clock.runFor(16);
  }
  expect(await page.evaluate(() => window.testState.tick)).toBe(target);
}

async function currentTickMs(page) {
  return page.evaluate(() => {
    let tempo;
    try { tempo = JSON.parse(localStorage.getItem("sturzstein.save"))?.settings?.tempo; } catch {}
    return window.Sturzstein.Tempo.get(tempo).tickMs;
  });
}

test.beforeAll(async () => {
  server = http.createServer((request, response) => {
    const url = new URL(request.url, "http://localhost");
    const filename = path.resolve(root, "." + decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
    if (!filename.startsWith(root + path.sep)) {
      response.writeHead(403).end();
      return;
    }
    fs.readFile(filename, (error, data) => {
      if (error) { response.writeHead(404).end(); return; }
      const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" };
      response.writeHead(200, { "Content-Type": mime[path.extname(filename)] || "application/octet-stream" }).end(data);
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});
test.afterAll(async () => { await new Promise((resolve) => server.close(resolve)); });

test("Fehler vor dem ersten Simulationszustand bleiben ohne HUD-Folgefehler sichtbar", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/js/level-bundle.js", (route) => route.fulfill({
    contentType: "text/javascript", body: "globalThis.Sturzstein.packs = [{}];",
  }));
  await page.goto(origin);
  await expect(page.locator("#dialog-title")).toHaveText("Start nicht möglich");
  await expect(page.locator("#status")).toContainText("Pflichtfeld fehlt");
  await expect(page.locator("#primary")).toBeDisabled();
  expect(errors).toEqual([]);
});

for (const protocol of ["file", "http"]) {
  test(`startet über ${protocol} ohne externe Anfragen`, async ({ page }) => {
    const errors = [];
    const external = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (!r.url().startsWith("file:") && !r.url().startsWith(origin + "/")) external.push(r.url());
    });
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");
    await expect(page.locator("#status")).toContainText("Noch 3 Edelsteine");
    await page.locator("#primary").click();
    await expect(page.locator("#overlay")).toBeHidden();
    await expect(page.locator("#board")).toBeFocused();
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
  });

  test(`Höhle über ${protocol}: Sieg, Tod, Pause und Neustart`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await observeSimulation(page);
    await page.locator("#primary").click();
    async function ticks(key, count) {
      if (key) await page.keyboard.down(key);
      await advanceTicks(page, count);
      if (key) await page.keyboard.up(key);
    }

    for (const { direction, ticks: count } of solution.inputs) {
      await ticks({ right: "ArrowRight", down: "ArrowDown", left: "ArrowLeft", up: "ArrowUp" }[direction], count);
    }
    await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
    await expect(page.locator("#gems")).toHaveText("3 / 3");
    await expect(page.locator("#progress-status")).toContainText(`1 / ${pack.levels.length} gelöst`);
    expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).bests[0].usedRewind, storageKey)).toBe(false);
    expect(await page.evaluate(() => window.testState.status)).toBe("won");
    const wonReplay = await downloadReplay(page);
    expect(Replay.play(pack, wonReplay).state).toEqual(await page.evaluate(() => window.testState));
    await page.locator("#primary").click();
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);

    await ticks("ArrowRight", 1);
    await ticks("ArrowDown", 4);
    await ticks("ArrowRight", 1);
    await ticks("ArrowDown", 1);
    await ticks(null, 1);
    expect(await page.evaluate(() => window.testState.status)).toBe("lost");
    await expect(page.locator("#overlay")).toBeHidden();
    await page.clock.runFor(900);
    await expect(page.locator("#dialog-title")).toHaveText("Game Over");
    await expect(page.locator("#dialog-text")).toContainText("fallender Fels");
    await expect(page.locator("#primary")).toHaveText("Nochmal versuchen");
    await expect(page.locator("#primary")).toBeFocused();
    await page.locator("#main-menu").click();
    await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");
    await page.locator("#primary").click();
    await expect(page.locator("#overlay")).toBeHidden();

    await ticks("ArrowRight", 1);
    await page.keyboard.press("Escape");
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    const paused = await page.evaluate(() => window.testState);
    await page.clock.runFor(5000);
    expect(await page.evaluate(() => window.testState)).toEqual(paused);
    const pausedReplay = await downloadReplay(page);
    expect(Replay.play(pack, pausedReplay, { requireWin: false }).state).toEqual(paused);
    expect(pausedReplay.inputs.reduce((sum, input) => sum + input.ticks, 0)).toBe(paused.tick);
    await page.locator("#primary").click();
    await page.keyboard.press("KeyR");
    await expect(page.locator("#dialog-title")).toHaveText("Neu beginnen?");
    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => window.testState)).toEqual(paused);
    await page.keyboard.press("KeyR");
    await page.locator("#primary").click();
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);

    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    const beforeFocus = await page.evaluate(() => window.testState);
    await page.clock.runFor(10000);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    expect(await page.evaluate(() => window.testState)).toEqual(beforeFocus);
    await expect(page.locator("#overlay")).toBeVisible();
    await page.keyboard.press("Enter");
    await ticks(null, 1);
    expect(await page.evaluate(() => window.testState.remainingTicks)).toBe(pack.levels[0].timeLimit * 10 - 1);
    expect(errors).toEqual([]);
  });

  test(`Rückspulen über ${protocol}: zehn Sekunden, Niederlage, Replay-Verzweigung und Fokusverlust`, async ({ page }) => {
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await observeSimulation(page);
    await page.locator("#primary").click();
    await page.keyboard.down("KeyZ");
    await page.clock.runFor(1000);
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);
    await expect(page.locator("#rewind-status")).toContainText("Ohne Rückspulen");
    await page.keyboard.up("KeyZ");
    await page.clock.runFor(16);
    await advanceTicks(page, 10);
    const early = await page.evaluate(() => window.testState);
    await advanceTicks(page, 100);
    async function move(direction, ticks) {
      const key = { right: "ArrowRight", down: "ArrowDown", left: "ArrowLeft", up: "ArrowUp" }[direction];
      await page.keyboard.down(key);
      await advanceTicks(page, ticks);
      await page.keyboard.up(key);
    }
    await move("right", 3);
    await move("down", 1);
    await expect(page.locator("#gems")).toHaveText("1 / 3");
    await page.keyboard.down("KeyU");
    await rewindTicks(page, 104);
    expect(await page.evaluate(() => window.testState)).toEqual(early);
    await expect(page.locator("#rewind-time")).toHaveText("0,0 s");
    await expect(page.locator("#rewind-status")).toContainText("Mit Rückspulen");
    await page.clock.runFor(500);
    expect(await page.evaluate(() => window.testState)).toEqual(early);
    await page.keyboard.up("KeyU");
    await page.clock.runFor(16);
    for (const input of solution.inputs) await move(input.direction, input.ticks);
    await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
    const replay = await downloadReplay(page);
    expect(replay.usedRewind).toBe(true);
    expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).bests[0].usedRewind, storageKey)).toBe(true);
    expect(Replay.play(pack, replay).state).toEqual(await page.evaluate(() => window.testState));
    await page.locator("#primary").click();
    await expect(page.locator("#rewind-status")).toContainText("Ohne Rückspulen");
    await expect(page.locator("#rewind-time")).toHaveText("0,0 s");
    for (const [direction, count] of [["right", 1], ["down", 4], ["right", 1], ["down", 1]]) await move(direction, count);
    const beforeDeath = await page.evaluate(() => window.testState);
    await advanceTicks(page, 1);
    await expect(page.locator("#overlay")).toBeHidden();
    await page.keyboard.down("KeyZ");
    await rewindTicks(page, 1);
    expect(await page.evaluate(() => window.testState)).toEqual(beforeDeath);
    await expect(page.locator("#overlay")).toBeHidden();
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    await page.clock.runFor(2000);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.clock.runFor(200);
    expect(await page.evaluate(() => window.testState)).toEqual(beforeDeath);
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    await page.keyboard.up("KeyZ");
    await page.locator("#primary").click();
    await move("left", 1);
    expect(await page.evaluate(() => window.testState.status)).toBe("playing");
  });

  test(`Gegnerhöhlen über ${protocol}: Wechsel, Explosionskette, Rückspulen, Fortsetzen und Siege`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.addInitScript(({ pack, key }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify({
        formatVersion: 1, settings: { showHints: true }, bests: [], session: null,
        progress: pack.levels.map((level) => ({ packId: pack.id, levelId: level.id, unlocked: true, solved: false })),
      }));
    }, { pack, key: storageKey });
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await observeSimulation(page);
    await page.locator("#next-level").click();
    await expect(page.locator("#dialog-title")).toHaveText("Höhle wechseln?");
    await page.locator("#secondary").click();
    await expect(page.locator("#level-name")).toContainText(pack.levels[0].name);
    await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");

    for (const levelId of ["glutkaefer-tor", "kristallkette"]) {
      const solution = require(`../../replays/sturzstein-einstieg/${levelId}.json`);
      const commands = solution.inputs.flatMap((block) => Array.from({ length: block.ticks }, () => ({
        direction: block.direction, grab: block.grab,
      })));
      const level = pack.levels.find((entry) => entry.id === levelId);
      if (levelId === "kristallkette") await page.locator("#main-menu").click();
      await page.locator("#manage-packs").click();
      await page.locator("#pack-list button").filter({ hasText: level.name }).click();
      await expect(page.locator("#dialog-text")).toContainText(level.description);
      await page.locator("#primary").click();
      await expect(page.locator("#level-name")).toContainText(level.name);
      async function tick(input) {
        const key = { up: "ArrowUp", right: "ArrowRight", down: "ArrowDown", left: "ArrowLeft" }[input.direction];
        if (input.grab) await page.keyboard.down("Space");
        if (key) await page.keyboard.down(key);
        await advanceTicks(page, 1);
        if (key) await page.keyboard.up(key);
        if (input.grab) await page.keyboard.up("Space");
      }
      for (const input of commands.slice(0, 9)) await tick(input);
      const explosion = await page.evaluate(() => window.testState);
      expect(explosion.board.some((cell) => cell.type === "explosion")).toBe(true);
      await page.keyboard.down("KeyZ");
      await rewindTicks(page, 1);
      expect(await page.evaluate(() => window.testState.board.some((cell) => cell.type === "explosion"))).toBe(false);
      await page.keyboard.up("KeyZ");
      await page.clock.runFor(16);
      await tick(commands[8]);
      expect(await page.evaluate(() => window.testState)).toEqual(explosion);
      await page.keyboard.press("KeyP");
      const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session, storageKey);
      expect(saved.state).toEqual(explosion);
      expect(saved.replay.usedRewind).toBe(true);
      await page.locator("#next-level").click();
      await page.locator("#secondary").click();
      await expect(page.locator("#dialog-title")).toHaveText("Pause");
      expect(await page.evaluate(() => window.testState)).toEqual(explosion);
      await page.reload();
      await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
      await expect(page.locator("#level-name")).toContainText(level.name);
      await expect(page.locator("#rewind-time")).toHaveText("0,0 s");
      await page.locator("#next-level").click();
      await page.locator("#secondary").click();
      await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
      expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session, storageKey)).toEqual(saved);
      await observeSimulation(page);
      await page.locator("#primary").click();
      await page.clock.runFor(128);
      const expected = structuredClone(explosion);
      Sim.step(expected, commands[9]);
      expect(await page.evaluate(() => window.testState)).toEqual(expected);
      for (const input of commands.slice(10)) await tick(input);
      await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
      const replay = await downloadReplay(page);
      expect(replay.levelId).toBe(levelId);
      expect(replay.usedRewind).toBe(true);
      expect(Replay.play(pack, replay).state).toEqual(await page.evaluate(() => window.testState));
      expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session, storageKey)).toBe(null);
    }
    await expect(page.locator("#progress-status")).toContainText(`2 / ${pack.levels.length} gelöst`);
    await expect(page.locator("#next-level")).toContainText("Die grüne Kammer");
    expect(errors).toEqual([]);
  });

  test(`Amöbe und Umwandlungswand über ${protocol}: Freischalten, Spielen, Fortsetzen und Replayexport`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const oldLevel = "kristallkette";
    const profile = {
      formatVersion: 1, settings: { showHints: true }, bests: [],
      progress: pack.levels.slice(0, 7).map((l, i) => ({ packId: pack.id, levelId: l.id, solved: i < 4, unlocked: true })),
      session: { state: Sim.createState(pack, oldLevel), replay: new Replay.Recorder(pack, oldLevel).replay },
    };
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.addInitScript(({ key, profile }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(profile));
    }, { key: storageKey, profile });
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
    await expect(page.locator("#progress-status")).toContainText("7 freigeschaltet");
    await observeSimulation(page);

    async function playBlock({ ticks, direction, grab }) {
      const key = { right: "ArrowRight", left: "ArrowLeft", down: "ArrowDown", up: "ArrowUp" }[direction];
      if (grab) await page.keyboard.down("Space");
      if (key) await page.keyboard.down(key);
      await advanceTicks(page, ticks);
      if (key) await page.keyboard.up(key);
      if (grab) await page.keyboard.up("Space");
    }
    for (const id of ["gruene-kammer", "drei-schaechte"]) {
      const level = pack.levels.find((entry) => entry.id === id);
      const solution = require(`../../replays/sturzstein-einstieg/${id}.json`);
      await page.locator("#next-level").click();
      if (id === "gruene-kammer") {
        await expect(page.locator("#dialog-text")).toContainText(level.description);
        await page.locator("#primary").click();
      }
      await expect(page.locator("#level-name")).toContainText(level.name);
      const [approach, wait, ...finish] = solution.inputs;
      await playBlock(approach);
      // Einen Tick vor der Verwandlung bzw. direkt beim blockierten Auslass anhalten.
      const waitBeforeSave = id === "gruene-kammer" ? wait.ticks - 1 : 0;
      if (waitBeforeSave) await playBlock({ ...wait, ticks: waitBeforeSave });
      const before = await page.evaluate(() => window.testState);
      if (id === "gruene-kammer") expect(before.board.filter((c) => c.type === "amoeba")).toHaveLength(6);
      else expect(before.board.some((c) => c.blockedAt === before.tick)).toBe(true);
      await page.keyboard.press("KeyP");
      await page.reload();
      await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
      expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session.state, storageKey)).toEqual(before);
      await observeSimulation(page);
      await page.evaluate((state) => { window.testState = state; }, before);
      await page.locator("#primary").click();
      await playBlock({ ...wait, ticks: 1 });
      const expected = structuredClone(before);
      Sim.step(expected, wait);
      expect(await page.evaluate(() => window.testState)).toEqual(expected);
      await page.keyboard.down("KeyZ");
      await rewindTicks(page, 1);
      expect(await page.evaluate(() => window.testState)).toEqual(before);
      await page.keyboard.up("KeyZ");
      await page.clock.runFor(16);
      await playBlock({ ...wait, ticks: wait.ticks - waitBeforeSave });
      for (const block of finish) await playBlock(block);
      await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
      const replay = await downloadReplay(page);
      expect(replay).toEqual({ ...solution, usedRewind: true });
      expect(Replay.play(pack, replay).state).toEqual(await page.evaluate(() => window.testState));
    }
    await expect(page.locator("#progress-status")).toContainText("9 freigeschaltet");
    expect(errors).toEqual([]);
  });

  test(`Speicherung über ${protocol}: Neuladen und neuer Tab erhalten Zustand, Replay und Einstellungen ohne Offlinezeit`, async ({ page }) => {
    const url = protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin;
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.goto(url);
    await expect(page.locator("#primary")).toBeEnabled();
    await observeSimulation(page);
    await page.locator("#primary").click();
    await page.keyboard.down("ArrowRight");
    await advanceTicks(page, 2);
    await page.keyboard.up("ArrowRight");
    await advanceTicks(page, 10);
    await page.keyboard.down("KeyZ");
    await rewindTicks(page, 2);
    await page.keyboard.up("KeyZ");
    await page.clock.runFor(16);
    await page.keyboard.press("KeyP");
    await page.locator("#settings").click();
    await page.locator("#toggle-hints").click();
    await page.locator("#secondary").click();
    await expect(page.locator("#input-hints")).toBeHidden();
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
    expect(saved.session.state).toEqual(await page.evaluate(() => window.testState));
    expect(saved.session.replay.usedRewind).toBe(true);
    await page.clock.runFor(60000);
    await page.reload();
    await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
    await expect(page.locator("#rewind-time")).toHaveText("0,0 s");
    await expect(page.locator("#rewind-status")).toContainText("Mit Rückspulen");
    await expect(page.locator("#input-hints")).toBeHidden();
    await page.clock.runFor(2000);
    expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session, storageKey)).toEqual(saved.session);
    await page.locator("#secondary").click();
    await expect(page.locator("#dialog-title")).toHaveText("Neu beginnen?");
    await page.locator("#secondary").click();
    await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
    await page.close();

    const reopened = await page.context().newPage();
    await reopened.clock.install({ time: new Date("2030-01-03T00:00:00Z") });
    await reopened.clock.pauseAt(new Date("2030-01-03T00:00:01Z"));
    await reopened.goto(url);
    await expect(reopened.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
    await observeSimulation(reopened);
    await reopened.locator("#primary").click();
    await reopened.clock.runFor(128);
    const expected = structuredClone(saved.session.state);
    Sim.step(expected, { direction: null, grab: false });
    expect(await reopened.evaluate(() => window.testState)).toEqual(expected);
    await reopened.keyboard.press("KeyP");
    const continued = await downloadReplay(reopened);
    expect(continued.usedRewind).toBe(true);
    expect(Replay.play(pack, continued, { requireWin: false }).state).toEqual(expected);
    await reopened.locator("#restart").click();
    await reopened.locator("#primary").click();
    for (const [key, count] of [["ArrowRight", 1], ["ArrowDown", 4], ["ArrowRight", 1], ["ArrowDown", 1]]) {
      await reopened.keyboard.down(key);
      await advanceTicks(reopened, count);
      await reopened.keyboard.up(key);
    }
    await advanceTicks(reopened, 1);
    const lost = await reopened.evaluate(() => window.testState);
    await reopened.reload();
    await expect(reopened.locator("#primary")).toHaveText("Letzten Versuch anzeigen");
    await reopened.locator("#primary").click();
    await expect(reopened.locator("#dialog-text")).toContainText("Kein Rückspulverlauf verfügbar");
    expect(Replay.play(pack, await downloadReplay(reopened), { requireWin: false }).state).toEqual(lost);
    await reopened.close();
  });

  for (const profile of ["standard", "competition-pro"]) test(`Simuliertes Gamepad ${profile} über ${protocol}: Spiel, Menüs und Hotplugging`, async ({ page }) => {
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.addInitScript((profile) => {
      window.fakePad = { index: 0, connected: true, mapping: profile === "standard" ? "standard" : "",
        id: "USB 2A4K GamePad (Vendor: 040b Product: 6533)", axes: [0, 0],
        buttons: Array.from({ length: profile === "standard" ? 17 : 4 }, () => ({ pressed: false, value: 0 })) };
      window.fakePads = [window.fakePad];
      Object.defineProperty(navigator, "getGamepads", { configurable: true, value: () => window.fakePads });
    }, profile);
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await observeSimulation(page);
    async function setButtons(indices) {
      await page.evaluate(({ indices, profile }) => {
        const competition = profile === "competition-pro";
        const pressed = competition ? indices.map((index) => ({ 0: 0, 1: 1, 3: 2, 9: 3 })[index]) : indices;
        if (competition) window.fakePad.axes = [
          Number(indices.includes(15)) - Number(indices.includes(14)),
          Number(indices.includes(13)) - Number(indices.includes(12)),
        ];
        window.fakePad.buttons = Array.from({ length: competition ? 4 : 17 }, (_, index) => ({
          pressed: pressed.includes(index), value: Number(pressed.includes(index)),
        }));
      }, { indices, profile });
    }
    async function press(indices) {
      await setButtons(indices);
      await page.clock.runFor(32);
    }
    await press([0]);
    await expect(page.locator("#overlay")).toBeHidden();
    await expect(page.locator("#input-hints")).toContainText(profile === "standard" ? "Gamepad" : "Competition Pro");
    if (profile === "competition-pro") {
      await expect(page.locator("#input-hints")).toContainText("Rechts klein Pause");
      await expect(page.locator("#gamepad-status")).toContainText("Competition Pro erkannt");
    }
    await press([]);
    await setButtons([0, 15]);
    await advanceTicks(page, 1);
    expect(await page.evaluate(() => window.testState.playerIndex)).toBe(21);
    expect(await page.evaluate(() => window.testState.board[22].type)).toBe("empty");
    await press([]);

    await press([9]);
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    const paused = await page.evaluate(() => window.testState);
    await page.clock.runFor(1000);
    expect(await page.evaluate(() => window.testState)).toEqual(paused);
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    await press([]);
    await press([1]);
    await expect(page.locator("#overlay")).toBeHidden();
    await press([]);

    const beforeMouseRestart = await page.evaluate(() => window.testState);
    await page.locator("#restart").click();
    await expect(page.locator("#dialog-title")).toHaveText("Neu beginnen?");
    await expect(page.locator("#secondary")).toBeFocused();
    await expect(page.locator("#secondary")).toHaveCSS("outline-width", "3px");
    await press([14]);
    await expect(page.locator("#primary")).toBeFocused();
    await expect(page.locator("#primary")).toHaveCSS("outline-style", "solid");
    await expect(page.locator("#primary")).toHaveCSS("outline-width", "3px");
    await press([]);
    await press([15]);
    await expect(page.locator("#secondary")).toBeFocused();
    await expect(page.locator("#secondary")).toHaveCSS("outline-style", "solid");
    await expect(page.locator("#secondary")).toHaveCSS("outline-width", "3px");
    await press([]);
    await press([0]);
    await expect(page.locator("#overlay")).toBeHidden();
    expect(await page.evaluate(() => window.testState)).toEqual(beforeMouseRestart);
    await press([]);

    await press([3]);
    await expect(page.locator("#dialog-title")).toHaveText("Neu beginnen?");
    await expect(page.locator("#secondary")).toBeFocused();
    await press([]);
    await press([14]);
    await expect(page.locator("#primary")).toBeFocused();
    await press([]);
    await press([0]);
    await expect(page.locator("#overlay")).toBeHidden();
    await page.clock.runFor(500);
    expect(await page.evaluate(() => window.testState.tick)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.testState.playerIndex)).toBe(21);
    await press([]);

    for (const [direction, count] of [
      [15, 3], [13, 1], [15, 2], [13, 5], [14, 3], [13, 1],
      [15, 3], [12, 1], [15, 8], [12, 3], [13, 5], [15, 3],
    ]) {
      await setButtons([direction]);
      await advanceTicks(page, count);
    }
    await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
    await press([]);
    await expect(page.locator("#next-level")).toBeFocused();
    for (let step = 0; step < 3; step++) {
      await press([13]);
      await press([]);
    }
    await expect(page.locator("#replay-export")).toBeFocused();
    const recorded = await downloadReplay(page, () => press([0]));
    expect(Replay.play(pack, recorded).state).toEqual(await page.evaluate(() => window.testState));
    await press([]);
    await press([12]);
    await press([]);
    await press([12]);
    await expect(page.locator("#primary")).toBeFocused();
    await press([]);
    await press([0]);
    await press([]);
    await setButtons([15]);
    await advanceTicks(page, 1);
    await page.evaluate(() => {
      window.fakePads = [];
      const event = new Event("gamepaddisconnected");
      Object.defineProperty(event, "gamepad", { value: window.fakePad });
      window.dispatchEvent(event);
    });
    await expect(page.locator("#dialog-text")).toContainText("Controller wurde getrennt");
    const disconnected = await page.evaluate(() => window.testState);
    await page.clock.runFor(2000);
    expect(await page.evaluate(() => window.testState)).toEqual(disconnected);
    await page.evaluate(() => { window.fakePads = [window.fakePad]; });
    await press([]);
    await press([0]);
    await expect(page.locator("#overlay")).toBeHidden();
    await press([]);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await press([0]);
    await page.clock.runFor(500);
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.clock.runFor(64);
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    await press([]);
    await press([0]);
    await expect(page.locator("#overlay")).toBeHidden();
    await press([]);
    await press([1]);
    await page.clock.runFor(120);
    await expect(page.locator("#rewind-status")).toContainText("Mit Rückspulen");
    await press([]);
    await page.keyboard.press("KeyM");
    expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).settings.muted, storageKey)).toBe(true);
    await expect(page.locator("#feature-notice")).toContainText("Ton");
    await expect(page.locator("#input-hints")).toContainText("Tastatur");
    await page.locator("#pause").click();
    await expect(page.locator("#input-hints")).toContainText("Maus");

    await page.locator("#restart").click();
    await page.locator("#primary").click();
    await press([]);
    for (const [direction, count] of [[15, 1], [13, 4], [15, 1], [13, 1]]) {
      await setButtons([direction]);
      await advanceTicks(page, count);
    }
    await setButtons([]);
    await advanceTicks(page, 1);
    await expect(page.locator("#overlay")).toBeHidden();
    await press([]);
    await press([1]);
    await rewindTicks(page, 1);
    await expect(page.locator("#overlay")).toBeHidden();
    expect(await page.evaluate(() => window.testState.status)).toBe("playing");
    await expect(page.locator("#rewind-status")).toContainText("Mit Rückspulen");
    await page.evaluate(() => { window.fakePads = []; });
    await page.clock.runFor(32);
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    const afterRewindDisconnect = await page.evaluate(() => window.testState);
    await page.clock.runFor(500);
    expect(await page.evaluate(() => window.testState)).toEqual(afterRewindDisconnect);
    await page.evaluate(() => { window.fakePads = [window.fakePad]; });
    await page.clock.runFor(200);
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    await press([]);
    await press([0]);
    await expect(page.locator("#overlay")).toBeHidden();
  });
}

for (const mode of ["blocked", "quota", "corrupt", "incompatible"]) {
  test(`Speicherfehler ${mode}: sichtbare Meldung, spielbar und kein stiller Datenverlust`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const text = mode === "corrupt" ? "{" : JSON.stringify({
      formatVersion: 1, settings: { showHints: true }, progress: [], bests: [],
      session: { state: Sim.createState(pack, solution.levelId),
        replay: { ...new Replay.Recorder(pack, solution.levelId).replay, levelRevision: pack.levels[0].revision + 1 } },
    });
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.addInitScript(({ mode, text, key }) => {
      if (mode === "blocked") Object.defineProperty(window, "localStorage", {
        get() { throw new DOMException("Test", "SecurityError"); },
      });
      else if (mode === "quota") Storage.prototype.setItem = () => { throw new DOMException("Test", "QuotaExceededError"); };
      else if (localStorage.getItem(key) === null) localStorage.setItem(key, text);
    }, { mode, text, key: storageKey });
    await page.goto(origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await observeSimulation(page);
    await page.locator("#primary").click();
    await advanceTicks(page, 2);
    await expect(page.locator("#storage-status")).toContainText(
      mode === "blocked" ? "SecurityError" : mode === "quota" ? "QuotaExceededError" : "unverändert",
    );
    await page.keyboard.press("KeyP");
    if (mode === "corrupt" || mode === "incompatible") {
      await page.locator("#settings").click();
      await page.locator("#toggle-hints").click();
      await page.locator("#secondary").click();
      expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(text);
      await page.locator("#storage-reset").click();
      await page.locator("#secondary").click();
      expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(text);
      await page.locator("#storage-reset").click();
      await page.locator("#primary").click();
      await expect(page.locator("#storage-status")).toContainText("Lokal gespeichert");
      const state = await page.evaluate(() => window.testState);
      expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session.state, storageKey)).toEqual(state);
      await page.reload();
      await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
      await expect(page.locator("#input-hints")).toBeHidden();
    }
    expect(errors).toEqual([]);
  });
}

for (const mode of ["missing", "blocked", "mapping"]) {
  test(`Gamepad-Einschränkung ${mode} wird erklärt; Tastatur bleibt nutzbar`, async ({ page }) => {
    await page.addInitScript((mode) => {
      Object.defineProperty(navigator, "getGamepads", { configurable: true, value: mode === "missing" ? undefined : () => {
        if (mode === "blocked") throw new DOMException("Test", "SecurityError");
        return [{ index: 0, connected: true, mapping: "", axes: [0, 0], buttons: [] }];
      } });
    }, mode);
    await page.goto(pathToFileURL(path.join(root, "index.html")).href);
    await expect(page.locator("#gamepad-status")).toContainText(
      mode === "missing" ? "nicht verfügbar" : mode === "blocked" ? "SecurityError" : "kein Standard-Mapping",
    );
    await page.keyboard.press("Enter");
    await expect(page.locator("#overlay")).toBeHidden();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("KeyP");
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
  });
}

test("Canvas skaliert auf Pixeldichte und zeichnet große Höhlen ohne Zustandsänderung", async ({ page }) => {
  await page.goto(pathToFileURL(path.join(root, "index.html")).href);
  await expect(page.locator("#primary")).toBeEnabled();
  for (const viewport of [{ width: 420, height: 700 }, { width: 1440, height: 1000 }]) {
    await page.setViewportSize(viewport);
    await expect.poll(() => page.evaluate(() => {
      const canvas = document.getElementById("board");
      return canvas.width === Math.floor(canvas.clientWidth * devicePixelRatio);
    })).toBe(true);
  }
  const result = await page.evaluate(async () => {
    const pack = structuredClone(window.Sturzstein.packs[0]);
    const level = pack.levels[0];
    level.width = 80;
    level.height = 60;
    level.map = Array.from({ length: 60 }, (_, y) => y === 0 || y === 59 ? "#".repeat(80) : "#" + ".".repeat(78) + "#");
    level.map[1] = "#@" + ".".repeat(77) + "#";
    level.map[58] = "#" + ".".repeat(77) + "X#";
    const state = window.Sturzstein.Simulation.createState(pack, level.id);
    const before = JSON.stringify(state);
    const image = new Image();
    image.src = "assets/tiles.png";
    await image.decode();
    const renderer = new window.Sturzstein.Renderer(document.getElementById("board"), image);
    const originalRatio = window.devicePixelRatio;
    for (const ratio of [1, 1.5, 2]) {
      Object.defineProperty(window, "devicePixelRatio", { value: ratio, configurable: true });
      renderer.draw(state, state, 1);
    }
    Object.defineProperty(window, "devicePixelRatio", { value: originalRatio, configurable: true });
    const unchanged = before === JSON.stringify(state);
    const cameraAtStart = { ...renderer.camera };
    state.playerIndex = 58 * 80 + 78;
    renderer.reset();
    renderer.draw(state, state, 1);
    const cameraAtEnd = { ...renderer.camera };
    return { unchanged, cameraAtStart, cameraAtEnd, scale: renderer.scale, smoothing: renderer.ctx.imageSmoothingEnabled };
  });
  expect(result.unchanged).toBe(true);
  expect(result.cameraAtStart).toEqual({ x: 0, y: 0 });
  expect(result.cameraAtEnd.x).toBeGreaterThan(0);
  expect(result.cameraAtEnd.y).toBeGreaterThan(0);
  expect(Number.isInteger(result.scale)).toBe(true);
  expect(result.smoothing).toBe(false);
});

for (const protocol of ["file", "http"]) {
  test(`Kampagnenfinale über ${protocol}: echte 64×32-Höhle folgt der Lösungsroute mit begrenzter Kamera`, async ({ page }) => {
    const level = pack.levels.at(-1);
    const replay = require(`../../replays/${pack.id}/${level.id}.json`);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.addInitScript(({ pack, key }) => {
      localStorage.setItem(key, JSON.stringify({
        formatVersion: 1, settings: { showHints: true }, bests: [], session: null,
        progress: pack.levels.map((level) => ({ packId: pack.id, levelId: level.id, unlocked: true, solved: false })),
      }));
      window.campaignFrames = [];
      window.addEventListener("load", () => {
        const proto = window.Sturzstein.Renderer.prototype, draw = proto.draw;
        proto.draw = function (state, ...args) {
          const result = draw.call(this, state, ...args);
          if (state.width >= 64) window.campaignFrames.push({
            x: this.camera.x, y: this.camera.y,
            maxX: state.width * this.scale * 16 - this.canvas.width,
            maxY: state.height * this.scale * 16 - this.canvas.height,
          });
          return result;
        };
      });
    }, { pack, key: storageKey });
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await observeSimulation(page);
    await page.locator("#manage-packs").click();
    await page.locator("#pack-list button").filter({ hasText: level.name }).click();
    await page.locator("#primary").click();
    for (const { direction, ticks, grab } of replay.inputs) {
      const key = { right: "ArrowRight", left: "ArrowLeft", down: "ArrowDown", up: "ArrowUp" }[direction];
      if (grab) await page.keyboard.down("Space");
      if (key) await page.keyboard.down(key);
      await advanceTicks(page, ticks);
      if (key) await page.keyboard.up(key);
      if (grab) await page.keyboard.up("Space");
    }
    await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
    expect(await page.evaluate(() => window.testState)).toEqual(Replay.play(pack, replay).state);
    const frames = await page.evaluate(() => window.campaignFrames);
    expect(frames[0].x).toBe(0);
    expect(frames[0].y).toBe(0);
    expect(Math.max(...frames.map((frame) => frame.x))).toBeGreaterThan(0);
    expect(Math.max(...frames.map((frame) => frame.y))).toBeGreaterThan(0);
    expect(frames.every((frame) => frame.x >= 0 && frame.x <= Math.max(0, frame.maxX)
      && frame.y >= 0 && frame.y <= Math.max(0, frame.maxY))).toBe(true);
    expect(errors).toEqual([]);
  });

  test(`Große Packhöhle über ${protocol}: Kamerafahrt, Ränder, Laden, Rückspulen, Neustart und kleine Höhle`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.addInitScript(() => {
      window.cameraFrames = [];
      window.addEventListener("load", () => {
        const proto = window.Sturzstein.Renderer.prototype;
        const draw = proto.draw;
        proto.draw = function (state, ...args) {
          const result = draw.call(this, state, ...args);
          window.testRenderer = this;
          window.cameraFrames.push({ tick: state.tick, level: state.levelId, camera: { ...this.camera },
            target: { ...this.target }, width: this.canvas.width, height: this.canvas.height, tile: this.scale * 16 });
          return result;
        };
      });
    });
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await observeSimulation(page);
    await page.evaluate(() => {
      document.getElementById("board").style.cssText = "width:1080px;height:576px;max-width:none";
    });
    await page.locator("#manage-packs").click();
    await page.locator("#pack-file").setInputFiles(path.join(root, "tests/fixtures/grosse-hoehle.json"));
    await expect(page.locator("#dialog-title")).toHaveText("Levelpack übernehmen?");
    await page.locator("#primary").click();
    await page.locator("#pack-list button").filter({ hasText: largePack.levels[0].name }).click();
    await page.locator("#primary").click();
    await page.clock.runFor(16);
    const latest = () => page.evaluate(() => window.cameraFrames.at(-1));
    expect((await latest()).camera).toEqual({ x: 0, y: 0 });

    async function move(key, count) {
      await page.keyboard.down(key);
      await advanceTicks(page, count);
      await page.keyboard.up(key);
    }
    await move("ArrowRight", 22);
    await page.keyboard.press("KeyP");
    const following = await latest();
    expect(following.camera.x).toBeGreaterThan(0);
    expect(following.camera.x).toBeLessThan(following.target.x);
    await page.clock.runFor(16);
    const next = await latest();
    expect(next.camera.x).toBeCloseTo(following.camera.x
      + (following.target.x - following.camera.x) * (1 - Math.exp(-16 / Tempo.get().cameraMs)), 6);
    await page.locator("#primary").click();
    await move("ArrowRight", 22);
    await move("ArrowDown", 28);
    await page.keyboard.press("KeyP");
    await page.clock.runFor(2400);
    const edge = await latest();
    expect(edge.target).toEqual({ x: 48 * edge.tile - edge.width, y: 32 * edge.tile - edge.height });
    expect(edge.camera.x).toBeCloseTo(edge.target.x, 1);
    expect(edge.camera.y).toBeCloseTo(edge.target.y, 1);
    const saved = await page.evaluate(() => window.testState);

    await page.reload();
    await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
    await page.evaluate(() => {
      document.getElementById("board").style.cssText = "width:1080px;height:576px;max-width:none";
    });
    await page.clock.runFor(16);
    const loaded = await latest();
    expect(loaded.camera).toEqual(loaded.target);
    expect(loaded.camera).toEqual(edge.target);
    expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session.state, storageKey)).toEqual(saved);
    await observeSimulation(page);
    await page.evaluate((state) => { window.testState = state; }, saved);
    await page.locator("#primary").click();
    await move("ArrowLeft", 20);
    const beforeRewind = await page.evaluate(() => window.testState.tick);
    await page.evaluate(() => { window.cameraFrames = []; });
    await page.keyboard.down("KeyZ");
    await rewindTicks(page, 1);
    await page.keyboard.up("KeyZ");
    const firstRestored = await page.evaluate((tick) => window.cameraFrames.find((frame) => frame.tick === tick), beforeRewind - 1);
    expect(firstRestored.camera).toEqual(firstRestored.target);
    await page.clock.runFor(16);
    await page.keyboard.press("KeyP");
    await page.keyboard.press("KeyR");
    await page.locator("#primary").click();
    await page.clock.runFor(16);
    expect((await latest()).camera).toEqual({ x: 0, y: 0 });
    expect((await latest()).tick).toBe(0);

    await move("ArrowRight", 30);
    expect((await latest()).camera.x).toBeGreaterThan(0);
    await page.keyboard.press("KeyP");
    await page.locator("#next-level").click();
    await page.locator("#primary").click();
    await page.clock.runFor(16);
    const small = await latest();
    expect(small.level).toBe("kleine-kammer");
    expect(small.camera).toEqual({ x: 0, y: 0 });
    expect(await page.evaluate(() => {
      const renderer = window.testRenderer;
      const { ctx, canvas, scale } = renderer;
      const ox = (canvas.width - 10 * 16 * scale) / 2;
      const oy = (canvas.height - 8 * 16 * scale) / 2;
      const draw = ctx.drawImage;
      const bounds = [Infinity, Infinity, -Infinity, -Infinity];
      ctx.drawImage = function (...args) {
        bounds[0] = Math.min(bounds[0], args[5]);
        bounds[1] = Math.min(bounds[1], args[6]);
        bounds[2] = Math.max(bounds[2], args[5] + args[7]);
        bounds[3] = Math.max(bounds[3], args[6] + args[8]);
        return draw.apply(this, args);
      };
      try { renderer.draw(window.testState, window.testState, 1); }
      finally { ctx.drawImage = draw; }
      return { centered: JSON.stringify(bounds) === JSON.stringify([ox, oy, canvas.width - ox, canvas.height - oy]),
        smoothing: ctx.imageSmoothingEnabled };
    })).toEqual({ centered: true, smoothing: false });
    expect(errors).toEqual([]);
  });

  test(`Renderer über ${protocol}: sichtbare Arbeit, sichere Interpolation und große Wiederherstellungssprünge`, async ({ page }) => {
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    const result = await page.evaluate(async (pack) => {
      const { Simulation, Renderer, Tempo } = window.Sturzstein;
      const canvas = document.createElement("canvas");
      canvas.style.cssText = "width:1080px;height:576px";
      document.body.append(canvas);
      const image = new Image();
      image.src = "assets/tiles.png";
      await image.decode();
      const renderer = new Renderer(canvas, image);
      const state = Simulation.createState(pack, pack.levels[0].id);
      const start = structuredClone(state);
      Simulation.step(state, { direction: "right", grab: false });
      const draws = [];
      const drawImage = renderer.ctx.drawImage.bind(renderer.ctx);
      renderer.ctx.drawImage = (...args) => { draws.push(args); return drawImage(...args); };
      renderer.draw(state, start, 0.5);
      const playerX = draws.find((args) => [8, 9, 10].includes(args[1] / (renderer.scale * 16)))[5];
      const tile = renderer.scale * 16;
      state.board[start.playerIndex] = { type: "rock", id: state.nextId++, falling: false };
      draws.length = 0;
      renderer.draw(state, start, 0.5);
      const blockedX = draws.find((args) => [8, 9, 10].includes(args[1] / tile))[5];

      const distant = Simulation.createState(pack, pack.levels[0].id);
      for (let tick = 0; tick < 72; tick++) Simulation.step(distant, { direction: tick < 44 ? "right" : "down", grab: false });
      renderer.draw(distant, distant, 1);
      const far = { ...renderer.camera };
      renderer.draw(start, distant, 1);
      const restored = { ...renderer.camera };
      const followingByTempo = Tempo.stages.map((tempo) => {
        const walking = Simulation.createState(pack, pack.levels[0].id);
        for (let tick = 0; tick < 20; tick++) Simulation.step(walking, { direction: "right", grab: false });
        renderer.setTempo(tempo.id);
        renderer.reset(walking);
        renderer.draw(walking, walking, 1);
        const origin = renderer.camera.x;
        let previous;
        for (let tick = 0; tick < 2; tick++) {
          previous = structuredClone(walking);
          Simulation.step(walking, { direction: "right", grab: false });
        }
        renderer.draw(walking, previous, 0.5, 16);
        return { actual: renderer.camera.x, expected: origin
          + (renderer.target.x - origin) * (1 - Math.exp(-16 / tempo.cameraMs)) };
      });
      const oversized = structuredClone(pack);
      Object.assign(oversized.levels[0], { width: 128, height: 128,
        map: Array.from({ length: 128 }, (_, y) => !y || y === 127 ? "#".repeat(128) : "#" + ".".repeat(126) + "#") });
      oversized.levels[0].map[1] = "#@" + ".".repeat(125) + "#";
      oversized.levels[0].map[126] = "#" + ".".repeat(125) + "X#";
      const large = Simulation.createState(oversized, oversized.levels[0].id);
      const previous = structuredClone(large);
      const snapshot = JSON.stringify([large, previous]);
      let reads = 0;
      const countReads = (board) => new Proxy(board, { get(target, key) {
        if (typeof key === "string" && /^\d+$/.test(key)) reads++;
        return Reflect.get(target, key);
      } });
      large.board = countReads(large.board);
      previous.board = countReads(previous.board);
      draws.length = 0;
      renderer.draw(large, previous, 1);
      const visibleReads = reads;
      const drawCount = draws.length;
      const offscreenExit = draws.some((args) => [6, 7, 29].includes(args[1] / (renderer.scale * 16)));
      const unchanged = JSON.stringify([large, previous]) === snapshot;
      canvas.remove();
      return { playerX, blockedX, tile, far, restored, followingByTempo, visibleReads, drawCount, offscreenExit, unchanged };
    }, largePack);
    expect(result.playerX).toBe(2.5 * result.tile);
    expect(result.blockedX).toBe(3 * result.tile);
    expect(result.far.x).toBeGreaterThan(0);
    expect(result.far.y).toBeGreaterThan(0);
    expect(result.restored).toEqual({ x: 0, y: 0 });
    for (const following of result.followingByTempo) expect(following.actual).toBeCloseTo(following.expected, 6);
    expect(result.visibleReads).toBeLessThan(2000);
    expect(result.drawCount).toBeLessThan(350);
    expect(result.offscreenExit).toBe(false);
    expect(result.unchanged).toBe(true);
  });
}

test("Spieleranimation wechselt zwischen Gehen, Graben und neutralem Zustand nach Reset", async ({ page }) => {
  await page.goto(pathToFileURL(path.join(root, "index.html")).href);
  const frames = await page.evaluate(async () => {
    const level = structuredClone(window.Sturzstein.packs[0].levels[0]);
    const pack = structuredClone(window.Sturzstein.packs[0]);
    const state = window.Sturzstein.Simulation.createState(pack, level.id);
    const image = new Image();
    image.src = "assets/tiles.png";
    await image.decode();
    const canvas = document.getElementById("board");
    const renderer = new window.Sturzstein.Renderer(canvas, image);
    const sourceFrames = [];
    const drawImage = renderer.ctx.drawImage.bind(renderer.ctx);
    renderer.ctx.drawImage = (...args) => { sourceFrames.push(args[1] / renderer.scale); drawImage(...args); };
    const before = structuredClone(state);
    renderer.reset(before);
    const from = state.playerIndex;
    const to = from + 1;
    before.board[to] = { type: "empty", id: null };
    const player = structuredClone(state.board[from]);
    state.board[from] = { type: "empty", id: null };
    state.board[to] = player;
    state.playerIndex = to;
    state.tick = 1;
    renderer.draw(state, before, 1, 16);
    const walk = sourceFrames.includes(9 * 16);
    sourceFrames.length = 0;
    renderer.reset(state);
    const digging = structuredClone(state);
    const diggingBefore = structuredClone(state);
    const next = to + 1;
    diggingBefore.board[next] = { type: "earth", id: null };
    digging.board[to] = { type: "empty", id: null };
    digging.board[next] = structuredClone(player);
    digging.playerIndex = next;
    digging.tick = 2;
    renderer.draw(digging, diggingBefore, 1, 16);
    const dig = sourceFrames.includes(10 * 16);
    sourceFrames.length = 0;
    renderer.reset(state);
    renderer.draw(state, state, 1, 16);
    const idle = sourceFrames.includes(8 * 16);
    sourceFrames.length = 0;
    const blast = structuredClone(state);
    const blastIndex = blast.board.findIndex(cell => cell.type !== "player");
    blast.board[blastIndex] = { type: "explosion", id: 1002, remainingTicks: 3, result: "empty" };
    blast.tick = 1;
    renderer.reset(blast);
    renderer.draw(blast, blast, 1, 16);
    const blastStart = sourceFrames.includes(15 * 16);
    sourceFrames.length = 0;
    renderer.draw(blast, blast, 1, 100);
    renderer.draw(blast, blast, 1, 100);
    const blastHolds = sourceFrames.every(frame => frame !== 16 * 16);
    sourceFrames.length = 0;
    renderer.draw(blast, blast, 1, 100);
    const blastAdvances = sourceFrames.includes(16 * 16);
    sourceFrames.length = 0;
    const animated = structuredClone(state);
    const gemIndex = animated.board.findIndex(cell => cell.type !== "player");
    animated.board[gemIndex] = { type: "gem", id: 1020 };
    animated.tick = 20;
    animated.collected = animated.quota;
    renderer.reset(animated);
    renderer.draw(animated, animated, 1, 16);
    return { walk, dig, idle, blastStart, blastHolds, blastAdvances,
      gem: sourceFrames.includes(28 * 16), openExit: sourceFrames.includes(29 * 16) };
  });
  expect(frames).toEqual({ walk: true, dig: true, idle: true, blastStart: true,
    blastHolds: true, blastAdvances: true, gem: true, openExit: true });
});

for (const protocol of ["file", "http"]) test(`Game Over nach sichtbarer Gegnerexplosion über ${protocol}: Explosion, Startmenü mit einem Klick`, async ({ page }) => {
  await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
  await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
  await observeSimulation(page);
  await page.locator("#primary").click();
  await advanceTicks(page, 1, 0);
  await page.evaluate(() => {
    const simulation = window.Sturzstein.Simulation;
    const step = simulation.step;
    simulation.step = (state, input) => {
      step(state, input);
      const index = state.playerIndex;
      state.board[index] = { type: "explosion", id: state.nextId++, remainingTicks: 3, result: "empty" };
      state.status = "lost";
      state.reason = "Eine Gegnerexplosion hat dich getroffen.";
      window.testState = structuredClone(state);
      return state;
    };
  });
  await advanceTicks(page, 1);
  await expect(page.locator("#overlay")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.testState.board[window.testState.playerIndex].type)).toBe("explosion");
  await page.clock.runFor(500);
  await expect(page.locator("#overlay")).toBeHidden();
  expect(await page.evaluate(() => window.testState.tick)).toBe(2);
  await page.clock.runFor(400);
  await expect(page.locator("#dialog-title")).toHaveText("Game Over");
  await expect(page.locator("#dialog-text")).toContainText("Gegnerexplosion");
  await expect(page.locator("#primary")).toHaveText("Nochmal versuchen");
  await page.locator("#main-menu").click();
  await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");
});

for (const protocol of ["file", "http"]) {
  test(`Zusatzpacks über ${protocol}: Import, Neuladen, Ersetzen und Entfernen`, async ({ page }) => {
    const custom = structuredClone(pack);
    custom.id = "eigenes-pack";
    custom.title = "<img src=x onerror=alert(1)>";
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await page.locator("#manage-packs").click();
    async function upload(value) {
      await page.locator("#pack-file").setInputFiles({
        name: "eigenes.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(value)),
      });
    }
    await upload(pack);
    await expect(page.locator("#dialog-text")).toContainText("geschützt");
    await upload(custom);
    await expect(page.locator("#dialog-title")).toHaveText("Levelpack übernehmen?");
    await page.locator("#secondary").click();
    await expect(page.locator("#pack-list")).not.toContainText(custom.title);
    await upload(custom);
    await page.locator("#primary").click();
    await expect(page.locator("#dialog-text")).toContainText("lokal gespeichert");
    await expect(page.locator("#pack-list img")).toHaveCount(0);
    await page.reload();
    await page.locator("#manage-packs").click();
    await expect(page.locator("#pack-list")).toContainText(custom.title);
    await page.getByRole("button", { name: "Die drei Schächte · Lösbarkeit ungeprüft", exact: true }).click();
    await page.locator("#primary").click();
    await expect(page.locator("#level-name")).toContainText("Die drei Schächte");
    await page.locator("#pause").click();
    await page.reload();
    await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
    await expect(page.locator("#level-name")).toContainText("Die drei Schächte");
    await page.locator("#manage-packs").click();
    custom.revision++;
    custom.title = "Überarbeitet";
    await upload(custom);
    await page.locator("#primary").click();
    await page.getByRole("button", { name: "Überarbeitet entfernen …", exact: true }).click();
    await expect(page.locator("#dialog-text")).toContainText("Bestwerte");
    await page.locator("#secondary").click();
    await expect(page.locator("#pack-list")).toContainText("Überarbeitet");
    await page.getByRole("button", { name: "Überarbeitet entfernen …", exact: true }).click();
    await page.locator("#primary").click();
    await page.reload();
    await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");
    await page.locator("#manage-packs").click();
    await expect(page.locator("#pack-list")).not.toContainText("Überarbeitet");
  });
}

test("Import bei voller Speicherquote bleibt sichtbar temporär spielbar", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Test", "QuotaExceededError"); };
  });
  await page.goto(origin);
  await page.locator("#manage-packs").click();
  await page.locator("#pack-file").setInputFiles(path.join(root, "examples/meine-hoehlen.json"));
  await page.locator("#primary").click();
  await expect(page.locator("#dialog-text")).toContainText("temporär");
  await page.getByRole("button", { name: "Der Probegang · Lösbarkeit ungeprüft", exact: true }).click();
  await page.locator("#primary").click();
  await expect(page.locator("#overlay")).toBeHidden();
  await expect(page.locator("#storage-status")).toContainText("QuotaExceededError");
});

for (const protocol of ["file", "http"]) {
  test(`Menüs über ${protocol}: Hilfe, Einstellungen, Startmenü und Neues Spiel bewahren angehaltene Partien`, async ({ page }) => {
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#continue")).toBeDisabled();
    await expect(page.locator("#primary")).toHaveText("Neues Spiel");
    await page.locator("#help").click();
    await expect(page.locator("#level-help")).toContainText(pack.levels[0].description);
    await expect(page.locator("#help-controls")).toContainText("Tastatur");
    await page.keyboard.press("Escape");
    await expect(page.locator("#help")).toBeFocused();
    await page.locator("#settings").click();
    await page.locator("#toggle-hints").click();
    await expect(page.locator("#input-hints")).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(page.locator("#settings")).toBeFocused();
    await observeSimulation(page);
    await page.locator("#primary").click();
    await advanceTicks(page, 4);
    await page.keyboard.press("KeyP");
    const state = await page.evaluate(() => window.testState);
    await page.locator("#help").click();
    await page.evaluate(() => { window.dispatchEvent(new Event("blur")); });
    await page.clock.runFor(2000);
    await page.evaluate(() => { window.dispatchEvent(new Event("focus")); });
    expect(await page.evaluate(() => window.testState)).toEqual(state);
    await expect(page.locator("#dialog-title")).toHaveText("Hilfe");
    await page.keyboard.press("Escape");
    await expect(page.locator("#dialog-title")).toHaveText("Pause");
    await page.locator("#main-menu").click();
    await expect(page.locator("#continue")).toBeEnabled();
    await page.locator("#primary").click();
    await expect(page.locator("#dialog-title")).toHaveText("Neu beginnen?");
    await expect(page.locator("#secondary")).toBeFocused();
    await page.keyboard.press("Escape");
    await page.clock.runFor(2000);
    expect(await page.evaluate(() => window.testState)).toEqual(state);
    await page.locator("#continue").click();
    await advanceTicks(page, 1);
    await page.keyboard.press("KeyP");
    await page.locator("#main-menu").click();
    await page.locator("#primary").click();
    await page.locator("#primary").click();
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);
    expect(await page.evaluate(() => window.testState.levelId)).toBe(pack.levels[0].id);
  });

  test(`Levelauswahl über ${protocol}: 200 Zusatzhöhlen, lange Namen und sichtbarer Tastaturfokus`, async ({ page }) => {
    const small = require("../../examples/meine-hoehlen.json");
    const imports = Array.from({ length: 2 }, (_, p) => ({
      ...small, id: "viele-" + p, title: "Höhlensammlung " + p,
      levels: Array.from({ length: 100 }, (_, i) => ({ ...small.levels[0], id: "hoehle-" + i,
        name: "Höhle " + p + "-" + i + " " + "LangerName".repeat(8) })),
    }));
    await page.addInitScript(({ imports, key }) => localStorage.setItem(key, JSON.stringify({
      formatVersion: 2, importedPacks: imports, settings: { showHints: true }, progress: [], bests: [], session: null,
    })), { imports, key: storageKey });
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await page.locator("#manage-packs").click();
    await expect(page.locator("#pack-list button")).toHaveCount(
      pack.levels.length + imports.reduce((total, entry) => total + entry.levels.length + 1, 0));
    const locked = page.locator("#pack-list button").filter({ hasText: "Die grüne Kammer" });
    await expect(locked).toBeDisabled();
    await expect(locked).toContainText("gesperrt");
    const last = page.locator("#pack-list button").filter({ hasText: "Höhle 1-99" });
    await last.focus();
    await expect(last).toBeInViewport();
    await expect(last).toHaveCSS("outline-width", "3px");
    expect(await page.locator("#pack-list").evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press("Enter");
    await expect(page.locator("#dialog-title")).toHaveText("Höhle wechseln?");
    await expect(page.locator("#dialog-text")).toContainText("Höhle 1-99");
    await page.keyboard.press("Escape");
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport();
    await page.keyboard.press("Enter");
    await page.locator("#primary").click();
    await expect(page.locator("#overlay")).toBeHidden();
    await expect(page.locator("#level-name")).toContainText("Höhle 1-99");
  });
}

for (const profile of ["standard", "competition-pro"]) {
  test(`Neue Menüs mit simuliertem ${profile}: Navigation, Loslasssperre und Trennung in der Hilfe`, async ({ page }) => {
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    await page.addInitScript((profile) => {
      window.menuPad = { index: 0, connected: true, mapping: profile === "standard" ? "standard" : "",
        id: "USB 2A4K GamePad (Vendor: 040b Product: 6533)", axes: [0, 0],
        buttons: Array.from({ length: profile === "standard" ? 17 : 4 }, () => ({ pressed: false, value: 0 })) };
      window.menuPads = [window.menuPad];
      Object.defineProperty(navigator, "getGamepads", { value: () => window.menuPads, configurable: true });
    }, profile);
    await page.goto(origin);
    await expect(page.locator("#primary")).toBeEnabled();
    async function press(action) {
      await page.evaluate(({ action, profile }) => {
        const index = action === "confirm" ? 0 : action === "back" ? 1 : action === "down" ? 13 : -1;
        window.menuPad.axes = profile === "competition-pro" && action === "down" ? [0, 1] : [0, 0];
        window.menuPad.buttons = Array.from({ length: profile === "standard" ? 17 : 4 }, (_, i) => ({
          pressed: i === index, value: Number(i === index),
        }));
      }, { action, profile });
      await page.clock.runFor(32);
    }
    async function choose(id) {
      for (let i = 0; i < 12; i++) {
        if (await page.locator(id).evaluate((node) => node === document.activeElement)) break;
        await press(null);
        await press("down");
      }
      await expect(page.locator(id)).toBeFocused();
      await press(null);
      await press("confirm");
    }
    await choose("#help");
    await expect(page.locator("#dialog-title")).toHaveText("Hilfe");
    await expect(page.locator("#help-controls")).toContainText(profile === "standard" ? "Gamepad" : "Competition Pro");
    await press(null);
    await press("down");
    await page.clock.runFor(1000);
    expect(await page.locator(".panel").evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await expect(page.locator("#dialog-title")).toHaveText("Hilfe");
    await page.evaluate(() => { window.menuPads = []; });
    await page.clock.runFor(32);
    await page.evaluate(() => { window.menuPads = [window.menuPad]; });
    await page.clock.runFor(1000);
    await expect(page.locator("#dialog-title")).toHaveText("Hilfe");
    await press(null);
    await press("back");
    await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");
    await choose("#settings");
    await choose("#toggle-hints");
    await expect(page.locator("#input-hints")).toBeHidden();
    await press(null);
    await press("back");
    await expect(page.locator("#settings")).toBeFocused();
    await choose("#primary");
    await expect(page.locator("#overlay")).toBeHidden();
  });
}

test("Verspäteter Import verändert eine inzwischen neu geöffnete Levelauswahl nicht", async ({ page }) => {
  await page.goto(origin);
  await page.locator("#manage-packs").click();
  await page.evaluate(() => {
    const read = File.prototype.text;
    File.prototype.text = function () {
      return new Promise((resolve) => {
        window.finishImport = async () => resolve(await read.call(this));
      });
    };
  });
  await page.locator("#pack-file").setInputFiles(path.join(root, "examples/meine-hoehlen.json"));
  await page.locator("#secondary").click();
  await page.locator("#manage-packs").click();
  await page.evaluate(() => window.finishImport());
  await expect(page.locator("#dialog-title")).toHaveText("Levelauswahl");
  await expect(page.locator("#pack-list")).not.toContainText("Meine Höhlen");
});

for (const protocol of ["file", "http"]) test(`Audioeinstellungen über ${protocol}: erste Interaktion, Lautstärke und Stummschaltung bleiben lokal`, async ({ page }) => {
  await page.addInitScript(() => {
    window.audioContexts = 0;
    window.AudioContext = class {
      constructor() { window.audioContexts++; this.state = "suspended"; this.currentTime = 0; this.destination = {}; this.sampleRate = 48000; }
      resume() { this.state = "running"; return Promise.resolve(); }
      suspend() { this.state = "suspended"; return Promise.resolve(); }
      createOscillator() { return { frequency: { setValueAtTime() {} }, connect() {}, disconnect() {}, start() {}, stop() {} }; }
      createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, disconnect() {} }; }
      createBuffer(_, length) { return { getChannelData: () => new Float32Array(length) }; }
      createBufferSource() { return { connect() {}, disconnect() {}, start() {}, stop() {} }; }
      createBiquadFilter() { return { frequency: { setValueAtTime() {} }, Q: { setValueAtTime() {} }, connect() {}, disconnect() {} }; }
    };
  });
  await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
  await expect(page.locator("#primary")).toBeEnabled();
  expect(await page.evaluate(() => window.audioContexts)).toBe(0);
  await page.locator("#primary").click();
  expect(await page.evaluate(() => window.audioContexts)).toBe(1);
  await expect(page.locator("#feature-notice")).not.toContainText("Ton nicht verfügbar");
  await page.locator("#pause").click();
  await page.locator("#settings").click();
  await page.locator("#volume").evaluate((input) => { input.value = "0.6"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.locator("#toggle-audio").click();
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
  expect(saved.formatVersion).toBe(4);
  expect(saved.settings).toMatchObject({ volume: 0.6, muted: true });
  await page.reload();
  await expect(page.locator("#primary")).toHaveText("Gespeicherte Partie fortsetzen");
  await page.locator("#primary").click();
  await page.locator("#pause").click();
  await page.locator("#settings").click();
  await expect(page.locator("#volume")).toHaveValue("0.6");
  await expect(page.locator("#toggle-audio")).toHaveText("Ton: aus");
});

for (const protocol of ["file", "http"]) test(`Audiomeldungen über ${protocol}: Quote, Zeitwarnung und keine Altklänge nach Unterbrechungen`, async ({ page }) => {
  await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
  const audioPack = structuredClone(pack);
  audioPack.levels = [{ ...audioPack.levels[0], width: 7, height: 5, timeLimit: 11, quota: 1,
    map: ["#######", "#@.*X.#", "#.....#", "#.....#", "#######"] }];
  await page.addInitScript((pack) => {
    window.Sturzstein = {};
    Object.defineProperty(window.Sturzstein, "packs", { get: () => [pack], set() {} });
  }, audioPack);
  await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
  await expect(page.locator("#primary")).toBeEnabled();
  await observeSimulation(page);
  await page.evaluate(() => {
    window.heard = [];
    const prototype = window.Sturzstein.Audio.AudioController.prototype;
    const play = prototype.play;
    prototype.play = function (event) {
      window.testAudio = this;
      window.heard.push(event);
      play.call(this, event);
    };
  });
  await page.locator("#primary").click();
  await page.keyboard.down("ArrowRight");
  await advanceTicks(page, 2);
  await page.keyboard.up("ArrowRight");
  expect(await page.evaluate(() => window.heard)).toEqual(["dig", "gem", "exit"]);
  expect(await page.evaluate(() => window.testAudio.unlocked)).toBe(true);
  await expect(page.locator("#feature-notice")).not.toContainText("Ton nicht verfügbar");
  await advanceTicks(page, 8);
  const heard = await page.evaluate(() => window.heard);
  expect(heard.at(-1)).toBe("warning");
  await page.keyboard.press("KeyP");
  expect(await page.evaluate(() => window.testAudio.voices.size)).toBe(0);
  await page.clock.runFor(5000);
  expect(await page.evaluate(() => window.heard)).toEqual(heard);
  await page.locator("#primary").click();
  await advanceTicks(page, 3);
  expect(await page.evaluate(() => window.heard)).toEqual(heard);
  await page.keyboard.down("KeyZ");
  await rewindTicks(page, 5);
  expect(await page.evaluate(() => window.heard)).toEqual(heard);
  expect(await page.evaluate(() => window.testAudio.voices.size)).toBe(0);
  await page.keyboard.up("KeyZ");
  await page.clock.runFor(16);
  await advanceTicks(page, 1);
  expect(await page.evaluate(() => window.heard)).toEqual(heard);
  await advanceTicks(page, 1);
  expect(await page.evaluate(() => window.heard)).toEqual([...heard, "warning"]);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  expect(await page.evaluate(() => window.testAudio.voices.size)).toBe(0);
  await page.clock.runFor(5000);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page.locator("#primary").click();
  await advanceTicks(page, 1);
  expect(await page.evaluate(() => window.heard)).toEqual([...heard, "warning"]);
  await page.keyboard.press("KeyR");
  await page.locator("#primary").click();
  expect(await page.evaluate(() => window.testAudio.voices.size)).toBe(0);
  await page.keyboard.down("ArrowRight");
  await advanceTicks(page, 3);
  await page.keyboard.up("ArrowRight");
  await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
  expect(await page.evaluate(() => window.heard.slice(-4))).toEqual(["dig", "gem", "exit", "win"]);
  await expect(page.locator("#feature-notice")).not.toContainText("Ton nicht verfügbar");
});

for (const protocol of ["file", "http"]) for (const stage of Tempo.stages) {
  test(`Spieltempo ${stage.label} über ${protocol}: Menübedienung, Tickdauer, Rückspulen und identischer Sieg`, async ({ page }) => {
    await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
    if (stage.id === "calm") await page.addInitScript(() => {
      window.tempoPad = { index: 0, connected: true, mapping: "standard", id: "Tempo-Test",
        axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
      Object.defineProperty(navigator, "getGamepads", { value: () => [window.tempoPad], configurable: true });
    });
    await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
    await expect(page.locator("#primary")).toBeEnabled();
    await page.locator("#settings").click();
    if (stage.id === "fast") {
      for (let i = 0; i < 3; i++) await page.locator("#cycle-tempo").click();
    } else if (stage.id === "normal") {
      for (let i = 0; i < 2; i++) {
        await page.keyboard.press("ArrowDown");
        await page.clock.runFor(32);
      }
      await expect(page.locator("#cycle-tempo")).toBeFocused();
      await page.keyboard.press("Enter");
    } else {
      async function press(index) {
        await page.evaluate((index) => {
          window.tempoPad.buttons = window.tempoPad.buttons.map((_, i) => ({ pressed: i === index, value: Number(i === index) }));
        }, index);
        await page.clock.runFor(32);
      }
      await press(-1);
      await press(13);
      await press(-1);
      await press(13);
      await expect(page.locator("#cycle-tempo")).toBeFocused();
      await press(-1);
      await press(0);
      await press(-1);
      await press(0);
      await press(-1);
    }
    await expect(page.locator("#cycle-tempo")).toContainText(`${stage.label} (${stage.tickMs} ms)`);
    await expect(page.locator("#tempo-status")).toContainText(`Bestwertklasse dieses Laufs: ${stage.label}`);
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
    expect(saved.settings.tempo).toBe(stage.id);
    expect(saved.session).toBeNull();
    await page.clock.runFor(5000);
    await page.reload();
    await expect(page.locator("#primary")).toBeEnabled();
    await expect(page.locator("#cycle-tempo")).toContainText(`${stage.label} (${stage.tickMs} ms)`);
    await observeSimulation(page);
    await page.evaluate(() => {
      const draw = window.Sturzstein.Renderer.prototype.draw;
      window.Sturzstein.Renderer.prototype.draw = function (...args) {
        window.tempoFrame = { id: this.tempo.id, alpha: args[2] };
        return draw.apply(this, args);
      };
    });
    await page.locator("#primary").click();
    await page.clock.runFor(stage.tickMs - 20);
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);
    await page.clock.runFor(40);
    expect(await page.evaluate(() => window.testState.tick)).toBe(1);
    expect(await page.evaluate(() => window.tempoFrame.id)).toBe(stage.id);
    expect(await page.evaluate(() => window.tempoFrame.alpha)).toBeLessThan(0.5);
    await page.keyboard.down("KeyZ");
    await rewindTicks(page, 1);
    await page.keyboard.up("KeyZ");
    await page.clock.runFor(16);
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);
    for (const block of solution.inputs) {
      const key = { right: "ArrowRight", down: "ArrowDown", left: "ArrowLeft", up: "ArrowUp" }[block.direction];
      if (key) await page.keyboard.down(key);
      await advanceTicks(page, block.ticks);
      if (key) await page.keyboard.up(key);
    }
    await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
    const won = await page.evaluate(() => window.testState);
    expect(won).toEqual(Replay.play(pack, solution).state);
    const bests = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).bests, storageKey);
    expect(bests).toHaveLength(1);
    expect(bests[0]).toMatchObject({ tempo: stage.id, usedRewind: true, ticks: won.tick, score: won.score });
    await expect(page.locator("#best-status")).toContainText(`Bestwerte · ${stage.label}`);
    expect(Replay.play(pack, await downloadReplay(page)).state).toEqual(won);
  });
}

for (const protocol of ["file", "http"]) test(`Tempowechsel über ${protocol}: Pause ohne Tickstau und langsamste Laufklasse übersteht Neuladen`, async ({ page }) => {
  const commands = solution.inputs.flatMap(({ ticks, ...input }) => Array.from({ length: ticks }, () => input));
  await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
  await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
  await expect(page.locator("#primary")).toBeEnabled();
  await observeSimulation(page);
  await page.locator("#primary").click();
  for (const command of commands.slice(0, 2)) {
    const key = { right: "ArrowRight", down: "ArrowDown", left: "ArrowLeft", up: "ArrowUp" }[command.direction];
    if (key) await page.keyboard.down(key);
    await advanceTicks(page, 1);
    if (key) await page.keyboard.up(key);
  }
  // Ein angebrochener Tick darf nach einem Wechsel nicht nachgeholt werden.
  await page.clock.runFor(48);
  await page.keyboard.press("KeyP");
  const before = await page.evaluate(() => window.testState);
  await page.locator("#settings").click();
  for (let i = 0; i < 3; i++) await page.locator("#cycle-tempo").click();
  await page.clock.runFor(5000);
  expect(await page.evaluate(() => window.testState)).toEqual(before);
  let saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
  expect(saved.settings.tempo).toBe("fast");
  expect(saved.session.tempo).toBe("calm");
  expect(saved.session.state).toEqual(before);
  await page.reload();
  await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
  await observeSimulation(page);
  await page.evaluate((state) => { window.testState = state; }, before);
  await page.locator("#primary").click();
  await page.clock.runFor(64);
  expect(await page.evaluate(() => window.testState)).toEqual(before);
  saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
  expect(saved.session.state).toEqual(before);
  await expect(page.locator("#tempo-status")).toContainText("Bestwertklasse dieses Laufs: Ruhig");
  for (const [index, block] of commands.slice(before.tick).entries()) {
    const key = { right: "ArrowRight", down: "ArrowDown", left: "ArrowLeft", up: "ArrowUp" }[block.direction];
    if (key) await page.keyboard.down(key);
    // Nach den 64 ms oben erst eine volle Tickgrenze abwarten, dann exakt weiter.
    if (index === 0) {
      await page.clock.runFor(48);
      expect(await page.evaluate(() => window.testState.tick)).toBe(before.tick + 1);
    } else await advanceTicks(page, 1);
    if (key) await page.keyboard.up(key);
  }
  await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
  expect(await page.evaluate(() => window.testState)).toEqual(Replay.play(pack, solution).state);
  saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
  expect(saved.bests).toHaveLength(1);
  expect(saved.bests[0]).toMatchObject({ tempo: "calm", usedRewind: false });
  await page.locator("#main-menu").click();
  await page.locator("#settings").click();
  for (let i = 0; i < 2; i++) await page.locator("#cycle-tempo").click();
  await expect(page.locator("#best-status")).toContainText("Bestwerte · Ruhig");
  await expect(page.locator("#best-status")).toContainText(`${saved.bests[0].score} Punkte`);
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).bests, storageKey)).toEqual(saved.bests);
});

for (const protocol of ["file", "http"]) test(`Gesamtablauf über ${protocol}: Neustart, Rückspulen, Fortsetzen und Packimport`, async ({ page }) => {
  await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
  await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
  await observeSimulation(page);
  await page.locator("#primary").click();
  await page.keyboard.down("ArrowRight");
  await advanceTicks(page, 3);
  await page.keyboard.up("ArrowRight");
  await page.keyboard.down("KeyZ");
  await rewindTicks(page, 2);
  await page.keyboard.up("KeyZ");
  await page.clock.runFor(16);
  expect(await page.evaluate(() => window.testState.tick)).toBe(1);
  await page.keyboard.press("KeyP");
  await expect(page.locator("#dialog-title")).toHaveText("Pause");
  const paused = await page.evaluate(() => window.testState);
  await page.reload();
  await expect(page.locator("#dialog-title")).toHaveText("Partie fortsetzen?");
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session.state, storageKey)).toEqual(paused);
  await observeSimulation(page);
  await page.locator("#primary").click();
  await advanceTicks(page, 1, paused.tick);
  expect(await page.evaluate(() => window.testState.tick)).toBe(2);
  await page.keyboard.press("KeyP");
  await page.locator("#manage-packs").click();
  await page.locator("#pack-file").setInputFiles(path.join(root, "examples/meine-hoehlen.json"));
  await expect(page.locator("#dialog-title")).toHaveText("Levelpack übernehmen?");
  await page.locator("#primary").click();
  await expect(page.locator("#dialog-title")).toHaveText("Levelauswahl");
  await expect(page.locator("#pack-list")).toContainText("Meine Höhlen");
});

async function endRun(page, protocol, status) {
  await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2030-01-01T00:00:01Z"));
  await page.goto(protocol === "file" ? pathToFileURL(path.join(root, "index.html")).href : origin);
  await observeSimulation(page);
  await page.locator("#primary").click();
  await advanceTicks(page, 1, 0);
  await page.evaluate((status) => {
    const simulation = window.Sturzstein.Simulation;
    const step = simulation.step;
    simulation.step = (state, input) => {
      step(state, input);
      if (state.tick === 2) {
        state.status = status;
        state.reason = "Ein fallender Fels hat dich getroffen.";
      }
      window.testState = structuredClone(state);
      return state;
    };
  }, status);
  await advanceTicks(page, 1);
  if (status === "lost") {
    await expect(page.locator("#overlay")).toBeHidden();
    await page.clock.runFor(900);
  }
}

async function visibleActions(page) {
  return page.locator("#overlay button:visible").evaluateAll((buttons) => buttons.map((button) => button.id));
}

for (const protocol of ["file", "http"]) {
  test(`Spielende über ${protocol}: Game Over bietet drei Einklick-Aktionen per Maus`, async ({ page }) => {
    await endRun(page, protocol, "lost");
    await expect(page.locator("#dialog-title")).toHaveText("Game Over");
    expect(await visibleActions(page)).toEqual(["primary", "main-menu", "replay-export"]);
    await expect(page.locator("#primary")).toHaveText("Nochmal versuchen");
    await expect(page.locator("#primary")).toBeFocused();
    await expect(page.locator("#main-menu")).toHaveText("Startmenü");
    const replay = await downloadReplay(page);
    expect(replay.levelId).toBe(pack.levels[0].id);
    await expect(page.locator("#dialog-title")).toHaveText("Game Over");
    await page.locator("#primary").click();
    await expect(page.locator("#overlay")).toBeHidden();
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);
    await page.keyboard.press("KeyP");
    await page.locator("#restart").click();
    await page.locator("#primary").click();
    await advanceTicks(page, 2);
    await page.clock.runFor(900);
    await page.locator("#main-menu").click();
    await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");
  });

  test(`Spielende über ${protocol}: Game Over per Tastatur und Zeit abgelaufen`, async ({ page }) => {
    await endRun(page, protocol, "lost");
    await page.keyboard.press("Enter");
    await expect(page.locator("#overlay")).toBeHidden();
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);
    await advanceTicks(page, 2);
    // Enter während der Todesanimation zeigt sofort den Dialog.
    await page.keyboard.press("Enter");
    await expect(page.locator("#dialog-title")).toHaveText("Game Over");
    await page.keyboard.press("ArrowDown");
    await page.clock.runFor(32);
    await expect(page.locator("#main-menu")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.clock.runFor(32);
    await expect(page.locator("#replay-export")).toBeFocused();
    await downloadReplay(page, () => page.keyboard.press("Enter"));
    await page.keyboard.press("ArrowDown");
    await page.clock.runFor(32);
    await expect(page.locator("#primary")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");
    await page.keyboard.press("Enter");
    await expect(page.locator("#overlay")).toBeHidden();
  });

  test(`Spielende über ${protocol}: Rückspulen nach dem Tod bleibt möglich`, async ({ page }) => {
    await endRun(page, protocol, "lost");
    await expect(page.locator("#dialog-title")).toHaveText("Game Over");
    await page.keyboard.down("KeyZ");
    await rewindTicks(page, 1);
    await expect(page.locator("#overlay")).toBeHidden();
    await page.keyboard.up("KeyZ");
    await page.clock.runFor(16);
    expect(await page.evaluate(() => window.testState.status)).toBe("playing");
  });

  test(`Spielende über ${protocol}: Siegdialog mit Nächste Höhle, Nochmal, Startmenü und Replay`, async ({ page }) => {
    await endRun(page, protocol, "won");
    await expect(page.locator("#dialog-title")).toHaveText("Ausgang erreicht!");
    expect(await visibleActions(page)).toEqual(["next-level", "primary", "main-menu", "replay-export"]);
    await expect(page.locator("#next-level")).toBeFocused();
    await expect(page.locator("#primary")).toHaveText("Nochmal");
    await downloadReplay(page);
    await page.locator("#primary").click();
    await expect(page.locator("#overlay")).toBeHidden();
    expect(await page.evaluate(() => window.testState.levelId)).toBe(pack.levels[0].id);
    await advanceTicks(page, 2);
    await expect(page.locator("#next-level")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#overlay")).toBeHidden();
    expect(await page.evaluate(() => window.testState.levelId)).toBe(pack.levels[1].id);
    await expect(page.locator("#level-name")).toContainText(pack.levels[1].name);
    await advanceTicks(page, 2);
    await page.locator("#main-menu").click();
    await expect(page.locator("#dialog-title")).toHaveText("Sturzstein");
  });

  for (const profile of ["standard", "competition-pro"]) test(`Spielende über ${protocol}: Game Over per Gamepad ${profile}`, async ({ page }) => {
    await page.addInitScript((profile) => {
      window.fakePad = { index: 0, connected: true, mapping: profile === "standard" ? "standard" : "",
        id: "USB 2A4K GamePad (Vendor: 040b Product: 6533)", axes: [0, 0],
        buttons: Array.from({ length: profile === "standard" ? 17 : 4 }, () => ({ pressed: false, value: 0 })) };
      Object.defineProperty(navigator, "getGamepads", { configurable: true, value: () => [window.fakePad] });
    }, profile);
    await endRun(page, protocol, "lost");
    const competition = profile === "competition-pro";
    async function hold(button, axis = [0, 0]) {
      await page.evaluate(({ button, axis }) => {
        window.fakePad.axes = axis;
        window.fakePad.buttons = window.fakePad.buttons.map((_, index) => ({
          pressed: index === button, value: Number(index === button) }));
      }, { button, axis });
      await page.clock.runFor(48);
    }
    const release = () => hold(-1);
    async function down() {
      if (competition) await hold(-1, [0, 1]);
      else await hold(13);
      await release();
    }
    await release();
    await expect(page.locator("#dialog-title")).toHaveText("Game Over");
    await down();
    await expect(page.locator("#main-menu")).toBeFocused();
    await down();
    await expect(page.locator("#replay-export")).toBeFocused();
    await downloadReplay(page, async () => { await hold(0); });
    await release();
    await down();
    await expect(page.locator("#primary")).toBeFocused();
    await hold(0);
    await expect(page.locator("#overlay")).toBeHidden();
    expect(await page.evaluate(() => window.testState.tick)).toBe(0);
  });
}
