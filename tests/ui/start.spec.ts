// Plan 0.7, S0 (3.1): Bound start met het keuzevenster; keuze onthouden; terug naar start.
import { expect, test } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test("startvenster: twee keuzes, Boxbuilder kiezen en terug", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Bound");
  await expect(page.getByRole("heading", { name: "Wat ga je maken?" })).toBeVisible();
  await expect(page.getByRole("button", { name: /StabApp Studio/ })).toBeVisible();
  await page.getByRole("button", { name: /Boxbuilder 3D Suite/ }).click();
  await expect(page.getByRole("button", { name: "Nieuw" })).toBeVisible();
  // zonder vinkje: na herladen weer het startvenster
  await page.reload();
  await expect(page.getByRole("heading", { name: "Wat ga je maken?" })).toBeVisible();
});

test("onthoud mijn keuze, en de knop terug vergeet de keuze", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Onthoud mijn keuze").check();
  await page.getByRole("button", { name: /StabApp Studio/ }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Terug naar het startvenster" })).toBeVisible();
  await page.getByRole("button", { name: "Terug naar het startvenster" }).click();
  await expect(page.getByRole("heading", { name: "Wat ga je maken?" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Wat ga je maken?" })).toBeVisible();
});

test("Libron is het lettertype van de schermen", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const letter = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(letter).toMatch(/^"?Libron/);
  expect(await page.evaluate(() => document.fonts.check('16px "Libron"'))).toBe(true);
});

test("controle 0.8.4: de taalkeuze is een keuzelijst van de app (geen <select>)", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("select")).toHaveCount(0);
  const taal = page.getByRole("combobox", { name: "Taal" });
  await expect(taal).toHaveText("Nederlands");
  await taal.click();
  await page.getByRole("option", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "What are you making?" })).toBeVisible();
  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: "Nederlands" }).click();
  await expect(page.getByRole("heading", { name: "Wat ga je maken?" })).toBeVisible();
});
