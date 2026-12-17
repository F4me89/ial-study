// Starts the built server against an empty, temporary data directory for the end-to-end tests,
// with AI switched off so results do not depend on an API key. The directory is removed on exit.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

if (!existsSync("dist/server/index.js") || !existsSync("dist/client/index.html")) {
  console.error("Build the app first: npm run build");
  process.exit(1);
}

const dataDir = mkdtempSync(path.join(os.tmpdir(), "ial-e2e-"));
const child = spawn(process.execPath, ["dist/server/index.js"], {
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "production",
    DATA_DIR: dataDir,
    HOST: "127.0.0.1",
    PORT: process.env.E2E_PORT ?? "4310",
    ANTHROPIC_API_KEY: "",
    BACKUP_INTERVAL_HOURS: "0",
  },
});

const stop = () => child.kill("SIGTERM");
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
child.on("exit", (code) => {
  rmSync(dataDir, { recursive: true, force: true });
  process.exit(code ?? 0);
});
