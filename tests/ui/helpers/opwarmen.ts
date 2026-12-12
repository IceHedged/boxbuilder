// CI, 12 dec 2026 (release v0.8.7): de eerste test van elke worker liep op de runner tegen de grens van 30 s
// ("aantal-velden: kraagdoos" en "BA9": de tab Hoofdmenu kwam niet op tijd). De eerste start van Edge en de eerste
// keer laden van de app duren daar lang. Daarom opent Playwright de app één keer vóór de tests, met een ruime grens.
// De tests zelf en hun grenzen blijven gelijk.
import { chromium, type FullConfig } from "@playwright/test";

const GRENS = 180_000;

export default async function opwarmen(config: FullConfig): Promise<void> {
  const use = config.projects[0]!.use;
  const browser = await chromium.launch({ ...(use.channel ? { channel: use.channel } : {}), ...(use.launchOptions ?? {}), timeout: GRENS });
  try {
    const context = await browser.newContext({
      ...(use.baseURL ? { baseURL: use.baseURL } : {}),
      ...(use.storageState ? { storageState: use.storageState } : {}),
      ...(use.locale ? { locale: use.locale } : {}),
    });
    const page = await context.newPage();
    page.setDefaultTimeout(GRENS);
    await page.goto("/", { timeout: GRENS });
    // dezelfde weg als de eerste tests (helpers/box.ts): Studio, dan Hoofdmenu met de kaarten
    await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
    await page.locator(".menubalk:visible").getByRole("tab", { name: "Hoofdmenu" }).click();
    await page.locator("[data-kaart]").first().waitFor({ state: "visible" });
  } finally {
    await browser.close();
  }
}
