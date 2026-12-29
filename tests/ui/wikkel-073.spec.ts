// Plan 0.7.3, B5 (BT-10): rooktest van de binnenkant van de wikkel: gatenschema en stappenraster, dubbelzijdig, kikko-99 exporteren.
// Met BOUND_PNG=1 bewaart de test de binnenpagina als PNG in docs/0.7.3/ (ter controle door de gebruiker).
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { zet } from "./helpers/studio";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }, { name: "boxbuilder.taal", value: "nl" }] }] } });

test("kikko-99: binnenkant met gatenschema en raster, en de PDF", async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1500 });
  await page.goto("/");
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importeren .json" }).click();
  await (await kiezer).setFiles({ name: "kikko-99.json", mimeType: "application/json", buffer: readFileSync("tests/gedeeld/wikkel/data/kikko-99.json") });
  await page.locator("[data-ontwerp]").first().click();
  await page.getByRole("button", { name: "Naar Export" }).click();
  await page.locator("[data-wikkel-tandwiel]").click(); // plan UI-vernieuwing: het wikkelpaneel achter het tandwiel
  const deel = page.locator("section[data-wikkel]");
  await expect(deel).toBeVisible();
  await zet(page.getByRole("group", { name: "Taal" }).getByRole("button", { name: "NL", exact: true }), true);

  await deel.getByLabel("Dubbelzijdig: naaivolgorde binnenin").check();
  await deel.getByRole("button", { name: "Binnenkant" }).click();
  const vel = deel.locator("[data-vel] svg");
  // BK1: in elk vak een gatenschema met 12 kruisjes en de nummers 1 t/m 12 (BK5: Sorts Mill Goudy); GS7: kop en staart
  await expect(vel.locator("[data-schema]")).toHaveCount(6);
  await expect(vel.locator("[data-kruis]")).toHaveCount(72);
  await expect(vel.locator("[data-rugkant]")).toHaveCount(6);
  await expect(vel.locator("[data-kop]")).toHaveCount(6);
  await expect(vel.locator("[data-staart]")).toHaveCount(6);
  await expect(vel.locator("[data-kop]").first()).toHaveText("kop");
  // BK2, KV1: geen stapnummers; de eerste stap is "in 1 (rug, kop)"
  const stappen = vel.locator('[data-vak="0"] [data-stap]');
  await expect(stappen).toHaveCount(22);
  await expect(stappen.first()).toHaveText("in 1 (rug, kop)");
  await expect(stappen.nth(1)).toHaveText(/^uit \d+ \(rug\)$/);
  for (const t of await stappen.allTextContents()) expect(t).not.toMatch(/^\d|\sbij\s/);
  // SR5: dunne lijnen
  await expect(vel.locator('[data-vak="0"] [data-raster]').first()).toHaveAttribute("stroke-width", "0.06");
  // Engels: kop en staart volgen de taal van Export
  await zet(page.getByRole("group", { name: "Taal" }).getByRole("button", { name: "EN", exact: true }), true);
  await expect(vel.locator("[data-kop]").first()).toHaveText("head");
  await expect(vel.locator("[data-staart]").first()).toHaveText("tail");

  await expect(vel.locator('[data-vak="0"] [data-stap]').nth(1)).toHaveText(/^out \d+ \(spine\)$/);
  await zet(page.getByRole("group", { name: "Taal" }).getByRole("button", { name: "NL", exact: true }), true);

  // BT-10: de binnenpagina als PNG
  if (process.env.BOUND_PNG) await deel.locator("[data-vel]").screenshot({ path: "test-results/docs/0.7.3/kikko-99-binnenkant.png" });

  // PDF: één vel dubbelzijdig = 2 pagina's
  await zet(page.getByRole("switch", { name: "Wikkel (PDF)" }), true);
  await page.getByRole("button", { name: "Exporteren" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: \d+ bestanden\.$/ })).toBeVisible({ timeout: 30_000 });
  const koppeling = page.locator("a[download$='wikkel 99.pdf']");
  await expect(koppeling).toHaveCount(1);
  const paginas = await koppeling.evaluate(async (a) => {
    const tekst = new TextDecoder("latin1").decode(await (await fetch((a as HTMLAnchorElement).href)).arrayBuffer());
    return (tekst.match(/\/Type \/Page\b/g) ?? []).length;
  });
  expect(paginas).toBe(2);
});
