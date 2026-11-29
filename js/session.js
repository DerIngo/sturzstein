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
    const emitted = [];
    app.Simulation.step(state, command, (event) => emitted.push(event));
    for (const event of app.Audio.eventsForStep(previous, state, emitted, command)) audio.play(event);
    history.push(state, command);
    return previous;
  }

  app.Session = Object.freeze({ create, load, step });
})(globalThis);
