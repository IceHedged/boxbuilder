// H12.8 (plan 0.5, hoofdstuk 7, Y5): lades bewerken: O5, lade 2 → 3 vakken, kopieer naar alle lades → 6 korte schotten.
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu, toonVenster } from "./helpers/box";

test("LD2, LD3, LD5: O5 lade 2 → 3 vakken, kopieer naar alle lades → 6 korte schotten", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o5"][data-preset=""]').dblclick();
  await toonVenster(page, "Stuklijst"); // 0.8.4, 6.8
  await page.locator('[data-segment="lade2"]').click();
  const paneel = page.getByTestId("ladepaneel");
  await expect(paneel).toContainText("Lade 2");
  // drie vakken in één rij
  await page.locator('[data-actie="vak-erbij-0"]').click();
  await page.locator('[data-actie="vak-erbij-0"]').click();
  await expect(page.getByRole("row", { name: /Kort schot/ })).toContainText("2×");
  await paneel.getByTestId("kopieer-lades").click();
  await expect(page.getByRole("row", { name: /Kort schot/ })).toContainText("6×");
});

test("LD2: O5 lade 1: Hk per lade", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o5"][data-preset=""]').dblclick();
  await page.locator('[data-segment="lade1"]').click();
  await page.getByTestId("ladepaneel").locator("#Hk1").fill("60");
  await expect(page.getByText("164 × 127 × 152")).toBeVisible();
});
