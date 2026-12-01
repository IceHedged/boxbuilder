// Plan 0.7, 3.4: alles exporteren (lotus) < 5 s in de gebouwde app (StabApp: 120 s); op CI × 3 (tests/helpers/snelheid.ts). Dit is het project "snelheid"
// in playwright.config.ts: het draait pas als de andere UI-tests klaar zijn, alleen, zodat de tijd de app meet en
// niet de drukte van parallelle tests.
import { expect, test } from "@playwright/test";
import { importeerLotus } from "./helpers/stab";
import { zet } from "./helpers/studio";
import { grensBrowser as grens } from "../helpers/snelheid";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

test("alles exporteren (lotus): beide maten, alle bestanden, stappenblad in 2 en 3 kolommen, diagram: < 5 s", async ({ page }) => {
  await importeerLotus(page);
  // plan UI-vernieuwing: maten als schakelchips in de werkbalk, bestanden als schakelaars links
  for (const m of ["210", "297"]) await zet(page.getByRole("group", { name: "Maten" }).getByRole("button", { name: m }), true);
  for (const naam of [/^Stappenblad/, /^Lijndiagram/]) await zet(page.getByRole("switch", { name: naam }), true);
  await zet(page.getByRole("button", { name: "3 kolommen" }), true);
  const t0 = Date.now();
  await page.getByRole("button", { name: "Exporteren" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: 13 bestanden\.$/ })).toBeVisible({ timeout: 30_000 });
  const duur = Date.now() - t0;
  console.log(`alles exporteren (lotus): ${duur} ms`);
  await expect(page.locator("a[download$='.pdf']")).toHaveCount(8);
  expect(duur).toBeLessThan(grens(5000));
});

test("EB4: alles voor het atelier (lotus, 210) < 5 s", async ({ page }) => {
  await importeerLotus(page);
  await zet(page.getByRole("group", { name: "Maten" }).getByRole("button", { name: "297" }), false);
  await page.getByRole("button", { name: /^Alles voor het atelier, Alles afdrukken/ }).click();
  const t0 = Date.now();
  await page.getByRole("menuitem", { name: "Alles voor het atelier – in een map" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: \d+ bestanden\.$/ })).toBeVisible({ timeout: 30_000 });
  const duur = Date.now() - t0;
  console.log(`alles voor het atelier (lotus 210): ${duur} ms`);
  expect(duur).toBeLessThan(grens(5000));
});

test("3.4: app starten < 1,5 s (tot de Bibliotheek van StabApp Studio zichtbaar is)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Importeren .json" })).toBeVisible();
  // de tijd sinds het begin van het laden, gemeten door de pagina zelf
  const ms = await page.evaluate(() => performance.now());
  console.log(`app starten: ${Math.round(ms)} ms`);
  expect(ms).toBeLessThan(grens(1500));
});

test("3.4: stappenblad (lotus 210, 2 kolommen) als PDF < 1 s", async ({ page }) => {
  await importeerLotus(page);
  await zet(page.getByRole("group", { name: "Maten" }).getByRole("button", { name: "297" }), false);
  for (const naam of [/^Template/, /^Reeks/, /^Handleiding/, /^Patroonbestand/]) await zet(page.getByRole("switch", { name: naam }), false);
  await zet(page.getByRole("switch", { name: /^Stappenblad/ }), true);
  const t0 = Date.now();
  await page.getByRole("button", { name: "Exporteren" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: 1 bestanden\.$/ })).toBeVisible({ timeout: 10_000 });
  const duur = Date.now() - t0;
  console.log(`stappenblad lotus 210: ${duur} ms`);
  expect(duur).toBeLessThan(grens(1000));
});
