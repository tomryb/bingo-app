import http from "node:http";
import cors from "cors";
import express from "express";
import { Server } from "socket.io";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../src/types/socket";
import { registerGameSockets } from "./gameSocket";
import { DEFAULT_RESUME_GRACE_MS } from "./presence";

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: { origin: "*" },
});
const envGrace = Number.parseInt(process.env.RESUME_GRACE_MS ?? "", 10);
registerGameSockets(io, {
  resumeGraceMs:
    Number.isFinite(envGrace) && envGrace >= 0
      ? envGrace
      : DEFAULT_RESUME_GRACE_MS,
});

const DEFAULT_PORT = 3001;
const envPort = Number.parseInt(process.env.PORT ?? "", 10);
const port = Number.isFinite(envPort) ? envPort : DEFAULT_PORT;

server.listen(port, () => {
  console.log(`Socket server running on :${port}`);
});
