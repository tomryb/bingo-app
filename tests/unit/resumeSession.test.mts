import assert from "node:assert/strict";
import test from "node:test";
import {
  readStoredSession,
  writeStoredSession,
} from "../../src/services/resumeSession.ts";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

function withStorage<T>(storage: unknown, run: () => T): T {
  const original = Object.getOwnPropertyDescriptor(
    globalThis,
    "sessionStorage",
  );
  Object.defineProperty(globalThis, "sessionStorage", {
    value: storage,
    configurable: true,
  });
  try {
    return run();
  } finally {
    if (original) Object.defineProperty(globalThis, "sessionStorage", original);
    else Reflect.deleteProperty(globalThis, "sessionStorage");
  }
}

test("a stored session round-trips and can be forgotten", () => {
  const storage = fakeStorage();
  withStorage(storage, () => {
    assert.equal(readStoredSession(), null);
    writeStoredSession({ roomId: "room", token: "secret" });
    assert.deepEqual(readStoredSession(), { roomId: "room", token: "secret" });
    writeStoredSession(null);
    assert.equal(readStoredSession(), null);
    assert.equal(storage.data.size, 0);
  });
});

test("malformed stored sessions are discarded", (t) => {
  t.mock.method(console, "warn", () => {});
  for (const raw of ["not json", "42", "null", '{"roomId":1,"token":"t"}']) {
    const storage = fakeStorage({ "bingo:session": raw });
    withStorage(storage, () => {
      assert.equal(readStoredSession(), null);
    });
  }
  const storage = fakeStorage({ "bingo:session": '{"roomId":1}' });
  withStorage(storage, () => {
    readStoredSession();
    assert.equal(storage.data.has("bingo:session"), false);
  });
});

test("unavailable storage never throws", () => {
  const broken = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
    removeItem: () => {
      throw new Error("blocked");
    },
  };
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    withStorage(broken, () => {
      assert.equal(readStoredSession(), null);
      assert.doesNotThrow(() =>
        writeStoredSession({ roomId: "room", token: "secret" }),
      );
      assert.doesNotThrow(() => writeStoredSession(null));
    });
  } finally {
    console.warn = originalWarn;
  }
});
