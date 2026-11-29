(function (root) {
  "use strict";
  const app = root.Sturzstein;

  function create(pack, level) {
    const state = app.Simulation.createState(pack, level.id);
    return {
      state,
      recorder: new app.Replay.Recorder(pack, level.id),
      history: new app.Rewind.RewindHistory(state),
      previous: structuredClone(state),
    };
  }

  function load(onStorageStatus) {
    let pack = app.Levels.validatePack(app.packs[0]);
    let level = pack.levels[0];
    let state = app.Simulation.createState(pack, level.id);
    let recorder;
    let history;
    const packs = app.packs.map((entry) => app.Levels.validatePack(entry));
    const saveStore = new app.Storage.SaveStore(() => window.localStorage, packs, onStorageStatus);
    if (saveStore.restored) {
      ({ pack, state, recorder } = saveStore.restored);
      level = pack.levels.find((entry) => entry.id === state.levelId);
      history = new app.Rewind.RewindHistory(state);
    }
    return { pack, level, state, recorder, history, saveStore, previous: structuredClone(state),
      runTempo: saveStore.restored?.tempo ?? saveStore.data.settings.tempo };
  }

  function step({ state, recorder, history, input, audio }) {
    const previous = structuredClone(state);
    const command = recorder.record(input.sample());
    const before = previous;
    app.Simulation.step(state, command);
    const audioEvents = [];
    if (state.collected > before.collected) audioEvents.push("gem");
    if (state.board.some((cell, index) => before.board[index].type === "earth" && cell.type === "empty")) audioEvents.push("dig");
    if (state.board.some((cell) => cell.type === "explosion" && !before.board.some((old) => old.id === cell.id))) audioEvents.push("explosion");
    if (state.board.filter((cell) => cell.type === "amoeba").length !== before.board.filter((cell) => cell.type === "amoeba").length) audioEvents.push("amoeba");
    const movedFallingObject = before.board.flatMap((cell, index) =>
      ["rock", "gem"].includes(cell.type) ? [{ id: cell.id, index }] : [])
      .find(({ id, index }) => {
        const destination = state.board.findIndex((cell) => cell.id === id);
        return destination >= 0 && destination !== index;
      });
    if (movedFallingObject) audioEvents.push(state.board.findIndex((cell) => cell.id === movedFallingObject.id) > movedFallingObject.index ? "fall" : "push");
    if (state.wallActivatedAt !== before.wallActivatedAt) audioEvents.push("wall");
    else if (state.board.some((cell, index) => cell.type === "magicWall" && cell.blockedAt !== before.board[index].blockedAt && cell.blockedAt !== null)) audioEvents.push("blocked");
    if (state.status === "won") audioEvents.push("win");
    else if (state.status === "lost") audioEvents.push("loss");
    for (const event of audioEvents) audio.play(event);
    history.push(state, command);
    return previous;
  }

  app.Session = Object.freeze({ create, load, step });
})(globalThis);
