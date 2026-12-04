// Plan 0.6, 8.1–8.2 (Z9): templatekeuze met 19 kaarten met vaste namen, één animatie bij hover (TK1–TK5);
// schermafdrukken voor Z4 (clamshell met lade open in 3D) en Z9 (hover, 3 frames) in docs/0.6/.
import { expect, test } from "@playwright/test";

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
];

test("8.1: 19 kaarten met de namen uit 8.1, zonder codes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nieuw" }).click();
  const kaarten = page.locator("button.kaart strong");
  await expect(kaarten).toHaveCount(19);
  expect(await kaarten.allTextContents()).toEqual(NAMEN);
});

test("TK5: hover op Clamshell met lade wisselt ≥ 10 frames en eindigt op het dichte frame", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nieuw" }).click();
  const kaart = page.locator('button[data-template="o3"][data-preset=""]');
  await kaart.hover();
  // Z9: drie frames van de beweging (dicht, onderweg, open)
  await page.waitForTimeout(350);
  await kaart.screenshot({ path: "docs/0.6/z9-hover-1-onderweg.png" });
  await page.waitForTimeout(650);
  await kaart.screenshot({ path: "docs/0.6/z9-hover-2-open.png" });
  await page.waitForTimeout(1400);
  await kaart.screenshot({ path: "docs/0.6/z9-hover-3-dicht.png" });
  expect(Number(await kaart.getAttribute("data-wissels"))).toBeGreaterThanOrEqual(10);
  await expect(kaart).toHaveAttribute("data-frame", "0");
});

test("TK4, TK5: met prefers-reduced-motion één wissel naar de open stand", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Nieuw" }).click();
  const kaart = page.locator('button[data-template="o3"][data-preset=""]');
  await kaart.hover();
  await page.waitForTimeout(600);
  await expect(kaart).toHaveAttribute("data-wissels", "1");
  await expect(kaart).toHaveAttribute("data-frame", "24");
});

test("Z4: clamshell met lade open in 3D (zelfde stand als het voorblad, AZ4)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator('button[data-template="o3"][data-preset=""]').click();
  await page.getByRole("slider", { name: "Open – dicht" }).fill("1");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "docs/0.6/z4-clamshell-met-lade-3d-open.png" });
});

test("TN1–TN3 (plan 0.8.2, A): op geen enkele kaart staat een maat; elke kaart heeft een naam", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nieuw" }).click();
  const kaarten = page.locator("button.kaart");
  await expect(kaarten).toHaveCount(19);
  for (const tekst of await kaarten.allInnerTexts()) {
    expect(tekst.trim().length).toBeGreaterThan(0);
    expect(tekst).not.toMatch(/\d\s*×\s*\d/);
    expect(tekst).not.toMatch(/buiten/i);
  }
  await expect(page.locator("button.kaart .maat")).toHaveCount(0);
});
