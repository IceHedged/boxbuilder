// Hotfix 0.9.1, SV11 f (MT56): een SVG-pad inlezen als uitsnede. Lege basisdoos → Inzet (X) → Uitsnedes bewerken →
// SVG inlezen → plakken → Lezen → maat (vaste verhouding) en naam → Plaatsen → Ctrl + Z / Ctrl + Y → een bestand kiezen
// → een weigering → Sluiten en bewaren → de vorm in 3D (een gat in het plateau). Schermbeelden in docs/0.9.1/png/.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { puntOpScherm: (p: number[]) => { x: number; y: number }; blokOp: (x: number, y: number) => string | null };

// een kruis van 60 × 60 (armen 20 breed), zonder eenheid in `d`
const KRUIS = "M20 0 H40 V20 H60 V40 H40 V60 H20 V40 H0 V20 H20 Z";

// de schermbeelden zijn voor de gebruiker: scherp (deviceScaleFactor 2)
test.use({ deviceScaleFactor: 2 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

test("SV11 f: SVG inlezen → plaatsen → ongedaan maken → bewaren → de vorm in 3D", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(300);
  const midden = await doek(page).evaluate((h) => (h as Doek).puntOpScherm([0, 5, 0]));
  await page.keyboard.press("x");
  await expect(gereedschap(page).locator('[data-gereedschap="inzet"]')).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(midden.x, midden.y);
  await page.mouse.click(midden.x, midden.y);
  await expect(page.locator('[data-opbouw="inzet"]')).toHaveCount(1);

  await page.locator("[data-eg-uitsnedes-bewerken]").click();
  const editor = page.getByRole("dialog", { name: /Uitsnedes van de inzet/ });
  await expect(editor).toBeVisible();

  // SV1: de knop "SVG inlezen" opent het venster; plakken van alleen `d`
  await editor.locator("[data-uitsnede-svg]").click();
  const venster = editor.locator("[data-svg-venster]");
  await expect(venster).toBeVisible();
  await expect(venster.locator("[data-svg-plaats]")).toBeDisabled();

  // SV2: een weigering met reden en remedie (twee deelpaden)
  await venster.locator("[data-svg-tekst]").fill("M0 0 H10 V10 Z M20 0 H30 V10 Z");
  await venster.locator("[data-svg-lees]").click();
  await expect(venster.locator('[data-svg-fout="meerVormen"]')).toContainText("Het bestand heeft meer dan één vorm. Voeg de vormen samen in je tekenprogramma.");

  // SV3: zonder eenheid: 80 % van de kleinste zijde van het plateau (128): 102,4 × 102,4
  await venster.locator("[data-svg-tekst]").fill(KRUIS);
  await venster.locator("[data-svg-lees]").click();
  await expect(venster.locator("[data-svg-fout]")).toHaveCount(0);
  await expect(venster.locator("[data-svg-voorbeeld]")).toBeVisible();
  await expect(venster.locator("[data-svg-l]")).toHaveValue("102.4");
  await expect(venster.locator("[data-svg-b]")).toHaveValue("102.4");
  await expect(venster.locator("[data-svg-punten]")).toHaveAttribute("data-svg-punten", "12");
  // SV6: de maat met vaste verhouding, en een naam
  await venster.locator("[data-svg-l]").fill("60");
  await venster.locator("[data-svg-l]").press("Tab");
  await expect(venster.locator("[data-svg-b]")).toHaveValue("60");
  await venster.locator("[data-svg-naam]").fill("Kruis");
  await page.screenshot({ path: "test-results/docs/0.9.1/png/svg-venster.png" });

  // SV6: Plaatsen: in het midden van het plateau (198 × 128: 99, 64), een veelhoek van 60 × 60
  await venster.locator("[data-svg-plaats]").click();
  await expect(venster).toHaveCount(0);
  await expect(editor.locator("[data-uitsnede]")).toHaveCount(1);
  await expect(editor.locator('[data-uitsnede-veld="x"]')).toHaveValue("99");
  await expect(editor.locator('[data-uitsnede-veld="y"]')).toHaveValue("64");
  await expect(editor.locator('[data-uitsnede-veld="l"]')).toHaveValue("60");
  await expect(editor.locator('[data-uitsnede-veld="b"]')).toHaveValue("60");
  // een gewone veelhoek: alleen open (K10), met 12 punten om te slepen
  await expect(editor.locator('[data-uitsnede-soort="lippen"]')).toBeDisabled();
  await expect(editor.locator("[data-uitsnede-punt]")).toHaveCount(12);
  await expect(editor.locator("[data-uitsnede-meldingen] .fout")).toHaveCount(0);
  await page.screenshot({ path: "test-results/docs/0.9.1/png/svg-geplaatst.png" });

  // SV6: ongedaan maken neemt het plaatsen terug in één stap; opnieuw zet het terug
  await editor.locator("[data-uitsnede-svg]").focus();
  await page.keyboard.press("Control+z");
  await expect(editor.locator("[data-uitsnede]")).toHaveCount(0);
  await page.keyboard.press("Control+y");
  await expect(editor.locator("[data-uitsnede]")).toHaveCount(1);
  await editor.locator("[data-uitsnede-ongedaan]").click();
  await expect(editor.locator("[data-uitsnede]")).toHaveCount(0);
  await editor.locator("[data-uitsnede-opnieuw]").click();
  await expect(editor.locator("[data-uitsnede]")).toHaveCount(1);

  // SV1: een bestand kiezen (met eenheid: de halve cirkel van 40 × 20 mm); dan annuleren: er verandert niets
  await editor.locator("[data-uitsnede-svg]").click();
  await editor.locator("[data-svg-bestand]").setInputFiles("tests/fixtures/svg/A-abs.svg");
  await expect(editor.locator("[data-svg-l]")).toHaveValue("40");
  await expect(editor.locator("[data-svg-b]")).toHaveValue("20");
  await expect(editor.locator("[data-svg-naam]")).toHaveValue("A-abs");
  await editor.locator("[data-svg-annuleer]").click();
  await expect(editor.locator("[data-svg-venster]")).toHaveCount(0);
  await expect(editor.locator("[data-uitsnede]")).toHaveCount(1);

  // bewaren: één stap in de geschiedenis van de Studio
  await editor.getByRole("button", { name: "Sluiten en bewaren" }).click();
  await expect(editor).toHaveCount(0);
  await expect(page.locator("[data-eg-uitsnedes] li")).toHaveCount(1);
  await expect(page.locator('[data-opbouw="uitsnede"]')).toHaveCount(1);

  // de vorm in 3D: van boven kijk je in het midden van het kruis door het gat; in een hoek van de omvattende rechthoek
  // (buiten het kruis) ligt het plateau. De inzet ligt in het midden van de cel; zijn plateau op ongeveer 36 hoog.
  const boven = werkbalk(page).getByRole("button", { name: "Bovenaanzicht" });
  if ((await boven.getAttribute("aria-pressed")) !== "true") await boven.click();
  await expect(boven).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(500);
  const blokken = await doek(page).evaluate((h) => {
    const d = h as Doek;
    const op = (p: number[]) => {
      const s = d.puntOpScherm(p);
      return d.blokOp(s.x, s.y);
    };
    return { gat: op([0, 36, 0]), hoeken: [op([22, 36, -22]), op([-22, 36, -22]), op([22, 36, 22]), op([-22, 36, 22])] };
  });
  // het plateau rond een uitsnede bestaat uit stukken (inzet.plateau.1 …): de vier hoeken van de omvattende
  // rechthoek (buiten het kruis) zijn plateau, het midden (het gat) niet: daar zie je de bak eronder
  for (const h of blokken.hoeken) expect(h, JSON.stringify(blokken)).toMatch(/^inzet\.plateau/);
  expect(blokken.gat ?? "", JSON.stringify(blokken)).not.toMatch(/^inzet\.plateau/);
  await page.screenshot({ path: "test-results/docs/0.9.1/png/svg-3d.png" });

  // ongedaan maken in de Studio neemt de hele bewerking terug
  await page.keyboard.press("Control+z");
  await expect(page.locator('[data-opbouw="uitsnede"]')).toHaveCount(0);
});
