(function (root) {
  "use strict";
  const Tempo = root.Sturzstein?.Tempo ?? require("./tempo.js");
  // Dauern in Tickanteilen, Pegel relativ zum gemeinsamen Ausgangspegel.
  const sounds = Object.freeze({
    dig: { priority: 0, level: 0.3, type: "triangle", notes: [190, 110], noteTicks: 0.3, filter: ["lowpass", 700] },
    gem: { priority: 1, level: 0.6, type: "sine", notes: [780, 1170], noteTicks: 0.55 },
    push: { priority: 1, level: 0.45, type: "square", notes: [95, 120], noteTicks: 0.45, filter: ["lowpass", 420] },
    fall: { priority: 0, level: 0.2, type: "triangle", notes: [220, 160], noteTicks: 0.3 },
    impact: { priority: 2, level: 0.7, type: "triangle", notes: [100, 55], noteTicks: 0.6, noise: 0.6, filter: ["lowpass", 900] },
    explosion: { priority: 3, level: 1, type: "sawtooth", notes: [80, 45, 28], noteTicks: 0.8, noise: 0.85, filter: ["lowpass", 1400] },
    amoeba: { priority: 0, level: 0.3, type: "sine", notes: [280, 390, 310], noteTicks: 0.4, filter: ["lowpass", 900] },
    wall: { priority: 1, level: 0.5, type: "triangle", notes: [460, 690, 920], noteTicks: 0.45, filter: ["bandpass", 850] },
    blocked: { priority: 0, level: 0.25, type: "square", notes: [150, 125], noteTicks: 0.35, filter: ["lowpass", 500] },
    exit: { priority: 2, level: 0.75, type: "sine", notes: [440, 660, 880], noteTicks: 0.65 },
    warning: { priority: 2, level: 0.5, type: "sine", notes: [1040], noteTicks: 0.6 },
    win: { priority: 4, level: 0.9, type: "sine", notes: [523, 659, 784, 1047], noteTicks: 1 },
    loss: { priority: 4, level: 0.85, type: "triangle", notes: [330, 247, 165, 82], noteTicks: 1 },
  });

  function eventsForStep(before, after, emitted = [], command = {}) {
    if (before.status !== "playing" || after.tick !== before.tick + 1) return [];
    const events = new Set();
    const offsets = { left: -1, right: 1, up: -before.width, down: before.width };
    const target = before.playerIndex + offsets[command.direction];
    if (before.board[target]?.type === "earth" && after.board[target]?.type !== "earth") events.add("dig");
    if (after.collected > before.collected) events.add("gem");
    const mapping = { push: "push", rockFall: "fall", gemFall: "fall", explosion: "explosion",
      amoebaGrowth: "amoeba", amoebaToRocks: "amoeba", amoebaToGems: "amoeba", magicWallConversion: "wall" };
    for (const { type } of emitted) if (mapping[type]) events.add(mapping[type]);
    if (after.wallActivatedAt !== before.wallActivatedAt) events.add("wall");
    for (let index = 0; index < after.board.length; index++) {
      const cell = after.board[index];
      const old = before.board[index];
      if (cell.type === "rock" && !cell.falling && old.id === cell.id && old.falling) events.add("impact");
      if (cell.type === "magicWall" && cell.blockedAt !== null && cell.blockedAt !== old.blockedAt) events.add("blocked");
    }
    if (after.status === "lost" && after.board[before.playerIndex]?.type === "rock") events.add("impact");
    if (before.collected < before.quota && after.collected >= after.quota) events.add("exit");
    if (after.status === "won") events.add("win");
    else if (after.status === "lost") events.add("loss");
    const seconds = Math.ceil(Tempo.caveSeconds(after.remainingTicks));
    if (after.status === "playing" && before.remainingTicks - after.remainingTicks === 1 &&
        seconds >= 1 && seconds <= 10 && seconds < Math.ceil(Tempo.caveSeconds(before.remainingTicks))) events.add("warning");
    return [...events];
  }

  class AudioController {
    constructor(createContext, { volume = 0.35, muted = false, tempo = Tempo.DEFAULT, onStatus = () => {} } = {}) {
      this.createContext = createContext;
      this.onStatus = onStatus;
      this.volume = volume;
      this.muted = muted;
      this.context = null;
      this.master = null;
      this.noise = null;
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
        if (!this.master) {
          this.master = this.context.createGain();
          this.master.connect(this.context.destination);
          this.setVolume(this.volume);
        }
        if (!this.noise) {
          this.noise = this.context.createBuffer(1, Math.ceil(this.context.sampleRate * 0.5), this.context.sampleRate);
          const samples = this.noise.getChannelData(0);
          let seed = 0x53545552;
          for (let index = 0; index < samples.length; index++) {
            seed ^= seed << 13;
            seed ^= seed >>> 17;
            seed ^= seed << 5;
            samples[index] = (seed >>> 0) / 0x80000000 - 1;
          }
        }
        this.onStatus("");
        return true;
      } catch (error) {
        this.unlocked = false;
        this.onStatus(`Ton nicht verfügbar: ${error.message}`);
        return false;
      }
    }
    setVolume(value) {
      this.volume = Number.isFinite(Number(value)) ? Math.max(0, Math.min(1, Number(value))) : this.volume;
      this.master?.gain.setValueAtTime(this.volume * 0.18, this.context.currentTime);
      if (this.volume === 0) this.silence();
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
      const sound = sounds[event];
      if (!sound) return;
      if (this.voices.size >= 4) {
        const lowest = [...this.voices].reduce((first, next) => next.priority < first.priority ? next : first);
        if (lowest.priority >= sound.priority) return;
        this.stopVoice(lowest);
      }
      const voice = { event, priority: sound.priority, sources: [], nodes: [] };
      this.voices.add(voice);
      try {
        const now = this.context.currentTime;
        const noteDuration = sound.noteTicks * this.tempo.tickMs / 1000;
        const duration = sound.notes.length * noteDuration;
        let output = this.master;
        if (sound.filter) {
          const filter = this.context.createBiquadFilter();
          voice.nodes.push(filter);
          filter.type = sound.filter[0];
          filter.frequency.setValueAtTime(sound.filter[1], now);
          filter.Q.setValueAtTime(0.7, now);
          filter.connect(output);
          output = filter;
        }
        const envelope = (peak, notes) => {
          const gain = this.context.createGain();
          voice.nodes.push(gain);
          gain.connect(output);
          for (let index = 0; index < notes; index++) {
            const start = now + index * noteDuration;
            const length = notes === 1 ? duration : noteDuration;
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.linearRampToValueAtTime(peak, start + length * 0.08);
            gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * 0.4), start + length * 0.35);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
          }
          return gain;
        };
        const oscillator = this.context.createOscillator();
        voice.sources.push(oscillator);
        oscillator.type = sound.type;
        for (const [index, frequency] of sound.notes.entries()) oscillator.frequency.setValueAtTime(frequency, now + index * noteDuration);
        oscillator.connect(envelope(sound.level * (sound.noise ? 1 - sound.noise : 1), sound.notes.length));
        if (sound.noise) {
          const source = this.context.createBufferSource();
          voice.sources.push(source);
          source.buffer = this.noise;
          source.loop = true;
          source.connect(envelope(sound.level * sound.noise, 1));
        }
        let ended = 0;
        for (const source of voice.sources) {
          source.onended = () => { if (++ended === voice.sources.length) this.stopVoice(voice); };
          source.start(now);
          source.stop(now + duration);
        }
        voice.timer = setTimeout(() => this.stopVoice(voice), duration * 1000 + this.tempo.audioTailMs);
      } catch (error) {
        this.stopVoice(voice);
        this.onStatus(`Ton nicht verfügbar: ${error.message}`);
      }
    }
    stopVoice(voice) {
      if (!this.voices.delete(voice)) return;
      clearTimeout(voice.timer);
      for (const source of voice.sources) {
        source.onended = null;
        try { source.stop(); } catch {}
        try { source.disconnect(); } catch {}
      }
      for (const node of voice.nodes) {
        try { node.disconnect(); } catch {}
      }
    }
    silence() {
      for (const voice of this.voices) this.stopVoice(voice);
    }
    suspend() {
      this.silence();
      if (this.context?.state === "running") this.context.suspend().catch(() => {});
    }
    close() {
      this.silence();
      this.master?.disconnect();
      this.context?.close?.()?.catch?.(() => {});
      this.context = null;
      this.master = null;
      this.noise = null;
      this.unlocked = false;
    }
  }
  const api = Object.freeze({ AudioController, eventsForStep });
  (root.Sturzstein ??= {}).Audio = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
