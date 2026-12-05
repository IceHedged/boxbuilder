// H5.1 (plan 0.8.3, SM21, SM27): de schakelaar "Schuine delen samen plaatsen" in het paneel Grijsbord en in het
// papierpaneel. Standaard aan; uit = de indeling van 0.8.2 (meer vellen bij D3).
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu, inStudio } from "./helpers/box";

test("SM27: D3: de schakelaar staat aan; uit geeft meer vellen grijsbord, weer aan het oude aantal", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator('button[data-template="d3"]').first().dblclick();
  await inStudio(page);
  await page.keyboard.press("F7"); // 0.8.4, 6.10: het grijsbord staat in de weergave Vellen
  const paneel = page.getByTestId("grijsbord");
  const schakelaar = paneel.getByTestId("grijsbord-samen");
  await expect(schakelaar).toBeChecked();
  await expect(paneel.getByText("Schuine delen samen plaatsen")).toBeVisible();
  const telling = paneel.getByTestId("grijsbord-telling").first();
  const aantal = async () => (await telling.innerText()).match(/\d+ × A\d|\d+ × [^,·]+/g)!.reduce((t, x) => t + Number(x.split(" ")[0]), 0);
  const aan = await aantal();
  await schakelaar.uncheck();
  await expect.poll(aantal).toBeGreaterThan(aan);
  await schakelaar.check();
  await expect.poll(aantal).toBe(aan);
});

test("SM21: het papierpaneel heeft per papiersoort de schakelaar, standaard aan", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o1"][data-preset=""]').dblclick();
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
  const eerste = page.locator('[data-testid^="samen-"]').first();
  await expect(eerste).toBeChecked();
  await eerste.uncheck();
  await expect(eerste).not.toBeChecked();
});
