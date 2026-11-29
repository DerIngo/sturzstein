(function (root) {
  "use strict";
  const DEFAULT = "fast";
  const LEGACY = "fast";
  const CAVE_TICKS_PER_SECOND = 10;
  const stages = Object.freeze([
    ["fast", "Schnell", 100],
    ["normal", "Normal", 130],
    ["calm", "Ruhig", 160],
  ].map(([id, label, tickMs]) => Object.freeze({
    id, label, tickMs,
    interruptionMs: tickMs * 2.5,
    poseMs: tickMs * 3.2,
    cameraMs: tickMs * 2.4,
    explosionMs: tickMs * 2.2,
    deathMs: tickMs * 8.5,
    audioTailMs: tickMs * 0.4,
  })));
  function get(id = DEFAULT) {
    const stage = stages.find((stage) => stage.id === id);
    if (!stage) throw new Error(`Unbekanntes Spieltempo: ${String(id)}`);
    return stage;
  }
  function slowest(first, second) {
    return get(first).tickMs >= get(second).tickMs ? first : second;
  }
  const caveSeconds = (ticks) => ticks / CAVE_TICKS_PER_SECOND;
  // Menübedienung bleibt absichtlich unabhängig von der Spielgeschwindigkeit.
  const menu = Object.freeze({ delayMs: 350, repeatMs: 150 });
  const api = Object.freeze({ DEFAULT, LEGACY, CAVE_TICKS_PER_SECOND, stages, get, slowest, caveSeconds, menu });
  (root.Sturzstein ??= {}).Tempo = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
