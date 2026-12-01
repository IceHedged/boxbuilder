// Plan 0.7.2, deel F (VF1–VF5, VT-1): het canvas van de Studio staat vast. Geen tekst, melding of paneel verandert
// de plaats of de maat van het canvas. Rooktest in de gebouwde app.
import { expect, test, type Page } from "@playwright/test";
import { metingen, openInStudio } from "./helpers/studio";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

for (const [naam, breedte] of [["1280 px breed", 1280], ["smal venster (1000 px)", 1000]] as const) {
  test(`VT-1: het canvas staat vast bij elk gereedschap, filter, selectie, melding en paneel (${naam})`, async ({ page }) => {
    await page.setViewportSize({ width: breedte, height: 720 });
    await openInStudio(page);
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
    // plan UI-vernieuwing: het filter is een groep schakelaars in de optiezone
    const filter = page.getByRole("group", { name: "Wat Selecteren kiest" });
    for (const f of ["gaten", "lijnen", "alles"]) {
      await filter.getByRole("button", { name: new RegExp(`: ${f}$`) }).click();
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
    // een bewerking (de knop Ongedaan maken krijgt een tekst) en weer ongedaan maken
    await page.keyboard.press("Escape");
    await page.keyboard.press("h");
    const doekVak = (await page.locator("svg.doek").boundingBox())!;
    await page.mouse.click(doekVak.x + doekVak.width - 60, doekVak.y + doekVak.height - 80);
    await vast("gat plaatsen (Ongedaan maken krijgt een label)");
    await page.keyboard.press("Control+z");
    await vast("ongedaan maken");
    await page.keyboard.press("v");
    // meldingen: een melding verschijnt en verdwijnt (Ctrl+R zonder selectie)
    await page.keyboard.press("Escape");
    await page.keyboard.press("Control+r");
    await expect(page.getByRole("status").filter({ hasText: /\S/ }).first()).toBeVisible();
    await vast("melding verschijnt");
    await page.locator("[data-toast]").getByRole("button", { name: "Sluiten" }).first().click();
    await vast("melding gesloten");
    // naaisimulatie
    await page.keyboard.press("s");
    await vast("naaisimulatie aan");
    await page.keyboard.press("ArrowRight");
    await vast("simulatie: volgende stap");
    await page.keyboard.press("Escape");
    await vast("naaisimulatie uit");
    // VF5 en U2: een zwevend venster verandert het canvas niet
    for (const v of ["Reeks", "Controles", "Modules"]) {
      await page.getByRole("button", { name: v, exact: true }).click();
      await vast(`venster ${v} open`);
      await page.getByRole("button", { name: v, exact: true }).click();
      await vast(`venster ${v} dicht`);
    }
  });
}

test("VF2: de statusbalk heeft een vaste hoogte, met of zonder melding", async ({ page }) => {
  await openInStudio(page);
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
