import assert from "node:assert/strict";
import test from "node:test";
import {
  readStoredSession,
  writeStoredSession,
} from "../../src/services/resumeSession.ts";

function withStorage<T>(run: () => T) {
  const data = new Map<string, string>();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    },
    configurable: true,
  });
  try {
    return run();
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
}

test("resume token survives app reload and is removed on explicit leave", () => {
  withStorage(() => {
    assert.equal(readStoredSession(), null);
    writeStoredSession({ roomId: "wigilia", token: "secret" });
    assert.deepEqual(readStoredSession(), {
      roomId: "wigilia",
      token: "secret",
    });
    writeStoredSession(null);
    assert.equal(readStoredSession(), null);
  });
});
