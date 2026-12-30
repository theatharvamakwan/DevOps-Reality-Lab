import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.e2e.ts",
  use: {
    baseURL: "http://localhost:3101",
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: process.env.E2E_EXTERNAL_SERVER ? undefined : {
    command: "node node_modules/next/dist/bin/next dev --port 3101",
    url: "http://localhost:3101",
    env: { NEXT_E2E: "1" },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
