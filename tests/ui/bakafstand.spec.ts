// Plan 0.8.2, D (BA9): bakkentoren: schakelaars "Onderste/Bovenste bak beweegt mee" met het veld vo of vb.
import { expect, test } from "@playwright/test";
import { naarStudio } from "./helpers/box";

test("BA9: schakelaars uit (nieuw ontwerp) tonen vo en vb; aan → het veld verdwijnt; deksel → geen schakelaars", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator('button[data-template="bakkentoren"]').first().dblclick();
  const paneel = page.getByTestId("bakkentoren");
  const onder = paneel.getByTestId("bt-mee-onder").locator("input");
  await expect(onder).not.toBeChecked();
  await expect(paneel.getByLabel("Afstand onder vo")).toBeVisible();
  await expect(paneel.getByLabel("Afstand boven vb")).toBeVisible();
  await onder.check();
  await expect(paneel.getByLabel("Afstand onder vo")).toHaveCount(0);
  await paneel.getByLabel("Deksel").check();
  await expect(paneel.getByTestId("bt-mee-onder")).toHaveCount(0);
});
