import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import type { TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { io, type Socket } from "socket.io-client";
import { poolVersion } from "../../src/shared/textPools.ts";
import type { BoardSize, RoomInfo } from "../../src/types/bingo.ts";
import type { RoomSettings } from "../../src/types/occasion.ts";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../../src/types/socket.ts";

export type TestSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
export type EventPayload<K extends keyof ServerToClientEvents> = Parameters<
  ServerToClientEvents[K]
>[0];

// The author's own pool keeps the board-size limits the older tests rely on.
export const TEST_SETTINGS: RoomSettings = {
  occasion: "christmas",
  source: "custom",
};
export const TEST_VERSION = poolVersion(TEST_SETTINGS);

export function nextEvent<K extends keyof ServerToClientEvents>(
  socket: TestSocket,
  event: K,
  matches: (value: EventPayload<K>) => boolean = () => true,
  timeoutMs = 5000,
) {
  return new Promise<EventPayload<K>>((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.offAny(onEvent);
      reject(new Error(`Timed out waiting for ${event}`));
    }, timeoutMs);
    function onEvent(received: string, value: EventPayload<K>) {
      if (received !== event) return;
      if (!matches(value)) return;
      clearTimeout(timer);
      socket.offAny(onEvent);
      resolve(value);
    }
    socket.onAny(onEvent);
  });
}

async function unusedPort() {
  const listener = createServer();
  listener.listen(0, "127.0.0.1");
  await once(listener, "listening");
  const address = listener.address();
  assert.ok(address && typeof address !== "string");
  const { port } = address;
  await new Promise<void>((resolve, reject) =>
    listener.close((error) => (error ? reject(error) : resolve())),
  );
  return port;
}

export async function startServer(
  t: TestContext,
  env: Record<string, string> = {},
) {
  const port = await unusedPort();
  const child = spawn(process.execPath, ["--import", "tsx", "index.ts"], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { ...process.env, ...env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const clients: TestSocket[] = [];
  const warnings: string[] = [];
  child.stderr.on("data", (chunk) => warnings.push(String(chunk)));
  t.after(async () => {
    for (const client of clients) client.disconnect();
    if (child.exitCode === null) {
      const exited = once(child, "exit");
      child.kill();
      await exited;
    }
  });
  await new Promise<void>((resolve, reject) => {
    let output = "";
    const timer = setTimeout(
      () => reject(new Error(`Server startup timeout: ${output}`)),
      8000,
    );
    child.stdout.on("data", (chunk) => {
      output += chunk;
      if (output.includes("Socket server running")) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.stderr.on("data", (chunk) => {
      output += chunk;
    });
    child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited (${code}): ${output}`));
    });
  });

  async function connect(options: { reconnection?: boolean } = {}) {
    const client: TestSocket = io(`http://127.0.0.1:${port}`, {
      autoConnect: false,
      reconnection: options.reconnection ?? false,
    });
    clients.push(client);
    const connected = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error("Connection timed out")),
        5000,
      );
      client.once("connect", () => {
        clearTimeout(timer);
        resolve();
      });
      client.once("connect_error", (error) => {
        clearTimeout(timer);
        reject(error);
      });
    });
    client.connect();
    await connected;
    return client;
  }
  return Object.assign(connect, { warnings });
}

export async function join(
  client: TestSocket,
  roomId: string,
  user: string,
  size: BoardSize = 3,
  joinRequestId?: string,
  settings: RoomSettings = TEST_SETTINGS,
) {
  const assigned = nextEvent(client, "join-accepted");
  client.emit("join-room", {
    roomId,
    user,
    size,
    ...settings,
    textsVersion: poolVersion(settings),
    ...(joinRequestId === undefined ? {} : { joinRequestId }),
  });
  return assigned;
}

// Engine.IO wraps this Socket.IO EVENT packet; intentionally bypass static types.
export function emitRaw(client: TestSocket, event: string, ...args: unknown[]) {
  client.io.engine.write(`2${JSON.stringify([event, ...args])}`);
}

// Simulates a lost network: the transport closes without a client-side disconnect.
export function dropConnection(client: TestSocket) {
  return new Promise<void>((resolve) => {
    client.once("disconnect", () => resolve());
    client.io.engine.close();
  });
}

// An ACK is an ordering barrier: earlier messages on this connection were processed.
export function sync(client: TestSocket, roomId: string) {
  return new Promise<RoomInfo>((resolve, reject) => {
    client
      .timeout(3000)
      .emit("watch-room", { roomId }, (error, value) =>
        error ? reject(error) : resolve(value),
      );
  });
}

export function roomInfo(
  roomId: string,
  size: BoardSize | null,
  settings: RoomSettings = TEST_SETTINGS,
): RoomInfo {
  return {
    roomId,
    size,
    settings:
      size === null
        ? null
        : { ...settings, textsVersion: poolVersion(settings) },
  };
}

export function observe(client: TestSocket) {
  const marks: EventPayload<"mark">[] = [];
  const summaries: EventPayload<"round-ended">[] = [];
  client.on("mark", (value) => marks.push(value));
  client.on("round-ended", (value) => summaries.push(value));
  return { marks, summaries };
}
