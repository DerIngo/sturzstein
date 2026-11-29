(function (root) {
  "use strict";
  const Tempo = root.Sturzstein?.Tempo ?? require("./tempo.js");
  class AudioController {
    constructor(createContext, { volume = 0.35, muted = false, tempo = Tempo.DEFAULT, onStatus = () => {} } = {}) {
      this.createContext = createContext;
      this.onStatus = onStatus;
      this.volume = volume;
      this.muted = muted;
      this.context = null;
      this.unlocked = false;
      this.voices = new Set();
      this.tempo = Tempo.get(tempo);
    }
    setTempo(tempo) {
      this.silence();
      this.tempo = Tempo.get(tempo);
    }
    async unlock() {
      if (this.unlocked && this.context?.state === "running") return true;
      try {
        if (!this.context) this.context = this.createContext?.() ?? null;
        if (!this.context) throw new Error("Web Audio wird von diesem Browser nicht unterstützt.");
        if (this.context.state === "suspended") await this.context.resume();
        this.unlocked = this.context.state === "running";
        if (!this.unlocked) throw new Error("Der Browser hat die Audioausgabe noch nicht freigegeben.");
        this.onStatus("");
        return true;
      } catch (error) {
        this.onStatus(`Ton nicht verfügbar: ${error.message}`);
        return false;
      }
    }
    setVolume(value) {
      this.volume = Number.isFinite(Number(value)) ? Math.max(0, Math.min(1, Number(value))) : this.volume;
    }
    setMuted(value) {
      this.muted = Boolean(value);
      if (this.muted) this.silence();
    }
    toggleMuted() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(event) {
      if (!this.unlocked || this.muted || this.volume <= 0 || !this.context || this.context.state !== "running") return;
      try {
        const tones = {
          dig: [180, 0.55, "triangle"],
          gem: [760, 1.3, "sine"],
          push: [110, 0.9, "square"],
          fall: [250, 0.75, "triangle"],
          explosion: [68, 2.4, "sawtooth"],
          amoeba: [330, 1.1, "sine"],
          wall: [510, 1.2, "triangle"],
          blocked: [145, 0.8, "square"],
          win: [880, 3, "sine"],
          loss: [95, 3, "triangle"],
        };
        const [frequency, ticks, type] = tones[event] ?? [];
        if (!frequency || this.voices.size >= 4) return;
        const duration = ticks * this.tempo.tickMs / 1000;
        const now = this.context.currentTime;
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(Math.max(0.0001, this.volume * 0.08), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        oscillator.connect(gain);
        gain.connect(this.context.destination);
        const voice = { oscillator, gain, timer: setTimeout(() => this.stopVoice(voice), duration * 1000 + this.tempo.audioTailMs) };
        this.voices.add(voice);
        oscillator.onended = () => this.stopVoice(voice);
        oscillator.start(now);
        oscillator.stop(now + duration);
      } catch (error) {
        this.onStatus(`Ton nicht verfügbar: ${error.message}`);
      }
    }
    stopVoice(voice) {
      if (!this.voices.delete(voice)) return;
      clearTimeout(voice.timer);
      try {
        voice.oscillator.disconnect();
        voice.gain.disconnect();
      } catch {}
    }
    silence() {
      for (const voice of this.voices) {
        try { voice.oscillator.stop(); } catch {}
        this.stopVoice(voice);
      }
    }
    suspend() {
      this.silence();
      if (this.context?.state === "running") this.context.suspend().catch(() => {});
    }
    close() {
      this.silence();
      this.context?.close?.()?.catch?.(() => {});
      this.context = null;
      this.unlocked = false;
    }
  }
  const api = Object.freeze({ AudioController });
  (root.Sturzstein ??= {}).Audio = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
