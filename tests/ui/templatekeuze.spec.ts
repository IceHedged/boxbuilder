// Plan 0.6, 8.1–8.2 (Z9): 19 kaarten met vaste namen. Bouwplan 0.8.4 (HM2): de kaarten staan in het hoofdmenu
// (tab Templates) in plaats van in het venster Templatekeuze; de animatie test hoofdmenu.spec.ts (TK10, TK3).
// Schermafdruk voor Z4 (clamshell met lade open in 3D) in docs/0.6/.
import { expect, test } from "@playwright/test";
import { openDicht } from "./helpers/box";

const NAMEN = [
  "Doosje met kraag",
  "Vakkenbak",
  "Pennenbak",
  "Scharnierdoos",
  "Clamshell",
  "Clamshell met lade",
  "Kabinet",
  "Ladekast",
  "Chitsu A",
  "Chitsu B – kleppen symmetrisch",
  "Chitsu C – kleppen asymmetrisch",
  "Bakkentoren – diagonaal open",
  "Bakkentoren – vierkant open",
  "Ladekast met diagonale deuren",
  "Kubus – diagonale klep",
  "Vleugelkubus",
  "Molenwiek",
  "Middenklep met kopkappen",
  "Veelhoekbak",
  // 0.8.5 (G4): de Magneetdoos (MG14) en de groep Modulair (MU12)
  "Magneetdoos",
  "Lege basisdoos",
  "Naaidoos",
  "Schrijfdoos",
  // 0.8.6 (MU26, K9): vier nieuwe kaarten in de groep Modulair
  "Sieradendoos",
  "Theedoos",
  "Doos met luikjes",
  "Ladedoos",
  // 0.8.7 (MU46): drie nieuwe kaarten in de groep Modulair
  "Magneetdoos met inzet",
  "Magneetdoos met lade",
  "Doos met venster",
  // bouwplan 0.9, MT55 (ronde 0.9.0)
  "Magneetdoos met pen en lus",
  "Magneetdoos met magneetfolie",
  // hotfix 0.9.1, SV11 g (MT55)
  "Inzet met eigen vorm",
  // bouwplan 0.9, MT55 (ronde 0.9.2)
  "Doos met eigen dikten",
  // bouwplan 0.9, MT55 (ronde 0.9.2, versie 0.9.3)
  "Doos met klepstop, valklep en geheim vak",
  // bouwplan 0.9, MT55 (ronde 0.9.3, versie 0.9.4, V423)
  "Doos met grijpgat, bed en acrylspiegel",
  // bouwplan 0.9, MT55 (ronde 0.9.4, versie 0.9.5)
  "Ladekastje met frontplaten",
  // bouwplan 0.9, MT55 (ronde 0.9.5, versie 0.9.6)
  "Toren met lade en klep",
  "Ladetoren",
  "Zwenkdoos",
  "Doos met gevuld deksel, voetjes en etiketvak",
];

test("8.1: de 19 kaarten met de namen uit 8.1, de 4 van 0.8.5, de 4 van 0.8.6, de 3 van 0.8.7, de 2 van 0.9.0, de 1 van 0.9.1, de 1 van 0.9.2, de 1 van 0.9.3, de 1 van 0.9.4, de 1 van 0.9.5 en de 4 van 0.9.6, zonder codes", async ({ page }) => {
  await page.goto("/");
  const kaarten = page.locator("[data-kaart] .nm b");
  await expect(kaarten).toHaveCount(41);
  expect((await kaarten.allTextContents()).sort()).toEqual([...NAMEN].sort());
});

test("Z4: clamshell met lade open in 3D (zelfde stand als het voorblad, AZ4)", async ({ page }) => {
  await page.goto("/");
  await page.locator('button[data-template="o3"][data-preset=""]').dblclick();
  await openDicht(page);
  await page.getByRole("slider", { name: "Open – dicht" }).fill("1");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "test-results/docs/0.6/z4-clamshell-met-lade-3d-open.png" });
});

test("TN1–TN3 (plan 0.8.2, A), BB-B8: op geen enkele kaart staat een maat; elke kaart heeft een naam", async ({ page }) => {
  await page.goto("/");
  const kaarten = page.locator("[data-kaart]");
  await expect(kaarten).toHaveCount(41);
  for (const tekst of await kaarten.allInnerTexts()) {
    expect(tekst.trim().length).toBeGreaterThan(0);
    expect(tekst).not.toMatch(/\d\s*×\s*\d/);
    expect(tekst).not.toMatch(/buiten/i);
  }
  await expect(page.locator("[data-kaart] .maat")).toHaveCount(0);
});
