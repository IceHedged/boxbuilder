// Bouwplan 0.9, ronde 0.9.5 "nieuwe vormen" (versie 0.9.6), stap D (W16, MT56): de bediening van de sierkeuzes (27.31:
// SI1 vulling, SI2 voetjes, SI3 etiketvak; besluit V578) in de optiezone en in Eigenschappen, en de open punten van de
// lades (LO3: "Lade erboven" tot 6 lades en de eigen teksten, O-096-7; GP5: het doel van Greep, O-096-8). Elke stap:
// de uitkomst in 3D of in Opbouw, een weigering met reden en remedie, en Ongedaan maken.
// Schermbeelden van de draaiende app in docs/0.9.6/scherm/ (1280 × 800, deviceScaleFactor 1).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster, zorgVoorVenster } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & {
  blokMaat: (id: string) => number[] | null;
  blokMidden: (id: string) => [number, number, number] | null;
  puntOpScherm: (p: [number, number, number]) => { x: number; y: number };
};
const MAP = "test-results/docs/0.9.6/scherm";

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

/** Of het blok `id` in 3D staat. */
const blok = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, id);
const maat = (page: Page, id: string) => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id), id);
const groep = (page: Page, naam: string) => page.locator(`section[data-eg="${naam}"]`);
const gereedschap = (page: Page, naam: string) => page.locator(`[data-gereedschap="${naam}"]`);
const celpad = (page: Page) => page.locator("[data-celpad]");
const weigering = (page: Page) => page.locator("[data-weigering]");
const melding = (page: Page) => page.locator("[data-sier-melding]");

async function foto(page: Page, naam: string) {
  // de muis van de chips af (geen tip, geen zweefkleur in beeld)
  await page.mouse.move(600, 740);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}
/** Een klik op het midden van het blok `id` in 3D. */
async function klikOpBlok(page: Page, id: string) {
  const p = await doek(page).evaluate((h, id) => {
    const d = h as Doek;
    const m = d.blokMidden(id);
    return m ? d.puntOpScherm(m) : null;
  }, id);
  expect(p, id).not.toBeNull();
  await page.mouse.move(p!.x, p!.y);
  await page.mouse.click(p!.x, p!.y);
}
/** Een klik op een punt van het model (mm, de dichte stand). */
async function klikOpPunt(page: Page, punt: [number, number, number]) {
  const p = await doek(page).evaluate((h, q) => (h as Doek).puntOpScherm(q), punt);
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
}
/** De weergave draaien: slepen op een leeg stuk van het doek (om de onderkant van de doos te zien). */
async function draai(page: Page, dx: number, dy: number) {
  await page.mouse.move(420, 720);
  await page.mouse.down();
  await page.mouse.move(420 + dx / 2, 720 + dy / 2, { steps: 4 });
  await page.mouse.move(420 + dx, 720 + dy, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(300);
}
/** Een keuze uit een keuzelijst van de optiezone (de knop met de huidige keuze, dan de optie). */
async function kiesUitLijst(page: Page, testid: string, tekst: string) {
  await page.getByTestId(testid).click();
  await page.getByRole("option", { name: tekst, exact: true }).click();
}
/** Een getal in een veld van Eigenschappen (Tab bevestigt). */
async function vul(page: Page, veld: string, waarde: string) {
  const v = page.locator(veld);
  await v.scrollIntoViewIfNeeded();
  await v.fill(waarde);
  await v.blur();
}
/**
 * Een klik in de cel van de lege basisdoos (200 × 130 × 70, één cel): van boven gezien, net boven de bodem; daarna weer
 * het gewone aanzicht.
 */
async function klikInDoos(page: Page) {
  const boven = werkbalk(page).getByRole("button", { name: "Bovenaanzicht" });
  await boven.click();
  await page.waitForTimeout(300);
  await klikOpPunt(page, [0, 5, 0]);
  await boven.click();
  await page.waitForTimeout(300);
}

test("SI1: Klep → Vulling (3D, dikte 4) → knop en venster grijs → Dekseltje: de vulling blijft → Schuifdeksel: de melding → Ongedaan maken; het losse deksel", async ({ page }) => {
  test.setTimeout(240_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  // Klep (D) → klik in de doos: een klep op de cel; de optiezone toont de chip Vulling
  await gereedschap(page, "klep").click();
  await klikInDoos(page);
  await expect(celpad(page)).toHaveAttribute("data-celpad", "0.0.0");
  await expect.poll(() => blok(page, "KL1a")).toBe(true);
  const chip = page.locator("[data-vulling]");
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  // SI1: de vulling ligt op de klep, 3 dik (de standaard)
  await expect.poll(() => maat(page, "vulling.KL1a").then((m) => m?.[1])).toBe(3);
  // een knop en een venster kunnen niet in een gevuld dek: grijs met reden en remedie
  await expect(page.locator('[data-greep="knop"]')).toHaveAttribute("data-tip", "Een knop houdt niet in de vulling. Kies een lipje.");
  await expect(page.locator('.tknop[data-venster="venster"]')).toHaveAttribute("data-tip", "Een venster kan niet door de vulling. Haal het venster of de vulling weg.");
  await page.locator('[data-greep="knop"]').click({ force: true });
  await expect(weigering(page)).toHaveText("Een knop houdt niet in de vulling. Kies een lipje.");
  await foto(page, "sier-1-vulling-klep");

  // Eigenschappen › Dek: dezelfde chip en de dikte (berekend 3; een eigen dikte 4; buiten 1 … 5 neemt het veld niet aan)
  await zorgVoorVenster(page, "Eigenschappen");
  const dek = groep(page, "dek");
  await expect(dek.locator("[data-eg-vulling]")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#vulling-dikte-dek")).toHaveValue("3");
  await vul(page, "#vulling-dikte-dek", "4");
  await expect.poll(() => maat(page, "vulling.KL1a").then((m) => m?.[1])).toBe(4);
  await foto(page, "sier-2-vulling-eigenschappen");

  // V578: klep → dekseltje: de vulling blijft (met haar dikte), zonder melding
  await page.locator('[data-klep="los"]').click();
  await expect(page.locator('[data-klep="los"]')).toHaveAttribute("aria-pressed", "true");
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => maat(page, "vulling.DS1a").then((m) => m?.[1])).toBe(4);
  await expect(melding(page)).toHaveCount(0);
  await foto(page, "sier-3-vulling-dekseltje");

  // V559, V578: een schuifdeksel kan niet gevuld worden: de vulling gaat mee weg en dat wordt gemeld (met de weg terug)
  await page.locator('[data-klep="schuif"]').click();
  await expect(page.locator('[data-klep="schuif"]')).toHaveAttribute("aria-pressed", "true");
  await expect(melding(page)).toHaveText("De vulling is mee weggehaald: dit dek kan niet gevuld worden. Kies een klep of een dekseltje en zet de vulling opnieuw aan, of kies Ongedaan maken.");
  await expect(chip).toHaveAttribute("data-tip", "Dit dek kan niet gevuld worden. Kies een klep of een dekseltje.");
  expect(await blok(page, "vulling.DS1a")).toBe(false);
  await page.screenshot({ path: `${MAP}/sier-4-vulling-weg-melding.png` });
  // MT56: Ongedaan maken: het dekseltje met de vulling van 4 is terug
  await ongedaan(page).click();
  await expect(page.locator('[data-klep="los"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => maat(page, "vulling.DS1a").then((m) => m?.[1])).toBe(4);

  // het losse deksel F (basis bak): Doos → Deksel → Vulling in de optiezone; de dikte in Eigenschappen › Basisdoos
  await gereedschap(page, "kiezen").click();
  await page.locator(".kruimels > button").first().click();
  await expect(celpad(page)).toHaveAttribute("data-celpad", "");
  await expect(page.locator("[data-vulling-deksel]")).toHaveCount(0);
  await page.locator("[data-deksel]").click();
  const opDeksel = page.locator("[data-vulling-deksel]");
  await opDeksel.click();
  await expect(opDeksel).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => maat(page, "vulling.KA").then((m) => m?.[1])).toBe(3);
  await expect(groep(page, "basisdoos").locator("[data-eg-vulling]")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#vulling-dikte-basis")).toHaveValue("3");
  await foto(page, "sier-5-vulling-deksel");
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "vulling.KA")).toBe(false);
});

test("SI2: Voetjes → blokjes → gekocht (de maat) → voetjesMaat en voetjesKlein → Toren: voetjesBasis → Ongedaan maken", async ({ page }) => {
  test.setTimeout(240_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  // de optiezone: de keuzelijst Voetjes (geen cel gekozen)
  await expect(page.getByTestId("voetjes")).toHaveText(/Voetjes: geen/);
  await kiesUitLijst(page, "voetjes", "Voetjes: blokjes");
  await expect(page.getByTestId("voetjes")).toHaveText(/Voetjes: blokjes/);
  // SI2: 4 voetjes van 3 lagen karton onder de doos
  await expect.poll(() => blok(page, "VJ4c")).toBe(true);
  // van onderen bekeken: de voetjes in de vier hoeken
  await draai(page, 0, -330);
  await foto(page, "sier-6-voetjes-blokjes");

  // Eigenschappen › Basisdoos: dezelfde keuze als chips; Gekocht met de doorsnee en de hoogte (10 × 5, berekend)
  await zorgVoorVenster(page, "Eigenschappen");
  const b = groep(page, "basisdoos");
  await expect(b.locator('[data-eg-voetjes="blokjes"]')).toHaveAttribute("aria-pressed", "true");
  await b.locator('[data-eg-voetjes="gekocht"]').click();
  await expect(b.locator('[data-eg-voetjes="gekocht"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => maat(page, "voetje1")).toEqual([10, 5, 10]);
  expect(await blok(page, "VJ1a")).toBe(false);
  await expect(page.locator("#voetjes-doorsnee")).toHaveValue("10");
  await vul(page, "#voetjes-doorsnee", "14");
  await expect.poll(() => maat(page, "voetje1")).toEqual([14, 5, 14]);
  await vul(page, "#voetjes-hoogte", "8");
  await expect.poll(() => maat(page, "voetje1")).toEqual([14, 8, 14]);
  await foto(page, "sier-7-voetjes-gekocht");
  await draai(page, 0, 330);

  // de weigeringen met reden en remedie, onder het veld; er verandert niets
  await vul(page, "#voetjes-doorsnee", "200");
  await expect(b.locator('[role="alert"]')).toHaveText(/^De onderkant is te klein voor vier voetjes \(.+ mm\)\. Maak de doos groter \(ten minste .+ mm lang en breed\) of laat de voetjes weg\.$/);
  await expect.poll(() => maat(page, "voetje1")).toEqual([14, 8, 14]);
  await b.locator('[role="alert"]').scrollIntoViewIfNeeded();
  await foto(page, "sier-8-voetjes-klein");
  await vul(page, "#voetjes-hoogte", "0");
  await expect(b.locator('[role="alert"]')).toHaveText("Deze maat van het voetje kan niet. Kies een doorsnee en een hoogte groter dan 0 mm.");

  // geen voetjes; dan de Toren: voetjes kunnen daar niet (de helften draaien over de tafel): grijs, en de reden bij de muis
  await b.locator('[data-eg-voetjes="geen"]').click();
  await expect.poll(() => blok(page, "voetje1")).toBe(false);
  await page.locator('[data-basis="toren"]').click();
  await expect(page.locator('[data-basis="toren"]')).toHaveAttribute("aria-pressed", "true");
  await expect(b.locator('[data-eg-voetjes="blokjes"]')).toHaveAttribute("data-tip", "De helften of rompen van deze doos draaien over de tafel. Kies voetjes bij een andere basis.");
  // in de optiezone staat de lijst Voetjes bij deze basis niet; een klik op de grijze chip zet de reden onder de groep
  await expect(page.getByTestId("voetjes")).toHaveCount(0);
  await b.locator('[data-eg-voetjes="blokjes"]').click({ force: true });
  await expect(b.locator('[role="alert"]')).toHaveText("De helften of rompen van deze doos draaien over de tafel. Kies voetjes bij een andere basis.");
  await expect(b.locator('[data-eg-voetjes="geen"]')).toHaveAttribute("aria-pressed", "true");
  await b.locator('[role="alert"]').scrollIntoViewIfNeeded();
  await foto(page, "sier-9-voetjes-toren-geweigerd");
  // MT56: Ongedaan maken: de basis bak, dan de gekochte voetjes
  await ongedaan(page).click();
  await expect(page.locator('[data-basis="bak"]')).toHaveAttribute("aria-pressed", "true");
  await ongedaan(page).click();
  await expect.poll(() => maat(page, "voetje1")).toEqual([14, 8, 14]);
});

test("SI3: Etiketvak op een wand (venster, etiketKlein, etiketPast) → Lade → etiketFront → Frontplaat → Etiketvak → Frontplaat weg: de melding → Ongedaan maken", async ({ page }) => {
  test.setTimeout(240_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  // Kiezen → klik in de doos: de cel; de optiezone toont de keuzelijst Etiketvak (op een wand)
  await klikInDoos(page);
  await expect(celpad(page)).toHaveAttribute("data-celpad", "0.0.0");
  await expect(page.getByTestId("etiket-wand")).toHaveText(/Etiketvak: geen/);
  await kiesUitLijst(page, "etiket-wand", "Etiketvak: rechts");
  await expect(page.getByTestId("etiket-wand")).toHaveText(/Etiketvak: rechts/);
  // SI3: het bord (venster 40 × 15 + 2 × de rand 15 = 70 × 45, 1 dik) midden op de rechterwand
  await expect.poll(() => maat(page, "EV1a")).toEqual([1, 45, 70]);
  await foto(page, "sier-10-etiketvak-wand");

  // Eigenschappen › Cel: de kant als chips, het venster, de rand en de plaats (berekend); een eigen venster
  await zorgVoorVenster(page, "Eigenschappen");
  const cel = groep(page, "cel");
  await expect(cel.locator('[data-eg-etiket-kant="rechts"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#etiket-b-wand")).toHaveValue("40");
  await expect(page.locator("#etiket-rand-wand")).toHaveValue("15");
  await vul(page, "#etiket-b-wand", "50");
  await expect.poll(() => maat(page, "EV1a")).toEqual([1, 45, 80]);
  // de weigeringen met reden en remedie onder het veld; er verandert niets
  await vul(page, "#etiket-b-wand", "5");
  await expect(cel.locator('[role="alert"]')).toHaveText("Het venster van het etiketvak is te klein. Kies een venster van ten minste 10 × 10 mm en een rand groter dan 0 mm.");
  await vul(page, "#etiket-b-wand", "300");
  await expect(cel.locator('[role="alert"]')).toHaveText("Het etiketvak past niet op deze wand. Kies een kleiner etiketvak of een andere wand.");
  await expect.poll(() => maat(page, "EV1a")).toEqual([1, 45, 80]);
  await cel.locator('[role="alert"]').scrollIntoViewIfNeeded();
  await foto(page, "sier-11-etiketvak-eigenschappen");
  // dezelfde kant nog eens: het etiketvak weg
  await cel.locator('[data-eg-etiket-kant="rechts"]').click();
  await expect.poll(() => blok(page, "EV1a")).toBe(false);

  // Lade (L) → klik in de doos: een lade voor; het etiketvak op het front is grijs (het front ligt in de opening)
  await gereedschap(page, "lade").click();
  await klikInDoos(page);
  await expect(page.locator('[data-lade-kant="voor"]')).toHaveAttribute("aria-pressed", "true");
  const front = page.locator("[data-etiket-front]");
  await expect(front).toHaveAttribute("data-tip", "Het front ligt in de opening en het bord van 1,4 mm zou klemmen. Kies een frontplaat.");
  await front.click({ force: true });
  await expect(weigering(page)).toHaveText("Het front ligt in de opening en het bord van 1,4 mm zou klemmen. Kies een frontplaat.");
  // de remedie: de frontplaat; dan het etiketvak: links van de greep op de frontplaat
  await page.locator("[data-frontplaat]").click();
  await expect.poll(() => blok(page, "LF1")).toBe(true);
  await front.click();
  await expect(front).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => maat(page, "EV1a")).toEqual([70, 45, 1]);
  await expect(groep(page, "lade").locator("[data-eg-etiket-front]")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#etiket-b-front")).toHaveValue("40");
  await foto(page, "sier-12-etiketvak-frontplaat");

  // V559, V578: de frontplaat weg: het etiketvak gaat mee weg en dat wordt gemeld (met de weg terug)
  await page.locator("[data-frontplaat]").click();
  await expect(melding(page)).toHaveText("Het etiketvak van deze lade is mee weggehaald: zonder frontplaat zou het bord in de opening klemmen. Zet de frontplaat terug en kies het etiketvak opnieuw, of kies Ongedaan maken.");
  expect([await blok(page, "LF1"), await blok(page, "EV1a")]).toEqual([false, false]);
  await expect(front).toHaveAttribute("aria-pressed", "false");
  await page.screenshot({ path: `${MAP}/sier-13-etiketvak-weg-melding.png` });
  // MT56: Ongedaan maken: de frontplaat met het etiketvak is terug
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "EV1a")).toBe(true);
  expect(await blok(page, "LF1")).toBe(true);
});

test("LO3, V546: Lade erboven tot 6 lades → de gum midden in de reeks: van boven af weghalen → Ongedaan maken", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await zorgVoorVenster(page, "Eigenschappen");
  // een hogere doos (140 van binnen): 6 lades van elk ruim 20 hoog
  await vul(page, "#Hi", "140");
  await gereedschap(page, "lade").click();
  await klikInDoos(page);
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(1);
  // de chip "Lade erboven": elke klik het niveau en de lade in één stap
  const boven = page.locator("[data-lade-boven]");
  await expect(boven).toHaveText("Lade erboven");
  for (let n = 2; n <= 6; n++) {
    await boven.click();
    await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(n);
    await expect(weigering(page)).toHaveCount(0);
  }
  // 6 lades in 3D: LB1 (de onderste) … en de bovenste; geen melding van de kern
  await expect.poll(() => blok(page, "LB1.5")).toBe(true);
  expect(await blok(page, "LB2")).toBe(true);
  await expect(page.locator("[data-kernmelding]")).toHaveCount(0);
  await foto(page, "sier-14-zes-lades");
  // ook in Eigenschappen › Lade staat de chip
  await expect(groep(page, "lade").locator("[data-eg-lade-boven]")).toHaveText("Lade erboven");

  // O-096-7: de gum op een lade midden in de reeks: de eigen tekst zegt wat wel kan (niet "gebruik de Ladekast")
  await gereedschap(page, "gum").click();
  await klikOpBlok(page, "LV1a.3");
  await expect(weigering(page)).toHaveText("Deze lade ligt midden in een reeks lades boven elkaar: zonder haar blijft er een leeg niveau tussen de andere lades. Haal de lades van boven af weg: eerst de bovenste lade van de reeks.");
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(6);
  await page.screenshot({ path: `${MAP}/sier-15-gum-midden-in-reeks.png` });
  // de remedie werkt: de gum op de bovenste lade
  await klikOpBlok(page, "LV2a");
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(5);
  await expect(weigering(page)).toHaveCount(0);

  // MT56: Ongedaan maken: weer 6 lades, dan lade voor lade terug
  await gereedschap(page, "kiezen").click();
  await ongedaan(page).click();
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(6);
  for (let n = 5; n >= 1; n--) {
    await ongedaan(page).click();
    await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(n);
  }
});

test("LO3, LC6: de vierde lade past niet in een doos van 70 hoog: Lade erboven grijs met reden en remedie", async ({ page }) => {
  test.setTimeout(240_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  await gereedschap(page, "lade").click();
  await klikInDoos(page);
  const boven = page.locator("[data-lade-boven]");
  await boven.click();
  await boven.click();
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(3);
  // LC6: in de doos van 70 hoog past de vierde lade niet: grijs met reden en remedie, en bij de muis
  await expect(boven).toHaveAttribute("aria-disabled", "true");
  const tip = await boven.getAttribute("data-tip");
  expect(tip).toBeTruthy();
  expect(tip).toBe("De lade wordt te klein: ten minste 15 hoog en 30 breed. Maak het niveau hoger of het vak breder.");
  await boven.click({ force: true });
  await expect(weigering(page)).toHaveText(tip!);
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(3);
  await page.screenshot({ path: `${MAP}/sier-16-vierde-lade-geweigerd.png` });
});

test("LO3, O-096-7: Lade erboven bij een lade in een losse bak: de chip staat er, grijs met de eigen reden", async ({ page }) => {
  test.setTimeout(240_000);
  // de Naaidoos: een niveau in de bak, de lade eronder (LN2); een klik op de chip zet de reden en de remedie bij de muis
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await toonVenster(page, "Opbouw");
  const boven = page.locator("[data-lade-boven]");
  const bovenaan = werkbalk(page).getByRole("button", { name: "Bovenaanzicht" });
  await bovenaan.click();
  await page.waitForTimeout(300);
  const ma = (await doek(page).evaluate((h) => (h as Doek).blokMidden("MA1")))!;
  await page.keyboard.press("n");
  await klikOpPunt(page, [ma[0], ma[1] + 1, ma[2]]);
  await expect(page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.1/0.0.1"]')).toHaveCount(1);
  await page.locator('[data-opbouw="niveau"][data-opbouw-pad="0.0.1/0.0.0"]').first().click();
  await page.keyboard.press("l");
  await klikOpPunt(page, [ma[0], ma[1] + 1, ma[2]]);
  await expect(page.locator('[data-opbouw="lade"][data-opbouw-pad="0.0.1/0.0.0"]')).toHaveCount(1);
  await bovenaan.click();
  const inBak = "Lades boven elkaar kunnen alleen in een vak van de doos zelf, niet in een losse bak, een lade of de vakken van een cel. Zet de reeks lades in een vak van de doos: kies daar een lade en dan Lade erboven.";
  await expect(boven).toHaveAttribute("aria-disabled", "true");
  await expect(boven).toHaveAttribute("data-tip", inBak);
  await boven.click({ force: true });
  await expect(weigering(page)).toHaveText(inBak);
  await expect(page.locator('[data-opbouw="lade"]')).toHaveCount(1);
  await page.screenshot({ path: `${MAP}/sier-19-lade-erboven-in-bak.png` });
});

test("GP5, O-096-8: een deurtje en een dekseltje in één cel: Greep (G) op het dekseltje wisselt zíjn greep; in Eigenschappen de keuze van het deel", async ({ page }) => {
  test.setTimeout(240_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");
  // een dekseltje op de cel, dan een deurtje in de voorwand
  await gereedschap(page, "klep").click();
  await klikInDoos(page);
  await page.locator('[data-klep="los"]').click();
  await expect.poll(() => blok(page, "DS1a")).toBe(true);
  await gereedschap(page, "deur").click();
  await klikOpBlok(page, "DS1a");
  await page.locator('[data-deur-kant="voor"]').click();
  await expect.poll(() => blok(page, "DE1a")).toBe(true);
  // de cel heeft twee delen met een greep, elk met een lipje
  expect([await blok(page, "lipje.DS1a.boven"), await blok(page, "lipje.DE1a.boven")]).toEqual([true, true]);

  // Greep (G) → klik op het dekseltje: de greep van het dekseltje wordt een knop; het deurtje houdt zijn lipje
  await gereedschap(page, "greep").click();
  await klikOpBlok(page, "DS1a");
  await expect.poll(() => blok(page, "lipje.DS1a.boven")).toBe(false);
  expect(await blok(page, "lipje.DE1a.boven")).toBe(true);
  await expect(page.locator('[data-opbouw="dek"]')).toContainText("knop");
  await foto(page, "sier-17-greep-op-dekseltje");

  // Eigenschappen › Greep: "Greep van": Deurtje · Dek; het eerste deel (het deurtje) staat aan, zoals altijd
  await zorgVoorVenster(page, "Eigenschappen");
  const greep = groep(page, "greep");
  await greep.scrollIntoViewIfNeeded();
  await expect(greep.locator("[data-eg-greep-doel]")).toHaveCount(2);
  await expect(greep.locator('[data-eg-greep-doel="deur"]')).toHaveAttribute("aria-pressed", "true");
  await expect(greep.locator('[data-eg-greep="lipje"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#knop-doorsnee")).toHaveCount(0);
  // het dek kiezen: zijn greep (knop) en de maat van zijn knop
  await greep.locator('[data-eg-greep-doel="dek"]').click();
  await expect(greep.locator('[data-eg-greep="knop"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#knop-doorsnee")).toBeVisible();
  await vul(page, "#knop-doorsnee", "16");
  await expect(page.locator("#knop-doorsnee")).toHaveValue("16");
  // het deurtje ook een knop: twee knoppen in één cel, elk met zijn eigen maat
  await greep.locator('[data-eg-greep-doel="deur"]').click();
  await greep.locator('[data-eg-greep="knop"]').click();
  await expect(greep.locator('[data-eg-greep="knop"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#knop-doorsnee")).not.toHaveValue("16");
  await greep.locator('[data-eg-greep-doel="dek"]').click();
  await expect(page.locator("#knop-doorsnee")).toHaveValue("16");
  await expect(page.locator("[data-kernmelding]")).toHaveCount(0);
  await foto(page, "sier-18-greep-van-dek");

  // MT56: Ongedaan maken: de knop van het deurtje weg, dan de maat, dan de knop van het dekseltje
  await ongedaan(page).click();
  await greep.locator('[data-eg-greep-doel="deur"]').click();
  await expect(greep.locator('[data-eg-greep="lipje"]')).toHaveAttribute("aria-pressed", "true");
  await ongedaan(page).click();
  await ongedaan(page).click();
  await expect.poll(() => blok(page, "lipje.DS1a.boven")).toBe(true);
});
