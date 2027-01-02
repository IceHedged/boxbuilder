// Plan 0.9.8, TT5/TT6: de schermen van StabApp Studio en de gedeelde raamonderdelen (src/gedeeld/ui/raam).
// Eén regel per scherm, zwevend venster, paneel, dialoog, menu en lege toestand. Een raamonderdeel staat bij het scherm
// waar het voorkomt. Het startvenster (het hoofdmenu van Bound) wordt in 0.9.8 nieuw gebouwd en komt er later bij.
// De stappen kiezen op rol en naam: een extra regel in een menu (Beeld › Thema, Help › Over Bound) verandert ze niet.
// De menu's Beeld en Help zelf staan niet als beeld in de lijst: zij krijgen in 0.9.8 nieuwe regels (TK1, LG3, LG6).
import { expect, type Locator, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { inStudio as boxInStudio, naarStudio as boxNaarStudio } from "../box";
import { importeer, maakPng } from "../stab";
import { menu, openInStudio, venster } from "../studio";
import type { Scherm } from "./soort";

// ------------------------------------------------------------------ hulp

/** De tijd staat stil op één dag: de kaarten ("vandaag 10:00"), de versies en de naaiproeven tonen een datum. */
const TIJD = new Date("2026-12-01T10:00:00");
async function klok(page: Page): Promise<void> {
  await page.clock.setFixedTime(TIJD);
}

/** De muis naar een rustig punt (onderaan in het werkvlak, geen knop): geen tooltip (350 ms) en geen zweefkleur. */
async function rust(page: Page, x = 1272, y = 700): Promise<void> {
  await page.mouse.move(x, y);
  await page.waitForTimeout(100);
  await expect(page.getByRole("tooltip")).toHaveCount(0);
}

/** Een toast van soort info verdwijnt na 4 s: sluit hem, zodat het beeld stil staat. */
async function sluitToast(page: Page): Promise<void> {
  const toast = page.locator("[data-toast]:visible");
  if (await toast.count()) await toast.getByRole("button", { name: "Sluiten" }).click();
  await expect(toast).toHaveCount(0);
}

/** De Bibliotheek met één patroon uit de referenties (de kaart is nog niet gekozen). */
async function bibMetPatroon(page: Page, naam = "lotus"): Promise<void> {
  await klok(page);
  await page.goto("/");
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importeren .json" }).click();
  const tekst = readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8");
  await (await kiezer).setFiles({ name: `${naam}.json`, mimeType: "application/json", buffer: Buffer.from(tekst) });
  await expect(page.locator("[data-ontwerp]")).toHaveCount(1);
  await sluitToast(page);
}

const MOTIEF = "lotus-blossom";
const motiefkaart = (page: Page): Locator => page.locator(`[data-motief='${MOTIEF}']`);

/** Een motief uit de referenties importeren in Bibliotheek › Motieven. */
async function importeerMotief(page: Page): Promise<void> {
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Motief toevoegen" }).click();
  await page.getByRole("menuitem", { name: "Motieven importeren" }).click();
  const mf = (JSON.parse(readFileSync(`tests/stab/referentie/motieven/${MOTIEF}_motif.json`, "utf8")) as { bestand: unknown }).bestand;
  await (await kiezer).setFiles({ name: `${MOTIEF}_motif.json`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(mf)) });
}

/** Bibliotheek › Motieven met één motief. */
async function bibMetMotief(page: Page): Promise<void> {
  await klok(page);
  await page.goto("/");
  await page.getByRole("tab", { name: "Motieven" }).click();
  await importeerMotief(page);
  await expect(motiefkaart(page)).toBeVisible();
  await sluitToast(page);
}

/** De Studio met een patroon uit de referenties. */
async function studioMet(page: Page, naam = "lotus"): Promise<void> {
  await klok(page);
  await openInStudio(page, naam);
  await sluitToast(page);
}

/** De knop Nieuw patroon… van de werkbalk (LG4: de lege bibliotheek krijgt een tweede knop met dezelfde naam). */
const nieuwKnop = (page: Page): Locator => page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Nieuw patroon/ });

/** De dialoog Nieuw ontwerp invullen en maken; daarna staat het lege ontwerp in de Studio. */
async function maakOntwerp(page: Page, titel: string): Promise<void> {
  await nieuwKnop(page).click();
  const d = page.getByRole("dialog", { name: "Nieuw ontwerp" });
  await d.getByRole("textbox").first().fill(titel);
  await d.getByRole("button", { name: "Maken" }).click();
  await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
  await page.waitForTimeout(300); // het canvas kent zijn maat en past zich aan
}

/** De Studio met een nieuw, leeg ontwerp (210 × 40 mm). */
async function studioNieuw(page: Page, titel = "Proef"): Promise<void> {
  await klok(page);
  await page.goto("/");
  await maakOntwerp(page, titel);
}

/** Een klik op x, y mm van het kaftvlak (210 × 40 mm, oorsprong linksonder bij de rug). */
async function klikMm(page: Page, x: number, y: number): Promise<void> {
  const b = (await page.locator("svg.doek rect").first().boundingBox())!;
  await page.mouse.click(b.x + (b.width * x) / 210, b.y + b.height - (b.height * y) / 40);
}

/** Export met een patroon uit de referenties (het voorbeeld van de template staat klaar). */
async function exportMet(page: Page, naam = "lotus"): Promise<void> {
  await klok(page);
  await importeer(page, naam);
  await expect(page.getByRole("region", { name: "Export" })).toBeVisible();
  await expect(page.locator(".voorbeeld .pagina svg").first()).toBeVisible();
  await sluitToast(page);
}

/** Een menu van de menubalk openen (rij 1). */
async function openMenu(page: Page, naam: string): Promise<Locator> {
  await menu(page, naam);
  const m = page.getByRole("menu").last();
  await expect(m).toBeVisible();
  return m;
}

// ------------------------------------------------------------------ componenten per scherm

const RAAM = "gedeeld/ui/raam/";
/** elk scherm van StabApp: het raam (StabApp), de menubalk met de schermkeuze, knoppen en iconen */
// Logo.svelte is nieuw in 0.9.8 (LG2: het logo links in de menubalk); in de beginstand staat daar een pijl.
const BASIS = ["stab/ui/StabApp.svelte", `${RAAM}Menubalk.svelte`, `${RAAM}Logo.svelte`, `${RAAM}Knop.svelte`, `${RAAM}Icoon.svelte`];
const BIB = [...BASIS, "stab/ui/bibliotheek/BibliotheekScherm.svelte"];
const BIB_KAART = [...BIB, "stab/ui/bibliotheek/StatusKeuze.svelte"];
/** LG4 (nieuw in 0.9.8): een lege toestand van de Bibliotheek is het raamonderdeel LegeToestand */
const BIB_LEEG = [...BIB, `${RAAM}LegeToestand.svelte`];
// LogoSchaduw.svelte is nieuw in 0.9.8 (LG3: het logo in het werkvlak van de Studio, achter het ontwerp).
const STUDIO_LEEG = [...BASIS, "stab/ui/studio/Studio.svelte", `${RAAM}LogoSchaduw.svelte`, `${RAAM}Zwevend.svelte`, `${RAAM}Statusbalk.svelte`];
const STUDIO = [...STUDIO_LEEG, "stab/ui/studio/Canvas.svelte", "stab/ui/studio/Optiezone.svelte", `${RAAM}Optiezone.svelte`];
const EXPORT = [...BASIS, "stab/ui/export/ExportScherm.svelte"];
const DIALOOG = `${RAAM}Dialoog.svelte`;
const DROPDOWN = `${RAAM}Dropdown.svelte`;

/** IN2: het voorbeeld van een pagina in Export */
const VEL_EXPORT = ['[role="region"][aria-label="Export"] .voorbeeld .pagina svg'];
/** IN2: het vakje van een stap (de tekening van het stappenblad) in de vensters Reeks en Stap */
const VEL_STAP = ['[role="dialog"] [data-stap] svg'];
/**
 * LG4: een lege toestand van de Bibliotheek wordt in 0.9.8 nieuw (logo, een regel in vet, uitleg, knop). Dat is een
 * wijziging in licht die het plan zelf vraagt. Het masker dekt het hele vlak onder de werkbalk af (de soortkeuze
 * Patronen/Motieven en de lijst): de rest van het scherm wordt wel vergeleken.
 */
const MASKER_BIB_LEEG = [".inhoud:has(> .soort[role='tablist'])"];
/**
 * DM6 (voorlopig): Export krijgt in 0.9.8 een menu Beeld (Thema en Taal). De menubalk van Export verandert dus in
 * licht (TH9 noemt de menubalk). Het masker dekt de hele balk af; een masker op alleen de menu's zou in de nieuwe
 * bouw breder zijn dan in de beginstand.
 */
const MASKER_EXPORT = [".menubalk"];

// ------------------------------------------------------------------ de lijst

export const SCHERMEN_STAB: Scherm[] = [
  // ---------------------------------------------------------------- Bibliotheek
  {
    id: "stab-bibliotheek-leeg",
    module: "stab",
    naam: "Bibliotheek, Patronen: lege toestand (nog geen ontwerpen)",
    componenten: BIB_LEEG,
    masker: MASKER_BIB_LEEG,
    open: async (page) => {
      await expect(page.locator("p.leeg:visible")).toContainText("Nog geen ontwerpen");
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-patronen",
    module: "stab",
    naam: "Bibliotheek, Patronen: één kaart, gekozen",
    componenten: BIB_KAART,
    open: async (page) => {
      await bibMetPatroon(page);
      await page.locator("[data-ontwerp]").first().click();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-zoek-leeg",
    module: "stab",
    naam: "Bibliotheek, Patronen: zoeken zonder treffer (lege toestand)",
    componenten: BIB_LEEG,
    masker: MASKER_BIB_LEEG,
    open: async (page) => {
      await bibMetPatroon(page);
      await page.getByRole("searchbox").fill("zzzz");
      await expect(page.locator("[data-ontwerp]")).toHaveCount(0);
      await expect(page.locator("p.leeg:visible")).toBeVisible();
      await page.getByRole("searchbox").blur(); // geen knipperende cursor
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-motieven",
    module: "stab",
    naam: "Bibliotheek, Motieven: één motiefkaart",
    componenten: BIB,
    open: async (page) => {
      await bibMetMotief(page);
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-motieven-leeg",
    module: "stab",
    naam: "Bibliotheek, Motieven: lege toestand (nog geen motieven)",
    componenten: BIB_LEEG,
    masker: MASKER_BIB_LEEG,
    open: async (page) => {
      await page.getByRole("tab", { name: "Motieven" }).click();
      await expect(page.getByRole("button", { name: "Motief toevoegen" })).toBeVisible();
      await expect(page.locator("[data-motief]")).toHaveCount(0);
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-menu-bestand",
    module: "stab",
    naam: "Bibliotheek: het menu Bestand van de menubalk",
    componenten: [...BIB_KAART, DROPDOWN],
    open: async (page) => {
      await bibMetPatroon(page);
      await page.locator("[data-ontwerp]").first().click();
      await openMenu(page, "Bestand");
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-menu-sorteren",
    module: "stab",
    naam: "Bibliotheek, Patronen: het menu Sorteren",
    componenten: [...BIB_KAART, DROPDOWN],
    open: async (page) => {
      await bibMetPatroon(page);
      await page.getByRole("button", { name: /^Sorteren/ }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-menu-filter",
    module: "stab",
    naam: "Bibliotheek, Motieven: het menu Filter",
    componenten: [...BIB, DROPDOWN],
    open: async (page) => {
      await bibMetMotief(page);
      await page.getByRole("button", { name: /^Filter/ }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-menu-motief-toevoegen",
    module: "stab",
    naam: "Bibliotheek, Motieven: het menu Motief toevoegen",
    componenten: [...BIB, DROPDOWN],
    open: async (page) => {
      await bibMetMotief(page); // niet leeg: de lege toestand verandert in 0.9.8 (LG4)
      await page.getByRole("button", { name: "Motief toevoegen" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-status",
    module: "stab",
    naam: "Bibliotheek, Patronen: de keuze van de status op een kaart",
    componenten: BIB_KAART,
    open: async (page) => {
      await bibMetPatroon(page);
      await page.locator("[data-ontwerp]").first().getByRole("button", { name: /Status van/ }).click();
      await expect(page.getByRole("menuitemradio").first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-motief-contextmenu",
    module: "stab",
    naam: "Bibliotheek, Motieven: het contextmenu van een motiefkaart",
    componenten: [...BIB, DROPDOWN],
    open: async (page) => {
      await bibMetMotief(page);
      await motiefkaart(page).click({ button: "right" });
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-motief-kopieen",
    module: "stab",
    naam: "Bibliotheek, Motieven: dialoog met het voorbeeld van 3 kopieën",
    componenten: [...BIB, DIALOOG],
    open: async (page) => {
      await bibMetMotief(page);
      await motiefkaart(page).hover();
      await motiefkaart(page).getByRole("button", { name: "Voorbeeld met 3 kopieën" }).click();
      await expect(page.getByRole("dialog", { name: /3 kopieën/ })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-motief-knippen",
    module: "stab",
    naam: "Bibliotheek: dialoog Motief knippen uit een patroon",
    componenten: [...BIB_KAART, "stab/ui/bibliotheek/KnipVenster.svelte"],
    open: async (page) => {
      await bibMetPatroon(page);
      await page.locator("[data-ontwerp]").first().click();
      await page.getByRole("button", { name: "Motief knippen…" }).click();
      await expect(page.getByRole("dialog", { name: "Motief knippen" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-formaat",
    module: "stab",
    naam: "Bibliotheek: dialoog Formaat wijzigen",
    componenten: [...BIB_KAART, "stab/ui/studio/FormaatVenster.svelte"],
    open: async (page) => {
      await bibMetPatroon(page);
      await page.locator("[data-ontwerp]").first().click();
      await page.locator("[data-formaat-bib]").click();
      await expect(page.getByRole("dialog", { name: "Formaat wijzigen" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-motief-botsing",
    module: "stab",
    naam: "Bibliotheek, Motieven: dialoog Motief toevoegen (het motief bestaat al: vervangen of beide bewaren)",
    componenten: [...BIB, DIALOOG],
    open: async (page) => {
      await bibMetMotief(page);
      await importeerMotief(page);
      await expect(page.getByRole("dialog", { name: "Motief toevoegen" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-sneltoetsen",
    module: "stab",
    naam: "Bibliotheek: dialoog Sneltoetsen (F1)",
    componenten: [...BIB, "stab/ui/studio/SneltoetsenVenster.svelte", DIALOOG],
    open: async (page) => {
      await bibMetPatroon(page); // niet leeg: de lege toestand verandert in 0.9.8 (LG4)
      await page.keyboard.press("F1");
      await expect(page.getByRole("dialog", { name: "Sneltoetsen…" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-tooltip",
    module: "stab",
    naam: "Bibliotheek: de tooltip bij een knop van de werkbalk (een inktvlak, TH8)",
    componenten: [...BIB, `${RAAM}Tooltip.svelte`],
    open: async (page) => {
      await bibMetPatroon(page); // niet leeg: de lege toestand verandert in 0.9.8 (LG4)
      await nieuwKnop(page).hover();
      await expect(page.getByRole("tooltip")).toBeVisible();
    },
  },

  // ---------------------------------------------------------------- Studio
  {
    id: "stab-studio-leeg",
    module: "stab",
    naam: "Studio zonder ontwerp: lege toestand met de knoppen Nieuw en Openen, en het venster Gereedschap",
    componenten: STUDIO_LEEG,
    open: async (page) => {
      await page.getByRole("tab", { name: "Studio" }).click();
      await expect(page.locator("[data-werk] .leeg")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-nieuw-ontwerp",
    module: "stab",
    naam: "Studio: dialoog Nieuw ontwerp",
    componenten: [...STUDIO_LEEG, DIALOOG],
    open: async (page) => {
      await nieuwKnop(page).click();
      const d = page.getByRole("dialog", { name: "Nieuw ontwerp" });
      await expect(d).toBeVisible();
      await d.getByRole("textbox").first().fill("Proef");
      await rust(page);
    },
  },
  {
    id: "stab-studio-ontwerp",
    module: "stab",
    naam: "Studio met een patroon: canvas, optiezone, statusbalk en het zwevende venster Gereedschap",
    componenten: STUDIO,
    open: async (page) => {
      await studioMet(page);
      await rust(page);
    },
  },
  {
    id: "stab-studio-gereedschap-lijn",
    module: "stab",
    naam: "Studio, nieuw leeg ontwerp: het gereedschap Lijn is actief (inktvlak in het venster Gereedschap, TH8)",
    componenten: STUDIO,
    open: async (page) => {
      await studioNieuw(page);
      await page.keyboard.press("l");
      await expect(page.getByRole("toolbar", { name: "Gereedschap" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-menu-ontwerp",
    module: "stab",
    naam: "Studio: het menu Ontwerp met het infoblok",
    componenten: [...STUDIO, DROPDOWN],
    open: async (page) => {
      await studioMet(page);
      await openMenu(page, "Ontwerp");
      await expect(page.getByRole("region", { name: "Ontwerp" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-menu-exporteren",
    module: "stab",
    naam: "Studio: het menu Bestand met het submenu Exporteren",
    componenten: [...STUDIO, DROPDOWN],
    open: async (page) => {
      await studioMet(page);
      const m = await openMenu(page, "Bestand");
      await m.getByRole("menuitem", { name: /^Exporteren/ }).first().hover();
      await expect(page.getByRole("menu")).toHaveCount(2);
    },
  },
  {
    id: "stab-studio-menu-venster",
    module: "stab",
    naam: "Studio: het menu Venster (vinkjes bij open vensters)",
    componenten: [...STUDIO, DROPDOWN],
    open: async (page) => {
      await studioMet(page);
      await openMenu(page, "Venster");
      await rust(page);
    },
  },
  {
    id: "stab-studio-reeks",
    module: "stab",
    naam: "Studio: het zwevende venster Reeks met een gekozen stap (het vakje is een vel)",
    componenten: [...STUDIO, "stab/ui/studio/ReeksVenster.svelte"],
    vel: VEL_STAP,
    open: async (page) => {
      await studioMet(page);
      const v = await venster(page, "Reeks");
      await v.locator("li, [role='option'], button").filter({ hasText: /\S/ }).nth(2).click();
      await expect(v.locator("[data-stap] svg").first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-reeks-leeg",
    module: "stab",
    naam: "Studio: het venster Reeks bij een leeg ontwerp (nog niet naaibaar)",
    componenten: [...STUDIO, "stab/ui/studio/ReeksVenster.svelte"],
    open: async (page) => {
      await studioNieuw(page);
      const v = await venster(page, "Reeks");
      await expect(v).toContainText("Nog niet naaibaar");
      await rust(page);
    },
  },
  {
    id: "stab-studio-controles",
    module: "stab",
    naam: "Studio: het zwevende venster Controles (leeg ontwerp: nog niet alles geslaagd)",
    componenten: [...STUDIO, "stab/ui/studio/ControlesVenster.svelte"],
    open: async (page) => {
      await studioNieuw(page);
      await venster(page, "Controles");
      await rust(page);
    },
  },
  {
    id: "stab-studio-modules",
    module: "stab",
    naam: "Studio: het zwevende venster Modules",
    componenten: [...STUDIO, "stab/ui/studio/ModulesVenster.svelte"],
    open: async (page) => {
      await studioMet(page, "kraakteken-210"); // een patroon met modules
      const v = await venster(page, "Modules");
      await expect(v.getByRole("button", { name: "Hernoemen" }).first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-stap-leeg",
    module: "stab",
    naam: "Studio: het zwevende venster Stap zonder gekozen stap",
    componenten: [...STUDIO, "stab/ui/studio/StapVenster.svelte"],
    open: async (page) => {
      await studioMet(page);
      const v = await venster(page, "Stap");
      await expect(v).toContainText("Kies een stap in de reeks.");
      await rust(page);
    },
  },
  {
    id: "stab-studio-simulatie",
    module: "stab",
    naam: "Studio: de naaisimulatie (zin van de stap, strook met schuif) met het venster Stap (het vakje is een vel)",
    componenten: [...STUDIO, "stab/ui/studio/StapVenster.svelte"],
    vel: VEL_STAP,
    open: async (page) => {
      await studioMet(page);
      const v = await venster(page, "Stap");
      await page.keyboard.press("s");
      await expect(page.getByRole("group", { name: "Naaisimulatie" })).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowRight");
      await expect(v.locator("[data-stap] svg").first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-linialen",
    module: "stab",
    naam: "Studio: de linialen in millimeters over het canvas",
    componenten: [...STUDIO, "stab/ui/studio/Linialen.svelte"],
    open: async (page) => {
      await studioMet(page);
      await page.keyboard.press("u");
      await expect(page.locator("[data-linialen]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-rij",
    module: "stab",
    naam: "Studio: het venster Rij van kopieën met het spookbeeld op het canvas",
    componenten: [...STUDIO, "stab/ui/studio/RijVenster.svelte"],
    open: async (page) => {
      await studioNieuw(page, "Rij");
      await page.keyboard.press("l");
      await klikMm(page, 10, 10);
      await klikMm(page, 20, 15);
      await page.keyboard.press("Escape");
      await page.keyboard.press("Control+a");
      await page.keyboard.press("Control+r");
      const rij = page.getByRole("dialog", { name: "Rij van kopieën" });
      await expect(rij).toBeVisible();
      await rij.getByLabel("Aantal in de rij (met het origineel)").fill("4");
      await expect(page.locator("[data-rij-spook]")).toHaveCount(8);
      await rust(page);
    },
  },
  {
    id: "stab-studio-motief-invoegen",
    module: "stab",
    naam: "Studio: dialoog Motief invoegen met één motief",
    componenten: [...STUDIO, "stab/ui/studio/MotiefKiezer.svelte"],
    open: async (page) => {
      await bibMetMotief(page);
      await page.getByRole("tab", { name: "Patronen" }).click();
      await maakOntwerp(page, "Proef");
      await page.keyboard.press("i");
      const v = page.getByRole("dialog", { name: "Motief invoegen" });
      await expect(v.locator(`[data-motief-kies='${MOTIEF}']`)).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-motief-invoegen-leeg",
    module: "stab",
    naam: "Studio: dialoog Motief invoegen zonder motieven (geen geldig motief gevonden)",
    componenten: [...STUDIO, "stab/ui/studio/MotiefKiezer.svelte"],
    open: async (page) => {
      await studioNieuw(page);
      await page.keyboard.press("i");
      const v = page.getByRole("dialog", { name: "Motief invoegen" });
      await expect(v.getByText("Geen geldig motief gevonden.")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-versies",
    module: "stab",
    naam: "Studio: dialoog Versies met één bewaarde versie (de miniatuur is inhoud, IN1)",
    componenten: [...STUDIO, DIALOOG, "stab/ui/studio/VersiePaneel.svelte"],
    open: async (page) => {
      await studioNieuw(page, "Versies");
      await page.keyboard.press("l");
      await klikMm(page, 40, 20);
      await klikMm(page, 80, 20);
      await page.keyboard.press("Escape");
      await page.keyboard.press("Control+s");
      await sluitToast(page);
      await menu(page, "Bestand", "Versies…");
      const d = page.getByRole("dialog", { name: "Versies" });
      await expect(d.getByRole("listitem")).toHaveCount(1);
      await rust(page);
    },
  },
  {
    id: "stab-studio-foto",
    module: "stab",
    naam: "Studio: dialoog Foto als onderlaag (nog geen foto gekozen)",
    componenten: [...STUDIO, DIALOOG, "stab/ui/studio/FotoPaneel.svelte"],
    open: async (page) => {
      await studioNieuw(page, "Foto");
      await page.keyboard.press("Control+s");
      await sluitToast(page);
      await menu(page, "Beeld", "Foto als onderlaag…");
      await expect(page.getByRole("dialog", { name: "Foto als onderlaag" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-foto-onderlaag",
    module: "stab",
    naam: "Studio: een foto als onderlaag op het canvas, met de opties van de foto in de optiezone (de foto is inhoud, IN1)",
    componenten: STUDIO,
    open: async (page) => {
      await studioNieuw(page, "Foto");
      await page.keyboard.press("Control+s");
      await sluitToast(page);
      await menu(page, "Beeld", "Foto als onderlaag…");
      const d = page.getByRole("dialog", { name: "Foto als onderlaag" });
      const kiezer = page.waitForEvent("filechooser");
      await d.getByRole("button", { name: "Foto als onderlaag…" }).click();
      await (await kiezer).setFiles({ name: "foto.png", mimeType: "image/png", buffer: maakPng(400, 100) });
      await expect(page.locator("svg.doek [data-foto]")).toHaveCount(1);
      await expect(d).toHaveCount(0);
      await sluitToast(page); // "Klik twee punten …" verdwijnt na 4 s
      await rust(page);
    },
  },
  {
    id: "stab-studio-kalibreren",
    module: "stab",
    naam: "Studio: dialoog Ware grootte kalibreren (met de meetlat)",
    componenten: [...STUDIO, DIALOOG],
    open: async (page) => {
      await studioNieuw(page);
      await menu(page, "Beeld", "Kalibreren…");
      await expect(page.getByRole("dialog", { name: "Ware grootte kalibreren" })).toBeVisible();
      await expect(page.locator("[data-meetlat]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-notities",
    module: "stab",
    naam: "Studio: dialoog Notities en koppelingen",
    componenten: [...STUDIO, DIALOOG, "stab/ui/studio/NotitiesVenster.svelte"],
    open: async (page) => {
      await studioMet(page);
      await menu(page, "Ontwerp", "Notities en koppelingen…");
      await expect(page.getByRole("dialog", { name: "Notities en koppelingen" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-vraag",
    module: "stab",
    naam: "Studio: dialoog met één tekstveld (de naam van een module), boven het venster Modules",
    componenten: [...STUDIO, DIALOOG, "stab/ui/studio/ModulesVenster.svelte", "stab/ui/studio/VraagVenster.svelte"],
    open: async (page) => {
      await studioMet(page, "kraakteken-210"); // een patroon met modules
      const v = await venster(page, "Modules");
      await v.getByRole("button", { name: "Hernoemen" }).first().click();
      await expect(page.getByRole("dialog").last().getByRole("textbox")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-motiefmodus",
    module: "stab",
    naam: "Studio in de motiefmodus: een motief uit de bibliotheek, open om te bewerken",
    componenten: STUDIO,
    open: async (page) => {
      await bibMetMotief(page);
      await motiefkaart(page).hover();
      await motiefkaart(page).getByRole("button", { name: "Openen in Studio" }).click();
      await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
      await page.waitForTimeout(300);
      await rust(page);
    },
  },
  {
    id: "stab-studio-motiefgegevens",
    module: "stab",
    naam: "Studio in de motiefmodus: dialoog Motiefgegevens",
    componenten: [...STUDIO, DIALOOG, "stab/ui/studio/MotiefPaneel.svelte"],
    open: async (page) => {
      await bibMetMotief(page);
      await motiefkaart(page).hover();
      await motiefkaart(page).getByRole("button", { name: "Openen in Studio" }).click();
      await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
      await page.waitForTimeout(300);
      await menu(page, "Ontwerp", "Motiefgegevens…");
      await expect(page.getByRole("dialog", { name: "Motiefgegevens…" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-formaat",
    module: "stab",
    naam: "Studio: dialoog Formaat wijzigen met het spookbeeld van het nieuwe formaat op het canvas",
    componenten: [...STUDIO, "stab/ui/studio/FormaatVenster.svelte"],
    open: async (page) => {
      await studioMet(page, "tortoise-99");
      await page.getByRole("button", { name: "Formaat wijzigen…" }).click();
      const d = page.getByRole("dialog", { name: "Formaat wijzigen" });
      await expect(d).toBeVisible();
      await d.locator("[data-formaat-rug]").selectOption("210");
      await rust(page);
    },
  },
  {
    id: "stab-studio-over-bound",
    module: "stab",
    naam: "Studio: dialoog Over Bound",
    componenten: [...STUDIO_LEEG, DIALOOG, `${RAAM}OverBound.svelte`],
    geenReferentie: "Het venster Over Bound wordt in 0.9.8 nieuw gebouwd (LG6: logo, versie, subtitel): het beeld in licht verandert, zoals het plan vraagt.",
    open: async (page) => {
      await page.getByRole("tab", { name: "Studio" }).click();
      await menu(page, "Help", "Over Bound");
      await expect(page.getByRole("dialog", { name: "Over Bound" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-toast",
    module: "stab",
    naam: "Studio: een melding als toast rechtsonder (een waarschuwing blijft staan)",
    componenten: [...STUDIO, `${RAAM}Toast.svelte`],
    open: async (page) => {
      await studioNieuw(page, "Toast");
      await page.keyboard.press("Control+e");
      await expect(page.locator("[data-toast]:visible")).toBeVisible();
      await rust(page);
    },
  },

  // ---------------------------------------------------------------- Export
  {
    id: "stab-export-leeg",
    module: "stab",
    naam: "Export zonder patroon: lege toestand (sleep een bestand hierheen, knop Openen)",
    componenten: EXPORT,
    masker: MASKER_EXPORT,
    open: async (page) => {
      await page.getByRole("tab", { name: "Export" }).click();
      await expect(page.getByRole("region", { name: "Export" }).locator(".leeg")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-template",
    module: "stab",
    naam: "Export met een patroon: lijst van bestanden en het voorbeeld van de template (een vel)",
    componenten: EXPORT,
    masker: MASKER_EXPORT,
    vel: VEL_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await rust(page);
    },
  },
  {
    id: "stab-export-handleiding",
    module: "stab",
    naam: "Export: het voorbeeld van de handleiding (een vel)",
    componenten: EXPORT,
    masker: MASKER_EXPORT,
    vel: VEL_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await page.getByRole("button", { name: "Handleiding (PDF)" }).click();
      await expect(page.locator(".voorbeeld .pagina svg").first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-stappenblad",
    module: "stab",
    naam: "Export: het voorbeeld van het stappenblad (een vel)",
    componenten: EXPORT,
    masker: MASKER_EXPORT,
    vel: VEL_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await page.getByRole("button", { name: "Stappenblad (PDF)" }).click();
      await expect(page.locator(".voorbeeld .pagina svg").first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-menu-instellingen",
    module: "stab",
    naam: "Export: het menu Instellingen van de menubalk",
    componenten: [...EXPORT, DROPDOWN],
    masker: MASKER_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await openMenu(page, "Instellingen");
      await rust(page);
    },
  },
  {
    id: "stab-export-menu-splitknop",
    module: "stab",
    naam: "Export: het menu van de splitknop Alles voor het atelier",
    componenten: [...EXPORT, DROPDOWN],
    masker: MASKER_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await page.getByRole("button", { name: /^Alles voor het atelier, Alles afdrukken/ }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-draadmarges",
    module: "stab",
    naam: "Export: dialoog Draadmarges",
    componenten: [...EXPORT, DIALOOG],
    masker: MASKER_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await menu(page, "Instellingen", "Draadmarges…");
      await expect(page.getByRole("dialog", { name: "Draadmarges" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-controles",
    module: "stab",
    naam: "Export: dialoog Controles (het rapport)",
    componenten: [...EXPORT, DIALOOG],
    // 0.9.8: 5 beeldpunten (Playwright) van het icoon "Verborgen knoop" in de werkbalk, onder de sluier. Het referentiebeeld
    // heeft hier een afwijking van de oude code: na het openen van deze dialoog tekende Chrome dat icoon iets donkerder
    // (59 in plaats van 71, ook na Escape); nu is het gelijk aan het icoon in elk ander scherm van Export. Geen kleur of maat.
    speling: 5,
    masker: MASKER_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await menu(page, "Naaien", "Controles");
      await expect(page.getByRole("dialog", { name: "Controles" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-naaiproeven-leeg",
    module: "stab",
    naam: "Export: dialoog Naaiproeven, nog geen naaiproeven",
    componenten: [...EXPORT, DIALOOG, "stab/ui/export/NaaiproefPaneel.svelte"],
    // 0.9.8: 5 beeldpunten (Playwright) van het icoon "Verborgen knoop" in de werkbalk, onder de sluier. Het referentiebeeld
    // heeft hier een afwijking van de oude code: na het openen van deze dialoog tekende Chrome dat icoon iets donkerder
    // (59 in plaats van 71, ook na Escape); nu is het gelijk aan het icoon in elk ander scherm van Export. Geen kleur of maat.
    speling: 5,
    masker: MASKER_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await menu(page, "Naaien", "Naaiproeven…");
      await expect(page.getByRole("region", { name: "Naaiproeven" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-wikkel",
    module: "stab",
    naam: "Export: het paneel Wikkel met het voorbeeld van het vel",
    componenten: [...EXPORT, "stab/ui/export/Wikkel.svelte"],
    masker: MASKER_EXPORT,
    vel: ["section[data-wikkel] [data-vel]"],
    open: async (page) => {
      await exportMet(page, "tortoise-99");
      await page.locator("[data-wikkel-tandwiel]").click();
      await expect(page.locator("section[data-wikkel] [data-vel] svg").first()).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-afdrukken",
    module: "stab",
    naam: "Export: dialoog Afdrukken op 100 %",
    componenten: [...EXPORT, "stab/ui/export/AfdrukVenster.svelte"],
    masker: MASKER_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await page.getByRole("button", { name: "Afdrukken… lotus_template_210.pdf" }).click();
      await expect(page.getByRole("dialog", { name: "Afdrukken op 100 %" })).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-export-doos",
    module: "stab",
    naam: "Export: keuzemenu Ontwerp kaft en doos (KC:KS2)",
    componenten: [...EXPORT, "stab/ui/DoosVenster.svelte", "boxbuilder/ui/hoofdmenu/Templatekaart.svelte"],
    masker: MASKER_EXPORT,
    open: async (page) => {
      await exportMet(page);
      await menu(page, "Naaien", "Ontwerp kaft en doos…");
      await expect(page.getByRole("dialog", { name: "Ontwerp kaft en doos" })).toBeVisible();
      await expect(page.getByRole("dialog").locator("svg, canvas")).not.toHaveCount(0);
      await rust(page);
    },
  },
  {
    id: "stab-export-naaiproef",
    module: "stab",
    naam: "Export: dialoog Naaiproeven met één naaiproef (het verschil met een kleurmerk)",
    componenten: [...EXPORT, DIALOOG, "stab/ui/export/NaaiproefPaneel.svelte"],
    masker: MASKER_EXPORT,
    open: async (page) => {
      await exportMet(page, "tortoise-99");
      await menu(page, "Naaien", "Naaiproeven…");
      const paneel = page.getByRole("region", { name: "Naaiproeven" });
      await paneel.getByRole("button", { name: "Naaiproef toevoegen" }).click();
      await paneel.getByLabel("Genaaide dikte").fill("3");
      await paneel.getByLabel("Gesneden lengte").fill("100");
      await paneel.getByLabel("Rest aan het eind").fill("40");
      await paneel.getByLabel("Afgeknipt van de beginstaart").fill("5");
      await paneel.getByRole("button", { name: "Proef bewaren" }).click();
      await expect(paneel.getByRole("row").nth(1).locator("[data-kleur]")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-bibliotheek-motief-geknipt",
    module: "stab",
    naam: "Bibliotheek: dialoog Motief knippen na het knippen (meldingen en het voorbeeld van het motief)",
    componenten: [...BIB_KAART, "stab/ui/bibliotheek/KnipVenster.svelte"],
    open: async (page) => {
      await bibMetPatroon(page);
      await page.locator("[data-ontwerp]").first().click();
      await page.getByRole("button", { name: "Motief knippen…" }).click();
      const d = page.getByRole("dialog", { name: "Motief knippen" });
      await d.getByRole("button", { name: "Knippen", exact: true }).click();
      await expect(d.locator(".resultaat")).toBeVisible();
      await rust(page);
    },
  },
  {
    id: "stab-studio-hoekmenu",
    module: "stab",
    naam: "Studio: het menu bij een lijn naar een hoek van de kaft (omslag om de kopkant of om de rug)",
    componenten: STUDIO,
    open: async (page) => {
      await studioNieuw(page, "Hoek");
      await page.keyboard.press("l");
      await klikMm(page, 20, 20);
      await klikMm(page, 0, 0);
      await expect(page.locator(".hoekmenu")).toBeVisible();
      await rust(page);
    },
  },

  // ---------------------------------------------------------------- raamonderdelen die StabApp niet gebruikt
  // Keuzelijst, Kleurkiezer en Voorstelveld komen alleen in Boxbuilder voor (Vellen en de papierbibliotheek).
  // Deze regels noemen alleen het raamonderdeel; de schermen zelf staan in de lijst van Boxbuilder (box.ts).
  {
    id: "stab-raam-keuzelijst",
    module: "boxbuilder",
    naam: "Raamonderdeel Keuzelijst: de open lijst Voetjes in de werkbalk van Boxbuilder (weergave Vellen)",
    componenten: [`${RAAM}Keuzelijst.svelte`],
    // TH9/IN2 (U1): de witte kaders van het venster Vellen (background: white) worden in 0.9.8 een token
    masker: [".soort", ".resultaat"],
    open: async (page) => {
      await boxVellen(page);
      const voetjes = page.getByTestId("voetjes");
      await voetjes.click();
      await expect(page.locator(`[id="${await voetjes.getAttribute("aria-controls")}"]`)).toBeVisible();
    },
  },
  {
    id: "stab-raam-kleurkiezer",
    module: "boxbuilder",
    naam: "Raamonderdeel Kleurkiezer: Kleur in de app, in het venster Vellen van Boxbuilder (de stalen zijn inhoud, IN1)",
    componenten: [`${RAAM}Kleurkiezer.svelte`],
    geenReferentie: "De kleurkiezer ligt op een wit kader van Vellen dat in licht verandert (TH9/IN2, U1); een masker op dat kader dekt ook de kleurkiezer af.",
    open: async (page) => {
      await boxVellen(page);
      await page.locator(".soort").first().getByRole("button", { name: "Kleur in de app" }).click();
      await expect(page.getByRole("dialog", { name: "Kleur in de app" })).toBeVisible();
    },
  },
  {
    id: "stab-raam-voorstelveld",
    module: "boxbuilder",
    naam: "Raamonderdeel Voorstelveld: de voorstellen bij Categorie in de papierbibliotheek van Boxbuilder",
    componenten: [`${RAAM}Voorstelveld.svelte`],
    geenReferentie: "Het voorstelveld ligt op het witte formulier van de papierbibliotheek dat in licht verandert (TH9/IN2, U1); een masker op dat formulier dekt ook de lijst af.",
    open: async (page) => {
      await boxVellen(page);
      await page.getByTestId("bib-openen").click();
      const bib = page.getByTestId("papierbibliotheek");
      const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64");
      await bib.getByTestId("bib-invoer").setInputFiles([
        { name: "Agaat.png", mimeType: "image/png", buffer: png },
        { name: "Bloem.png", mimeType: "image/png", buffer: png },
      ]);
      await bib.getByTestId("bib-breedte").fill("100");
      await bib.getByTestId("bib-hoogte").fill("100");
      await bib.getByTestId("bib-categorie").fill("Marmer");
      await bib.getByTestId("bib-formulier").getByRole("button", { name: "Bewaren" }).click();
      await expect(bib.getByTestId("bib-naam")).toHaveValue("Bloem");
      const veld = bib.getByTestId("bib-categorie");
      await veld.fill("ma");
      await expect(page.locator(`[id="${await veld.getAttribute("aria-controls")}"]`).getByRole("option")).toHaveText(["Marmer"]);
    },
  },
];

/** Boxbuilder: een nieuw ontwerp van de eerste template en het venster Vellen (zoals tests/ui/keuzelijsten.spec.ts). */
async function boxVellen(page: Page): Promise<void> {
  await boxNaarStudio(page);
  await page.reload();
  await page.locator('button[data-template="o2"][data-preset=""]').dblclick();
  await boxInStudio(page);
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
}

/**
 * IN2: schermen waar een vel (het voorbeeld van de pagina in Export) ACHTER een dialoog, menu of paneel ligt.
 * Het veld `vel` van deze regels noemt dat vel niet: TT6 zou er een masker over leggen en dat masker dekt dan ook de
 * dialoog af (het masker is een rechthoek bovenop alles). TT5 kan deze lijst gebruiken om het vel toch over te slaan.
 * In licht is `--vel` gelijk aan `--papier` (VK3 a, voorlopig): het vel verandert dan niet en heeft geen masker nodig.
 */
export const VEL_ACHTER: Record<string, string[]> = {
  "stab-export-menu-instellingen": VEL_EXPORT,
  "stab-export-menu-splitknop": VEL_EXPORT,
  "stab-export-draadmarges": VEL_EXPORT,
  "stab-export-controles": VEL_EXPORT,
  "stab-export-naaiproeven-leeg": VEL_EXPORT,
  "stab-export-afdrukken": VEL_EXPORT,
  "stab-export-doos": VEL_EXPORT,
  "stab-export-wikkel": VEL_EXPORT,
};

/** Componenten die alleen in de Tauri-app te zien zijn (niet in de browser van Playwright). */
export const NIET_IN_BROWSER: { component: string; reden: string }[] = [
  {
    component: "gedeeld/ui/MapOpenen.svelte",
    reden: "De melding 'Map openen in Verkenner?' komt in StabApp alleen na een export met de bestandsfuncties van Tauri (bib.fs.toon); in de browser bestaat die functie niet.",
  },
];
