// H27, 27.35 FA24, AT7, FA9 (0.9.12, fase E, na STOP 2): de schakelaar Stopnok, en het proefstuk van de trap kleiner maken zoals een
// gebruiker dat doet: past de trap even niet, dan blijven haar eigenschappen staan, met de reden en de kleinste maten. Met
// FOTO_MAP=<map> maakt de test een schermbeeld van het kleine proefstuk zonder stopnok, open (beeld-nok-uit.png).
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, zorgVoorVenster } from "../../helpers/box";
import { kiesUit } from "../../helpers/keuzelijst";

const bediening = (page: Page) => page.locator("[data-opbouw-venster] [data-ob-bediening]");
const eigenschappen = (page: Page) => bediening(page).locator("[data-ob-eigenschappen]");
const ongedaan = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ });

test.use({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, actionTimeout: 15_000 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await zorgVoorVenster(page, "Opbouw");
  await kiesUit(bediening(page).getByTestId("ob-voorbeeld"), /proefstuk/i);
  await bediening(page).locator('[data-ob-romp="r1"] [data-ob-kies]').click();
  await expect(eigenschappen(page)).toHaveAttribute("data-ob-eigenschappen", "r1");
});

/** Een maat typen, teken voor teken: onderweg staat er ook een veel te kleine maat in het ontwerp. */
async function typ(page: Page, id: string, waarde: string) {
  const veld = page.locator(`#${id}`);
  await veld.fill("");
  await veld.pressSequentially(waarde, { delay: 30 });
  await veld.press("Tab");
  await expect(veld).toHaveValue(waarde);
}

test("FA24: de stopnok uit: de trap mag 14 korter zijn; weer aan in een te korte doos is geweigerd met de maat; Ongedaan maken", async ({ page }) => {
  test.setTimeout(120_000);
  const e = eigenschappen(page);
  const nok = e.locator("[data-ob-nok]");
  const kleinst = e.locator('[data-ob-uitkomst="kleinst"]');
  await expect(nok).toHaveAttribute("aria-checked", "true");
  await expect(nok).toHaveAttribute("data-tip", /Zonder stopnok mag de trap korter zijn/);
  await expect(kleinst).toContainText("de doos ten minste 223 mm lang");
  await nok.click();
  await expect(nok).toHaveAttribute("aria-checked", "false");
  await expect(kleinst).toContainText("de doos ten minste 209 mm lang");
  await typ(page, "Li", "215");
  await expect(kleinst).toBeVisible();
  await nok.click();
  await expect(e.locator('[data-ob-fout="trap-nok"]')).toContainText("Maak de bak eronder ten minste 223 mm lang.");
  await expect(nok).toHaveAttribute("aria-checked", "false");
  await typ(page, "Li", "230");
  await nok.click();
  await expect(nok).toHaveAttribute("aria-checked", "true");
  await ongedaan(page).click();
  await expect(nok).toHaveAttribute("aria-checked", "false");
});

test("AT7, FA9: eerst de doos korter, dan pas de trap kleiner: de eigenschappen blijven staan, en het kleine proefstuk staat er", async ({ page }) => {
  test.setTimeout(120_000);
  const e = eigenschappen(page);
  const niet = e.locator("[data-ob-trap-niet]");
  await typ(page, "Li", "139");
  await expect(niet).toContainText("De trap wordt nu niet gebouwd.");
  await expect(niet).toContainText("ten minste 223 mm lang");
  await typ(page, "ob-trap-aantal", "2");
  await typ(page, "zwenk-hb", "25");
  await expect(niet).toContainText("ten minste 153 mm lang");
  // (de trap staat in het ontwerp te kort: de stopnok uit maakt haar passend)
  await e.locator("[data-ob-nok]").click();
  await expect(niet).toHaveCount(0);
  await typ(page, "Wi", "60");
  await typ(page, "Hi", "30");
  await expect(e.locator('[data-ob-uitkomst="kleinst"]')).toContainText("de doos ten minste 139 mm lang");
  await expect(eigenschappen(page)).toHaveAttribute("data-ob-eigenschappen", "r1");
  if (process.env.FOTO_MAP) {
    await openDicht(page);
    await page.locator("[data-open-dicht]").getByRole("slider", { name: "Alles" }).fill("1");
    await e.locator("[data-ob-nok]").scrollIntoViewIfNeeded();
    await page.mouse.move(800, 60);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${process.env.FOTO_MAP}/beeld-nok-uit.png` });
  }
});

test("AT7, ZN2: een ander bakje kiezen terwijl de trap niet past; past zij weer, dan is dat de gekozen romp", async ({ page }) => {
  await typ(page, "Li", "150");
  await expect(eigenschappen(page).locator("[data-ob-trap-niet]")).toBeVisible();
  await bediening(page).locator('[data-ob-romp="r2"] [data-ob-kies]').click();
  await expect(eigenschappen(page)).toHaveAttribute("data-ob-eigenschappen", "r2");
  await typ(page, "Li", "240");
  await expect(eigenschappen(page)).toHaveAttribute("data-ob-eigenschappen", "r2");
  await expect(bediening(page).locator('[data-ob-romp="r2"] [data-ob-kies]')).toHaveAttribute("aria-pressed", "true");
});
