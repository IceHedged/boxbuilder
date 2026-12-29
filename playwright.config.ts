// Bouwplan H1: Playwright voor de UI-rooktest. Gebruikt de Edge van Windows (geen browser downloaden).
// Bouwplan 0.8.7, CL4: op Windows en in de CI blijft het Edge; op Linux (de cloudsessie) de Chrome van CHROME_PATH.
import { defineConfig } from "@playwright/test";

// Onderhoud 0.9.9, C5: ook op een Linux-machine van GitHub (CHROME_PATH, anders de Chromium van Playwright); Windows: Edge.
const opLinux = process.platform !== "win32";
// Zoals op de CI-runner: geen grafische kaart (software-rendering).
const args = ["--disable-gpu"];
// Bouwplan 0.8.8, HS12 (O3): Chrome op Linux maakt een bestandsnaam met een teken buiten ASCII ("Vakkenbak – B1.svg")
// alleen met een UTF-8-locale; zonder (LANG leeg, de cloudsessie) heet elke download "download". Op Windows is er geen
// locale nodig (de namen zijn UTF-16): de app is in orde.
const utf8 = /utf-?8/i.test(process.env.LC_ALL || process.env.LANG || "") ? {} : { env: { ...process.env, LANG: "C.UTF-8" } };
const browser = opLinux
  ? { launchOptions: { args, ...utf8, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) } }
  : { channel: "msedge", launchOptions: { args } };

export default defineConfig({
  testDir: "tests/ui",
  timeout: 30_000,
  // De app één keer openen vóór de tests: de eerste start van Edge op de runner duurt langer dan 30 s (zie het bestand).
  globalSetup: "./tests/ui/helpers/opwarmen.ts",
  // In de CI één herhaling: een test die pas de tweede keer slaagt, staat als "flaky" in het verslag (niet verborgen).
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://localhost:4173",
    ...browser,
    locale: "nl-NL",
    // Plan 0.7, 3.1: de Boxbuilder-tests starten direct in Boxbuilder (keuze onthouden); tests/ui/start.spec.ts test het startvenster.
    storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "boxbuilder" }] }] },
  },
  // Plan 0.7, 3.4: de snelheidstest draait als laatste en alleen (zie tests/ui/stab-snelheid.spec.ts).
  projects: [
    { name: "ui", testIgnore: /snelheid\.spec\.ts$/ },
    // Bouwplan 0.8.8, O8 (SD3): één werker, zodat twee bestanden van deze reeks niet tegelijk meten
    { name: "snelheid", testMatch: /snelheid\.spec\.ts$/, dependencies: ["ui"], fullyParallel: false, workers: 1 },
  ],
  // De gebouwde app (zoals in de .msi), niet de ontwikkelserver: die herlaadt de pagina bij de eerste keer.
  webServer: {
    command: "npm run build && npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
