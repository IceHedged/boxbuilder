// Plan 0.8.2, D (BA9): bakkentoren: schakelaars "Onderste/Bovenste bak beweegt mee" met het veld vo of vb.
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu } from "./helpers/box";

test("BA9: schakelaars uit (nieuw ontwerp) tonen vo en vb; aan → het veld verdwijnt; deksel → geen schakelaars", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator('button[data-template="bakkentoren"]').first().dblclick();
  const paneel = page.getByTestId("bakkentoren");
  const onder = paneel.getByTestId("bt-mee-onder").locator("input");
  await expect(onder).not.toBeChecked();
  await expect(paneel.locator("#bt-vo")).toBeVisible(); // 0.8.4, BG1: het veld heet "afstand onder"
  await expect(paneel.locator("#bt-vb")).toBeVisible();
  await onder.check();
  await expect(paneel.locator("#bt-vo")).toHaveCount(0);
  await paneel.getByLabel("Deksel").check();
  await expect(paneel.getByTestId("bt-mee-onder")).toHaveCount(0);
});
