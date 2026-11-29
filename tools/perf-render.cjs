"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, firefox } = require("@playwright/test");
const Levels = require("../js/levels.js");
const fixture = Levels.validatePack(require("../tests/fixtures/grosse-hoehle.json"));
const root = path.resolve(__dirname, "..");

function syntheticPack() {
  const map = Array.from({ length: 128 }, (_, y) => Array.from({ length: 128 }, (_, x) => {
    if (!x || !y || x === 127 || y === 127) return "#";
    if (y < 4) return ".";
    return y % 4 === 0 ? (x % 2 ? "O" : "*") : y % 4 === 3 ? "." : " ";
  }).join(""));
  map[2] = map[2].slice(0, 2) + "@" + map[2].slice(3);
  map[126] = map[126].slice(0, 126) + "X#";
  return Levels.validatePack({ ...fixture, id: "sturzstein-messkarte", title: "128×128-Messkarte",
    levels: [{ ...fixture.levels[0], id: "messkarte", width: 128, height: 128, map }] });
}

async function measure(page, pack) {
  return page.evaluate(async (pack) => {
    const { Renderer, Simulation, Rewind, Replay, Storage, Tempo } = window.Sturzstein;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "width:1080px;height:576px;display:block";
    document.body.replaceChildren(canvas);
    const image = new Image();
    image.src = "assets/tiles.png";
    await image.decode();
    const renderer = new Renderer(canvas, image);
    const stats = (samples) => {
      const sorted = samples.toSorted((a, b) => a - b);
      const ms = (value) => Number(value.toFixed(3));
      return { samples: sorted.length, median: ms(sorted[Math.floor(sorted.length / 2)]),
        p95: ms(sorted[Math.ceil(sorted.length * 0.95) - 1]), max: ms(sorted.at(-1)) };
    };
    const inputAt = (tick) => {
      const horizontal = pack.levels[0].width - 4;
      const vertical = pack.levels[0].height - 4;
      const phase = tick % (2 * (horizontal + vertical));
      return { direction: phase < horizontal ? "right" : phase < horizontal + vertical ? "down"
        : phase < 2 * horizontal + vertical ? "left" : "up", grab: false };
    };
    const fresh = () => Simulation.createState(pack, pack.levels[0].id);
    const render = [];
    for (let block = -1; block < 5; block++) {
      const state = fresh();
      let previous = structuredClone(state);
      renderer.reset(state);
      const samples = [];
      for (let frame = 0; frame < 240; frame++) {
        if (frame % 6 === 0) {
          previous = structuredClone(state);
          Simulation.step(state, inputAt(state.tick));
        }
        const start = performance.now();
        renderer.draw(state, previous, (frame % 6) / 6, 1000 / 60);
        samples.push(performance.now() - start);
      }
      if (block >= 0) render.push(stats(samples));
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    const rewind = [];
    const load = [];
    let payloadBytes;
    let checkpoints;
    for (let block = -1; block < 3; block++) {
      let state = fresh();
      const recorder = new Replay.Recorder(pack, state.levelId);
      const history = new Rewind.RewindHistory(state);
      for (let tick = 0; tick < 130; tick++) {
        const input = recorder.record(inputAt(tick));
        Simulation.step(state, input);
        history.push(state, input);
      }
      if (state.tick !== 130 || state.status !== "playing") throw new Error("130 aktive Vorwärtsticks erwartet.");
      const profile = JSON.stringify({ formatVersion: 4, settings: { showHints: true, volume: 0.35,
        muted: true, tempo: Tempo.DEFAULT }, progress: [], bests: [], importedPacks: [pack],
        session: { state, replay: recorder.replay, tempo: Tempo.DEFAULT } });
      payloadBytes = profile.length * 2;
      checkpoints = history.checkpoints.length;
      const rewindSamples = [];
      for (let step = 0; step < 100; step++) {
        const start = performance.now();
        state = history.back();
        rewindSamples.push(performance.now() - start);
        if (!state) throw new Error("100 Rückschritte erwartet.");
      }
      if (state.tick !== 30) throw new Error("Rückspulen muss Tick 30 wiederherstellen.");
      const loadSamples = [];
      localStorage.setItem(Storage.KEY, profile);
      for (let attempt = 0; attempt < 20; attempt++) {
        const start = performance.now();
        const store = new Storage.SaveStore(() => localStorage, [], () => {});
        if (!store.restored || store.restored.state.tick !== 130) throw new Error(store.message);
        new Rewind.RewindHistory(store.restored.state);
        structuredClone(store.restored.state);
        loadSamples.push(performance.now() - start);
      }
      localStorage.removeItem(Storage.KEY);
      if (block >= 0) {
        rewind.push(stats(rewindSamples));
        load.push(stats(loadSamples));
      }
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    return { level: `${pack.id}/${pack.levels[0].id}`, size: [pack.levels[0].width, pack.levels[0].height],
      canvas: [canvas.width, canvas.height], tile: renderer.scale * 16,
      render, rewind, load, payloadBytes, checkpoints };
  }, pack);
}

async function main() {
  const report = { environment: { node: process.version, os: `${os.platform()} ${os.release()}`,
    cpu: os.cpus()[0].model, dpr: 1, canvas: "1080×576", blocks: "5×240 Zeichenaufrufe, 3×100 Rückschritte, 3×20 Ladevorgänge",
    method: "Je ein Aufwärmblock; sechs Bilder/Tick; Zeichenzeit ohne Simulation; Laden aus LocalStorage einschließlich Profil-/Pack-/Zustandsprüfung, Verlauf und Vorherkopie (warmer Browserspeicher, keine Navigation)." }, browsers: {} };
  for (const [name, type] of Object.entries({ chromium, firefox })) {
    const browser = await type.launch({ headless: true });
    try {
      const page = await browser.newPage({ viewport: { width: 1080, height: 576 }, deviceScaleFactor: 1 });
      await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
      await page.goto(pathToFileURL(path.join(root, "index.html")).href);
      await page.waitForFunction(() => !document.getElementById("primary").disabled);
      const alternate = process.argv.find((arg) => arg.startsWith("--renderer="))?.slice(11);
      if (alternate) await page.addScriptTag({ path: path.resolve(alternate) });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      let cdp;
      if (name === "chromium" && process.argv.includes("--profile")) {
        cdp = await page.context().newCDPSession(page);
        await cdp.send("Profiler.enable");
        await cdp.send("Profiler.start");
      }
      const measurements = [];
      for (const pack of [syntheticPack(), fixture]) measurements.push(await measure(page, pack));
      const screenshot = process.argv.find((arg) => arg.startsWith("--screenshot="))?.slice(13);
      if (name === "chromium" && screenshot) await page.screenshot({ path: path.resolve(screenshot) });
      let profile;
      if (cdp) {
        const { profile: cpu } = await cdp.send("Profiler.stop");
        const nodes = new Map(cpu.nodes.map((node) => [node.id, node.callFrame]));
        const totals = new Map();
        cpu.samples.forEach((id, i) => {
          const frame = nodes.get(id);
          const key = `${frame.functionName || "(anonym)"} ${frame.url.split("/").at(-1)}:${frame.lineNumber + 1}`;
          totals.set(key, (totals.get(key) || 0) + cpu.timeDeltas[i]);
        });
        profile = [...totals].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([name, us]) => ({ name, selfMs: us / 1000 }));
      }
      if (errors.length) throw new Error(errors.join("\n"));
      report.browsers[name] = { version: browser.version(), measurements, ...(profile ? { profile } : {}) };
    } finally { await browser.close(); }
  }
  const json = JSON.stringify(report, null, 2);
  const output = process.argv.find((arg) => arg.startsWith("--output="))?.slice(9);
  if (output) fs.writeFileSync(path.resolve(output), json + "\n");
  console.log(json);
  if (report.browsers.chromium.measurements.some((result) => result.render.some((block) => block.p95 >= 1000 / 60))) {
    process.exitCode = 1;
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
