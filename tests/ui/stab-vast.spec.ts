// Plan 0.7.2, deel F (VF1–VF5, VT-1): het canvas van de Studio staat vast. Geen tekst, melding of paneel verandert
// de plaats of de maat van het canvas. Rooktest in de gebouwde app.
import { expect, test, type Page } from "@playwright/test";
import { importeerLotus } from "./helpers/stab";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

async function metingen(page: Page) {
  return page.evaluate(() => {
    const r = (document.querySelector("svg.doek") as SVGElement).getBoundingClientRect();
    const g = (document.querySelector("svg.doek [data-gat]") as SVGElement).getBoundingClientRect();
    return { x: r.x, y: r.y, b: r.width, h: r.height, gx: g.x, gy: g.y };
  });
}

async function openLotusInStudio(page: Page) {
  await importeerLotus(page);
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await page.locator("[data-ontwerp]").first().click();
  await page.getByRole("button", { name: "Openen in Studio" }).click();
  await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
  // wacht tot het canvas zijn maat kent en niet meer verandert
  await page.waitForTimeout(400);
}

for (const [naam, breedte] of [["1280 px breed", 1280], ["smal venster (1000 px)", 1000]] as const) {
  test(`VT-1: het canvas staat vast bij elk gereedschap, filter, selectie, melding en paneel (${naam})`, async ({ page }) => {
    await page.setViewportSize({ width: breedte, height: 720 });
    await openLotusInStudio(page);
    const basis = await metingen(page);
    const vast = async (stap: string) => {
      const nu = await metingen(page);
      expect(nu, `na: ${stap}`).toEqual(basis); // 0 px verschil (VF1)
    };

    // elk gereedschap (VF4)
    for (const toets of ["l", "h", "k", "t", "e", "v"]) {
      await page.keyboard.press(toets);
      await vast(`gereedschap ${toets}`);
    }
    // de filters van Selecteren
    const filter = page.getByRole("combobox", { name: "Wat Selecteren kiest" });
    for (const f of ["holes", "lines", "all"]) {
      await filter.selectOption(f);
      await vast(`filter ${f}`);
    }
    // selecteren: klik, Shift, Ctrl en een kader
    const gaten = page.locator("svg.doek [data-gat]");
    await gaten.nth(0).click({ force: true });
    await vast("klik op een gat");
    await gaten.nth(1).click({ force: true, modifiers: ["Shift"] });
    await vast("Shift-klik");
    await gaten.nth(2).click({ force: true, modifiers: ["Control"] });
    await vast("Ctrl-klik");
    const doek = (await page.locator("svg.doek").boundingBox())!;
    await page.mouse.move(doek.x + 8, doek.y + 8);
    await page.mouse.down();
    await page.mouse.move(doek.x + doek.width / 2, doek.y + doek.height / 2, { steps: 4 });
    await vast("kader slepen (tijdens)");
    await page.mouse.up();
    await vast("kader slepen (klaar)");
    // Verplaatsen en Kopiëren met Esc
    await page.keyboard.press("Control+a");
    await vast("alles selecteren");
    await page.keyboard.press("m");
    await page.keyboard.press("ArrowRight");
    await vast("Verplaatsen met spook");
    await page.keyboard.press("Escape");
    await vast("Verplaatsen gestopt met Esc");
    await page.keyboard.press("c");
    await page.keyboard.press("ArrowDown");
    await vast("Kopiëren met spook");
    await page.keyboard.press("Escape");
    await vast("Kopiëren gestopt met Esc");
    // meldingen: een melding verschijnt en verdwijnt (Ctrl+R zonder selectie)
    await page.keyboard.press("Escape");
    await page.keyboard.press("Control+r");
    await expect(page.getByRole("status").filter({ hasText: /\S/ }).first()).toBeVisible();
    await vast("melding verschijnt");
    await page.getByRole("button", { name: "Sluiten" }).first().click();
    await vast("melding gesloten");
    // naaisimulatie
    await page.keyboard.press("s");
    await vast("naaisimulatie aan");
    await page.keyboard.press("ArrowRight");
    await vast("simulatie: volgende stap");
    await page.keyboard.press("Escape");
    await vast("naaisimulatie uit");
    // VF5: een paneel dat van inhoud verandert, verandert het canvas niet
    await page.getByLabel("De gemaakte reeks tonen").check();
    await vast("paneel Reeks open");
    await page.getByLabel("De gemaakte reeks tonen").uncheck();
    await vast("paneel Reeks dicht");
  });
}

test("VF2: de statusruimte in de bovenbalk is altijd gereserveerd, ook zonder tekst", async ({ page }) => {
  await openLotusInStudio(page);
  const status = page.locator("[data-studio-status]");
  const hoogte = async () => (await status.boundingBox())!.height;
  const leeg = await hoogte();
  expect(leeg).toBeGreaterThan(10);
  await page.keyboard.press("Control+r"); // melding
  await expect(status).toContainText(/\S/);
  expect(await hoogte()).toBe(leeg);
  await page.keyboard.press("l"); // andere hulptekst
  expect(await hoogte()).toBe(leeg);
});
