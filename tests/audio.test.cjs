"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { AudioController } = require("../js/audio.js");

function context() {
  const calls = [];
  return {
    calls, state: "running", currentTime: 0, destination: {},
    createOscillator() {
      return { frequency: { setValueAtTime() {} }, connect() {}, disconnect() { calls.push("disconnect"); },
        start() { calls.push("start"); }, stop() { calls.push("stop"); } };
    },
    createGain() {
      return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, disconnect() { calls.push("disconnect"); } };
    },
    resume() { this.state = "running"; return Promise.resolve(); },
    suspend() { this.state = "suspended"; return Promise.resolve(); },
    close() { this.state = "closed"; return Promise.resolve(); },
  };
}

test("WebAudio erzeugt erst nach Freigabe eigene Töne, ist begrenzt und lässt sich sofort stillsetzen", async () => {
  const fake = context();
  const player = new AudioController(() => fake);
  player.play("gem");
  assert.deepEqual(fake.calls, []);
  assert.equal(await player.unlock(), true);
  player.play("gem");
  player.play("dig");
  player.play("explosion");
  player.play("win");
  player.play("loss");
  assert.equal(player.voices.size, 4);
  player.silence();
  assert.equal(player.voices.size, 0);
  assert.ok(fake.calls.filter((call) => call === "stop").length >= 4);
  assert.equal(fake.calls.filter((call) => call === "disconnect").length, 8);
  player.play("gem");
  assert.equal(player.voices.size, 1);
  player.setMuted(true);
  assert.equal(player.voices.size, 0);
  player.play("gem");
  assert.equal(player.voices.size, 0);
  player.setMuted(false);
  player.setVolume(0);
  player.play("gem");
  assert.equal(player.voices.size, 0);
  player.close();
});

test("fehlendes oder blockiertes Audio meldet die Einschränkung statt den Spielablauf zu beenden", async () => {
  const messages = [];
  const unavailable = new AudioController(() => null, { onStatus: (message) => messages.push(message) });
  assert.equal(await unavailable.unlock(), false);
  assert.match(messages.at(-1), /nicht unterstützt/);
  const blocked = new AudioController(() => ({ state: "suspended", resume: () => Promise.reject(new Error("gesperrt")) }),
    { onStatus: (message) => messages.push(message) });
  assert.equal(await blocked.unlock(), false);
  assert.match(messages.at(-1), /gesperrt/);
});
