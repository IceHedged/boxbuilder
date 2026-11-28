// Plan 0.7, 3.4: alles exporteren (lotus) < 5 s in de gebouwde app (StabApp: 120 s). Dit is het project "snelheid"
// in playwright.config.ts: het draait pas als de andere UI-tests klaar zijn, alleen, zodat de tijd de app meet en
// niet de drukte van parallelle tests.
import { expect, test } from "@playwright/test";
import { importeerLotus } from "./helpers/stab";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

test("alles exporteren (lotus): beide maten, alle bestanden, stappenblad in 2 en 3 kolommen, diagram: < 5 s", async ({ page }) => {
  await importeerLotus(page);
  const keuzes = page.getByRole("region", { name: "Keuzes" });
  for (const naam of [/^210 mm$/, /^297 mm$/, /^Stappenblad/, /^3 kolommen$/, /^Lijndiagram/]) await keuzes.getByRole("checkbox", { name: naam }).check();
  const t0 = Date.now();
  await page.getByRole("button", { name: "Exporteren" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: 13 bestanden\.$/ })).toBeVisible({ timeout: 30_000 });
  const duur = Date.now() - t0;
  console.log(`alles exporteren (lotus): ${duur} ms`);
  await expect(page.locator("a[download$='.pdf']")).toHaveCount(8);
  expect(duur).toBeLessThan(5000);
});

test("EB4: alles voor het atelier (lotus, 210) < 5 s", async ({ page }) => {
  await importeerLotus(page);
  const keuzes = page.getByRole("region", { name: "Keuzes" });
  await keuzes.getByRole("checkbox", { name: /^297 mm$/ }).uncheck();
  const t0 = Date.now();
  await page.getByRole("button", { name: "Alles voor het atelier" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: \d+ bestanden\.$/ })).toBeVisible({ timeout: 30_000 });
  const duur = Date.now() - t0;
  console.log(`alles voor het atelier (lotus 210): ${duur} ms`);
  expect(duur).toBeLessThan(5000);
});
