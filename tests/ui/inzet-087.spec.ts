// Bouwplan 0.8.7, stap F: de rooktest van de inzet (MT37, het deel van de inzet; MU34–MU39).
// Lege basisdoos → Inzet (X) → Uitsnedes bewerken → rechthoek → slepen → Met lippen → voorwerp kiezen → sluiten →
// Export → de PDF heeft het vel vouwkarton. Schermbeelden van de editor in docs/0.8.7/png/studio/.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { puntOpScherm: (p: number[]) => { x: number; y: number } };

// de schermbeelden zijn voor de gebruiker: scherp (deviceScaleFactor 2)
test.use({ deviceScaleFactor: 2 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

test("MT37: Lege basisdoos → Inzet → Uitsnedes bewerken → rechthoek → slepen → Met lippen → voorwerp → sluiten → PDF met vouwkarton", async ({ page }) => {
  test.setTimeout(400_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(300);
  const midden = await doek(page).evaluate((h) => (h as Doek).puntOpScherm([0, 5, 0]));

  // MU34: Inzet (X) is vrij; een klik in de cel zet de inzet erin
  const knop = gereedschap(page).locator('[data-gereedschap="inzet"]');
  await expect(knop).toBeVisible();
  await page.keyboard.press("x");
  await expect(knop).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(midden.x, midden.y);
  await page.mouse.click(midden.x, midden.y);
  await expect(page.locator('[data-opbouw="inzet"]')).toHaveCount(1);
  // MU35: de groep Inzet in Eigenschappen: vouwkarton, hoogte, speling, uitsnedes
  await expect(page.getByTestId("eg-inzet-materiaal")).toContainText("Vouwkarton 350 g");
  await expect(page.locator("[data-eg-uitsnedes] li")).toHaveCount(1); // "geen"

  // MU36: de editor
  await page.locator("[data-eg-uitsnedes-bewerken]").click();
  const editor = page.getByRole("dialog", { name: /Uitsnedes van de inzet/ });
  await expect(editor).toBeVisible();
  await editor.locator('[data-uitsnede-vorm="rechthoek"]').click();
  await expect(editor.locator("[data-uitsnede]")).toHaveCount(1);
  const x0 = Number(await editor.locator('[data-uitsnede-veld="x"]').inputValue());

  // slepen: het lijf 20 mm naar rechts (op ware verhouding)
  const lijf = editor.locator("[data-uitsnede] path.lijf").first();
  const kader = (await lijf.boundingBox())!;
  const doekKader = (await editor.locator("[data-uitsnede-doek]").boundingBox())!;
  const vb = (await editor.locator("[data-uitsnede-doek]").getAttribute("viewBox"))!.split(" ").map(Number);
  const pxPerMm = Math.min(doekKader.width / vb[2]!, doekKader.height / vb[3]!);
  const a = { x: kader.x + kader.width / 2, y: kader.y + kader.height / 2 };
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 10 * pxPerMm, a.y, { steps: 5 });
  await page.mouse.move(a.x + 20 * pxPerMm, a.y, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => Number(await editor.locator('[data-uitsnede-veld="x"]').inputValue())).toBeGreaterThan(x0 + 15);

  // Met lippen, en het flesje als voorwerp (MU38): de maat volgt het voorwerp met speling
  await editor.locator('[data-uitsnede-soort="lippen"]').click();
  await expect(editor.locator('[data-uitsnede-soort="lippen"]')).toHaveAttribute("aria-checked", "true");
  await editor.getByTestId("uitsnede-voorwerp").click();
  await page.getByRole("option", { name: /^Flesje/ }).click();
  await expect(editor.locator('[data-uitsnede-veld="l"]')).toHaveValue("122");
  await expect(editor.locator("[data-uitsnede-meldingen]")).toBeVisible();
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/uitsnede-editor.png" });

  // Ctrl + Z: één stap terug (het voorwerp), Ctrl + Y: weer vooruit
  await editor.getByTestId("uitsnede-voorwerp").focus();
  await page.keyboard.press("Control+z");
  await expect(editor.getByTestId("uitsnede-voorwerp")).toContainText("Geen voorwerp");
  await page.keyboard.press("Control+y");
  await expect(editor.getByTestId("uitsnede-voorwerp")).toContainText("Flesje");

  // sluiten: één stap in de geschiedenis van de Studio
  await editor.getByRole("button", { name: "Sluiten en bewaren" }).click();
  await expect(editor).toHaveCount(0);
  await expect(page.locator("[data-eg-uitsnedes] li")).toHaveCount(1);
  await expect(page.locator("[data-eg-uitsnedes]")).toContainText("Flesje 122 × 42, met lippen");
  await expect(page.locator('[data-opbouw="uitsnede"]')).toHaveCount(1);
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/inzet-eigenschappen.png" });

  // Export: de PDF heeft het vel vouwkarton (MD22)
  await werkbalk(page).getByRole("button", { name: "PDF", exact: true }).click();
  const nummer = page.locator("[data-paginanummer]");
  await expect(nummer).toContainText("/", { timeout: 120_000 });
  const aantal = Number(/\/\s*(\d+)/.exec((await nummer.textContent()) ?? "")?.[1]);
  const titels: string[] = [];
  for (let i = 0; i < aantal; i++) {
    const tekst = (await nummer.textContent()) ?? "";
    titels.push(tekst);
    if (i < aantal - 1) {
      await page.getByRole("button", { name: "Volgende pagina" }).click();
      await expect(nummer).not.toHaveText(tekst);
    }
  }
  expect(titels.some((x) => /Vouwkarton 350 g/.test(x)), titels.join("\n")).toBe(true);
  const download = page.waitForEvent("download", { timeout: 240_000 });
  await page.locator("[data-export]").getByRole("button", { name: "Exporteren", exact: true }).click();
  expect((await download).suggestedFilename()).toBe("Lege basisdoos.pdf");
});
