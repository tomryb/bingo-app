import { execFileSync } from "node:child_process";

const DEFAULT_PORTS = [
  "3000-3010",
  "3199",
  "4173-4179",
  "5173-5182",
  "5189-5195",
];
const DEV_PROCESS =
  /(?:concurrently|nodemon|tsx|vite)(?:\.js|\.mjs|\.cjs)?|npm-cli\.js|node_modules\\\.bin/i;

function parsePorts(specs) {
  const ports = new Set();
  for (const spec of specs.flatMap((value) => value.split(","))) {
    const match = /^(\d+)(?:-(\d+))?$/.exec(spec.trim());
    if (!match) throw new Error(`Invalid port or range: ${spec}`);
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end > 65535 || start > end)
      throw new Error(`Invalid port range: ${spec}`);
    for (let port = start; port <= end; port += 1) ports.add(port);
  }
  return [...ports];
}

function powershellJson(command) {
  const output = execFileSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `${command} | ConvertTo-Json -Compress`,
    ],
    { encoding: "utf8" },
  ).trim();
  if (!output) return [];
  const parsed = JSON.parse(output);
  return Array.isArray(parsed) ? parsed : [parsed];
}

if (process.platform !== "win32") {
  console.error("This command currently supports Windows.");
  process.exit(1);
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const requested = args.filter((argument) => argument !== "--dry-run");
const ports = parsePorts(requested.length > 0 ? requested : DEFAULT_PORTS);
const allProcesses = powershellJson(
  "Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name,CommandLine",
);
const processes = new Map(
  allProcesses.map((process) => [Number(process.ProcessId), process]),
);
const connections = powershellJson(
  `Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { @(${ports.join(
    ",",
  )}) -contains $_.LocalPort } | Select-Object LocalAddress,LocalPort,OwningProcess`,
);

if (connections.length === 0) {
  console.log(`No listeners found on ${ports.length} selected port(s).`);
  process.exit(0);
}

const targets = new Map();
for (const connection of connections) {
  let pid = Number(connection.OwningProcess);
  targets.set(pid, connection);
  let processInfo = processes.get(pid);
  while (processInfo?.ParentProcessId) {
    const parentId = Number(processInfo.ParentProcessId);
    const parent = processes.get(parentId);
    if (
      !parent ||
      !DEV_PROCESS.test(String(parent.CommandLine ?? "")) ||
      parentId === 0
    )
      break;
    targets.set(parentId, connection);
    processInfo = parent;
    pid = parentId;
  }
}

for (const [pid, connection] of targets) {
  const processInfo = processes.get(pid);
  console.log(
    `${dryRun ? "Would stop" : "Stopping"} PID ${pid} (${processInfo?.Name ?? "unknown"}) on port ${connection.LocalPort}`,
  );
}

if (!dryRun) {
  for (const pid of [...targets.keys()].sort((a, b) => b - a)) {
    try {
      execFileSync(
        "powershell.exe",
        [
          "-NoProfile",
          "-NonInteractive",
          "-Command",
          `Stop-Process -Id ${pid} -Force -ErrorAction Stop`,
        ],
        { stdio: "ignore" },
      );
    } catch {
      // The parent process may already have stopped its child.
    }
  }
}
