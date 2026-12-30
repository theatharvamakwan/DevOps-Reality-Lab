import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig(base, {
  use: { baseURL: "http://localhost:3103" },
  webServer: {
    command: "node node_modules/next/dist/bin/next start --port 3103",
    url: "http://localhost:3103",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
