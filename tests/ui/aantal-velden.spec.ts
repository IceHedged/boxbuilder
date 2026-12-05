// H22 (plan 0.5, Y1): geen aantal-veld toont "mm", in alle templates. Aantallen staan in de groep "Aantal", boven de maten.
import { expect, test } from "@playwright/test";
import { naarStudio } from "./helpers/box";

const TEMPLATES = ["kraagdoos", "o1", "o2", "o3a", "o3", "o4", "o5", "chitsu", "bakkentoren", "d2", "d3", "d4", "d6", "d7"];

for (const id of TEMPLATES) {
  test(`aantal-velden zonder mm: ${id}`, async ({ page }) => {
    await page.goto("/");
    await naarStudio(page);
    await page.getByRole("button", { name: "Nieuw" }).click();
    await page.locator(`button[data-template="${id}"]`).first().dblclick();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    const aantallen = page.locator('[data-soort="aantal"]');
    for (const veld of await aantallen.all()) {
      await expect(veld).not.toContainText("mm");
      await expect(veld.getByRole("button", { name: "−" })).toBeVisible();
      await expect(veld.getByRole("button", { name: "+" })).toBeVisible();
    }
    if (["o5", "d2", "bakkentoren"].includes(id)) {
      await expect(aantallen).toHaveCount(1);
      // de groep "Aantal" staat boven de maten
      const groep = page.getByTestId("groep-aantal");
      await expect(groep).toBeVisible();
    }
  });
}

test("aantal: alleen hele getallen, + en −", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator('button[data-template="o5"][data-preset=""]').dblclick();
  const n = page.locator("#n");
  await expect(n).toHaveValue("3");
  await page.locator('[data-soort="aantal"]').getByRole("button", { name: "+" }).click();
  await expect(n).toHaveValue("4");
  await expect(page.locator('[data-soort="aantal"]')).toContainText("lades");
  await n.fill("2,5");
  await expect(n).toHaveAttribute("aria-invalid", "true");
});
