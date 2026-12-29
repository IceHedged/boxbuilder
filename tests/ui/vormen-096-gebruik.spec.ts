// Bouwplan 0.9, ronde 0.9.5 "nieuwe vormen" (versie 0.9.6), stap D (MT56; besluit V580): de punten die vier blinde
// gebruikers in de draaiende app vonden (toren, ladetoren, zwenkniveaus, lades boven elkaar en de sierkeuzes), elk
// nagespeeld zoals zij het deden. Elke test was rood vóór het herstel.
// Schermbeelden van de draaiende app in docs/0.9.6/scherm/ (1280 × 800, deviceScaleFactor 1).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, toonVenster, zorgVoorVenster } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & {
  blokMaat: (id: string) => number[] | null;
  blokMidden: (id: string) => [number, number, number] | null;
  blokIds: () => string[];
  greepInBeeld: () => boolean;
  puntOpScherm: (p: [number, number, number]) => { x: number; y: number };
  sleepinfo: (id: string) => { x: number; y: number } | null;
};
const MAP = "test-results/docs/0.9.6/scherm";

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });
test.beforeAll(() => mkdirSync(MAP, { recursive: true }));
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

const blok = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);
const ids = (page: Page) => doek(page).evaluate((h) => (h as Doek).blokIds());
const basis = (page: Page, naam: string) => page.locator(`[data-basis="${naam}"]`);
const groep = (page: Page, naam: string) => page.locator(`section[data-eg="${naam}"]`);
const werkRomp = (page: Page, romp: string) => page.locator(`[data-werk-romp="${romp}"]`);
const gereedschap = (page: Page, naam: string) => page.locator(`[data-gereedschap="${naam}"]`);
const status = (page: Page) => page.locator(".statusbalk [data-gekozen]");
const celpad = (page: Page) => page.locator("[data-celpad]");

async function foto(page: Page, naam: string) {
  await page.mouse.move(640, 792);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}
/** Het schermpunt van het midden van een blok in de stand van nu. */
async function puntVan(page: Page, id: string, dy = 0): Promise<{ x: number; y: number }> {
  const p = await doek(page).evaluate(
    (h, [id, dy]) => {
      const d = h as Doek;
      const m = d.blokMidden(id as string);
      return m ? d.puntOpScherm([m[0], m[1] + (dy as number), m[2]]) : null;
    },
    [id, dy] as const,
  );
  expect(p, id).not.toBeNull();
  return p!;
}
async function klikOpBlok(page: Page, id: string, dy = 0) {
  const p = await puntVan(page, id, dy);
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
}
async function schuif(page: Page, kiezer: string, v: number) {
  await page.locator(kiezer).evaluate((el, v) => {
    const i = el as HTMLInputElement;
    i.value = String(v);
    i.dispatchEvent(new Event("input", { bubbles: true }));
  }, v);
}
const sluitOpenDicht = (page: Page) => page.locator("[data-open-dicht]").locator("xpath=ancestor::*[@role='dialog'][1]").getByRole("button", { name: /Sluit/ }).click();
/** De schuif Open – dicht (de rompen, de zwenkbakken, helft B). */
async function openStand(page: Page, v: number) {
  await openDicht(page);
  await schuif(page, "[data-open-dicht-schuif]", v);
  await sluitOpenDicht(page);
  await page.waitForTimeout(300);
}
async function zwenk(page: Page) {
  await nieuwOntwerp(page, "modulair", "leeg");
  await basis(page, "zwenk").click();
  await expect.poll(() => blok(page, "zwenkLinks~A")).toBe(true);
}

test("zwenkniveaus: wat je ziet, klik je aan: een inzet op de open zwenkbak komt in de zwenkbak (ook met Werken in: Doos); Kiezen kiest de romp; de statusbalk noemt namen", async ({ page }) => {
  test.setTimeout(300_000);
  await zwenk(page);
  await openStand(page, 1);
  // Werken in: Doos; Inzet (X) → de muis op de vloer van de open zwenkbak links: de inzet komt in de zwenkbak
  await werkRomp(page, "bak").click();
  await gereedschap(page, "inzet").click();
  await klikOpBlok(page, "zwenkLinks~A", 3);
  await expect(celpad(page)).toHaveAttribute("data-celpad", "zwenkLinks~0.0.0");
  await expect(werkRomp(page, "zwenkLinks")).toHaveAttribute("aria-pressed", "true");
  // Kiezen (V) → een klik in de zwenkbak rechts kiest die romp (de derde weg van V574 (3))
  await gereedschap(page, "kiezen").click();
  await klikOpBlok(page, "zwenkRechts~A", 3);
  await expect(werkRomp(page, "zwenkRechts")).toHaveAttribute("aria-pressed", "true");
  await expect(celpad(page)).toHaveAttribute("data-celpad", "zwenkRechts~0.0.0");
  // de statusbalk: de naam van de romp en de cel, niet het id
  await expect(status(page)).toContainText("Zwenkbak rechts");
  await expect(status(page)).not.toContainText("zwenkRechts");
  await expect(status(page)).not.toContainText("~");
  // O-096-13: de maatlijnen van de gekozen cel gaan mee met de open zwenkbak (zij zweefden boven de doos, op de plaats
  // van de dichte stand): de lengtelijn ligt boven de bak, niet verder dan de halve bak van zijn midden
  const midden = await puntVan(page, "zwenkRechts~A", 3);
  const lijn = await page.locator('[data-maatlijn="cel.lengte"] line').evaluate((l) => ({ x: (Number(l.getAttribute("x1")) + Number(l.getAttribute("x2"))) / 2, y: (Number(l.getAttribute("y1")) + Number(l.getAttribute("y2"))) / 2 }));
  const doekje = (await doek(page).boundingBox())!;
  expect(Math.abs(lijn.x + doekje.x - midden.x)).toBeLessThan(70);
  // Penseel: het vlak onder de muis met de naam van zijn romp
  await gereedschap(page, "penseel").click();
  const p = await puntVan(page, "zwenkRechts~A", 3);
  await page.mouse.move(p.x + 4, p.y + 2);
  await page.mouse.move(p.x, p.y);
  await expect(status(page)).toHaveText(/^Zwenkbak rechts · /);
  await foto(page, "gebruik-zwenk-1-kiezen-open-bak");
});

test("toren: de bakken heten Bak n; geen valse botsingen in ruwe ids (KB5 staat in Meldingen); Ongedaan maken noemt de keuze; Esc legt het gereedschap weg; de melding van het wisselen verdwijnt na de volgende handeling", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await basis(page, "toren").click();
  await expect.poll(() => blok(page, "L5A")).toBe(true);
  await expect(page.locator("[data-basis-melding]")).toHaveCount(1);
  // RP5: in de groep Bakken heet een laag "Bak n", zoals de chips "Werken in"
  const bakken = page.getByTestId("bakkentoren");
  await expect(bakken.locator(".naam").last()).toHaveText("Bak 1");
  await expect(bakken).not.toContainText("Laag 1");
  // de wortel van de kruimels: de basis, niet "Doos"
  await expect(page.locator("[data-kruimel-wortel]")).toHaveText("Toren");
  // Bovenkant: Deksel → de naam van de stap in Ongedaan maken (was "Parameter bovenkant")
  await bakken.getByRole("radio", { name: "Deksel" }).check();
  await expect(ongedaan(page)).toHaveAttribute("data-tip", /Bovenkant: Deksel/);
  // de melding van het wisselen hoort bij het wisselen: na de volgende handeling is zij weg
  await expect(page.locator("[data-basis-melding]")).toHaveCount(0);
  // een lade in bak 1 (de onderste bak van de vaste helft): de toren beweegt in fasen
  await werkRomp(page, "laag1").click();
  await gereedschap(page, "lade").click();
  await klikOpBlok(page, "L1A", 3);
  await expect(page.locator('[data-eg-lade-kant][aria-pressed="true"]')).toHaveCount(1);
  // Esc: het gereedschap weg (Kiezen)
  await page.keyboard.press("Escape");
  await expect(gereedschap(page, "kiezen")).toHaveAttribute("aria-pressed", "true");
  // de statusbalk noemt de bak en de cel, niet het pad
  await expect(status(page)).toContainText("Bak 1");
  await expect(status(page)).not.toContainText("~");
  // H17.6 kent geen fasen en geen modules: geen lijst met ruwe ids; de verwijzing naar het venster Meldingen (KB5)
  await page.locator("[data-kruimel-wortel]").click();
  await expect(bakken.getByTestId("botsing")).toHaveCount(0);
  await expect(bakken.getByTestId("botsing-kb5")).toContainText("venster Meldingen");
  await bakken.getByTestId("botsing-kb5").scrollIntoViewIfNeeded();
  await foto(page, "gebruik-toren-1-bak-namen-kb5");
});

test("zwenkniveaus: de weigering staat onder haar veld en het veld toont weer de waarde; een gebroken kader staat bij de maten met reden en remedie en de zwenkbakken zijn niet te kiezen; de stuklijst noemt elk deel", async ({ page }) => {
  test.setTimeout(300_000);
  await zwenk(page);
  // ZN2: een zwenkbak van 10 hoog: geweigerd, direct onder het veld; het veld toont weer 40
  const hb = page.locator("#zwenk-hb");
  await hb.fill("10");
  await hb.blur();
  await expect(page.locator('[data-fout-bij="zwenk-hb"]')).toContainText("Maak");
  await expect(hb).toHaveValue("40");
  // de weigering hoort bij de poging: na de volgende wijziging is zij weg
  await hb.fill("45");
  await hb.blur();
  await expect(page.locator('[data-fout-bij="zwenk-hb"]')).toHaveCount(0);
  // een lade in de zwenkbak rechts: haar delen hebben een naam in de stuklijst (was 'ST1ZR ST1ZR')
  await werkRomp(page, "zwenkRechts").click();
  await gereedschap(page, "lade").click();
  await klikOpBlok(page, "zwenkRechts~A", 3);
  await expect(page.locator('[data-eg-lade-kant][aria-pressed="true"]')).toHaveCount(1);
  await page.keyboard.press("Escape");
  await toonVenster(page, "Stuklijst");
  const lijst = page.getByTestId("stuklijst");
  const regels = await lijst.locator("tbody tr").evaluateAll((rijen) => rijen.map((r) => [r.querySelector("th")?.textContent?.trim() ?? "", r.querySelector("td")?.textContent?.trim() ?? ""]));
  const zonderNaam = regels.filter(([code, naam]) => !!code && naam === code.replace("◆", ""));
  expect(zonderNaam, "elk deel heeft een naam").toEqual([]);
  expect(regels.find(([code]) => /^LB\d+Z/.test(code!))?.[1]).toMatch(/^Bodem lade · Zwenkbak/);
  await foto(page, "gebruik-zwenk-2-stuklijst-namen");
  await toonVenster(page, "Stuklijst");
  // ZN2: de doos te laag voor de draaipunten (Hi 20): de bakken en de armen worden niet gebouwd. De reden en de remedie
  // staan bij de maten (Basisdoos), en de zwenkbakken zijn niet te kiezen (grijs, met de reden)
  await page.locator("[data-kruimel-wortel]").click();
  await page.keyboard.press("Control+z");
  const hi = page.locator("#Hi");
  await hi.fill("20");
  await hi.blur();
  await expect.poll(() => blok(page, "zwenkLinks~A")).toBe(false);
  await expect(page.locator("[data-basis-kern]")).toContainText("Maak de doos hoger");
  await expect(werkRomp(page, "zwenkLinks")).toHaveAttribute("aria-disabled", "true");
  await expect(werkRomp(page, "zwenkLinks")).toHaveAttribute("data-tip", /Maak de doos hoger/);
  await expect(groep(page, "basisdoos").locator('[data-romp="zwenkRechts"]')).toHaveAttribute("aria-disabled", "true");
  await expect(status(page)).not.toContainText("Zwenkbak");
  await page.locator("[data-basis-kern]").scrollIntoViewIfNeeded();
  await foto(page, "gebruik-zwenk-3-kader-bij-de-maten");
});

test("sierkeuzes: een etiketvak op de lage wand van een zwenkbak: het venster en de rand zijn vóór het plaatsen te kiezen ('Kies een kleiner etiketvak' is uit te voeren)", async ({ page }) => {
  test.setTimeout(300_000);
  await zwenk(page);
  await werkRomp(page, "zwenkLinks").click();
  await toonVenster(page, "Opbouw");
  await page.locator('[data-opbouw="niveau"][data-opbouw-pad="zwenkLinks~0.0.0"]').click();
  const links = page.locator('[data-eg-etiket-kant="links"]');
  // het standaard etiketvak (bord 70 × 45) past niet op de wand van 40 hoog
  await expect(links).toHaveAttribute("data-tip", "Het etiketvak past niet op deze wand. Kies een kleiner etiketvak of een andere wand.");
  await expect(page.locator("[data-etiket-vooraf]")).toHaveCount(1);
  await page.locator("#etiket-b-wand-nieuw").fill("30");
  await page.locator("#etiket-b-wand-nieuw").blur();
  await page.locator("#etiket-h-wand-nieuw").fill("10");
  await page.locator("#etiket-h-wand-nieuw").blur();
  await page.locator("#etiket-rand-wand-nieuw").fill("5");
  await page.locator("#etiket-rand-wand-nieuw").blur();
  await expect(links).not.toHaveAttribute("aria-disabled", "true");
  await links.scrollIntoViewIfNeeded();
  await foto(page, "gebruik-etiket-1-kleiner-vooraf");
  await links.click();
  await expect(links).toHaveAttribute("aria-pressed", "true");
  // het etiketvak staat er, met de gekozen maten (de velden van het etiketvak zelf)
  await expect(page.locator("#etiket-b-wand")).toHaveValue("30");
  await expect(page.locator("#etiket-rand-wand")).toHaveValue("5");
  await expect.poll(async () => (await ids(page)).includes("zwenkLinks~EV1a")).toBe(true);
  await foto(page, "gebruik-etiket-2-op-zwenkbak");
});

test("ladetoren: de optiezone schuift met pijlen en met het wiel (Open – dicht blijft bereikbaar); Gum op de bovenste lade van een reeks haalt lade en niveau in één stap weg", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await basis(page, "ladetoren").click();
  await expect(page.locator("[data-werk-romp]")).toHaveCount(2);
  // de optiezone loopt over (1280 breed): een pijl naar rechts; een klik schuift, daarna is er een pijl naar links
  await gereedschap(page, "lade").click();
  const rechts = page.locator('[data-optiezone-pijl="rechts"]');
  await expect(rechts).toBeVisible();
  const zone = page.locator("[data-optiezone]");
  const voor = await zone.evaluate((z) => z.scrollLeft);
  await rechts.click();
  await expect.poll(() => zone.evaluate((z) => z.scrollLeft)).toBeGreaterThan(voor);
  await expect(page.locator('[data-optiezone-pijl="links"]')).toBeVisible();
  // het muiswiel schuift de zone terug
  const vak = (await zone.boundingBox())!;
  await page.mouse.move(vak.x + vak.width / 2, vak.y + vak.height / 2);
  await page.mouse.wheel(0, -2000);
  await expect.poll(() => zone.evaluate((z) => z.scrollLeft)).toBe(0);
  await foto(page, "gebruik-ladetoren-1-optiezone-pijl");
  // LO3: drie lades boven elkaar in de eerste romp (de chip in Basisdoos), dan Gum (G) op de bovenste lade in 3D:
  // weer twee lades, in één stap en zonder weigering (eerder bleef er een leeg niveau achter, of het werd geweigerd)
  await gereedschap(page, "kiezen").click();
  await page.locator("[data-werk-romp]").first().click();
  const erbij = page.locator("[data-eg-lade-erbij]");
  for (const n of ["1", "2", "3"]) {
    await erbij.click();
    await expect(page.locator("[data-eg-lades]")).toHaveAttribute("data-eg-lades", n);
  }
  // de bovenste lade: het hoogste blok van een lade (de bodem LB) in de eerste romp
  const bodems = (await ids(page)).filter((id) => /^LB\d+(\.\d+)?$/.test(id));
  expect(bodems.length).toBe(3);
  const hoogtes = await doek(page).evaluate((h, lijst) => lijst.map((id) => [id, (h as Doek).blokMidden(id)![1]] as const), bodems);
  const bovenste = hoogtes.sort((a, b) => b[1] - a[1])[0]![0];
  await openStand(page, 1);
  await gereedschap(page, "gum").click();
  await klikOpBlok(page, bovenste);
  await expect(page.locator("[data-weigering]")).toHaveCount(0);
  await gereedschap(page, "kiezen").click();
  await page.locator("[data-kruimel-wortel]").click();
  await page.locator("[data-werk-romp]").first().click();
  await expect(page.locator("[data-eg-lades]")).toHaveAttribute("data-eg-lades", "2");
  await expect(ongedaan(page)).toHaveAttribute("data-tip", /Gum/);
  await foto(page, "gebruik-ladetoren-2-gum-bovenste-lade");
});

test("nacontrole: een naam noemt de romp één keer (statusbalk, botsmelding); de melding van 'Bewaar als module…' hoort bij haar ontwerp", async ({ page }) => {
  test.setTimeout(300_000);
  // ladetoren: een lade in de rechter romp, gekozen: "Lade · Romp rechts · vak 1 · niveau 1" (was "Romp rechts · Lade · Romp rechts · …")
  await nieuwOntwerp(page, "modulair", "leeg");
  await basis(page, "ladetoren").click();
  await werkRomp(page, "rompRechts").first().click();
  await page.locator("[data-eg-lade-erbij]").click();
  await expect(page.locator("[data-eg-lades]")).toHaveAttribute("data-eg-lades", "1");
  await openStand(page, 1);
  await gereedschap(page, "kiezen").click();
  await klikOpBlok(page, "rompRechts~LB1");
  await expect(status(page)).toHaveText("Lade · Romp rechts · vak 1 · niveau 1");
  // EG1 (V579): bewaar de cel als module; de melding staat er. Een nieuw ontwerp: de melding is weg (zij bleef staan)
  await zorgVoorVenster(page, "Opbouw");
  await page.locator('[data-opbouw="niveau"][data-opbouw-pad="rompRechts~0.0.0"]').click();
  await page.locator("[data-module-bewaar]").click();
  await page.locator("[data-module-naam]").fill("Nacontrole lade");
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-module-bericht]")).toContainText("Nacontrole lade");
  await nieuwOntwerp(page, "modulair", "leeg");
  await zorgVoorVenster(page, "Opbouw");
  await expect(page.locator("[data-module-bewaar]")).toBeVisible();
  await expect(page.locator("[data-module-bericht]")).toHaveCount(0);
  // de module weer weg uit de bibliotheek (de test laat niets achter)
  await page.locator("[data-modules-open]").click();
  await page.locator("[data-module-weg]").first().click();
  await page.locator("[data-module-weg-ja]").click();
  await expect(page.locator("[data-module]")).toHaveCount(0);
  // toren met drie bakken en een deksel, een klep op bak 3, dan een dak: KB5 meldt de klep tegen het dak. Het deel staat
  // er met zijn romp, zijn naam en zijn code, de romp één keer en vooraan (was "Bak 3 · Klep · Bak 3 (KL1T3)")
  await basis(page, "toren").click();
  await expect.poll(() => blok(page, "L5A")).toBe(true);
  const n = page.locator("#n");
  await n.fill("3");
  await n.blur();
  await expect.poll(() => blok(page, "L5A")).toBe(false);
  const bakken = page.getByTestId("bakkentoren");
  await bakken.getByRole("radio", { name: "Deksel" }).check();
  await werkRomp(page, "laag3").first().click();
  await page.locator("[data-alleen-romp]").first().click();
  await gereedschap(page, "klep").click();
  await page.keyboard.press("Control+0");
  await page.waitForTimeout(500);
  await klikOpBlok(page, "L3A", 3);
  await expect.poll(async () => (await ids(page)).includes("laag3~KL1a")).toBe(true);
  await page.keyboard.press("Escape");
  await page.locator("[data-alleen-romp]").first().click();
  await page.locator("[data-kruimel-wortel]").click();
  // TO2, MR22 (stap D, de rest; V583): Dak kiezen met een klep op de bovenste bak is een keuze die TO2 breekt: geweigerd
  // onder de keuze (vóór V583 ging zij door en stond de botsing in Meldingen). Een maat gaat wel door (MR22): met een
  // bak erbij staat de klep onder bak 4 en staat de melding in Meldingen, met de naam van de romp één keer
  await bakken.getByRole("radio", { name: "Dak" }).click();
  await expect(page.locator('[data-toren-keuze-fout="bovenkant"]')).toContainText("bak 3: Het dak ligt te dicht boven de bak.");
  await expect(bakken.getByRole("radio", { name: "Deksel" })).toBeChecked();
  await n.fill("4");
  await n.blur();
  await expect.poll(() => blok(page, "L4A")).toBe(true);
  await zorgVoorVenster(page, "Meldingen");
  const meldingen = page.getByRole("dialog", { name: "Meldingen", exact: true });
  // (de botsing "Bak 3 · Klep (KL1T3)" van vóór V583 is in de app niet meer te maken: de keuze is geweigerd; de naam van
  // een botsend deel in een romp is daarmee hier niet meer nagespeeld: zie Open in het statusbestand)
  await expect(meldingen).toContainText("Bak 3: boven deze bak staat een andere bak. Zet de klep op de bovenste bak.");
  await expect(meldingen).not.toContainText("Klep · Bak 3");
  await expect(meldingen).not.toContainText("laag3");
});
