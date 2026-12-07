import test from "node:test";
import assert from "node:assert/strict";
import { radioPicks } from "../src/lib/music/radio.ts";
import { AudioEngine } from "../src/lib/music/audio-engine.ts";

const song = (id, changes = {}) => ({
  id, album: "Atlas", artist: "Noche", genre: "Ambient", playCount: 0,
  lastPlayedAt: null, favorite: false, ...changes,
});

test("radio respects exclusions, favors similarity and rotates recent plays", () => {
  const seed = song("seed");
  const tracks = [seed, song("manual"), song("recent", { lastPlayedAt: Date.now() }),
    song("different", { genre: "Rock", artist: "Otro", album: "Otro" }), song("similar")];
  assert.deepEqual(radioPicks(tracks, seed, ["manual"]).map((t) => t.id), ["similar", "different", "recent"]);
  assert.deepEqual(radioPicks([seed], seed).map((t) => t.id), ["seed"]);
  assert.deepEqual(radioPicks([seed], seed, ["seed"]), []);
});

test("the play request is distinct from actual playback and buffering", () => {
  class Audio extends EventTarget {
    paused = false;
    ended = false;
    readyState = 2;
    setAttribute() {}
  }
  const element = new Audio();
  const engine = new AudioEngine();
  const events = [];
  const original = globalThis.document;
  globalThis.document = { createElement: () => element };
  try {
    engine.attach({ onPlay: () => events.push("playing"), onWaiting: () => events.push("waiting") });
    element.dispatchEvent(new Event("play"));
    assert.deepEqual(events, []);
    element.dispatchEvent(new Event("waiting"));
    element.dispatchEvent(new Event("playing"));
    assert.deepEqual(events, ["waiting", "playing"]);
    element.paused = true;
    element.dispatchEvent(new Event("playing"));
    assert.deepEqual(events, ["waiting", "playing"]);
  } finally { globalThis.document = original; }
});
