// Bouwplan 0.9, ronde 0.9.5 "nieuwe vormen" (versie 0.9.6), stap F (MT55): de vier voorbeeldkaarten in de app: de kaart in
// het hoofdmenu, 3D dicht en open, en de export als PDF; en zoeken zonder resultaat ("niets gevonden").
// Schermbeelden: docs/0.9.6/scherm/kaart-*.png.
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openDicht } from "./helpers/box";

const MAP = "test-results/docs/0.9.6/scherm";
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { blokMaat: (id: string) => number[] | null; blokMidden: (id: string) => [number, number, number] | null };
const midden = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMidden(id), id);

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

/** De schuif Alles (dicht – alles open), en het venster weer dicht voor het schermbeeld. */
async function alles(page: Page, v: number) {
  const s = page.locator('[data-open-dicht] input[aria-label="Alles"]');
  await expect(s).toBeEnabled();
  await s.fill(String(v));
  await page.locator("[data-open-dicht]").locator("xpath=ancestor::*[@role='dialog'][1]").getByRole("button", { name: /Sluit/ }).click();
  await page.mouse.move(640, 792);
  await page.waitForTimeout(1200);
}

/** Per kaart: de naam, en een blok dat bij open van zijn plaats gaat. */
const KAARTEN = [
  { id: "toren", naam: "Toren met lade en klep", beweegt: "WB1" },
  { id: "ladetoren", naam: "Ladetoren", beweegt: "B1" },
  { id: "zwenkdoos", naam: "Zwenkdoos", beweegt: "zwenkLinks~A" },
  { id: "sierdoos", naam: "Doos met gevuld deksel, voetjes en etiketvak", beweegt: "KA" },
];

for (const k of KAARTEN) {
  test(`MT55: ${k.naam}: de kaart, 3D dicht en open, en de PDF`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto("/");
    // de kaart in Templates (het canvas is getekend)
    const kaart = page.locator(`[data-kaart="modulair-${k.id}"]`);
    await kaart.scrollIntoViewIfNeeded();
    await expect(kaart).toContainText(k.naam);
    await expect(kaart.locator("canvas")).toHaveAttribute("data-getekend", "ja");
    await kaart.screenshot({ path: `${MAP}/kaart-${k.id}-templates.png` });

    await kaart.dblclick();
    await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
    await expect.poll(() => midden(page, k.beweegt)).not.toBeNull();
    await openDicht(page);
    await alles(page, 0);
    const dicht = (await midden(page, k.beweegt))!;
    await doek(page).screenshot({ path: `${MAP}/kaart-${k.id}-dicht.png` });
    await openDicht(page);
    await alles(page, 1);
    await expect.poll(async () => Math.hypot(...(await midden(page, k.beweegt))!.map((v, i) => v - dicht[i]!))).toBeGreaterThan(10);
    await page.waitForTimeout(1200);
    await doek(page).screenshot({ path: `${MAP}/kaart-${k.id}-open.png` });

    // de export werkt: de PDF komt als download met de naam van de kaart
    await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).click();
    const scherm = page.locator("[data-export]");
    await expect(page.locator("[data-paginanummer]")).toContainText("/", { timeout: 120_000 });
    const download = page.waitForEvent("download", { timeout: 240_000 });
    await scherm.getByRole("button", { name: "Exporteren", exact: true }).click();
    expect((await download).suggestedFilename()).toBe(`${k.naam}.pdf`);
  });
}

test("HM2 (0.9.6): zoeken vindt de nieuwe kaarten; zonder resultaat staat er 'niets gevonden'", async ({ page }) => {
  await page.goto("/");
  const zoek = page.getByRole("searchbox");
  await zoek.fill("ladetoren");
  await expect(page.locator("[data-kaart]")).toHaveCount(1);
  await expect(page.locator('[data-kaart="modulair-ladetoren"]')).toBeVisible();
  await zoek.fill("zwenk");
  await expect(page.locator('[data-kaart="modulair-zwenkdoos"]')).toBeVisible();
  await zoek.fill("qqq");
  await expect(page.locator("[data-kaart]")).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "Niets gevonden voor „qqq”." })).toBeVisible();
  await page.screenshot({ path: `${MAP}/kaart-niets-gevonden.png` });
  await zoek.fill("");
  await expect(page.locator('[data-groep="modulair"] [data-kaart]')).toHaveCount(21);
});
