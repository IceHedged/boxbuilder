// Controle 0.8.4 (gebruiker): tooltips bij hover, in de stijl van StabApp (de gedeelde Tooltip: inkt, papieren tekst).
import { expect, test } from "@playwright/test";
import { naarStudio } from "./helpers/box";

test("tooltip van de app bij hover op een knop van de werkbalk en op een veld", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  const tip = page.getByRole("tooltip");
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Maten tonen/ }).hover();
  await expect(tip).toHaveText("Maten tonen (M)");
  // dezelfde stijl als StabApp: inkt als achtergrond
  const kleur = await tip.evaluate((el) => getComputedStyle(el).backgroundColor);
  const inkt = await page.evaluate(() => {
    const d = document.createElement("div");
    d.style.color = "var(--inkt)";
    document.body.append(d);
    const k = getComputedStyle(d).color;
    d.remove();
    return k;
  });
  expect(kleur).toBe(inkt);
  // een element dat vroeger een systeemtooltip had (title): nu ook de tooltip van de app
  await page.locator('[data-eigenschappen] .veld[data-begrip]').first().hover();
  await expect(tip).toBeVisible();
  await expect(page.locator("[data-eigenschappen] [title]")).toHaveCount(0);
});
