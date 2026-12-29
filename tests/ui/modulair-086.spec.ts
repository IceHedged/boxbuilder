// Bouwplan 0.8.6, stap G: de rooktests van de bediening van plak 1 en 2 (MT19, MT23; O11).
// MT19: Lege basisdoos → Niveau → Lade (klik, klik = andere wand) → Klep op niveau 2 → Greep → Gum → Ongedaan maken →
// Export → PDF (het Deurtje komt in stap J); een proefontwerp met één fout → de klik op "Handleiding: 1 fout" kiest de cel.
// MT23: Vakken als steun (MU30), Vakken op een niveau en een schot slepen (MU31, MU32, DR8), en de Richel in de PDF.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const doek = (page: Page) => page.getByTestId("weergave3d");
const delen = async (page: Page) => Number(/\d+/.exec((await page.locator("[data-delen]").textContent()) ?? "")?.[0]);
type Doek = HTMLElement & {
  puntOpScherm: (p: number[]) => { x: number; y: number };
  blokOp: (x: number, y: number) => string | null;
  sleepinfo: (id: string) => { x: number; y: number; perMm: { x: number; y: number } } | null;
};

/** Het schermpunt van een punt in de maten van het ontwerp (de doos staat om het midden: x en z vanaf het midden). */
async function scherm(page: Page, p: [number, number, number]) {
  return doek(page).evaluate((h, punt) => (h as Doek).puntOpScherm(punt), p);
}

/** Een klik met het gekozen gereedschap op een schermpunt (eerst de muis erheen: de geest, MB1). */
async function klik(page: Page, p: { x: number; y: number }) {
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
}

/** Het eerste punt van de lijst waar het blok `id` zichtbaar is (niet achter een ander deel). */
async function zichtbaarPunt(page: Page, id: string, punten: [number, number, number][]) {
  const p = await doek(page).evaluate(
    (h, { id, punten }) => {
      const d = h as Doek;
      return punten.map((q) => d.puntOpScherm(q)).find((s) => d.blokOp(s.x, s.y) === id) ?? null;
    },
    { id, punten },
  );
  expect(p, `${id} is nergens zichtbaar`).not.toBeNull();
  return p!;
}

/** Het bovenaanzicht (SL9): de camera recht boven de doos; even wachten tot de camera stilstaat (zoals MT7). */
async function vanBoven(page: Page) {
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await expect(werkbalk(page).getByRole("button", { name: "Bovenaanzicht" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(300);
}

/** MT7: Export → PDF: de PDF komt als download met de naam van het ontwerp. */
async function naarPdf(page: Page, naam: string) {
  await werkbalk(page).getByRole("button", { name: "PDF", exact: true }).click();
  const scherm = page.locator("[data-export]");
  await expect(scherm).toBeVisible();
  await expect(page.locator("[data-paginanummer]")).toContainText("/", { timeout: 120_000 });
  const download = page.waitForEvent("download", { timeout: 240_000 });
  await scherm.getByRole("button", { name: "Exporteren", exact: true }).click();
  expect((await download).suggestedFilename()).toBe(naam);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

test("MT19: Lege basisdoos → Niveau → Lade (klik, klik) → Klep op niveau 2 → Greep → Gum → Ongedaan maken → Export → PDF", async ({ page }) => {
  test.setTimeout(400_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await vanBoven(page);
  const midden = await scherm(page, [0, 5, 0]);
  const knoop = (soort: string, pad: string) => page.locator(`[data-opbouw="${soort}"][data-opbouw-pad="${pad}"]`);

  // MU2: Niveau: twee niveaus
  await gereedschap(page).locator('[data-gereedschap="niveau"]').click();
  await klik(page, midden);
  await expect(knoop("niveau", "0.0.1")).toBeVisible();

  // MU15: Lade op niveau 1 (gekozen in Opbouw): voor; een tweede klik op dezelfde cel = de volgende wand (MR26)
  await knoop("niveau", "0.0.0").click();
  await gereedschap(page).locator('[data-gereedschap="lade"]').click();
  await klik(page, { x: midden.x + 2, y: midden.y });
  await expect(knoop("lade", "0.0.0")).toContainText("Lade voor");
  await expect(page.locator('[data-lade-kant="voor"]')).toHaveAttribute("aria-pressed", "true");
  // MB3: Lade blijft na een klik het gereedschap
  await expect(gereedschap(page).locator('[data-gereedschap="lade"]')).toHaveAttribute("aria-pressed", "true");
  await klik(page, { x: midden.x + 4, y: midden.y });
  await expect(knoop("lade", "0.0.0")).toContainText("Lade rechts");
  await expect(page.locator('[data-lade-kant="rechts"]')).toHaveAttribute("aria-pressed", "true");
  // GP1, GP3, GP5: tot stap K was de halve maan grijs (V85); sinds stap K kan zij, in het front van de lade
  await expect(page.locator('[data-greep="halveMaan"]')).toBeVisible();
  await expect(page.locator('[data-greep="halveMaan"]')).not.toHaveAttribute("aria-disabled", "true");

  // MU16: Klep op niveau 2: het scharnier achter, het lipje als greep
  await knoop("niveau", "0.0.1").click();
  await gereedschap(page).locator('[data-gereedschap="klep"]').click();
  const metKlep = (await delen(page)) + 0;
  await klik(page, { x: midden.x + 6, y: midden.y });
  await expect(knoop("dek", "0.0.1")).toContainText("Klep · lipje");
  expect(await delen(page)).toBeGreaterThan(metKlep);
  await expect(page.locator('[data-klep="klep"]')).toHaveAttribute("aria-pressed", "true");

  // MU19, GP5: Greep: een klik op de cel met de klep: de volgende greep (knop)
  await gereedschap(page).locator('[data-gereedschap="greep"]').click();
  await klik(page, { x: midden.x + 8, y: midden.y });
  await expect(knoop("dek", "0.0.1")).toContainText("Klep · knop");
  await expect(page.locator('[data-greep="knop"]')).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/docs/0.8.6/png/studio/lade-klep-greep.png" });
  const met = await delen(page);

  // MU20: Gum op de klep: hij gaat weg (met zijn knop); MU13: Ongedaan maken brengt hem terug
  await gereedschap(page).locator('[data-gereedschap="gum"]').click();
  await klik(page, { x: midden.x + 10, y: midden.y });
  await expect(knoop("dek", "0.0.1")).toHaveCount(0);
  expect(await delen(page)).toBeLessThan(met);
  await page.keyboard.press("Escape");
  await expect(werkbalk(page).getByRole("button", { name: /Ongedaan maken: Gum/ })).toBeVisible();
  await page.keyboard.press("Control+z");
  await expect(knoop("dek", "0.0.1")).toContainText("Klep · knop");
  await expect.poll(() => delen(page)).toBe(met);

  await naarPdf(page, "Lege basisdoos.pdf");
});

test("MT19, O11: een proefontwerp met één fout: de klik op 'Handleiding: 1 fout' kiest de cel van die fout", async ({ page }) => {
  test.setTimeout(120_000);
  // tests/fixtures/0.8.6/proef-een-fout.boxbuilder: drie niveaus in een smalle, hoge doos (80 × 300 × 300); de beeldproef
  // vindt één fout (BC2b, de stap van de steunen van vak 1, cel 0.0.0)
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: "proef-een-fout.boxbuilder", mimeType: "application/json", buffer: readFileSync("tests/fixtures/0.8.6/proef-een-fout.boxbuilder") });
  const chip = page.locator("[data-handleiding]");
  await expect(chip).toHaveText("Handleiding: 1 fout", { timeout: 60_000 });
  await expect(chip).toHaveAttribute("data-tip", /BC2b/);
  await chip.click();
  await expect(page.locator("[data-celpad]")).toHaveAttribute("data-celpad", "0.0.0");
  await expect(page.locator('section[data-eg="cel"]')).toBeVisible();
  await page.screenshot({ path: "test-results/docs/0.8.6/png/studio/handleiding-fout.png" });
});

test("MT23, MU30: Naaidoos → Kiezen op de steun → Eigenschappen › Vakken → 2 vakken → de bak rust op het schot", async ({ page }) => {
  await nieuwOntwerp(page, "modulair", "naaidoos");
  // de losse bak omhoog (MU9): de steun ST1a tegen de achterwand van vak 1 is te zien
  await page.locator("[data-uit-elkaar]").fill("1");
  await expect(page.locator("[data-uit-elkaar]")).toHaveValue("1");
  const punten: [number, number, number][] = [];
  for (let x = -110; x <= -10; x += 10) for (const y of [45, 30, 15]) punten.push([x, y, -72.6]);
  await klik(page, await zichtbaarPunt(page, "ST1a", punten));
  // MU30: de groep Vakken van de cel die de steun draagt (vak 1, niveau 1)
  const vakken = page.locator('section[data-eg="vakken"]');
  await expect(vakken.getByTestId("vakkenpaneel").locator("h2")).toHaveText("Vakken · vak 1 · niveau 1");
  const voor = await delen(page);
  await vakken.locator('[data-actie="vak-erbij-0"]').click();
  await expect(vakken.locator("#aantal-vakken")).toHaveValue("2");
  await expect.poll(() => delen(page)).toBeGreaterThan(voor);
  // DR6: met meer dan één vak is de drager van niveau 2 (de cel met de bak) van de soort vakken: de bak rust op het schot
  await toonVenster(page, "Opbouw");
  await page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.1"]').click();
  await expect(page.locator('[data-eg-dragersoort="vakken"]')).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/docs/0.8.6/png/studio/vakken-als-steun.png" });
});

test("MT23, MU31, MU32: Lege basisdoos → Niveau → Bak → Vakken op niveau 1 → schot onder de bak → schot omhoog slepen", async ({ page }) => {
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await vanBoven(page);
  const midden = await scherm(page, [0, 5, 0]);
  await gereedschap(page).locator('[data-gereedschap="niveau"]').click();
  await klik(page, midden);
  await expect(page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.1"]')).toBeVisible();
  // MB3: Niveau en Bak kiezen geen cel: de bak komt in de cel onder de muis (het bovenste niveau)
  await gereedschap(page).locator('[data-gereedschap="bak"]').click();
  await klik(page, { x: midden.x + 2, y: midden.y });
  await expect(page.locator('[data-opbouw="bak"]')).toHaveCount(1);

  // MU31: Vakken (W) op niveau 1 (een cel met een niveau erboven): de vakken komen in die cel
  await page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.0"]').click();
  await page.locator("body").click({ position: { x: 2, y: 300 } });
  await page.keyboard.press("w");
  await expect(gereedschap(page).locator('[data-gereedschap="vakken"]')).toHaveAttribute("aria-pressed", "true");
  const voor = await delen(page);
  await klik(page, { x: midden.x + 4, y: midden.y });
  await expect.poll(() => delen(page)).toBe(voor + 1);
  await expect(page.getByTestId("vakkenpaneel").locator("h2")).toHaveText("Vakken · vak 1 · niveau 1");
  await expect(page.locator("#aantal-vakken")).toHaveValue("2");

  // MU32, DR8: de bovenkant van het dragende schot is een greep (met Niveau); slepen verandert de maat op het model
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await expect(werkbalk(page).getByRole("button", { name: "Bovenaanzicht" })).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(300);
  await gereedschap(page).locator('[data-gereedschap="niveau"]').click();
  const maat = page.locator('[data-maatlijn="cel.hoogte"]');
  await expect(maat).toHaveText("33,7");
  const info = await doek(page).evaluate((h) => (h as Doek).sleepinfo("CK1a"));
  expect(info).not.toBeNull();
  await page.mouse.move(info!.x, info!.y);
  await page.mouse.down();
  await page.mouse.move(info!.x + info!.perMm.x * 10, info!.y + info!.perMm.y * 10, { steps: 5 });
  await expect(maat).toHaveText("43,7");
  await page.screenshot({ path: "test-results/docs/0.8.6/png/studio/schot-slepen.png" });
  await page.mouse.up();
  await expect(maat).toHaveText("43,7");
});

test("MT23, MU29: Naaidoos → drager Richel → Export: de PDF heeft de stap met de mal", async ({ page }) => {
  test.setTimeout(400_000);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await toonVenster(page, "Opbouw");
  await page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.1"]').click();
  // besluit V88: de optiezone van Kiezen toont de soort van de drager en Bovenkant dicht, niet de zijden
  await expect(page.locator("[data-dragersoort]")).toHaveCount(3);
  await expect(page.locator("[data-drager]")).toHaveCount(0);
  await page.locator('[data-dragersoort="richel"]').click();
  await expect(page.locator('[data-dragersoort="richel"]')).toHaveAttribute("aria-pressed", "true");
  await werkbalk(page).getByRole("button", { name: "PDF", exact: true }).click();
  const nummer = page.locator("[data-paginanummer]");
  await expect(nummer).toContainText("/", { timeout: 120_000 });
  // blader naar de stap "Richels … plaatsen"; het beeld van de pagina (SVG) noemt de mal (beeld.malPlaats)
  for (let i = 0; i < 40 && !/Richels .* plaatsen/.test((await nummer.textContent()) ?? ""); i++) {
    const tekst = await nummer.textContent();
    await page.getByRole("button", { name: "Volgende pagina" }).click();
    await expect(nummer).not.toHaveText(tekst ?? "");
  }
  await expect(nummer).toContainText(/Richels in vak 1 plaatsen/);
  const src = (await page.locator("[data-voorbeeld] img").getAttribute("src")) ?? "";
  const svg = await page.evaluate(async (u) => await (await fetch(u)).text(), src);
  expect(svg).toContain("mal van");
  const download = page.waitForEvent("download", { timeout: 240_000 });
  await page.locator("[data-export]").getByRole("button", { name: "Exporteren", exact: true }).click();
  expect((await download).suggestedFilename()).toBe("Naaidoos.pdf");
});
