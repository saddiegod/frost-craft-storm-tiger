import assert from "node:assert/strict";
import { test } from "node:test";
import { AudioEngine } from "../src/lib/music/audio-engine.ts";
import { loopTarget, peaks } from "../src/lib/music/timeline.ts";
import { moveQueueItem } from "../src/lib/store/queue.ts";

test("only the latest source receives the restored time and seeks stay within its real duration", () => {
  class FakeAudio extends EventTarget {
    readyState = 0;
    duration = NaN;
    currentTime = 0;
    setAttribute() {}
    load() { this.readyState = 0; this.duration = NaN; this.currentTime = 0; }
  }
  const element = new FakeAudio();
  globalThis.document = { createElement: () => element };
  try {
    const engine = new AudioEngine();
    engine.load(new Blob(["first"]), 85);
    engine.load(new Blob(["second"]), 15);
    assert.equal(engine.seek(2), undefined);
    element.readyState = 1;
    element.duration = 20;
    element.dispatchEvent(new Event("loadedmetadata"));
    assert.equal(element.currentTime, 15);
    assert.equal(engine.seek(90), 20);
    assert.equal(engine.seek(-1), 0);
    assert.equal(engine.seek(Infinity), undefined);
    element.duration = Infinity;
    assert.equal(engine.duration(), 0);
  } finally {
    URL.revokeObjectURL(element.src);
    delete globalThis.document;
  }
});

test("an aborted play promise from the previous source cannot emit an error", async () => {
  class FakeAudio extends EventTarget {
    paused = false;
    setAttribute() {}
    load() {}
    play() { return new Promise((_, reject) => { this.reject = reject; }); }
  }
  const audio = new FakeAudio();
  globalThis.document = { createElement: () => audio };
  const errors = [];
  try {
    const engine = new AudioEngine();
    engine.attach({ onError: (error) => errors.push(error) });
    engine.load(new Blob(["first"]));
    const first = engine.play();
    const oldURL = audio.src;
    engine.load(new Blob(["second"]));
    audio.reject(new Error("Aborted"));
    assert.equal(await first, false);
    assert.deepEqual(errors, []);
    await assert.rejects(fetch(oldURL));
  } finally {
    URL.revokeObjectURL(audio.src);
    delete globalThis.document;
  }
});

test("queue reorder preserves the selected occurrence when track IDs repeat", () => {
  assert.deepEqual(moveQueueItem(["a", "b", "a", "c"], 2, 0, 3), { queue: ["b", "a", "c", "a"], index: 1 });
  assert.equal(moveQueueItem(["a", "b"], 0, -1, 1), undefined);
  assert.equal(moveQueueItem(["a", "b"], 0, 1, 2), undefined);
});

test("the loop waits for B and waveform retains the absolute peak in each bin", () => {
  assert.equal(loopTarget({ start: 2, end: 5 }, 4.9), undefined);
  assert.equal(loopTarget({ start: 2, end: 5 }, 5), 2);
  assert.deepEqual(peaks(Float32Array.of(0, -.5, 1, 0), 2), [.5, 1]);
});
