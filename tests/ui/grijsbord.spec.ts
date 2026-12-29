// H24, GB2 (plan 0.6, Z8): paneel Grijsbord: standaard A5 en A4; een eigen formaat toevoegen verandert de indeling.
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu } from "./helpers/box";

test("GB2: formaat 500 × 350 toevoegen: de vakkenbak past op één vel", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o1"][data-preset=""]').dblclick();
  await page.keyboard.press("F7"); // 0.8.4, 6.10: het grijsbord staat in de weergave Vellen
  const paneel = page.getByTestId("grijsbord");
  await expect(paneel.locator("li[data-formaat]")).toHaveCount(2);
  // HZ1 (stap C2): een oude kaart in de lijst HERZIEN heeft ook de looprichting per kartondeel (LP1); die rijen zijn geen formaten
  await expect(paneel.getByTestId("looprichting-karton").locator("li")).toHaveCount(5);
  await expect(paneel.getByTestId("grijsbord-telling")).toContainText("× A4");
  await paneel.getByTestId("grijsbord-naam").fill("Groot");
  await paneel.getByTestId("grijsbord-breedte").fill("500");
  await paneel.getByTestId("grijsbord-hoogte").fill("350");
  await paneel.getByTestId("grijsbord-toevoegen").click();
  await expect(paneel.locator("li[data-formaat]")).toHaveCount(3);
  await paneel.locator('li[data-formaat="A5"] button').click();
  await paneel.locator('li[data-formaat="A4"] button').click();
  await expect(paneel.getByTestId("grijsbord-telling")).toContainText("1 × Groot");
  await paneel.screenshot({ path: "test-results/docs/0.6/z8-paneel-grijsbord.png" });
});
