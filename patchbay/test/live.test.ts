// The browser's live-update stream. A connection that drops while the server restarts hands over an empty
// or cut frame; that must never throw in the page.
import assert from "node:assert/strict";
import test from "node:test";
import { subscribe } from "../web/api.js";

type Frame = { data?: string };

class FakeSource {
  static last: FakeSource;
  url: string;
  listeners = new Map<string, (message: Frame) => void>();
  constructor(url: string) {
    this.url = url;
    FakeSource.last = this;
  }
  addEventListener(name: string, handler: (message: Frame) => void) {
    this.listeners.set(name, handler);
  }
  emit(name: string, data?: string) {
    this.listeners.get(name)?.({ data });
  }
}

test("a live-update frame that arrives empty or cut in half is dropped, and the page goes on", () => {
  const real = globalThis.EventSource;
  globalThis.EventSource = FakeSource as unknown as typeof EventSource;
  try {
    const seen: unknown[] = [];
    subscribe({ change: (payload: unknown) => seen.push(payload) }, { episode: "ep02" });
    assert.equal(FakeSource.last.url, "/api/events?episode=ep02");
    assert.doesNotThrow(() => FakeSource.last.emit("change"));
    assert.doesNotThrow(() => FakeSource.last.emit("change", ""));
    assert.doesNotThrow(() => FakeSource.last.emit("change", '{"type":"cha'));
    assert.deepEqual(seen, [], "nothing broken reaches the page");
    FakeSource.last.emit("change", '{"type":"change","episode_id":"ep02"}');
    assert.deepEqual(seen, [{ type: "change", episode_id: "ep02" }], "and the next whole frame does");
  } finally {
    globalThis.EventSource = real;
  }
});
