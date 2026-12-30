import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const origin = "http://127.0.0.1:3102";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--port", "3102"], {
  stdio: "inherit",
});

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error("Production server exited before becoming ready.");
    try {
      if ((await fetch(origin)).ok) { ready = true; break; }
    } catch { /* Server is starting. */ }
    await delay(500);
  }
  if (!ready) throw new Error("Production server did not become ready.");
  for (const [path, marker] of [
    ["/", "Learn DevOps by doing the work"],
    ["/missions", "Mission"],
    ["/simulations", "Production simulations"],
    ["/learning-paths", "Learning paths"],
    ["/simulations/rolling-release", "Release Without Downtime"],
  ]) {
    const response = await fetch(origin + path);
    const text = (await response.text()).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    if (!response.ok || !text.includes(marker)) {
      throw new Error(`Smoke check failed: ${path} (HTTP ${response.status})`);
    }
    console.log(`Passed ${path}`);
  }
} finally {
  server.kill();
}
