(function () {
  "use strict";
  const get = (id) => document.getElementById(id);
  const canvas = get("board");
  const overlay = get("overlay");
  const primary = get("primary");
  const secondary = get("secondary");
  const replayExport = get("replay-export");
  const nextLevel = get("next-level");
  const storageReset = get("storage-reset");
  const status = get("status");
  const app = globalThis.Sturzstein;
  let state;
  let previous;
  let renderer;
  let clock;
  let input;
  let pack;
  let level;
  let screen = "loading";
  let beforeConfirm = "playing";
  let lastFrame = 0;
  let focused = true;
  let recorder;
  let history;
  let saveStore;
  let audio;
  let settings;
  let runTempo;
  let started = false;
  let confirmation = "restart";
  let pendingLevel = null;
  let pendingPack = null;
  let collectionAction = null;
  let collectionReturn = "start";
  let viewReturn = "start";
  let viewFocus = null;
  let viewGeneration = 0;
  let confirmationFocus = null;
  let deathDeadline = null;

  function menuButtons() {
    return app.Screens.menuButtons();
  }
  function nextPlayableLevel() {
    const current = pack.levels.findIndex((entry) => entry.id === level.id);
    for (let offset = 1; offset < pack.levels.length; offset++) {
      const candidate = pack.levels[(current + offset) % pack.levels.length];
      if (!saveStore.builtins.some((p) => p.id === pack.id) || saveStore.data.progress.some((entry) => entry.packId === pack.id && entry.levelId === candidate.id && entry.unlocked)) return candidate;
    }
    return null;
  }
  function updateProfile() {
    app.Screens.updateProfile({ saveStore, pack, level, screen, next: saveStore ? nextPlayableLevel() : null });
  }
  function saveCurrent() {
    if (!started || !saveStore || !recorder) return;
    saveStore.capture(pack, state, recorder, runTempo);
    updateProfile();
  }

  function show(next, message = "") {
    if (next === "lost") next = "gameover";
    if (next === "confirm") confirmationFocus = document.activeElement;
    screen = next;
    deathDeadline = next === "death" ? performance.now() + app.Tempo.get(saveStore.data.settings.tempo).deathMs : null;
    viewGeneration++;
    app.Screens.show(next, {
      message, input, clock, started, saveStore, state, level, recorder, history,
      confirmation, collectionAction, pendingPack, pendingLevel,
    });
    if (state) updateHud();
    updateProfile();
    app.Screens.arrangeEnding(next);
    if (["paused", "lost", "gameover", "confirm", "rewinding", "help", "settings", "packs", "start"].includes(next)) audio?.silence();
    if (["playing", "paused", "death", "lost", "won", "gameover", "confirm"].includes(next)) saveCurrent();
  }
  function updateHud() {
    app.Screens.updateHud({ state, history, recorder, screen, tempo: saveStore.data.settings.tempo, runTempo });
  }
  function restart() {
    audio?.silence();
    ({ state, recorder, history, previous } = app.Session.create(pack, level));
    runTempo = saveStore.data.settings.tempo;
    started = true;
    get("feature-notice").textContent = "";
    renderer.reset(state);
    show("playing");
  }
  function newGame() {
    pendingPack = saveStore.packs[0];
    pendingLevel = pendingPack.levels[0];
    if ((started || saveStore.restored) && state.status === "playing") {
      beforeConfirm = screen;
      confirmation = "newgame";
      show("confirm");
    } else {
      pack = pendingPack;
      level = pendingLevel;
      restart();
    }
  }
  function returnFromView() {
    show(viewReturn);
    if (viewFocus && !viewFocus.hidden) viewFocus.focus();
  }
  function cancelConfirmation() {
    show(beforeConfirm);
    if (confirmationFocus?.isConnected && confirmationFocus.closest("#overlay")
      && !confirmationFocus.closest("[hidden]") && !confirmationFocus.disabled) confirmationFocus.focus();
  }
  function confirm() {
    if (screen === "death") {
      show("gameover");
      return;
    }
    if (screen === "start") {
      newGame();
      return;
    }
    if (screen === "confirm" && confirmation === "collection") {
      try {
        // Die angehaltene Partie wurde bereits beim Öffnen der Verwaltung gesichert.
        const activeAffected = pendingPack.id === pack.id;
        const persisted = collectionAction === "remove"
          ? saveStore.removePack(pendingPack.id) : saveStore.importPack(pendingPack);
        if (activeAffected) {
          const updated = saveStore.packs.find((p) => p.id === pack.id);
          const compatible = updated && app.Packs.compatible(level, updated.levels.find((l) => l.id === level.id));
          if (compatible) {
            pack = updated;
            level = pack.levels.find((l) => l.id === level.id);
          } else {
            pack = saveStore.packs[0];
            level = pack.levels[0];
            state = app.Simulation.createState(pack, level.id);
            previous = structuredClone(state);
            started = false;
            recorder = null;
            history = null;
            runTempo = saveStore.data.settings.tempo;
            renderer.reset(state);
            collectionReturn = "start";
          }
        }
        renderPacks();
        show("packs");
        get("dialog-text").textContent = persisted ? "Sammlung lokal gespeichert."
          : "Änderung nur temporär nutzbar. Der bisherige Speicher bleibt erhalten. " + saveStore.message;
      } catch (error) {
        show("packs");
        get("dialog-text").textContent = error.message;
      }
      return;
    }
    if (screen === "resume") {
      started = true;
      show(state.status === "playing" ? "playing" : state.status === "lost" ? "gameover" : state.status);
      return;
    }
    if (screen === "confirm" && confirmation === "storage") {
      if (saveStore.reset()) saveCurrent();
      show(beforeConfirm);
      return;
    }
    if (screen === "confirm" && ["level", "newgame"].includes(confirmation)) {
      if (pendingPack) pack = pendingPack;
      level = pendingLevel;
    }
    if (["start", "won", "gameover", "confirm"].includes(screen)) restart();
    else if (screen === "paused") show("playing");
  }
  function command(action, direction) {
    if (["loading", "error"].includes(screen)) return;
    if (action !== "navigate") audio?.unlock();
    if (action === "navigate" && screen === "help" && ["up", "down"].includes(direction)) {
      overlay.querySelector(".panel").scrollBy({ top: direction === "down" ? 100 : -100 });
      return;
    }
    if (action === "navigate" && !overlay.hidden) {
      const buttons = menuButtons();
      const index = buttons.indexOf(document.activeElement);
      const step = direction === "up" || direction === "left" ? -1 : 1;
      buttons[(index + step + buttons.length) % buttons.length]?.focus();
      return;
    }
    if (action === "confirm") {
      if (!overlay.hidden && menuButtons().includes(document.activeElement) && document.activeElement.matches("button")) document.activeElement.click();
      else if (!["packs", "help", "settings"].includes(screen)) confirm();
      return;
    }
    if (action === "rewind") {
      if (["playing", "death", "lost", "gameover"].includes(screen)) {
        get("feature-notice").textContent = "";
        show("rewinding");
      }
      return;
    }
    if (action === "mute") {
      settings.toggleMuted();
      return;
    }
    if (action === "restart" && ["playing", "paused"].includes(screen)) {
      beforeConfirm = screen;
      confirmation = "restart";
      show("confirm");
    } else if (action === "restart" && ["won", "death", "lost", "gameover"].includes(screen)) {
      restart();
    } else if (action === "escape" && ["help", "settings"].includes(screen)) {
      returnFromView();
    } else if (action === "escape" && screen === "packs") {
      show(collectionReturn);
    } else if (action === "escape" && screen === "confirm") {
      cancelConfirmation();
    } else if (action === "escape" && ["won", "lost", "gameover"].includes(screen)) {
      show("start");
    } else if (["escape", "pause"].includes(action)) {
      if (screen === "playing" || screen === "rewinding") show(state.status === "playing" ? "paused" : state.status);
      else if (screen === "paused") show("playing");
    }
  }
  function fail(error) {
    console.error(error);
    show("error", error.message);
    status.textContent = `Fehler: ${error.message}`;
  }
  function frame(now) {
    try {
      if (focused && !document.hidden) input.update(performance.now());
      if (screen === "death" && performance.now() >= deathDeadline) show("gameover");
      if (screen === "rewinding" && !input.rewinding()) show(state.status === "playing" ? "playing" : state.status === "lost" ? "gameover" : state.status);
      // Gleiche Zeitquelle wie reset(): Firefox kann ältere rAF-Zeitstempel liefern.
      const alpha = clock.frame(performance.now(), screen === "playing" || screen === "rewinding");
      renderer.draw(state, previous, screen === "playing" ? alpha : 1, now - lastFrame);
      lastFrame = now;
    } catch (error) {
      fail(error);
      return;
    }
    requestAnimationFrame(frame);
  }
  function pauseForInterruption() {
    audio?.suspend();
    if (screen === "playing" || screen === "rewinding") {
      show(state.status === "playing" ? "paused" : state.status === "lost" ? "gameover" : state.status,
        "Das Spiel wurde wegen einer Unterbrechung pausiert. Setze bewusst fort.");
    }
    input?.suspend();
  }
  window.addEventListener("blur", () => { focused = false; pauseForInterruption(); });
  window.addEventListener("focus", () => { focused = true; });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseForInterruption(); });
  window.addEventListener("pagehide", saveCurrent);
  primary.addEventListener("click", confirm);
  document.addEventListener("pointerdown", () => audio?.unlock(), { passive: true });
  secondary.addEventListener("click", () => {
    if (screen === "resume") newGame();
    else if (["help", "settings"].includes(screen)) returnFromView();
    else if (screen === "confirm") cancelConfirmation();
    else show(screen === "packs" ? collectionReturn : beforeConfirm);
  });
  nextLevel.addEventListener("click", () => {
    if (screen === "won") {
      const upcoming = nextPlayableLevel();
      if (!upcoming) throw new Error("Keine weitere freigeschaltete Höhle verfügbar.");
      level = upcoming;
      restart();
      return;
    }
    pendingPack = pack;
    pendingLevel = nextPlayableLevel();
    if (!pendingLevel) throw new Error("Keine weitere freigeschaltete Höhle verfügbar.");
    beforeConfirm = screen;
    confirmation = "level";
    show("confirm");
  });
  storageReset.addEventListener("click", () => {
    beforeConfirm = screen;
    confirmation = "storage";
    show("confirm");
  });
  replayExport.addEventListener("click", () => {
    try {
      const text = app.Replay.stringifyReplay(recorder.replay);
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const link = document.createElement("a");
      try {
        link.href = url;
        link.download = `${pack.id}--${level.id}.replay.json`;
        document.body.append(link);
        link.click();
        get("feature-notice").textContent = "Replay-Download angefordert. Nur ein Verlauf bis zum Sieg gilt als Lösungsnachweis.";
      } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error) {
      console.error("Replay-Export fehlgeschlagen:", error);
      get("feature-notice").textContent = `Replay konnte nicht exportiert werden: ${error.message}`;
    }
  });
  get("pause").addEventListener("click", () => command("pause"));
  get("restart").addEventListener("click", () => command("restart"));
  overlay.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || primary.disabled) return;
    event.preventDefault();
    const buttons = menuButtons();
    const index = buttons.indexOf(document.activeElement);
    buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
  });

  function collectionConfirm(action, candidate) {
    pendingPack = candidate;
    collectionAction = action;
    beforeConfirm = "packs";
    confirmation = "collection";
    show("confirm");
  }
  function renderPacks() {
    app.Screens.renderPacks(saveStore, (candidate, entry) => {
      pendingPack = candidate;
      pendingLevel = entry;
      beforeConfirm = "packs";
      confirmation = "level";
      show("confirm");
    }, (candidate) => collectionConfirm("remove", candidate));
  }
  get("continue").addEventListener("click", () => {
    started = true;
    show(state.status === "playing" ? "playing" : state.status === "lost" ? "gameover" : state.status);
  });
  get("main-menu").addEventListener("click", () => {
    saveCurrent();
    show("start");
  });
  for (const name of ["help", "settings"]) {
    get(name).addEventListener("click", () => {
      viewReturn = screen;
      viewFocus = get(name);
      saveCurrent();
      show(name);
    });
  }
  get("manage-packs").addEventListener("click", () => {
    collectionReturn = screen;
    saveCurrent();
    renderPacks();
    show("packs");
  });
  get("import-pack").addEventListener("click", () => get("pack-file").click());
  get("pack-file").addEventListener("change", async () => {
    const file = get("pack-file").files[0];
    get("pack-file").value = "";
    if (!file) return;
    const generation = ++viewGeneration;
    try {
      if (file.size > app.Levels.limits.bytes) throw new Error(file.name + ": Datei überschreitet 1 MiB.");
      const candidate = app.Levels.parsePack(await file.text(), file.name);
      if (screen !== "packs" || generation !== viewGeneration) return;
      if (saveStore.builtins.some((p) => p.id === candidate.id)) throw new Error(file.name + ": Integriertes Pack ist geschützt.");
      const previous = saveStore.packs.find((p) => p.id === candidate.id);
      if (previous) app.Packs.replacement(previous, candidate);
      app.Packs.validateCollection([...saveStore.packs.filter((p) => !saveStore.builtins.some((b) => b.id === p.id) && p.id !== candidate.id), candidate], saveStore.builtins);
      collectionConfirm("import", candidate);
    } catch (error) {
      if (screen === "packs" && generation === viewGeneration) {
        get("dialog-text").textContent = file.name + ": " + error.message;
      }
    }
  });

  async function boot() {
    ({ pack, level, state, recorder, history, saveStore, previous, runTempo } = app.Session.load(
      (message) => { get("storage-status").textContent = message; }));
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error("Eigene Sprites konnten nicht geladen werden: assets/tiles.png"));
      image.src = "assets/tiles.png";
    });
    renderer = new app.Renderer(canvas, image, saveStore.data.settings.tempo);
    settings = new app.SettingsController(saveStore, updateProfile, (tempo) => {
      clock.setTempo(tempo, performance.now());
      input.clear();
      renderer.setTempo(tempo);
      renderer.reset(state);
      previous = structuredClone(state);
      if (!recorder) runTempo = tempo;
      else if (state.status !== "won") runTempo = app.Tempo.slowest(runTempo, tempo);
      if (saveStore.data.session) saveStore.data.session.tempo = runTempo;
      saveCurrent();
      updateHud();
    });
    settings.bind();
    audio = settings.audio;
    input = new app.InputManager(window, navigator, {
      onCommand: command,
      onDevice(device, profile) {
        get("input-hints").textContent = device === "gamepad"
          ? profile === "competition-pro"
            ? "Competition Pro: Joystick bewegen · Links groß + Richtung graben · Rechts klein Pause · Links klein Neustart · Links groß bestätigen · Rechts groß im Spiel / nach Niederlage halten: Rückspulen; sonst zurück"
            : "Gamepad: Steuerkreuz / linker Stick bewegen · A + Richtung graben · Start Pause · Y Neustart · A bestätigen · B im Spiel / nach Niederlage halten: Rückspulen; sonst zurück"
          : `${device === "mouse" ? "Maus: Menüs anklicken. " : ""}Tastatur: Pfeile / WASD bewegen · Leertaste / Umschalt + Richtung graben · Z/U halten: Rückspulen · Esc / P Pause · R Neustart · Enter bestätigen`;
        get("help-controls").textContent = get("input-hints").textContent;
      },
      onStatus(message) { get("gamepad-status").textContent = message; },
      onDisconnect() {
        if (screen === "playing" || screen === "rewinding") {
          show(state.status === "playing" ? "paused" : state.status === "lost" ? "gameover" : state.status,
            "Der aktive Controller wurde getrennt. Verbinde ihn erneut oder nutze die Tastatur.");
        }
      },
    });
    clock = new app.FixedClock(() => {
      if (screen === "rewinding") {
        const restored = history.back();
        if (restored) {
          state = restored;
          recorder.truncate(state.tick);
          previous = structuredClone(state);
          renderer.reset(state);
          updateHud();
          if (state.tick % app.Tempo.CAVE_TICKS_PER_SECOND === 0) saveCurrent();
        }
        return;
      }
      if (screen !== "playing") return;
      previous = app.Session.step({ state, recorder, history, input, audio });
      updateHud();
      if (state.status === "lost") show("death");
      else if (state.status !== "playing") show(state.status);
      else if (state.tick % app.Tempo.CAVE_TICKS_PER_SECOND === 0) saveCurrent();
    }, pauseForInterruption, saveStore.data.settings.tempo);
    show(saveStore.restored ? "resume" : "start");
    requestAnimationFrame(frame);
  }
  boot().catch(fail);
})();
