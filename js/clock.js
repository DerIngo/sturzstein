(function (root) {
  "use strict";
  const Tempo = root.Sturzstein?.Tempo ?? require("./tempo.js");
  class FixedClock {
    constructor(step, onInterruption, tempo = Tempo.DEFAULT) {
      this.step = step;
      this.onInterruption = onInterruption;
      this.tempo = Tempo.get(tempo);
      this.reset(0);
    }
    setTempo(tempo, now) {
      this.tempo = Tempo.get(tempo);
      this.reset(now);
    }
    reset(now) {
      this.last = now;
      this.accumulator = 0;
    }
    frame(now, active) {
      if (!active) { this.reset(now); return 1; }
      const elapsed = now - this.last;
      this.last = now;
      if (elapsed < 0 || elapsed > this.tempo.interruptionMs) {
        this.accumulator = 0;
        this.onInterruption();
        return 1;
      }
      this.accumulator += elapsed;
      while (this.accumulator >= this.tempo.tickMs) {
        this.accumulator -= this.tempo.tickMs;
        this.step();
      }
      return this.accumulator / this.tempo.tickMs;
    }
  }
  (root.Sturzstein ??= {}).FixedClock = FixedClock;
  if (typeof module !== "undefined" && module.exports) module.exports = FixedClock;
})(globalThis);
