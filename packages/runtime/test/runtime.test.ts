import test from "node:test";
import assert from "node:assert/strict";
import {
  backoffDelay,
  createCachedAsyncFunction,
  debounce,
  err,
  fromPromise,
  fromThrowable,
  isErr,
  isOk,
  MemoryCache,
  ok,
  randomCode,
  sha256Hex,
  withBackoff,
} from "../src/index.ts";

test("debounce exposes cancellation, pending state, and synchronous flushing", () => {
  const calls: string[] = [];
  const fn = debounce((value: string) => {
    calls.push(value);
    return value.toUpperCase();
  }, 1000);
  fn("first");
  fn("latest");
  assert.equal(fn.pending(), true);
  assert.equal(fn.flush(), "LATEST");
  assert.deepEqual(calls, ["latest"]);
  assert.equal(fn.pending(), false);
  fn("cancelled");
  fn.cancel();
  assert.equal(fn.pending(), false);
});

test("backoff is deterministic with injected randomness and sleep", async () => {
  assert.equal(backoffDelay(2, { baseDelayMs: 100, jitter: 0, random: () => 0 }), 400);
  const delays: number[] = [];
  let calls = 0;
  const value = await withBackoff(
    async () => {
      calls += 1;
      if (calls < 3) throw new Error("retry");
      return "done";
    },
    {
      baseDelayMs: 100,
      jitter: 0,
      sleep: async (delay) => {
        delays.push(delay);
      },
    },
  );
  assert.equal(value, "done");
  assert.deepEqual(delays, [100, 200]);
});

test("Result helpers capture synchronous and asynchronous failures", async () => {
  assert.deepEqual(ok(3), { ok: true, value: 3 });
  assert.deepEqual(err("bad"), { ok: false, error: "bad" });
  assert.equal(isOk(fromThrowable(() => JSON.parse('{"ok":true}'))), true);
  const failed = fromThrowable(
    () => {
      throw new Error("bad");
    },
    (error) => (error instanceof Error ? error.message : "unknown"),
  );
  assert.equal(isErr(failed), true);
  assert.deepEqual(failed, { ok: false, error: "bad" });
  assert.deepEqual(await fromPromise(Promise.resolve(4)), { ok: true, value: 4 });
});

test("SHA-256 and async caching are deterministic and deduplicate in-flight work", async () => {
  assert.equal(await sha256Hex("hello"), "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");
  let calls = 0;
  const cached = createCachedAsyncFunction(
    async (value: string) => {
      calls += 1;
      return value.toUpperCase();
    },
    {
      cache: new MemoryCache<string>(),
      key: async (value) => sha256Hex(value),
    },
  );
  assert.deepEqual(await Promise.all([cached("hello"), cached("hello")]), ["HELLO", "HELLO"]);
  assert.equal(await cached("hello"), "HELLO");
  assert.equal(calls, 1);
});

test("random codes support deterministic injected entropy", () => {
  const code = randomCode(6, { randomBytes: (length) => Uint8Array.from({ length }, (_, index) => index) });
  assert.equal(code, "234567");
});
