// Bouwplan 0.8.4, stap J: maat op het model, stap 2 (6.7, MO4): dubbelklik op een maatlabel opent een klein getalveld
// op die plaats; Enter zet de waarde, Esc stopt. Zelfde regels als EV6 (som, pijltjes, fout met reden).
import { expect, test, type Page } from "@playwright/test";
import { naarStudio, nieuwOntwerp } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const label = (page: Page, naam: string) => page.locator(`[data-maatlaag] [data-maatlijn="${naam}"] text`);
const invoer = (page: Page) => page.locator("[data-maatinvoer] input");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await nieuwOntwerp(page, "d2");
  await werkbalk(page).getByRole("button", { name: /^Maten tonen/ }).click();
});

test("MO4: dubbelklik op een label: getalveld op die plaats; Enter zet de waarde; het veld in Eigenschappen volgt", async ({ page }) => {
  const vak = (await label(page, "Bi").boundingBox())!;
  await label(page, "Bi").dblclick();
  await expect(invoer(page)).toBeFocused();
  await expect(invoer(page)).toHaveValue("160");
  // op die plaats: het veld ligt over het label
  const v = (await invoer(page).boundingBox())!;
  expect(Math.abs(v.x + v.width / 2 - (vak.x + vak.width / 2))).toBeLessThan(40);
  expect(Math.abs(v.y + v.height / 2 - (vak.y + vak.height / 2))).toBeLessThan(20);
  // de maat blijft actief (vermiljoen) zolang je typt
  await expect(page.locator('[data-maatlijn="Bi"]')).toHaveAttribute("data-actief", "");
  await invoer(page).fill("170");
  await invoer(page).press("Enter");
  await expect(page.locator("[data-maatinvoer]")).toHaveCount(0);
  await expect(page.locator("#Bi")).toHaveValue("170");
  await expect(label(page, "Bi")).toHaveText("170");
  // één stap Ongedaan maken, met de naam van de handeling
  await expect(werkbalk(page).getByRole("button", { name: /^Ongedaan maken: breedte 170/ })).toBeVisible();
});

test("MO4: Esc stopt zonder wijziging; een klik ernaast ook", async ({ page }) => {
  await label(page, "D").dblclick();
  await invoer(page).fill("999");
  await invoer(page).press("Escape");
  await expect(page.locator("[data-maatinvoer]")).toHaveCount(0);
  await expect(page.locator("#D")).toHaveValue("125");
  // Esc sloot alleen het veld: Maten tonen staat nog aan
  await expect(label(page, "D")).toHaveText("125");
  await label(page, "D").dblclick();
  await invoer(page).fill("999");
  await page.locator(".statusbalk:visible").click();
  await expect(page.locator("[data-maatinvoer]")).toHaveCount(0);
  await expect(page.locator("#D")).toHaveValue("125");
});

test("MO4, EV6: een som mag; pijltjes met Shift en Alt; een fout blijft staan met de reden", async ({ page }) => {
  await label(page, "Hk").dblclick();
  const start = Number((await invoer(page).inputValue()).replace(",", "."));
  await invoer(page).fill("100+2*5");
  await invoer(page).press("Enter");
  await expect(page.locator("#Hk")).toHaveValue("110");
  await label(page, "Hk").dblclick();
  await invoer(page).press("Shift+ArrowUp");
  await expect(invoer(page)).toHaveValue("120");
  await invoer(page).press("Alt+ArrowDown");
  await expect(invoer(page)).toHaveValue("119,9");
  // de pijltjes zetten nog niets: dat doet Enter
  await expect(page.locator("#Hk")).toHaveValue("110");
  await invoer(page).fill("0");
  await invoer(page).press("Enter");
  await expect(invoer(page)).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("[data-maatinvoer]")).toHaveAttribute("data-tip", "Moet groter zijn dan 0");
  await expect(page.locator("#Hk")).toHaveValue("110");
  await invoer(page).fill("abc");
  await invoer(page).press("Enter");
  await expect(page.locator("[data-maatinvoer]")).toHaveAttribute("data-tip", "Geen getal of som");
  await invoer(page).press("Escape");
  expect(start).toBeGreaterThan(0);
});

test("MO4: een aantal (punt) heeft hele getallen", async ({ page }) => {
  await label(page, "n").dblclick();
  await expect(invoer(page)).toHaveValue("3");
  await invoer(page).fill("2,5");
  await invoer(page).press("Enter");
  await expect(page.locator("[data-maatinvoer]")).toHaveAttribute("data-tip", "Alleen hele getallen");
  await invoer(page).fill("4");
  await invoer(page).press("Enter");
  await expect(page.locator("#n")).toHaveValue("4");
});
