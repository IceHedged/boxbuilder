// Bouwplan 0.8.5, MU11: de controle van de handleiding rekent in de worker onder 2 s op de Naaidoos; op CI × 3
// (tests/helpers/snelheid.ts, besluit 28 nov 2026). Dit is het project "snelheid" in playwright.config.ts: het draait
// pas als de andere UI-tests klaar zijn, alleen, zodat de tijd de app meet en niet de drukte van parallelle tests
// (in de volle loop: 2058 ms lokaal en 2330 ms op CI; alleen: 892 ms).
import { expect, test } from "@playwright/test";
import { nieuwOntwerp } from "./helpers/box";
import { grensBrowser as grens } from "../helpers/snelheid";

test("MU11: het oordeel over de handleiding van de Naaidoos: rekentijd in de worker < 2 s", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "naaidoos");
  const chip = page.locator("[data-handleiding]");
  await expect(chip).toHaveAttribute("data-handleiding", /^(goed|fout)$/, { timeout: 30_000 });
  const ms = Number(await chip.getAttribute("data-ms"));
  console.log(`MU11 Naaidoos (alleen): rekentijd in de worker ${ms} ms`);
  expect(ms).toBeGreaterThan(0);
  expect(ms).toBeLessThan(grens(2000));
  // Bouwplan 0.8.8, SD5: de rekentijd staat ook in de tooltip van de chip
  expect(await chip.getAttribute("data-tip")).toContain(`Rekentijd: ${Math.round(ms)} ms`);
});

// Bouwplan 0.8.7, MU47: dezelfde meting op de nieuwe kaarten (de grootste: Doos met venster); de waarden staan in het statusbestand
for (const [kaart, naam] of [["magneetInzet", "Magneetdoos met inzet"], ["magneetLade", "Magneetdoos met lade"], ["venster", "Doos met venster"]] as const) {
  test(`MU47: het oordeel over de handleiding van ${naam}: rekentijd in de worker < 2 s`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/");
    await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
    await nieuwOntwerp(page, "modulair", kaart);
    const chip = page.locator("[data-handleiding]");
    await expect(chip).toHaveAttribute("data-handleiding", /^(goed|fout)$/, { timeout: 30_000 });
    const ms = Number(await chip.getAttribute("data-ms"));
    console.log(`MU47 ${naam} (alleen): rekentijd in de worker ${ms} ms, ${await chip.getAttribute("data-fouten")} fouten`);
    expect(ms).toBeGreaterThan(0);
    expect(ms).toBeLessThan(grens(2000));
  });
}
