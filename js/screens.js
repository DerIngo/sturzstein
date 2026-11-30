(function (root) {
  "use strict";
  const app = root.Sturzstein;
  const get = (id) => document.getElementById(id);

  function menuButtons() {
    return [...get("overlay").querySelectorAll("button, input[type=range]")].filter((control) =>
      !control.hidden && !control.disabled && !control.closest("[hidden]"));
  }

  function updateProfile({ saveStore, pack, level, screen, next }) {
    if (!saveStore) return;
    get("level-name").textContent = `${pack.title} · ${String(pack.levels.findIndex((entry) => entry.id === level.id) + 1).padStart(2, "0")} · ${level.name}`;
    get("next-level").hidden = !next || !["start", "resume", "paused", "won"].includes(screen);
    get("next-level").textContent = next ? `Nächste Höhle: ${next.name}${screen === "won" ? "" : " …"}` : "Keine weitere Höhle freigeschaltet";
    get("input-hints").hidden = !saveStore.data.settings.showHints;
    get("toggle-hints").textContent = `Bedienhinweise: ${saveStore.data.settings.showHints ? "an" : "aus"}`;
    get("volume").value = String(saveStore.data.settings.volume);
    get("toggle-audio").textContent = `Ton: ${saveStore.data.settings.muted ? "aus" : "an"}`;
    const tempo = app.Tempo.get(saveStore.data.settings.tempo);
    get("cycle-tempo").textContent = `Spieltempo: ${tempo.label} (${tempo.tickMs} ms) · wechseln`;
    get("storage-reset").hidden = !saveStore.blocked || !["start", "resume", "paused"].includes(screen);
    const progress = saveStore.data.progress.filter((entry) => entry.packId === pack.id && pack.levels.some((level) => level.id === entry.levelId));
    get("progress-status").textContent = `Fortschritt: ${progress.filter((entry) => entry.solved).length} / ${pack.levels.length} gelöst · ${progress.filter((entry) => entry.unlocked).length} freigeschaltet.`;
    const best = (rewind) => {
      const entry = app.Storage.bestFor(saveStore.data, pack, level, rewind);
      return entry ? `${entry.score} Punkte (${app.Tempo.caveSeconds(entry.ticks).toFixed(1).replace(".", ",")} Höhlen-s)` : "noch keiner";
    };
    get("best-status").textContent = `Bestwerte · ${tempo.label} · Bestwert ohne Rückspulen: ${best(false)} · mit Rückspulen: ${best(true)}`;
  }

  function updateHud({ state, history, recorder, screen, tempo, runTempo }) {
    get("gems").textContent = `${state.collected} / ${state.quota}`;
    const seconds = Math.ceil(app.Tempo.caveSeconds(state.remainingTicks));
    get("time").textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    get("score").textContent = String(state.score);
    get("rewind-time").textContent = `${app.Tempo.caveSeconds(history?.availableTicks || 0).toFixed(1).replace(".", ",")} s`;
    get("tempo-status").textContent = `Spieltempo: ${app.Tempo.get(tempo).label} · Bestwertklasse dieses Laufs: ${app.Tempo.get(runTempo).label}. Zeitangaben: Höhlensekunden (10 Ticks).`;
    get("rewind-status").textContent = `${recorder?.replay.usedRewind ? "Mit Rückspulen" : "Ohne Rückspulen"} · Z/U oder Controller-Rückspultaste halten, auch nach einer Niederlage.`;
    get("status").textContent = state.status === "lost" ? state.reason
      : state.status === "won" ? `Ausgang erreicht · ${state.score} Punkte.`
      : screen === "rewinding"
      ? history.availableTicks ? "Rückspulen … Zum Weiterspielen loslassen." : "Anfang des verfügbaren Verlaufs erreicht. Zum Weiterspielen loslassen."
      : state.collected >= state.quota
      ? "Die Quote ist erfüllt. Der grün leuchtende Ausgang ist offen!"
      : `Noch ${state.quota - state.collected} Edelsteine bis zum offenen Ausgang.`;
  }

  function renderPacks(saveStore, onSelect, onRemove) {
    const list = get("pack-list");
    list.replaceChildren();
    for (const candidate of saveStore.packs) {
      const title = document.createElement("p");
      title.textContent = candidate.title + " · " + candidate.author;
      list.append(title);
      for (const entry of candidate.levels) {
        const unlocked = !saveStore.builtins.some((p) => p.id === candidate.id)
          || saveStore.data.progress.some((p) => p.packId === candidate.id && p.levelId === entry.id && p.unlocked);
        const button = document.createElement("button");
        const progress = saveStore.data.progress.find((p) => p.packId === candidate.id && p.levelId === entry.id);
        const builtin = saveStore.builtins.some((p) => p.id === candidate.id);
        button.textContent = entry.name + (builtin
          ? progress?.solved ? " · gelöst" : unlocked ? "" : " · gesperrt"
          : " · Lösbarkeit ungeprüft");
        button.disabled = !unlocked;
        button.addEventListener("click", () => onSelect(candidate, entry));
        list.append(button);
      }
      if (!saveStore.builtins.some((p) => p.id === candidate.id)) {
        const remove = document.createElement("button");
        remove.textContent = candidate.title + " entfernen …";
        remove.addEventListener("click", () => onRemove(candidate));
        list.append(remove);
      }
    }
  }

  function show(next, {
    message, input, clock, started, saveStore, state, level, recorder, history,
    confirmation, collectionAction, pendingPack, pendingLevel,
  }) {
    const overlay = get("overlay");
    const primary = get("primary");
    const secondary = get("secondary");
    overlay.querySelector(".panel").scrollTop = 0;
    input?.setContext(["playing", "rewinding"].includes(next) ? "play" : ["death", "lost", "gameover"].includes(next) ? "lost" : "menu",
      { preserveHeld: next === "rewinding" });
    overlay.hidden = ["playing", "rewinding", "death"].includes(next);
    get("pause").disabled = !["playing", "rewinding", "paused"].includes(next);
    get("pause").textContent = next === "paused" ? "Fortsetzen" : "Pause";
    get("restart").disabled = !["playing", "paused", "death", "lost", "gameover", "won"].includes(next);
    primary.disabled = next === "error" || next === "loading";
    primary.hidden = ["packs", "help", "settings"].includes(next);
    get("continue").hidden = next !== "start";
    get("continue").disabled = !(started || saveStore?.restored) || state?.status === "won";
    const menu = ["start", "resume", "paused"].includes(next);
    get("help").hidden = !menu;
    get("settings").hidden = !menu;
    get("main-menu").hidden = !["resume", "paused", "gameover", "won"].includes(next);
    get("help-content").hidden = next !== "help";
    get("level-help").textContent = level ? level.name + " · " + level.description : "";
    get("manage-packs").hidden = !menu;
    get("import-pack").hidden = next !== "packs";
    get("pack-list").hidden = next !== "packs";
    secondary.hidden = !["confirm", "resume", "packs", "help", "settings"].includes(next);
    secondary.textContent = next === "resume" ? "Neues Spiel …" : "Zurück";
    get("toggle-hints").hidden = next !== "settings";
    get("volume-control").hidden = next !== "settings";
    get("toggle-audio").hidden = next !== "settings";
    get("cycle-tempo").hidden = next !== "settings";
    get("replay-export").hidden = !["paused", "won", "lost", "gameover"].includes(next);
    get("replay-export").disabled = !recorder?.ticks;
    const dialogs = {
      start: ["Sturzstein", "Sammle Edelsteine und finde den Ausgang. Neues Spiel beginnt in der ersten Kampagnenhöhle. Über die Levelauswahl erreichst du freigeschaltete und eigene Höhlen.", "Neues Spiel"],
      help: ["Hilfe", "Mit oben/unten oder dem Mausrad scrollen. Zurück oder Esc schließt die Hilfe.", ""],
      settings: ["Einstellungen", "Spieltempo, Hinweise und Ton werden in diesem Browser gespeichert. Die Höhle pausiert hier. Bestwerte zählen zur langsamsten im Lauf gewählten Tempostufe. Ton beginnt erst nach deiner ersten Eingabe.", ""],
      resume: ["Partie fortsetzen?", state?.status === "lost"
        ? "Der gespeicherte Versuch war bereits beendet. Ohne gespeicherten Rückspulverlauf kannst du ihn nur neu starten oder als Replay exportieren."
        : "Dein letzter Zustand ist geladen. Zeit vergeht erst nach deiner Bestätigung. Der Rückspulverlauf beginnt hier neu.",
        state?.status === "lost" ? "Letzten Versuch anzeigen" : "Gespeicherte Partie fortsetzen"],
      paused: ["Pause", message || "Die Höhle wartet. Zeit und Physik sind angehalten.", "Fortsetzen"],
      packs: ["Levelauswahl", "Die Kampagne öffnet gelöste und die ersten drei ungelösten Höhlen. Zusatzhöhlen sind direkt zugänglich.", ""],
      confirm: confirmation === "collection"
        ? [collectionAction === "remove" ? "Levelpack entfernen?" : "Levelpack übernehmen?",
          collectionAction === "remove"
            ? `${pendingPack.title}: Pack, Fortschritt, Bestwerte und eine zugehörige gespeicherte Partie werden entfernt.`
            : `${pendingPack.title} · Autor ${pendingPack.author} · Revision ${pendingPack.revision}. ${pendingPack.source} · ${pendingPack.license}. Lösbarkeit ungeprüft. Eine gleiche Pack-ID wird ersetzt. Fortschritte und Partien geänderter Level werden verworfen.`,
          collectionAction === "remove" ? "Entfernen" : "Übernehmen"]
        : confirmation === "level"
        ? ["Höhle wechseln?", `${pendingLevel.name} · Schwierigkeit ${pendingLevel.difficulty}/5 · ${pendingLevel.quota} Edelsteine · ${pendingLevel.timeLimit} Höhlensekunden. ${pendingLevel.description} Eine vorhandene Partie wird ersetzt; Fortschritt und Bestwerte bleiben erhalten.`, "Höhle betreten"]
        : confirmation === "storage"
        ? ["Speicherdaten ersetzen?", "Vorhandene Browserdaten werden durch die Daten dieser Sitzung ersetzt. Beschädigte oder inkompatible Partien gehen verloren. Nicht lesbare Bestwerte und Einstellungen können nicht übernommen werden.", "Daten ersetzen"]
        : confirmation === "newgame"
        ? ["Neu beginnen?", "Die aktuelle Partie wird durch einen neuen Versuch in der ersten Kampagnenhöhle ersetzt. Fortschritt und Bestwerte bleiben erhalten.", "Neues Spiel"]
        : ["Neu beginnen?", "Die aktuelle Partie wird verworfen. Dieselbe Höhle startet mit voller Zeit neu.", "Neu starten"],
      won: ["Ausgang erreicht!", `Du hast die Höhle geschafft. ${state?.score || 0} Punkte – gut gemacht!`, "Nochmal"],
      gameover: ["Game Over", `${state?.reason || "Diese Runde ist vorbei."} ${history?.availableTicks
        ? "Z/U oder die Controller-Rückspultaste halten, um zurückzugehen."
        : "Kein Rückspulverlauf verfügbar."}`, "Nochmal versuchen"],
      error: ["Start nicht möglich", message, "Nicht verfügbar"],
    };
    if (dialogs[next]) {
      const [title, text, label] = dialogs[next];
      get("dialog-title").textContent = title;
      get("dialog-text").textContent = text;
      primary.textContent = label;
    }
    if (next === "playing" || next === "rewinding") {
      clock.reset(performance.now());
      get("board").focus();
    } else if (["confirm", "help", "settings"].includes(next)) {
      secondary.focus();
    } else if (next === "packs") {
      get("import-pack").focus();
    } else if (!overlay.hidden && !primary.disabled) {
      primary.focus();
    }
  }

  // Im Siegdialog steht „Nächste Höhle“ vor „Nochmal“ und erhält den Anfangsfokus.
  function arrangeEnding(screen) {
    const next = get("next-level");
    const buttons = get("primary").parentElement;
    if (screen === "won" && !next.hidden) {
      buttons.insertBefore(next, get("primary"));
      next.focus();
    } else if (next.nextElementSibling !== get("manage-packs")) {
      buttons.insertBefore(next, get("manage-packs"));
    }
  }

  app.Screens = Object.freeze({ menuButtons, arrangeEnding, updateProfile, updateHud, renderPacks, show });
})(globalThis);
