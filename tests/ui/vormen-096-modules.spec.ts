// Bouwplan 0.9, ronde 0.9.5 "nieuwe vormen" (versie 0.9.6), stap D (W16, MT56): de bediening van de eigen modules
// (27.31: EG1 bewaren, EG2 plaatsen, EG3 opslag; besluiten V561–V563 en V579). "Bewaar als module…" in het venster
// Opbouw, de bibliotheek "Eigen modules" (lijst, hernoemen, weghalen met een bevestiging, export en import met een
// bestandsvenster), plaatsen met de geest (ook het vaste dek dat een lade op de cel eronder zet), weigeren met reden en
// remedie, Ongedaan maken in één stap, en een bestand dat beschadigd of nieuwer is. In de browser staat de bibliotheek in
// localStorage (in de app: Documenten\Bound\Boxbuilder\Modules\modules.json; dezelfde laag `ModulesOpslag`).
// Schermbeelden van de draaiende app in docs/0.9.6/scherm/ (1280 × 800, deviceScaleFactor 1).
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, zorgVoorVenster } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { puntOpScherm: (p: [number, number, number]) => { x: number; y: number } };
const MAP = "test-results/docs/0.9.6/scherm";
const EXPORT = "tests/fixtures/0.9.6/modules-export.json";
/** De sleutel van de bibliotheek in de browser, en het pad van modules.json in die opslag. */
const SLEUTEL = "bound.boxbuilder.modules";
const MODULES = "Bound/Boxbuilder/Modules";

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });

test.beforeAll(() => mkdirSync(MAP, { recursive: true }));

/** Een fout in de pagina (een uitzondering in een handler) maakt de test rood. */
const fouten: string[] = [];
test.beforeEach(async ({ page }) => {
  fouten.length = 0;
  page.on("pageerror", (e) => fouten.push(e.message));
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

const bieb = (page: Page) => page.locator("[data-modules]");
const rij = (page: Page, naam: string) => bieb(page).locator("li[data-module]").filter({ has: page.locator("[data-module-kies]", { hasText: naam }) });
const namen = (page: Page) => bieb(page).locator("[data-module-kies]");
const opbouw = (page: Page, soort: string) => page.locator(`[data-opbouw-venster] [data-opbouw="${soort}"]`);
const geest = (page: Page) => doek(page).evaluate((h) => (h as HTMLElement).dataset.geestBlokken ?? "");

async function foto(page: Page, naam: string, muisWeg = false) {
  // de muis van de knoppen af (geen tip in beeld); niet bij een geest of een weigering bij de muis
  if (muisWeg) await page.mouse.move(600, 740);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}
/** De muis op een punt van het model (mm, de dichte stand); `klik` klikt er ook. */
async function wijs(page: Page, punt: [number, number, number], klik = false) {
  const p = await doek(page).evaluate((h, q) => (h as Doek).puntOpScherm(q), punt);
  await page.mouse.move(p.x - 3, p.y - 3);
  await page.mouse.move(p.x, p.y);
  if (klik) await page.mouse.click(p.x, p.y);
}
/** De weergave kantelen: slepen op een leeg stuk van het doek, tot de vloer van de doos te zien is (de cel aanwijzen). */
async function kantel(page: Page) {
  await page.mouse.move(420, 720);
  await page.mouse.down();
  await page.mouse.move(420, 760, { steps: 4 });
  await page.mouse.move(420, 800 - 2, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(300);
}
/** Het venster Eigen modules openen (menu Venster). */
async function openBieb(page: Page) {
  await zorgVoorVenster(page, "Eigen modules");
  await expect(bieb(page)).toBeVisible();
}
test.afterEach(() => expect(fouten).toEqual([]));

/** Een bestand van tests/fixtures openen via Openen (zoals een bestand van de gebruiker). */
async function open(page: Page, pad: string) {
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: pad.split("/").pop()!, mimeType: "application/json", buffer: readFileSync(pad) });
}
/** Een bestand kiezen in het bestandsvenster van Importeren… */
async function importeer(page: Page, naam: string, inhoud: string | Buffer) {
  const kiezer = page.waitForEvent("filechooser");
  await bieb(page).locator("[data-modules-import]").click();
  await (await kiezer).setFiles({ name: naam, mimeType: "application/json", buffer: typeof inhoud === "string" ? Buffer.from(inhoud, "utf8") : inhoud });
}
/** De bibliotheek van de browser vooraf vullen met deze tekst van modules.json (zoals een bestand op schijf). */
async function zetBestand(page: Page, tekst: string) {
  await page.evaluate(([sleutel, map, t]) => localStorage.setItem(sleutel!, JSON.stringify({ m: ["Bound", "Bound/Boxbuilder", map], b: [[`${map}/modules.json`, t, null, 1]] })), [SLEUTEL, MODULES, tekst]);
  await page.reload();
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
}
/** De bestanden van de bibliotheek in de browser: naam → tekst. */
const bestanden = (page: Page) =>
  page.evaluate((sleutel) => Object.fromEntries((JSON.parse(localStorage.getItem(sleutel) ?? '{"b":[]}') as { b: [string, string | null][] }).b.map(([k, t]) => [k.split("/").pop()!, t])), SLEUTEL);

test("EG1, EG3: Bewaar als module… in Opbouw: grijs zonder cel, de naam, de melding wat niet mee gaat; de module staat in de lijst en blijft na opnieuw laden", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await zorgVoorVenster(page, "Opbouw");
  const knop = page.locator("[data-module-bewaar]");
  // geen cel gekozen: grijs, met reden en remedie (in de tip en, na een klik, onder de knop)
  await expect(knop).toHaveAttribute("aria-disabled", "true");
  await expect(knop).toHaveAttribute("data-tip", "Er is geen cel gekozen. Kies in Opbouw of in 3D de cel die je als module wilt bewaren.");
  // (een grijze knop is voor Playwright niet "enabled": force)
  await knop.click({ force: true });
  await expect(page.locator("[data-module-fout]")).toHaveText("Er is geen cel gekozen. Kies in Opbouw of in 3D de cel die je als module wilt bewaren.");
  await expect(page.locator("[data-module-vorm]")).toHaveCount(0);
  // EG1 (het voorbeeld): de cel 0.0.1 van de Naaidoos, met de losse bak met lussen
  await page.locator('[data-opbouw-venster] [data-opbouw="bak"][data-opbouw-pad="0.0.1"]').click();
  await expect(knop).not.toHaveAttribute("aria-disabled", "true");
  await knop.click();
  const veld = page.locator("[data-module-naam]");
  await expect(veld).toBeFocused();
  // een lege naam: geweigerd onder het veld, met reden en remedie; er is niets bewaard
  await page.locator("[data-module-bewaar-nu]").click();
  await expect(page.locator("[data-module-fout]")).toHaveText("Een module heeft een naam van 1 tot en met 80 tekens. Geef de module een naam.");
  await veld.fill("Bak met lussen");
  await foto(page, "modules-1-bewaren", true);
  await veld.press("Enter");
  // de melding moduleNietMee: wat in dit ontwerp niet mee gaat (de drager van niveau 2 en het papier)
  await expect(page.locator("[data-module-bericht]")).toHaveText('De module "Bak met lussen" is bewaard. Niet mee bewaard: de drager van het niveau, het papier. Kies dit opnieuw in de doos waar je de module zet.');
  await expect(page.locator("[data-module-vorm]")).toHaveCount(0);
  // de bibliotheek: de module met de netto maat van haar cel (EG1: 118,6 × 149,6 × 52,1)
  await page.locator("[data-modules-open]").click();
  await expect(namen(page)).toHaveText(["Bak met lussen"]);
  await expect(rij(page, "Bak met lussen").locator("[data-module-maat]")).toHaveText("118,6 × 149,6 × 52,1");
  await foto(page, "modules-2-bewaard", true);
  // het ontwerp is niet veranderd: er is niets ongedaan te maken
  await expect(ongedaan(page)).toBeDisabled();
  // EG3: modules.json met versie 1 en de module; na opnieuw laden staat zij er nog
  const b = await bestanden(page);
  expect(JSON.parse(b["modules.json"]!)).toMatchObject({ versie: 1, modules: [{ id: "module-1", naam: "Bak met lussen", maat: { lengte: 118.6, breedte: 149.6, hoogte: 52.1 } }] });
  await page.reload();
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await openBieb(page);
  await expect(namen(page)).toHaveText(["Bak met lussen"]);
  // een lege cel: grijs met de reden van de kern (moduleLeeg)
  await zorgVoorVenster(page, "Opbouw");
  await page.locator('[data-opbouw-venster] [data-opbouw="niveau"][data-opbouw-pad="0.0.0"]').click();
  await expect(knop).toHaveAttribute("data-tip", "Deze cel is leeg: er is niets om te bewaren. Kies een cel met een module, een dek, een deurtje, vakken of een gat.");
});

test("EG2: plaatsen in een ander ontwerp: kiezen, de geest vóór de klik, de klik, één stap Ongedaan maken; een volle cel wordt geweigerd met reden en remedie", async ({ page }) => {
  test.setTimeout(120_000);
  // bewaren in de Naaidoos
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await zorgVoorVenster(page, "Opbouw");
  await page.locator('[data-opbouw-venster] [data-opbouw="bak"][data-opbouw-pad="0.0.1"]').click();
  await page.locator("[data-module-bewaar]").click();
  await page.locator("[data-module-naam]").fill("Bak met lussen");
  await page.locator("[data-module-bewaar-nu]").click();
  await expect(page.locator("[data-module-bericht]")).toBeVisible();

  // een ander ontwerp: de Lege basisdoos (één lege cel van 199,6 × 129,6 × 69,8)
  await nieuwOntwerp(page, "modulair", "leeg");
  await openBieb(page);
  await zorgVoorVenster(page, "Opbouw");
  await expect(opbouw(page, "bak")).toHaveCount(0);
  await kantel(page);
  const kies = rij(page, "Bak met lussen").locator("[data-module-kies]");
  await kies.click();
  await expect(kies).toHaveAttribute("aria-pressed", "true");
  await expect(bieb(page).locator("[data-modules-hulp]")).toHaveText("Wijs een lege cel aan: je ziet vooraf wat er komt. Klik om de module te zetten; Esc stopt.");
  await expect(page.locator("[data-hulp]")).toHaveText('Module "Bak met lussen" · Klik: in de lege cel zetten · Esc: stoppen');
  // de geest vóór de klik: de blokken van de losse bak; het ontwerp is nog leeg
  await wijs(page, [0, 5, 0]);
  await expect.poll(() => geest(page)).not.toBe("");
  expect((await geest(page)).split(" ").length).toBeGreaterThan(4);
  await expect(opbouw(page, "bak")).toHaveCount(0);
  await foto(page, "modules-3-geest");
  // Esc stopt: geen geest meer, niets geplaatst
  await page.keyboard.press("Escape");
  await expect(kies).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => geest(page)).toBe("");
  // opnieuw kiezen en klikken: de bak staat in de cel; het plaatsen is klaar (terug naar Kiezen)
  await kies.click();
  await wijs(page, [0, 5, 0], true);
  await expect(opbouw(page, "bak")).toHaveCount(1);
  await expect(kies).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-celpad]")).toBeVisible();
  await foto(page, "modules-4-geplaatst");
  // één stap Ongedaan maken zet de cel terug; opnieuw: de bak staat er weer
  await ongedaan(page).click();
  await expect(opbouw(page, "bak")).toHaveCount(0);
  await expect(ongedaan(page)).toBeDisabled();
  await werkbalk(page).getByRole("button", { name: /^Opnieuw/ }).click();
  await expect(opbouw(page, "bak")).toHaveCount(1);

  // weigeren: de cel is nu vol. Vóór de klik staat de reden in het venster; de klik toont haar bij de muis; er verandert niets
  await page.locator('[data-opbouw-venster] [data-opbouw="niveau"][data-opbouw-pad="0.0.0"]').click();
  await kies.click();
  await wijs(page, [0, 5, 0]);
  await expect(bieb(page).locator("[data-modules-zweef]")).toHaveText("In deze cel zit al iets. Maak de cel eerst leeg.");
  expect(await geest(page)).toBe("");
  await wijs(page, [0, 5, 0], true);
  await expect(page.locator("[data-weigering]")).toHaveText("In deze cel zit al iets. Maak de cel eerst leeg.");
  await expect(opbouw(page, "bak")).toHaveCount(1);
  await expect(kies).toHaveAttribute("aria-pressed", "true");
  await foto(page, "modules-5-weigering");
});

test("EG2, EG3: import van een export; een lade-module: de geest toont ook het vaste dek op de cel eronder; een lade in een cel zonder voorwand wordt geweigerd", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await openBieb(page);
  await expect(bieb(page).locator("[data-modules-leeg]")).toBeVisible();
  await importeer(page, "modules-export.json", readFileSync(EXPORT));
  await expect(bieb(page).locator("[data-modules-bericht]")).toHaveText("2 modules geïmporteerd.");
  await expect(namen(page)).toHaveText(["Bak met lussen", "Lade voor"]);
  await foto(page, "modules-6-import", true);

  // twee niveaus in de cel (gereedschap Niveau); de lade komt op het bovenste (de eerste lege cel onder de muis)
  await kantel(page);
  await page.getByRole("toolbar", { name: "Gereedschap" }).locator('[data-gereedschap="niveau"]').click();
  await wijs(page, [0, 5, 0], true);
  await zorgVoorVenster(page, "Opbouw");
  await expect(opbouw(page, "niveau")).toHaveCount(2);
  await expect(opbouw(page, "dek")).toHaveCount(0);
  const kies = rij(page, "Lade voor").locator("[data-module-kies]");
  await kies.click();
  await wijs(page, [0, 5, 0]);
  await expect.poll(() => geest(page)).not.toBe("");
  // LC2: het vaste dek (de tussenbodem op niveau 1) staat in de geest, naast de lade
  const ids = (await geest(page)).split(" ");
  // TB1: de tussenbodem op de cel eronder; DK2: het dek van de module; LB1, LV1a: de bodem en een wand van de lade
  for (const id of ["TB1", "DK2", "LB1", "LV1a"]) expect(ids, id).toContain(id);
  const voor = await doek(page).evaluate((h) => (h as HTMLElement).dataset.geest);
  await foto(page, "modules-7-geest-lade");
  await wijs(page, [0, 5, 0], true);
  await expect(opbouw(page, "lade")).toHaveCount(1);
  // de tussenbodem op niveau 1 (pad 0.0.0) hoort niet bij de module: de lade zette haar; "Bovenkant dicht" is het dek van de module zelf
  await expect(opbouw(page, "dek")).toHaveText(["Tussenbodem", "Bovenkant dicht"]);
  expect(await opbouw(page, "dek").evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.opbouwPad))).toEqual(["0.0.0", "0.0.1"]);
  expect(voor).toMatch(/^\d+\+\d+$/);
  await foto(page, "modules-8-lade");
  // één stap terug: de lade én het dek zijn weg
  await ongedaan(page).click();
  await expect(opbouw(page, "lade")).toHaveCount(0);
  await expect(opbouw(page, "dek")).toHaveCount(0);

  // een lade voor in een vak dat de voorwand niet raakt (3 × 3, het middelste vak): geweigerd met de reden van de lade
  await open(page, "tests/fixtures/0.9.6/modules-rooster.boxbuilder");
  await expect(opbouw(page, "niveau")).toHaveCount(9);
  await kantel(page);
  await kies.click();
  await wijs(page, [0, 5, 0]);
  await expect(bieb(page).locator("[data-modules-zweef]")).toHaveText("Deze cel raakt die buitenwand niet: er ligt een ander vak tussen. Kies een cel aan de buitenwand, of een andere kant.");
  await wijs(page, [0, 5, 0], true);
  await expect(page.locator("[data-weigering]")).toHaveText("Deze cel raakt die buitenwand niet: er ligt een ander vak tussen. Kies een cel aan de buitenwand, of een andere kant.");
  await expect(opbouw(page, "lade")).toHaveCount(0);
  await expect(ongedaan(page)).toBeDisabled();
  await foto(page, "modules-9-weigering-lade");
});

test("EG3: hernoemen, export (één module en alles) met een bestandsvenster, weghalen met een bevestiging, en de export weer importeren", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await openBieb(page);
  await importeer(page, "modules-export.json", readFileSync(EXPORT));
  await expect(namen(page)).toHaveText(["Bak met lussen", "Lade voor"]);

  // hernoemen: een lege naam wordt geweigerd; daarna de nieuwe naam (het id blijft)
  await rij(page, "Lade voor").locator("[data-module-hernoem]").click();
  const veld = bieb(page).locator("[data-module-hernoem-vorm] input");
  await expect(veld).toHaveValue("Lade voor");
  await veld.fill("  ");
  await veld.press("Enter");
  await expect(bieb(page).locator("[data-modules-fout]")).toHaveText("Een module heeft een naam van 1 tot en met 80 tekens. Geef de module een naam.");
  await veld.fill("Brede lade");
  await foto(page, "modules-10-hernoemen", true);
  await veld.press("Enter");
  await expect(namen(page)).toHaveText(["Bak met lussen", "Brede lade"]);
  await expect(bieb(page).locator("[data-modules-fout]")).toHaveCount(0);

  // export van één module: een JSON-bestand met de naam van de module en hetzelfde schema als modules.json
  const een = page.waitForEvent("download");
  await rij(page, "Brede lade").locator("[data-module-export]").click();
  const d1 = await een;
  expect(d1.suggestedFilename()).toBe("Brede lade.json");
  const t1 = readFileSync(await d1.path(), "utf8");
  expect(JSON.parse(t1)).toMatchObject({ versie: 1, modules: [{ naam: "Brede lade", cel: { module: { soort: "lade", kant: "voor" } } }] });
  expect(JSON.parse(t1).modules).toHaveLength(1);
  await expect(bieb(page).locator("[data-modules-bericht]")).toHaveText("Geëxporteerd: het bestand staat bij je downloads.");
  // alles
  const alles = page.waitForEvent("download");
  await bieb(page).locator("[data-modules-export-alles]").click();
  const d2 = await alles;
  expect(d2.suggestedFilename()).toBe("Eigen modules.json");
  const t2 = readFileSync(await d2.path(), "utf8");
  expect((JSON.parse(t2).modules as { naam: string }[]).map((m) => m.naam)).toEqual(["Bak met lussen", "Brede lade"]);

  // weghalen: eerst de vraag; Annuleren laat de module staan; Weghalen haalt haar weg
  await rij(page, "Brede lade").locator("[data-module-weg]").click();
  const vraag = bieb(page).locator("[data-module-bevestig]");
  await expect(vraag).toContainText('"Brede lade" weghalen uit de bibliotheek Eigen modules?');
  await expect(vraag).toContainText("Dozen waarin de module al staat, veranderen niet.");
  await foto(page, "modules-11-weghalen", true);
  await vraag.locator("[data-module-weg-nee]").click();
  await expect(namen(page)).toHaveText(["Bak met lussen", "Brede lade"]);
  await rij(page, "Brede lade").locator("[data-module-weg]").click();
  await vraag.locator("[data-module-weg-ja]").click();
  await expect(namen(page)).toHaveText(["Bak met lussen"]);
  await expect(bieb(page).locator("[data-modules-bericht]")).toHaveText('"Brede lade" is weggehaald uit de bibliotheek.');

  // de export van daarnet weer importeren: de module komt erbij als kopie met een nieuw id
  await importeer(page, "Brede lade.json", t1);
  await expect(bieb(page).locator("[data-modules-bericht]")).toHaveText("1 module geïmporteerd.");
  await expect(namen(page)).toHaveText(["Bak met lussen", "Brede lade"]);
  const b = JSON.parse((await bestanden(page))["modules.json"]!) as { modules: { id: string; naam: string }[] };
  expect(b.modules.map((m) => [m.id, m.naam])).toEqual([["module-1", "Bak met lussen"], ["module-2", "Brede lade"]]);
  await foto(page, "modules-12-lijst", true);

  // een import die geen export is: niets erbij, de reden, en het bestand zelf blijft
  await importeer(page, "kapot.json", "{ dit is geen json");
  await expect(bieb(page).locator("[data-modules-fout]")).toHaveText("Er is niets geïmporteerd. Het bestand is geen geldig JSON. Kies een bestand dat met Exporteren is gemaakt. Het bestand zelf is niet veranderd.");
  await expect(namen(page)).toHaveText(["Bak met lussen", "Brede lade"]);
  // een import met één kapotte module: de goede komt erbij, de kapotte wordt gemeld
  const half = JSON.parse(t2) as { versie: number; modules: unknown[] };
  half.modules[1] = { id: "x", naam: "Kapot" };
  await importeer(page, "half.json", JSON.stringify(half));
  await expect(bieb(page).locator("[data-modules-fout]")).toHaveText("1 module geïmporteerd. 1 module is niet gelezen. De gegevens van de module zijn beschadigd, onvolledig of dubbel. Het bestand zelf is niet veranderd.");
  await expect(namen(page)).toHaveText(["Bak met lussen", "Brede lade", "Bak met lussen"]);
});

test("EG3 (d): een beschadigd modules.json: de melding met reden en remedie; bij de eerste wijziging blijft het oude bestand bewaard als modules.onleesbaar.json", async ({ page }) => {
  test.setTimeout(120_000);
  const KAPOT = '{"versie": 1, "modules": [{"id": "module-1", "naam": "Half';
  await zetBestand(page, KAPOT);
  await nieuwOntwerp(page, "modulair", "leeg");
  await openBieb(page);
  await expect(bieb(page)).toHaveAttribute("data-modules-staat", "geen-json");
  await expect(bieb(page).locator("[data-modules-melding]")).toHaveText(
    "De bibliotheek Eigen modules is niet gelezen. Het bestand modules.json is beschadigd (geen geldig JSON). Zet een reservekopie terug of importeer een export. Bewaar je een nieuwe module, dan blijft het oude bestand staan onder de naam modules.onleesbaar.json.",
  );
  await expect(namen(page)).toHaveCount(0);
  await foto(page, "modules-13-beschadigd", true);
  // tot de eerste wijziging is het bestand niet aangeraakt
  expect(await bestanden(page)).toEqual({ "modules.json": KAPOT });
  await importeer(page, "modules-export.json", readFileSync(EXPORT));
  await expect(bieb(page).locator("[data-modules-bericht]")).toHaveText("2 modules geïmporteerd. Het oude bestand modules.json was niet te lezen en is bewaard als modules.onleesbaar.json, in dezelfde map.");
  await expect(bieb(page).locator("[data-modules-melding]")).toHaveCount(0);
  await expect(namen(page)).toHaveText(["Bak met lussen", "Lade voor"]);
  const b = await bestanden(page);
  expect(b["modules.onleesbaar.json"]).toBe(KAPOT);
  expect(JSON.parse(b["modules.json"]!).modules).toHaveLength(2);
  await foto(page, "modules-14-beschadigd-bewaard", true);

  // één kapotte module tussen goede: de rest blijft, de kapotte blijft letterlijk in het bestand (ook na een wijziging)
  const lijst = JSON.parse(readFileSync(EXPORT, "utf8")) as { versie: number; modules: unknown[] };
  const stuk = { id: "module-9", naam: "Kapot", maat: { lengte: 1 } };
  await zetBestand(page, JSON.stringify({ versie: 1, modules: [lijst.modules[0], stuk] }));
  await nieuwOntwerp(page, "modulair", "leeg");
  await openBieb(page);
  await expect(bieb(page).locator("[data-modules-melding]")).toHaveText(
    "1 module is niet gelezen. De gegevens van de module zijn beschadigd, onvolledig of dubbel. De andere modules kun je gewoon gebruiken. De module blijft in modules.json staan; importeer haar opnieuw uit een export of bewaar haar opnieuw.",
  );
  await expect(namen(page)).toHaveText(["Bak met lussen"]);
  await rij(page, "Bak met lussen").locator("[data-module-hernoem]").click();
  await bieb(page).locator("[data-module-hernoem-vorm] input").fill("Bak");
  await bieb(page).locator("[data-module-hernoem-nu]").click();
  await expect(namen(page)).toHaveText(["Bak"]);
  const na = JSON.parse((await bestanden(page))["modules.json"]!) as { modules: unknown[] };
  expect(na.modules[1]).toEqual(stuk);
});

test("EG3 (d): een modules.json van een nieuwere versie: te gebruiken en te exporteren, niet te wijzigen (grijs met reden en remedie); het bestand blijft letterlijk gelijk", async ({ page }) => {
  test.setTimeout(120_000);
  const lijst = JSON.parse(readFileSync(EXPORT, "utf8")) as { versie: number; modules: unknown[] };
  const NIEUWER = JSON.stringify({ versie: 2, modules: lijst.modules, later: "iets van versie 2" });
  await zetBestand(page, NIEUWER);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await openBieb(page);
  await expect(bieb(page)).toHaveAttribute("data-modules-staat", "nieuwer");
  await expect(bieb(page).locator("[data-modules-melding]").first()).toHaveText(
    "De bibliotheek Eigen modules is alleen te lezen. De bibliotheek is gemaakt met een nieuwere versie van Bound. Werk Bound bij. Wat deze versie kan lezen, kun je gebruiken; de bibliotheek wordt niet gewijzigd.",
  );
  await expect(namen(page)).toHaveText(["Bak met lussen", "Lade voor"]);
  const NEE = "De bibliotheek Eigen modules is gemaakt met een nieuwere versie van Bound. Werk Bound bij. Tot dan kun je de modules gebruiken, maar de bibliotheek niet wijzigen.";
  // hernoemen en weghalen: grijs met de reden; importeren: grijs, en een klik zegt waarom
  await expect(rij(page, "Lade voor").locator("[data-module-hernoem]")).toBeDisabled();
  await expect(rij(page, "Lade voor").locator("[data-module-hernoem]")).toHaveAttribute("data-tip", `Hernoemen – ${NEE}`);
  await expect(rij(page, "Lade voor").locator("[data-module-weg]")).toBeDisabled();
  await expect(bieb(page).locator("[data-modules-import]")).toHaveAttribute("aria-disabled", "true");
  await bieb(page).locator("[data-modules-import]").click({ force: true });
  await expect(bieb(page).locator("[data-modules-fout]")).toHaveText(NEE);
  // bewaren: grijs met dezelfde reden
  await zorgVoorVenster(page, "Opbouw");
  await page.locator('[data-opbouw-venster] [data-opbouw="bak"][data-opbouw-pad="0.0.1"]').click();
  await expect(page.locator("[data-module-bewaar]")).toHaveAttribute("data-tip", NEE);
  await page.locator("[data-module-bewaar]").click({ force: true });
  await expect(page.locator("[data-module-fout]")).toHaveText(NEE);
  await expect(page.locator("[data-module-vorm]")).toHaveCount(0);
  await foto(page, "modules-15-nieuwer", true);
  // exporteren kan
  const dl = page.waitForEvent("download");
  await bieb(page).locator("[data-modules-export-alles]").click();
  expect(JSON.parse(readFileSync(await (await dl).path(), "utf8"))).toMatchObject({ versie: 1, modules: [{ naam: "Bak met lussen" }, { naam: "Lade voor" }] });
  // plaatsen kan: de module is te kiezen
  await rij(page, "Bak met lussen").locator("[data-module-kies]").click();
  await expect(rij(page, "Bak met lussen").locator("[data-module-kies]")).toHaveAttribute("aria-pressed", "true");
  // het bestand is niet aangeraakt
  expect(await bestanden(page)).toEqual({ "modules.json": NIEUWER });
});
