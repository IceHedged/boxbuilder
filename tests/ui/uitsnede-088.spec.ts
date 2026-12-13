// Bouwplan 0.8.8, MT47 (HS14): de straal in de uitsnede-editor. De Magneetdoos met inzet heeft een afgeronde
// uitsnede zonder eigen straal; de kern rekent met 5 (V146, UITSNEDE.straal). Het veld toont de waarde waarmee de kern
// rekent (tot 0.8.8: 0).
import { expect, test } from "@playwright/test";
import { nieuwOntwerp, zorgVoorVenster } from "./helpers/box";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

test("HS14: een afgeronde uitsnede zonder eigen straal toont straal 5 in de editor", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "magneetInzet");
  await zorgVoorVenster(page, "Opbouw");
  await page.locator('[data-opbouw="inzet"]').first().click();
  await page.locator("[data-eg-uitsnedes-bewerken]").click();
  const editor = page.getByRole("dialog", { name: /Uitsnedes van de inzet/ });
  await expect(editor).toBeVisible();
  await expect(editor.locator("[data-uitsnede]")).toHaveCount(1);
  // de uitsnede kiezen (een klik op de vorm in het doek)
  await editor.locator("[data-uitsnede] path, [data-uitsnede] rect").first().click({ force: true });
  const straal = editor.locator('[data-uitsnede-veld="straal"]');
  await expect(straal).toBeVisible();
  await expect(straal).toHaveValue("5");
  // een eigen straal blijft staan
  await straal.fill("8");
  await straal.press("Tab");
  await expect(straal).toHaveValue("8");
});
