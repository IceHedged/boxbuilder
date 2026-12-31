// Plan 0.9.8, TT5/TT6: de schermen van Boxbuilder 3D Suite.
// Eén regel per scherm, zwevend venster, paneel, dialoog, menu en lege toestand. Samen noemen de regels elk
// .svelte-bestand onder src/boxbuilder/ui/ (tests/gedeeld/thema-schermen.test.ts controleert dat).
// De stappen kiezen op rol en naam: zij werken vóór en na 0.9.8, in licht en in donker.
import { Proeflade } from "../papierlade";
import { crc32, deflateSync } from "node:zlib";
import { expect, type Locator, type Page } from "@playwright/test";
import { naarStudio, openDicht, toonVenster, zorgVoorVenster } from "../box";
import { kiesUit } from "../keuzelijst";
import type { Scherm } from "./soort";

// ---- de componenten per vlak (pad vanaf src/) ----
const R = "gedeeld/ui/raam/";
const B = "boxbuilder/ui/";
const RAAM = [`${B}BoxApp.svelte`, `${R}Menubalk.svelte`, `${R}Icoon.svelte`, `${R}Knop.svelte`, `${R}Statusbalk.svelte`];
const HOOFDMENU = [...RAAM, `${B}hoofdmenu/Hoofdmenu.svelte`];
/** de Studio met de drie vensters die standaard open staan: Gereedschap, Eigenschappen en Palet */
const STUDIO = [
  ...RAAM,
  `${B}studio/Studio.svelte`,
  `${R}Optiezone.svelte`,
  `${R}Zwevend.svelte`,
  `${B}studio/Eigenschappen.svelte`,
  `${B}Getalveld.svelte`,
  `${R}Keuzelijst.svelte`,
  `${B}Palet.svelte`,
];
const STUDIO_3D = [...STUDIO, `${B}Weergave3D.svelte`];
const EXPORT = [`${B}BoxApp.svelte`, `${R}Menubalk.svelte`, `${R}Icoon.svelte`, `${R}Knop.svelte`, `${B}export/ExportScherm.svelte`, `${B}export/Exportvoorbeeld.svelte`, `${B}export/CricutKeuzes.svelte`];
const BIBLIOTHEEK = [`${B}Papierbibliotheek.svelte`, `${B}Papierkaart.svelte`, `${R}Keuzelijst.svelte`, `${R}Voorstelveld.svelte`];

// ---- hulp ----
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const menuknop = (page: Page, naam: string) => page.locator(".menubalk:visible .menus > .menu > button", { hasText: naam });
const weergave = (page: Page) => page.getByTestId("weergave3d");
type Houder = HTMLElement & { schermpunt: (id: string, zijde: string) => { x: number; y: number } | null };

/** De muis op een plek zonder knop of model (geen hover, geen tooltip): de onderrand van de statusbalk. En wacht tot het beeld stil staat. */
async function rust(page: Page): Promise<void> {
  await page.mouse.move(640, 799);
  // de controle van de handleiding (statusbalk van de Studio) rekent na elke wijziging ongeveer 1 s: "bezig" wordt "goed"
  await expect(page.locator('[data-handleiding="bezig"]')).toHaveCount(0, { timeout: 20_000 });
  // een overgang (de schuif van een schakelaar, een hover) is uitgespeeld
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
}

/** De Studio met het standaardontwerp (Doosje met kraag), of met een template van het hoofdmenu. */
async function studio(page: Page, template?: string, preset = ""): Promise<void> {
  if (template) {
    await page.locator(`button[data-template="${template}"][data-preset="${preset}"]`).dblclick();
    await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
  } else await naarStudio(page);
  await expect(weergave(page).locator("canvas")).toBeVisible();
  await expect(weergave(page)).toHaveAttribute("data-kleuren", /\S/);
  await rust(page);
}

/** De focus weg uit een invoerveld (een sneltoets van één letter werkt niet in een veld). */
async function naastHetModel(page: Page): Promise<void> {
  await page.locator("body").click({ position: { x: 2, y: 200 } });
}

async function weergaveKnop(page: Page, naam: RegExp): Promise<void> {
  await werkbalk(page).getByRole("button", { name: naam }).click();
}

async function naarExport(page: Page): Promise<void> {
  await werkbalk(page).getByRole("button", { name: "PDF", exact: true }).click();
  await expect(page.locator("[data-export]")).toBeVisible();
  await expect(page.locator("[data-paginanummer]")).toContainText("/");
  await expect(page.locator("[data-voorbeeld] .pagina img")).toBeVisible();
  await rust(page);
}

/** Een echte PNG (b × h, schuine strepen) met de resolutie in pixels per meter: een scan voor de papierbibliotheek. */
function png(b: number, h: number, ppm: number): Buffer {
  const blok = (soort: string, data: Buffer) => {
    const kop = Buffer.alloc(4);
    kop.writeUInt32BE(data.length);
    const s = Buffer.concat([Buffer.from(soort, "ascii"), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(s) >>> 0);
    return Buffer.concat([kop, s, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(b, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const rijen: number[] = [];
  for (let y = 0; y < h; y++) {
    rijen.push(0);
    for (let x = 0; x < b; x++) rijen.push(...((x + y) % 20 < 10 ? [40, 90, 160] : [230, 200, 120]));
  }
  const p = Buffer.alloc(9);
  p.writeUInt32BE(ppm, 0);
  p.writeUInt32BE(ppm, 4);
  p[8] = 1;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), blok("IHDR", ihdr), blok("pHYs", p), blok("IDAT", deflateSync(Buffer.from(rijen))), blok("IEND", Buffer.alloc(0))]);
}
const SCAN = () => [{ name: "Marmer.png", mimeType: "image/png", buffer: png(300, 150, 11811) }];

/** De scan "Marmer" in het formulier van de bibliotheek (venster of tab Papier). */
async function scanInFormulier(bib: Locator): Promise<void> {
  await bib.getByTestId("bib-invoer").setInputFiles(SCAN());
  await expect(bib.getByTestId("bib-breedte")).toHaveValue("25.4");
}

/** Het venster Papierbibliotheek (beheer) vanuit de Studio, via het menu Bekleden. */
async function bibliotheek(page: Page, template?: string): Promise<Locator> {
  await studio(page, template);
  await menuknop(page, "Bekleden").click();
  await page.getByRole("menuitem", { name: /^Papierbibliotheek/ }).click();
  const bib = page.getByTestId("papierbibliotheek");
  await expect(bib).toBeVisible();
  return bib;
}

/** Het venster Papierbibliotheek met één papier ("Marmer"). */
async function bibliotheekMetPapier(page: Page, template?: string): Promise<Locator> {
  const bib = await bibliotheek(page, template);
  await scanInFormulier(bib);
  await bib.getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.locator(".kaart")).toHaveCount(1);
  await rust(page);
  return bib;
}

/** Eén ontwerp in de lijst Ontwerpen, met een vaste datum (de kaart toont "bewerkt op …"). */
async function metEenOntwerp(page: Page): Promise<void> {
  await page.locator('[data-kaart="d4"]').dblclick();
  await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
  await page.evaluate(() => {
    const sleutel = "bound.boxbuilder.ontwerpen";
    const rijen = JSON.parse(localStorage.getItem(sleutel) ?? "[]") as { bewerkt: string }[];
    for (const r of rijen) r.bewerkt = "2026-12-27T10:00:00.000Z";
    localStorage.setItem(sleutel, JSON.stringify(rijen));
  });
  await page.reload(); // Boxbuilder opent weer in het hoofdmenu
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole("tablist", { name: "Hoofdmenu" }).getByRole("tab", { name: /^Ontwerpen/ }).click();
  await expect(page.locator("[data-ontwerpkaart]")).toHaveCount(1);
  await expect(page.locator("[data-ontwerpkaart] canvas")).toHaveAttribute("data-getekend", "ja");
}

async function hoofdmenuTab(page: Page, naam: RegExp): Promise<void> {
  await page.getByRole("tablist", { name: "Hoofdmenu" }).getByRole("tab", { name: naam }).click();
}

/** Alle templatekaarten zijn getekend. */
async function kaartenGetekend(page: Page): Promise<void> {
  await expect(page.locator("[data-kaart]").first()).toBeVisible();
  await expect(page.locator("[data-kaart] canvas:not([data-getekend])")).toHaveCount(0);
}

async function vrijBoetseren(page: Page): Promise<void> {
  await studio(page);
  await page.getByRole("button", { name: "Vrij boetseren" }).first().click();
  await expect(page.getByTestId("vrijpaneel")).toBeVisible();
}

async function uitsnedeEditor(page: Page): Promise<Locator> {
  await studio(page, "modulair", "magneetInzet");
  await zorgVoorVenster(page, "Opbouw");
  await page.locator('[data-opbouw="inzet"]').first().click();
  await page.locator("[data-eg-uitsnedes-bewerken]").click();
  const editor = page.getByRole("dialog", { name: /Uitsnedes van de inzet/ });
  await expect(editor).toBeVisible();
  return editor;
}

// ---- IN2: de vellen ----
/** de uitslag per vlak (Uitslag) */
const VEL_UITSLAG = [".uitslagen .tekening"];
/**
 * de vel-indeling en de aftekentekening per papiersoort, en de tekening van het vouwkarton (Vellen). Alleen de
 * tekening zelf is een vel: het kader `.resultaat` eromheen is een UI-vlak (`--papier`) en zijn tekst meet TT5 mee.
 * De aftekening bevat alleen een SVG, dus de houder volstaat.
 */
const VEL_VELLEN = [".blad.vellen .resultaat .vellen figure svg", ".blad.vellen .aftekening", "[data-vouwkarton] .tekening svg"];
/** het voorbeeld van een pagina (handleiding, uitslagen, print 1:1) in Export */
const VEL_EXPORT = ["[data-voorbeeld] .pagina img"];
/**
 * OVER_HET_VEL: een dialoog, paneel of menu van Export ligt over het voorbeeld van de pagina. Het afdekken van het vel
 * (TT6) zou ook de dialoog verbergen. Deze schermen noemen het vel daarom niet: het voorbeeld is één <img> (geen tekst
 * voor TT5) en verandert in licht niet (`--vel` is in licht gelijk aan `--papier`; de pagina zelf is inhoud, KL6).
 */

// ---- TH9 (U1): witte vlakken die geen vel zijn, maar in 0.9.8 wel van kleur veranderen (`background: white` weg) ----
/** het formulier van een papiersoort en het kader van een resultaat in Vellen (velden, knoppen en tekst op een wit vlak) */
const WIT_VELLEN = [".blad.vellen .soort", ".blad.vellen .resultaat"];
/** de kaart van een papier en het formulier van een scan in de papierbibliotheek */
const WIT_BIBLIOTHEEK = ["[data-papier].kaart", '[data-testid="bib-formulier"]'];

// ---- wat niet stil staat ----
/** Na een klik op een schakelaar in Export tekent Chrome de randen van de schakelaars per keer 1 kleurstap anders (anti-aliasing). */
const SCHAKELAARS = ['[data-export] [role="switch"]'];

export const SCHERMEN_BOX: Scherm[] = [
  // ================= Hoofdmenu =================
  {
    id: "box-hoofdmenu-templates",
    module: "boxbuilder",
    naam: "Hoofdmenu, tab Templates: alle templatekaarten",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/TemplatesTab.svelte`, `${B}hoofdmenu/Templatekaart.svelte`],
    open: async (page) => {
      await kaartenGetekend(page);
      await rust(page);
    },
  },
  {
    id: "box-hoofdmenu-templates-niets-gevonden",
    module: "boxbuilder",
    naam: "Hoofdmenu, tab Templates: zoeken zonder resultaat (lege toestand)",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/TemplatesTab.svelte`],
    geenReferentie: "LG4: de lege toestand is in 0.9.8 nieuw gebouwd (logo, kop, uitleg, knop)",
    open: async (page) => {
      await page.getByRole("searchbox", { name: "Zoeken" }).fill("zzzz");
      await expect(page.locator("p.leeg")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-hoofdmenu-ontwerpen-leeg",
    module: "boxbuilder",
    naam: "Hoofdmenu, tab Ontwerpen: nog geen ontwerp (lege toestand)",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/OntwerpenTab.svelte`],
    geenReferentie: "LG4: de lege toestand is in 0.9.8 nieuw gebouwd (logo, kop, uitleg, knop)",
    open: async (page) => {
      await hoofdmenuTab(page, /^Ontwerpen/);
      await expect(page.locator("p.leeg")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-hoofdmenu-ontwerpen",
    module: "boxbuilder",
    naam: "Hoofdmenu, tab Ontwerpen: één ontwerp, gekozen",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/OntwerpenTab.svelte`, `${B}hoofdmenu/Templatekaart.svelte`],
    open: async (page) => {
      await metEenOntwerp(page);
      await page.locator("[data-ontwerpkaart]").click();
      await rust(page);
    },
  },
  {
    id: "box-hoofdmenu-ontwerpen-sorteren",
    module: "boxbuilder",
    naam: "Hoofdmenu, tab Ontwerpen: de lijst Sorteren",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/OntwerpenTab.svelte`, `${B}hoofdmenu/Templatekaart.svelte`, `${R}Dropdown.svelte`],
    open: async (page) => {
      await metEenOntwerp(page);
      await page.getByRole("button", { name: "Sorteren" }).click();
      await expect(page.getByRole("menuitem", { name: "Laatst bewerkt" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-hoofdmenu-hernoemen",
    module: "boxbuilder",
    naam: "Hoofdmenu: dialoog Hernoemen",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/OntwerpenTab.svelte`, `${B}hoofdmenu/Templatekaart.svelte`, `${R}Dialoog.svelte`],
    open: async (page) => {
      await metEenOntwerp(page);
      await page.locator("[data-ontwerpkaart]").click();
      await rust(page);
      await page.keyboard.press("F2");
      await expect(page.getByRole("dialog", { name: "Hernoemen" })).toBeVisible();
    },
  },
  {
    id: "box-hoofdmenu-uit-de-lijst",
    module: "boxbuilder",
    naam: "Hoofdmenu: dialoog Uit de lijst halen",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/OntwerpenTab.svelte`, `${B}hoofdmenu/Templatekaart.svelte`, `${R}Dialoog.svelte`],
    open: async (page) => {
      await metEenOntwerp(page);
      await page.locator("[data-ontwerpkaart]").click();
      await rust(page);
      await page.keyboard.press("Delete");
      await expect(page.getByRole("dialog", { name: "Uit de lijst halen" })).toBeVisible();
    },
  },
  {
    id: "box-hoofdmenu-papier-leeg",
    module: "boxbuilder",
    naam: "Hoofdmenu, tab Papier: lege papierbibliotheek (lege toestand)",
    componenten: [...HOOFDMENU, ...BIBLIOTHEEK],
    open: async (page) => {
      await hoofdmenuTab(page, /^Papier/);
      await expect(page.locator("[data-papiertab]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-hoofdmenu-papier",
    module: "boxbuilder",
    naam: "Hoofdmenu, tab Papier: één papier in de bibliotheek",
    componenten: [...HOOFDMENU, ...BIBLIOTHEEK],
    open: async (page) => {
      await hoofdmenuTab(page, /^Papier/);
      const tab = page.locator("[data-papiertab]");
      await scanInFormulier(tab);
      await tab.getByRole("button", { name: "Bewaren" }).click();
      await expect(tab.locator(".kaart")).toHaveCount(1);
      await rust(page);
    },
    masker: WIT_BIBLIOTHEEK,
  },
  {
    id: "box-hoofdmenu-menu-bestand",
    module: "boxbuilder",
    naam: "Hoofdmenu: menu Bestand",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/TemplatesTab.svelte`, `${B}hoofdmenu/Templatekaart.svelte`, `${R}Dropdown.svelte`],
    open: async (page) => {
      await kaartenGetekend(page);
      await menuknop(page, "Bestand").click();
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-hoofdmenu-menu-beeld-taal",
    module: "boxbuilder",
    naam: "Hoofdmenu: menu Beeld met het submenu Taal",
    componenten: [...HOOFDMENU, `${B}hoofdmenu/TemplatesTab.svelte`, `${B}hoofdmenu/Templatekaart.svelte`, `${R}Dropdown.svelte`],
    open: async (page) => {
      await kaartenGetekend(page);
      await menuknop(page, "Beeld").click();
      await page.getByRole("menuitem", { name: /^Taal/ }).hover();
      await expect(page.getByRole("menuitem", { name: "English" })).toBeVisible();
    },
    geenReferentie: "DM6, LG3: het menu Beeld krijgt in 0.9.8 de regels Thema en Logo in de achtergrond (de lijst wordt langer)",
  },

  // ================= Studio: 3D en de vensters =================
  {
    id: "box-studio-3d",
    module: "boxbuilder",
    naam: "Studio, 3D: het standaardontwerp met de vensters Gereedschap, Eigenschappen en Palet",
    componenten: STUDIO_3D,
    open: async (page) => {
      await studio(page);
    },
  },
  {
    id: "box-studio-menu-ontwerp",
    module: "boxbuilder",
    naam: "Studio: menu Ontwerp met het infoblok",
    componenten: [...STUDIO_3D, `${R}Dropdown.svelte`],
    open: async (page) => {
      await studio(page);
      await menuknop(page, "Ontwerp").click();
      await expect(page.locator("[data-ontwerp-info]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-menu-venster",
    module: "boxbuilder",
    naam: "Studio: menu Venster",
    componenten: [...STUDIO_3D, `${R}Dropdown.svelte`],
    open: async (page) => {
      await studio(page);
      await menuknop(page, "Venster").click();
      await expect(page.getByRole("menuitem", { name: /^Stuklijst/ })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-penseel",
    module: "boxbuilder",
    naam: "Studio: gereedschap Penseel met de optiezone",
    componenten: STUDIO_3D,
    open: async (page) => {
      await studio(page);
      await naastHetModel(page);
      await page.keyboard.press("b");
      await expect(page.locator('[data-gereedschap="penseel"]')).toHaveAttribute("aria-pressed", "true");
      await rust(page);
    },
  },
  {
    id: "box-studio-palet-menu",
    module: "boxbuilder",
    naam: "Studio: venster Palet met het menu Papier toevoegen",
    componenten: [...STUDIO_3D, `${B}PapierMenu.svelte`],
    open: async (page) => {
      await studio(page);
      await page.getByTestId("palet").getByRole("button", { name: "Papier toevoegen" }).click();
      await expect(page.getByTestId("papier-menu")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-stuklijst",
    module: "boxbuilder",
    naam: "Studio: venster Stuklijst (doosje met kraag)",
    componenten: [...STUDIO_3D, `${B}Resultaat.svelte`, `${B}Stuklijst.svelte`, `${B}Papierlijst.svelte`],
    open: async (page) => {
      await studio(page);
      await zorgVoorVenster(page, "Stuklijst");
      await expect(page.getByRole("row", { name: /Bodem/ }).first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-stuklijst-template",
    module: "boxbuilder",
    naam: "Studio: venster Stuklijst van een template (vakkenbak)",
    componenten: [...STUDIO_3D, `${B}Templateresultaat.svelte`, `${B}Stuklijst.svelte`, `${B}Papierlijst.svelte`, `${B}Materiaalmelding.svelte`],
    open: async (page) => {
      await studio(page, "o1");
      await zorgVoorVenster(page, "Stuklijst");
      await rust(page);
    },
  },
  {
    id: "box-studio-bekleding",
    module: "boxbuilder",
    naam: "Studio: venster Bekleding (papier per vlak)",
    componenten: [...STUDIO_3D, `${B}Toewijzing.svelte`],
    open: async (page) => {
      await studio(page, "o3");
      await zorgVoorVenster(page, "Bekleding");
      await page.getByTestId("toewijzing").getByRole("button", { name: "Deksel / bak / binnen" }).click();
      await rust(page);
    },
  },
  {
    id: "box-studio-meldingen-leeg",
    module: "boxbuilder",
    naam: "Studio: venster Meldingen zonder melding (lege toestand)",
    componenten: STUDIO_3D,
    open: async (page) => {
      await studio(page);
      await zorgVoorVenster(page, "Meldingen");
      await rust(page);
    },
  },
  {
    id: "box-studio-meldingen",
    module: "boxbuilder",
    naam: "Studio: venster Meldingen met een melding (een vlak zonder papier, met de gum)",
    componenten: STUDIO_3D,
    open: async (page) => {
      await studio(page, "o3");
      await page.locator("canvas").click({ position: { x: 5, y: 5 } });
      await page.keyboard.press("0"); // de gum
      const punt = await weergave(page).evaluate((el) => (el as Houder).schermpunt("G", "voor"));
      await page.mouse.click(punt!.x, punt!.y);
      await zorgVoorVenster(page, "Meldingen");
      await expect(page.locator("[data-meldingen] ul.meldingen li").first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-deellijn",
    module: "boxbuilder",
    naam: "Studio: het paneel Deellijn met een waarschuwing (kubus met diagonale klep)",
    componenten: [...STUDIO_3D, `${B}Deellijnpaneel.svelte`],
    open: async (page) => {
      await studio(page, "d3");
      const paneel = page.getByTestId("deellijn");
      await paneel.locator("#dl-hk").fill("106");
      await expect(paneel).toContainText("Maak de kraag maximaal 100 mm hoog");
      await naastHetModel(page);
      await rust(page);
    },
  },
  {
    id: "box-studio-open-dicht",
    module: "boxbuilder",
    naam: "Studio: venster Open en dicht (bakkentoren), en het paneel Bakkentoren",
    componenten: [...STUDIO_3D, `${B}Bakkentorenpaneel.svelte`],
    open: async (page) => {
      await studio(page, "bakkentoren");
      await expect(page.getByTestId("bakkentoren")).toBeVisible();
      await openDicht(page);
      await rust(page);
    },
  },
  {
    id: "box-studio-scharnieren",
    module: "boxbuilder",
    naam: "Studio: venster Scharnieren (legenda), en de panelen Sluiting en Onderdelen",
    componenten: [...STUDIO_3D, `${B}Sluitingpaneel.svelte`, `${B}Onderdelenlijst.svelte`],
    open: async (page) => {
      await studio(page, "o4");
      await expect(page.getByTestId("sluitingpaneel")).toBeVisible();
      await werkbalk(page).getByRole("button", { name: "Scharnieren tonen" }).click();
      await expect(page.getByTestId("scharnier-legenda")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-bouwvolgorde",
    module: "boxbuilder",
    naam: "Studio: venster Bouwvolgorde",
    componenten: [...STUDIO_3D, `${B}studio/Bouwvolgorde.svelte`],
    open: async (page) => {
      await studio(page);
      await zorgVoorVenster(page, "Bouwvolgorde");
      await expect(page.locator("[data-bouwvolgorde]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-maten",
    module: "boxbuilder",
    naam: "Studio, 3D: de maatlijnen op het model",
    componenten: [...STUDIO_3D, `${B}Maatlaag.svelte`],
    open: async (page) => {
      await studio(page);
      await werkbalk(page).getByRole("button", { name: "Maten tonen" }).click();
      await expect(page.locator("[data-maatlaag]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-maatinvoer",
    module: "boxbuilder",
    naam: "Studio, 3D: een maat typen op het model",
    componenten: [...STUDIO_3D, `${B}Maatlaag.svelte`, `${B}Maatinvoer.svelte`],
    open: async (page) => {
      await studio(page);
      await werkbalk(page).getByRole("button", { name: "Maten tonen" }).click();
      await page.locator("[data-maatlijn] text.bewerk").first().dblclick();
      await expect(page.locator("[data-maatinvoer]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-tooltip",
    module: "boxbuilder",
    naam: "Studio: tooltip bij een knop van de werkbalk",
    componenten: [...STUDIO_3D, `${R}Tooltip.svelte`],
    open: async (page) => {
      await studio(page);
      await werkbalk(page).getByRole("button", { name: "Opslaan" }).hover();
      await expect(page.getByRole("tooltip")).toBeVisible();
    },
  },
  {
    id: "box-studio-keuzelijst",
    module: "boxbuilder",
    naam: "Studio: een open keuzelijst in Eigenschappen (veelhoek)",
    componenten: STUDIO_3D,
    open: async (page) => {
      await studio(page, "veelhoek");
      await page.getByRole("combobox", { name: "Bovenkant" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-over-bound",
    module: "boxbuilder",
    naam: "Help › Over Bound",
    componenten: [...STUDIO_3D, `${R}Dropdown.svelte`, `${R}Toast.svelte`, `${R}Dialoog.svelte`],
    open: async (page) => {
      await studio(page);
      await menuknop(page, "Help").click();
      await page.getByRole("menuitem", { name: /^Over Bound/ }).click();
      await expect(page.locator("[data-toast], [role=dialog]").filter({ hasText: "Bound" }).first()).toBeVisible();
      await rust(page);
    },
    geenReferentie: "LG6: Over Bound is vóór 0.9.8 een melding met het versienummer en wordt een dialoog met het logo",
  },
  {
    id: "box-sneltoetsen",
    module: "boxbuilder",
    naam: "Studio: dialoog Sneltoetsen",
    componenten: [...STUDIO_3D, `${R}Dialoog.svelte`],
    open: async (page) => {
      await studio(page);
      await naastHetModel(page);
      await page.keyboard.press("F1");
      await expect(page.getByRole("dialog", { name: /^Sneltoetsen/ })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-materiaalprofielen",
    module: "boxbuilder",
    naam: "Studio: dialoog Materiaalprofielen",
    componenten: [...STUDIO_3D, `${B}studio/Materiaalprofielen.svelte`, `${R}Dialoog.svelte`],
    open: async (page) => {
      await studio(page);
      await menuknop(page, "Bekleden").click();
      await page.getByRole("menuitem", { name: /^Materiaalprofielen/ }).click();
      await expect(page.getByRole("dialog", { name: "Materiaalprofielen" })).toBeVisible();
      await rust(page);
    },
  },

  {
    id: "box-studio-toast",
    module: "boxbuilder",
    naam: "Studio: een foutmelding als toast (een bestand dat geen ontwerp is)",
    componenten: [...STUDIO_3D, `${R}Toast.svelte`],
    open: async (page) => {
      await studio(page);
      const kiezer = page.waitForEvent("filechooser");
      await werkbalk(page).getByRole("button", { name: "Openen" }).click();
      await (await kiezer).setFiles({ name: "kapot.boxbuilder", mimeType: "application/json", buffer: Buffer.from("{ dit is geen ontwerp") });
      await expect(page.locator("[data-toast]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-draaipopup",
    module: "boxbuilder",
    naam: "Studio, 3D: de draaiknoppen bij een vlak met een scan (scharnierdoos)",
    componenten: [...STUDIO_3D, `${B}Toewijzing.svelte`],
    open: async (page) => {
      const bib = await bibliotheekMetPapier(page, "o2");
      await bib.getByRole("button", { name: "Sluiten" }).click();
      await page.getByTestId("palet").getByRole("button", { name: "Papier toevoegen" }).click();
      await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
      await page.getByTestId("papierbibliotheek").locator(".kaart").first().click();
      await page.keyboard.press("Escape");
      await zorgVoorVenster(page, "Bekleding");
      await kiesUit(page.getByTestId("toewijzing").locator('li[data-vlak="kast.buiten"] [role=combobox]').first(), "Marmer");
      const punt = await weergave(page).evaluate((el) => (el as Houder).schermpunt("K3", "boven"));
      await page.mouse.click(punt!.x, punt!.y);
      await expect(page.getByTestId("draai-popup")).toBeVisible();
      await rust(page);
    },
  },

  // ================= Studio: de panelen per soort doos =================
  {
    id: "box-studio-vakken",
    module: "boxbuilder",
    naam: "Studio: gereedschap Vakken met de optiezone en het paneel Vakken (vakkenbak)",
    componenten: [...STUDIO_3D, `${B}Vakkenpaneel.svelte`, `${B}studio/Vakkenopties.svelte`],
    open: async (page) => {
      await studio(page, "o1");
      await naastHetModel(page);
      await page.keyboard.press("w");
      await expect(page.getByTestId("vakkenpaneel")).toBeVisible();
      await rust(page);
    },
    // IN2: alleen de kleine tekening van een variant is een vel; de knop eromheen is een UI-vlak (`--papier`) en zijn
    // onderschrift meet TT5 mee. TH9 (U1): de knop was wit en is in licht van kleur veranderd, dus afgedekt voor TT6.
    vel: ['[data-testid="vakkenpaneel"] .variant svg'],
    masker: ['[data-testid="vakkenpaneel"] .variant'],
  },
  {
    id: "box-studio-lade",
    module: "boxbuilder",
    naam: "Studio: het paneel Lade van een gekozen lade, met de stuklijst (ladedoos)",
    componenten: [...STUDIO_3D, `${B}Ladepaneel.svelte`, `${B}Templateresultaat.svelte`, `${B}Stuklijst.svelte`, `${B}Papierlijst.svelte`],
    open: async (page) => {
      await studio(page, "o5");
      await zorgVoorVenster(page, "Stuklijst");
      await page.locator('[data-segment="lade2"]').click();
      await expect(page.getByTestId("ladepaneel")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-modulair",
    module: "boxbuilder",
    naam: "Studio: modulaire doos (naaidoos) met het gereedschap Lade, de optiezone en het venster Opbouw",
    componenten: [...STUDIO_3D, `${B}studio/Modulairpaneel.svelte`, `${B}studio/Opbouw.svelte`, `${B}studio/ModuleBewaren.svelte`],
    open: async (page) => {
      await studio(page, "modulair", "naaidoos");
      await zorgVoorVenster(page, "Opbouw");
      await expect(page.locator("[data-opbouw-boom]")).toBeVisible();
      await naastHetModel(page);
      await page.keyboard.press("l");
      await rust(page);
    },
  },
  {
    id: "box-studio-module-bewaren",
    module: "boxbuilder",
    naam: "Studio: venster Opbouw met het formulier Bewaar als module",
    componenten: [...STUDIO_3D, `${B}studio/Modulairpaneel.svelte`, `${B}studio/Opbouw.svelte`, `${B}studio/ModuleBewaren.svelte`],
    open: async (page) => {
      await studio(page, "modulair", "naaidoos");
      await zorgVoorVenster(page, "Opbouw");
      await page.locator('[data-opbouw-venster] [data-opbouw="bak"][data-opbouw-pad="0.0.1"]').click();
      await page.locator("[data-module-bewaar]").click();
      await expect(page.locator("[data-module-vorm]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-eigen-modules-leeg",
    module: "boxbuilder",
    naam: "Studio: venster Eigen modules, leeg (lege toestand)",
    componenten: [...STUDIO_3D, `${B}studio/Modulairpaneel.svelte`, `${B}studio/EigenModules.svelte`],
    open: async (page) => {
      await studio(page, "modulair", "leeg");
      await toonVenster(page, "Eigen modules");
      await expect(page.locator("[data-modules-leeg]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-studio-eigen-modules",
    module: "boxbuilder",
    naam: "Studio: venster Eigen modules met één module",
    componenten: [...STUDIO_3D, `${B}studio/Modulairpaneel.svelte`, `${B}studio/Opbouw.svelte`, `${B}studio/ModuleBewaren.svelte`, `${B}studio/EigenModules.svelte`],
    open: async (page) => {
      await studio(page, "modulair", "naaidoos");
      await zorgVoorVenster(page, "Opbouw");
      await page.locator('[data-opbouw-venster] [data-opbouw="bak"][data-opbouw-pad="0.0.1"]').click();
      await page.locator("[data-module-bewaar]").click();
      await page.locator("[data-module-naam]").fill("Bak met lussen");
      await page.locator("[data-module-bewaar-nu]").click();
      await expect(page.locator("[data-module-vorm]")).toHaveCount(0);
      await toonVenster(page, "Eigen modules");
      await expect(page.locator("[data-modules] li").first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-uitsnede-editor",
    module: "boxbuilder",
    naam: "Studio: dialoog Uitsnedes van de inzet (tekenvlak)",
    componenten: [...STUDIO_3D, `${B}studio/Modulairpaneel.svelte`, `${B}studio/Opbouw.svelte`, `${B}studio/Uitsnedeeditor.svelte`, `${R}Dialoog.svelte`],
    open: async (page) => {
      await uitsnedeEditor(page);
      await rust(page);
    },
  },
  {
    id: "box-uitsnede-svg-import",
    module: "boxbuilder",
    naam: "Studio: Uitsnedes van de inzet, het deelvenster SVG-import",
    componenten: [...STUDIO_3D, `${B}studio/Modulairpaneel.svelte`, `${B}studio/Opbouw.svelte`, `${B}studio/Uitsnedeeditor.svelte`, `${R}Dialoog.svelte`],
    open: async (page) => {
      const editor = await uitsnedeEditor(page);
      await editor.locator("[data-uitsnede-svg]").click();
      await expect(page.locator("[data-svg-venster]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "box-vrij-boetseren",
    module: "boxbuilder",
    naam: "Studio: Vrij boetseren met het paneel en de eigen gereedschappen",
    componenten: [...STUDIO_3D, `${B}Vrijpaneel.svelte`],
    open: async (page) => {
      await vrijBoetseren(page);
      await rust(page);
    },
  },
  {
    id: "box-vrij-popup",
    module: "boxbuilder",
    naam: "Studio: dialoog Vrij boetseren uitschakelen (tekening voor en na)",
    componenten: [...STUDIO_3D, `${B}Vrijpaneel.svelte`, `${B}VrijPopup.svelte`],
    open: async (page) => {
      await vrijBoetseren(page);
      await page.getByRole("button", { name: "Nieuw los deel" }).click();
      await page.getByRole("button", { name: "Klaar met vrij boetseren" }).click();
      await expect(page.getByRole("dialog", { name: "Vrij boetseren uitschakelen" })).toBeVisible();
      await rust(page);
    },
    // IN2 (U1): de tekening voor en na ligt op een wit vlak
    vel: ['[role="dialog"] .tekening'],
  },

  // ================= Studio: Uitslag en Vellen =================
  {
    id: "box-studio-uitslag",
    module: "boxbuilder",
    naam: "Studio, Uitslag: de uitslag per vlak",
    componenten: [...STUDIO, `${B}VlakUitslagen.svelte`],
    open: async (page) => {
      await studio(page);
      await weergaveKnop(page, /^Uitslag/);
      await expect(page.locator(".uitslagen .tekening").first()).toBeVisible();
      await rust(page);
    },
    vel: VEL_UITSLAG,
  },
  {
    id: "box-studio-vellen",
    module: "boxbuilder",
    naam: "Studio, Vellen: papiersoorten, een vel-indeling en het grijsbord",
    componenten: [...STUDIO, `${B}Papierpaneel.svelte`, `${B}Looprichtingkeuze.svelte`, `${R}Kleurkiezer.svelte`, `${B}Grijsbordpaneel.svelte`],
    open: async (page) => {
      await studio(page);
      await weergaveKnop(page, /^Vellen/);
      await page.getByRole("button", { name: "+ vel" }).first().click();
      await page.locator("#p1-v0-b").fill("500");
      await page.locator("#p1-v0-h").fill("400");
      await page.keyboard.press("Tab");
      await expect(page.locator(".blad.vellen figure svg").first()).toBeVisible();
      await rust(page);
    },
    vel: VEL_VELLEN,
    masker: WIT_VELLEN,
  },
  {
    id: "box-studio-vellen-papierlade",
    module: "boxbuilder",
    naam: "Studio, Vellen: papieren uit de papierlade: wat er ligt, en een papier dat op is",
    geenReferentie: "H26.9: de papierlade is nieuw in 0.9.10; van vóór 0.9.8 is er geen beeld",
    componenten: [...STUDIO, `${B}Papierpaneel.svelte`, `${B}Bibliotheekregel.svelte`, `${B}Looprichtingkeuze.svelte`, `${R}Kleurkiezer.svelte`, `${B}Grijsbordpaneel.svelte`],
    open: async (page) => {
      await studio(page);
      // de papierlade komt vanzelf in de app (PL9)
      await new Proeflade().bewaar(page);
      for (const naam of ["groen_marmer", "rood_op"]) {
        await page.getByTestId("palet").getByRole("button", { name: "Papier toevoegen" }).click();
        await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
        await page.getByTestId("papierbibliotheek").getByRole("option", { name: new RegExp(`^${naam} `) }).click({ timeout: 10_000 });
      }
      await weergaveKnop(page, /^Vellen/);
      await expect(page.getByTestId("voorraad")).toHaveCount(2);
      await page.getByTestId("voorraad").last().scrollIntoViewIfNeeded();
      await rust(page);
    },
    vel: VEL_VELLEN,
    masker: WIT_VELLEN,
  },
  {
    id: "box-studio-vellen-aftekening",
    module: "boxbuilder",
    naam: "Studio, Vellen: de aftekentekening van een vel",
    componenten: [...STUDIO, `${B}Papierpaneel.svelte`, `${B}Looprichtingkeuze.svelte`, `${R}Kleurkiezer.svelte`, `${B}Grijsbordpaneel.svelte`],
    open: async (page) => {
      await studio(page);
      await weergaveKnop(page, /^Vellen/);
      await page.getByRole("button", { name: "+ vel" }).first().click();
      await page.locator("#p1-v0-b").fill("500");
      await page.locator("#p1-v0-h").fill("400");
      await page.keyboard.press("Tab");
      await page.getByRole("button", { name: "Bekijken" }).first().click();
      await expect(page.locator(".aftekening svg").first()).toBeVisible();
      await page.locator(".aftekening").first().scrollIntoViewIfNeeded();
      await rust(page);
    },
    vel: VEL_VELLEN,
    masker: WIT_VELLEN,
  },
  {
    id: "box-studio-vellen-vouwkarton",
    module: "boxbuilder",
    naam: "Studio, Vellen: het vouwkarton van een inzet",
    componenten: [...STUDIO, `${B}Papierpaneel.svelte`, `${B}Looprichtingkeuze.svelte`, `${R}Kleurkiezer.svelte`, `${B}Grijsbordpaneel.svelte`, `${B}Vouwkartonpaneel.svelte`],
    open: async (page) => {
      await studio(page, "modulair", "magneetInzet");
      await weergaveKnop(page, /^Vellen/);
      await page.locator("[data-vouwkarton] summary").first().click();
      await page.locator("[data-vouwkarton] .tekening").first().scrollIntoViewIfNeeded();
      await expect(page.locator("[data-vouwkarton] .tekening svg").first()).toBeVisible();
      await rust(page);
    },
    vel: VEL_VELLEN,
    masker: WIT_VELLEN,
  },
  {
    id: "box-studio-kleurkiezer",
    module: "boxbuilder",
    naam: "Studio, Vellen: de kleurkiezer van een papiersoort",
    componenten: [...STUDIO, `${B}Papierpaneel.svelte`, `${B}Looprichtingkeuze.svelte`, `${R}Kleurkiezer.svelte`, `${B}Grijsbordpaneel.svelte`],
    open: async (page) => {
      await studio(page);
      await weergaveKnop(page, /^Vellen/);
      await page.locator(".kleurkiezer .staal").first().click();
      await expect(page.locator(".kleurkiezer .vak")).toBeVisible();
      await rust(page);
    },
    vel: VEL_VELLEN,
    geenReferentie: "U1: de kleurkiezer ligt op het witte vlak van de papiersoort, dat in 0.9.8 van kleur verandert; afdekken verbergt ook de kleurkiezer",
  },

  // ================= Papierbibliotheek =================
  {
    id: "box-papierbibliotheek",
    module: "boxbuilder",
    naam: "Venster Papierbibliotheek (beheer) met één papier",
    componenten: [...STUDIO_3D, `${R}Dropdown.svelte`, ...BIBLIOTHEEK],
    open: async (page) => {
      await bibliotheekMetPapier(page);
    },
    masker: WIT_BIBLIOTHEEK,
  },
  {
    id: "box-papierbibliotheek-formulier",
    module: "boxbuilder",
    naam: "Venster Papierbibliotheek: het formulier van een nieuwe scan",
    componenten: [...STUDIO_3D, `${R}Dropdown.svelte`, ...BIBLIOTHEEK],
    open: async (page) => {
      const bib = await bibliotheek(page);
      await scanInFormulier(bib);
      await expect(bib.getByTestId("bib-formulier")).toBeVisible();
      await rust(page);
    },
    masker: WIT_BIBLIOTHEEK,
  },
  {
    id: "box-papierbibliotheek-verwijderen",
    module: "boxbuilder",
    naam: "Venster Papierbibliotheek: de vraag bij Verwijderen",
    componenten: [...STUDIO_3D, `${R}Dropdown.svelte`, ...BIBLIOTHEEK],
    open: async (page) => {
      const bib = await bibliotheekMetPapier(page);
      await bib.getByRole("option", { name: /^Marmer / }).click();
      await rust(page);
      await page.keyboard.press("Delete");
      await expect(bib.getByTestId("bib-bevestig")).toBeVisible();
    },
    masker: WIT_BIBLIOTHEEK,
  },
  {
    id: "box-papierbibliotheek-menu",
    module: "boxbuilder",
    naam: "Venster Papierbibliotheek: het menu van een papier (rechtermuisknop)",
    componenten: [...STUDIO_3D, `${R}Dropdown.svelte`, ...BIBLIOTHEEK],
    open: async (page) => {
      const bib = await bibliotheekMetPapier(page);
      // rechtsonder op de kaart: het menu valt dan naast het afgedekte vlak
      const vak = (await bib.locator(".kaart").first().boundingBox())!;
      await bib.locator(".kaart").first().click({ button: "right", position: { x: vak.width - 3, y: vak.height - 3 } });
      await expect(page.getByTestId("kaart-menu")).toBeVisible();
    },
    masker: WIT_BIBLIOTHEEK,
  },
  {
    id: "box-papierbibliotheek-kiezen",
    module: "boxbuilder",
    naam: "Venster Papierbibliotheek: een papier kiezen voor het palet",
    componenten: [...STUDIO_3D, `${B}PapierMenu.svelte`, ...BIBLIOTHEEK],
    open: async (page) => {
      const bib = await bibliotheekMetPapier(page);
      await bib.getByRole("button", { name: "Sluiten" }).click();
      await page.getByTestId("palet").getByRole("button", { name: "Papier toevoegen" }).click();
      await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
      await expect(page.getByTestId("papierbibliotheek")).toHaveAttribute("data-stand", "kies");
      await rust(page);
    },
    masker: WIT_BIBLIOTHEEK,
  },
  {
    id: "box-ware-grootte",
    module: "boxbuilder",
    naam: "Papierbibliotheek: een scan op ware grootte",
    componenten: [...BIBLIOTHEEK, `${B}WareGrootte.svelte`],
    open: async (page) => {
      const bib = await bibliotheekMetPapier(page);
      const kaart = bib.locator(".kaart").first();
      await kaart.hover();
      await kaart.getByTestId("kaart-ware").click();
      await expect(page.getByTestId("ware-grootte")).toBeVisible();
      await rust(page);
    },
  },

  // ================= Export =================
  {
    id: "box-export",
    module: "boxbuilder",
    naam: "Export: de lijst Wat je maakt en het voorbeeld van de handleiding",
    componenten: EXPORT,
    open: async (page) => {
      await studio(page);
      await naarExport(page);
    },
    vel: VEL_EXPORT,
  },
  {
    id: "box-export-uitslagen",
    module: "boxbuilder",
    naam: "Export: het voorbeeld van de uitslagen",
    componenten: EXPORT,
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await page.locator('[data-regel="uitslagen"] .naam').click();
      await expect(page.locator("[data-voorbeeld] .pagina img")).toBeVisible();
      await rust(page);
    },
    vel: VEL_EXPORT,
  },
  {
    id: "box-export-print",
    module: "boxbuilder",
    naam: "Export: het voorbeeld van de print 1:1",
    componenten: EXPORT,
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await page.locator('[data-regel="print"]').getByRole("switch").click();
      await page.locator('[data-regel="print"] .naam').click();
      await expect(page.locator("[data-voorbeeld] .pagina img")).toBeVisible();
      await rust(page);
    },
    vel: VEL_EXPORT,
    masker: SCHAKELAARS,
  },
  {
    id: "box-export-leeg",
    module: "boxbuilder",
    naam: "Export: alles staat uit (lege toestand)",
    componenten: EXPORT,
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      const aan = page.locator('[data-export] [role="switch"][aria-checked="true"]');
      while (await aan.count()) await aan.first().click();
      await expect(page.locator("[data-voorbeeld] .pagina.leeg")).toBeVisible();
      await rust(page);
    },
    masker: SCHAKELAARS,
  },
  {
    id: "box-export-grijsbord-paneel",
    module: "boxbuilder",
    naam: "Export: het uitklappaneel Grijsbord",
    componenten: [...EXPORT, `${B}Grijsbordpaneel.svelte`, `${B}Looprichtingkeuze.svelte`, `${R}Keuzelijst.svelte`],
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await page.locator("[data-grijsbordknop]").click();
      await expect(page.getByRole("dialog", { name: "Grijsbord" })).toBeVisible();
      await rust(page);
    },
    // geen `vel`: zie OVER_HET_VEL
  },
  {
    id: "box-export-menu-printpapier",
    module: "boxbuilder",
    naam: "Export: de lijst Papier voor de print 1:1",
    componenten: [...EXPORT, `${R}Dropdown.svelte`],
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await page.locator("[data-export]").getByRole("button", { name: "Papier voor de print 1:1" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
    // geen `vel`: zie OVER_HET_VEL
  },
  {
    id: "box-export-menu-meer",
    module: "boxbuilder",
    naam: "Export: de lijst Meer manieren (PDF, map, afdrukken)",
    componenten: [...EXPORT, `${R}Dropdown.svelte`],
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await page.locator("[data-export]").getByRole("button", { name: "Meer manieren" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
    // geen `vel`: zie OVER_HET_VEL
  },
  {
    id: "box-export-menu-instellingen",
    module: "boxbuilder",
    naam: "Export: menu Instellingen",
    componenten: [...EXPORT, `${R}Dropdown.svelte`],
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await menuknop(page, "Instellingen").click();
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
    // geen `vel`: zie OVER_HET_VEL
  },
  {
    id: "box-export-meldingen",
    module: "boxbuilder",
    naam: "Export: dialoog Meldingen",
    componenten: [...EXPORT, `${R}Dialoog.svelte`],
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await page.locator("[data-meldingen]").click();
      await expect(page.getByRole("dialog", { name: "Meldingen" })).toBeVisible();
      await rust(page);
    },
    // geen `vel`: zie OVER_HET_VEL
  },
  {
    id: "box-export-grijsbord-dialoog",
    module: "boxbuilder",
    naam: "Export: dialoog Grijsbord en voorraad",
    componenten: [...EXPORT, `${R}Dialoog.svelte`, `${R}Dropdown.svelte`, `${B}Grijsbordpaneel.svelte`, `${B}Looprichtingkeuze.svelte`, `${R}Keuzelijst.svelte`],
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await menuknop(page, "Instellingen").click();
      await page.getByRole("menuitem", { name: /^Grijsbord en voorraad/ }).click();
      await expect(page.getByRole("dialog", { name: "Grijsbord" })).toBeVisible();
      await rust(page);
    },
    // geen `vel`: zie OVER_HET_VEL
  },
  {
    id: "box-export-vrij",
    module: "boxbuilder",
    naam: "Export: dialoog Wijzigingen uit vrij boetseren",
    componenten: [...EXPORT, `${R}Dialoog.svelte`],
    open: async (page) => {
      await vrijBoetseren(page);
      await page.getByRole("button", { name: "Nieuw los deel" }).click();
      await naarExport(page);
      await page.locator("[data-export]").getByRole("button", { name: "Exporteren", exact: true }).click();
      await expect(page.getByTestId("vrij-export")).toBeVisible();
      await rust(page);
    },
    // geen `vel`: zie OVER_HET_VEL
  },
  {
    id: "box-export-afdrukken",
    module: "boxbuilder",
    naam: "Export: dialoog Afdrukken op 100 %",
    componenten: [...EXPORT, `${R}Dropdown.svelte`, "stab/ui/export/AfdrukVenster.svelte"],
    open: async (page) => {
      await studio(page);
      await naarExport(page);
      await page.locator("[data-export]").getByRole("button", { name: "Meer manieren" }).click();
      await page.getByRole("menuitem", { name: /^Afdrukken/ }).click();
      await expect(page.getByRole("dialog", { name: "Afdrukken op 100 %" })).toBeVisible();
      await rust(page);
    },
    // geen `vel`: zie OVER_HET_VEL
  },
];

/** Wat alleen in de Tauri-app te openen is (niet in de browser van de test). */
export const NIET_IN_BROWSER: { component: string; reden: string }[] = [
  { component: "gedeeld/ui/MapOpenen.svelte", reden: "de knop Map openen in Export werkt alleen in de app (in de browser grijs)" },
];
