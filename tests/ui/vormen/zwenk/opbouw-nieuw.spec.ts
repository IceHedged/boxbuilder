// H27, 27.35 BO3, FA20 (0.9.12, STOP 2): de kaart Zwenkdoos in het hoofdmenu opent een nieuw ontwerp met de werkwijze boren.
import { expect, test } from "@playwright/test";
import { zorgVoorVenster } from "../../helpers/box";

test("BO3: een nieuwe zwenkdoos van de kaart begint met boren; prikken blijft te kiezen", async ({ page }) => {
  await page.goto("/");
  await page.locator('button[data-template="modulair"][data-preset="zwenkdoos"]').dblclick();
  await zorgVoorVenster(page, "Opbouw");
  const bediening = page.locator("[data-opbouw-venster] [data-ob-bediening]");
  await expect(bediening.locator('[data-ob-gaten="boren"]')).toHaveAttribute("aria-pressed", "true");
  await expect(bediening.locator("#ob-been")).toHaveValue("12");
  await bediening.locator('[data-ob-gaten="prikken"]').click();
  await expect(bediening.locator('[data-ob-gaten="prikken"]')).toHaveAttribute("aria-pressed", "true");
  await expect(bediening.locator("#ob-been")).toHaveCount(0);
});
