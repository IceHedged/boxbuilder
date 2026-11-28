// Bouwplan H1: Playwright voor de UI-rooktest. Gebruikt de Edge van Windows (geen browser downloaden).
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/ui",
  timeout: 30_000,
  use: {
    baseURL: "http://localhost:4173",
    channel: "msedge",
    locale: "nl-NL",
    // Plan 0.7, 3.1: de Boxbuilder-tests starten direct in Boxbuilder (keuze onthouden); tests/ui/start.spec.ts test het startvenster.
    storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "boxbuilder" }] }] },
    // Zoals op de CI-runner: geen grafische kaart (software-rendering).
    launchOptions: { args: ["--disable-gpu"] },
  },
  // Plan 0.7, 3.4: de snelheidstest draait als laatste en alleen (zie tests/ui/stab-snelheid.spec.ts).
  projects: [
    { name: "ui", testIgnore: /snelheid\.spec\.ts$/ },
    { name: "snelheid", testMatch: /snelheid\.spec\.ts$/, dependencies: ["ui"], fullyParallel: false },
  ],
  // De gebouwde app (zoals in de .msi), niet de ontwikkelserver: die herlaadt de pagina bij de eerste keer.
  webServer: {
    command: "npm run build && npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
