(function (root) {
  "use strict";
  const app = root.Sturzstein;
  const get = (id) => document.getElementById(id);

  class SettingsController {
    constructor(saveStore, updateProfile, onTempo) {
      this.saveStore = saveStore;
      this.updateProfile = updateProfile;
      this.onTempo = onTempo;
      this.audio = new app.Audio.AudioController(() => {
        const Context = window.AudioContext || window.webkitAudioContext;
        return Context ? new Context() : null;
      }, {
        volume: saveStore.data.settings.volume,
        muted: saveStore.data.settings.muted,
        tempo: saveStore.data.settings.tempo,
        onStatus(message) {
          if (message) get("feature-notice").textContent = message;
        },
      });
    }

    toggleMuted() {
      this.saveStore.data.settings.muted = this.audio.toggleMuted();
      this.saveStore.persist();
      get("feature-notice").textContent = this.saveStore.data.settings.muted ? "Ton stummgeschaltet." : "Ton eingeschaltet.";
      this.updateProfile();
    }

    bind() {
      get("cycle-tempo").addEventListener("click", () => {
        const stages = app.Tempo.stages;
        const current = stages.findIndex((stage) => stage.id === this.saveStore.data.settings.tempo);
        const tempo = stages[(current + 1) % stages.length].id;
        this.saveStore.data.settings.tempo = tempo;
        this.audio.setTempo(tempo);
        this.onTempo(tempo);
        this.saveStore.persist();
        this.updateProfile();
      });
      get("toggle-hints").addEventListener("click", () => {
        this.saveStore.data.settings.showHints = !this.saveStore.data.settings.showHints;
        this.saveStore.persist();
        this.updateProfile();
      });
      get("volume").addEventListener("input", (event) => {
        this.saveStore.data.settings.volume = Number(event.target.value);
        this.audio.setVolume(this.saveStore.data.settings.volume);
        this.saveStore.persist();
      });
      get("toggle-audio").addEventListener("click", () => this.toggleMuted());
    }
  }

  app.SettingsController = SettingsController;
})(globalThis);
