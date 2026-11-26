// Bouwplan H1: Playwright voor de UI-rooktest. Gebruikt de Edge van Windows (geen browser downloaden).
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/ui",
  timeout: 30_000,
  use: {
    baseURL: "http://localhost:1420",
    channel: "msedge",
    locale: "nl-NL",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:1420",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
