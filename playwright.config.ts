// Bouwplan H1: Playwright voor de UI-rooktest. Gebruikt de Edge van Windows (geen browser downloaden).
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/ui",
  timeout: 30_000,
  use: {
    baseURL: "http://localhost:4173",
    channel: "msedge",
    locale: "nl-NL",
  },
  // De gebouwde app (zoals in de .msi), niet de ontwikkelserver: die herlaadt de pagina bij de eerste keer.
  webServer: {
    command: "npm run build && npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
