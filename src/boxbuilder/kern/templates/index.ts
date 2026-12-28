// Plan 0.2, 2.1: register van de templates: id → invoer, afgeleide parameters, segmenten, presets, bereken.
import { nieuwOntwerp, type Ontwerp, type Parameter, type TemplateId } from "../ontwerp";
import { BINNENBODEM_CODE, berekenMaten } from "./kraagdoos";
import { bouwBlokken } from "./kraagdoos3d";
import { O1 } from "./o1-vakkenbak";
import { O2 } from "./o2-scharnierdoos";
import { O3 } from "./o3-clamshell";
import { O3A } from "./o3a-clamshell";
import { O4 } from "./o4-kabinet";
import { O5 } from "./o5-ladekast";
import { CHITSU } from "./chitsu";
import { BAKKENTOREN } from "./bakkentoren";
import { D3 } from "./d3-kubus";
import { D2 } from "./d2-diagonale-deuren";
import { D4 } from "./d4-vleugelkubus";
import { D6 } from "./d6-molenwiek";
import { D7 } from "./d7-middenklep";
import { VEELHOEK } from "./veelhoekbak";
import { MODULAIR } from "../modulair/bouw";
import { STANDAARD_MODULAIR } from "../modulair/boom";
import { MAGNEETDOOS } from "./magneetdoos";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { binnen, buiten, vlak, type Bekledingsvlak } from "../bekleding/vlakken";
import type { Maten } from "../maten";
import { metExemplaren } from "../onderdelen";
import { vulBekleding } from "../bekleding/toewijzing";
import { alsLosseStrook, linnenScharnierenVan, type LinnenScharnier } from "../scharnieren";
import { metLadeSegmenten } from "./lades";
import { LUSJE } from "../bouwstenen/lade";
import { groep } from "../bouwplan";
import { schotNummers, wandNamen } from "../plaatnamen";
import { materiaalVan } from "../materiaal";

/** H15.2: de vijf lagen van de kraagdoos als bekledingsvlakken (H16.3: oude laag-ids als alias). */
function kraagdoosVlakken(m: Maten): Bekledingsvlak[] {
  const b = m.buitenmaatBak;
  const d = m.buitenmaatDeksel;
  const kraagZijden = ["links", "rechts", "boven", "voor", "achter"] as const;
  return [
    vlak("bak.buiten", "buiten", "bak-buiten", { Lo: b.lengte, Wo: b.breedte, Ho: b.hoogte }, buiten("A", "B1", "B2", "C1", "C2"), "buitenbekleding", {
      extra: { laag: "buiten-bak", maten: m, wanden: { achter: "B1", voor: "B2", links: "C1", rechts: "C2" } },
    }),
    vlak("deksel.buiten", "buiten", "deksel-buiten", { Lo: d.lengte, Wo: d.breedte, Ho: d.hoogte }, buiten("F", "G1", "G2", "H1", "H2"), "deksel", {
      extra: { laag: "buiten-deksel", maten: m, wanden: { achter: "G1", voor: "G2", links: "H1", rechts: "H2" } },
    }),
    vlak("kraag", "binnen", "kraag", { Lo: m.delen.D.lengte, Wo: m.delen.E.lengte, Ho: m.delen.D.breedte }, ["D1", "D2", "E1", "E2"].map((id) => ({ id, zijde: "buiten" as const, alleen: [...kraagZijden] })), "kraag", {
      zichtbaar: "open",
      extra: { laag: "kraag", maten: m },
    }),
    vlak("bak.binnenbodem", "binnen", "binnenbodem", { Lo: m.binnenbodem.papier.lengte, Wo: m.binnenbodem.papier.breedte, Ho: 0 }, [{ id: "binnenbodem", zijde: "binnen", alleen: ["boven"] }], "binnenbodem", {
      zichtbaar: "open",
      extra: { laag: "binnenbodem", maten: m },
    }),
    vlak("deksel.binnen", "binnen", "binnen-deksel", { Lo: m.delen.F.lengte, Wo: m.delen.F.breedte, Ho: m.hd }, binnen("F", "G1", "G2", "H1", "H2"), "deksel", {
      zichtbaar: "open",
      extra: { laag: "binnen-deksel", maten: m },
    }),
  ];
}

export type { Preset, SegmentResultaat, TemplateInfo, TemplateMelding, TemplateResultaat } from "./type";

/** De kraagdoos rekent met zijn eigen kern (H1, H4); hier in de vorm van een template. */
const KRAAGDOOS: TemplateInfo = {
  id: "kraagdoos",
  invoer: { Li: 112, Wi: 72, Hi: 66 },
  afgeleid: ["hd"],
  segmenten: {},
  presets: [],
  bereken: (o) => {
    const m = berekenMaten(o);
    return {
      template: "kraagdoos",
      // O-097-2 (0.9.7; V657, V690), H4, A6, H14: de kartonnen binnenbodem (Li − 1 × Wi − 1) is een regel van de
      // kartonstuklijst, alleen bij de binnenbodem "karton". De plaat is t dik (het blok in 3D is db = t + 2p: de plaat
      // met haar papier). De code is BB, zoals bij de Veelhoekdoos (VH7); het blok houdt zijn id "binnenbodem".
      karton: [...Object.values(m.delen), ...(m.binnenbodem.plaat ? [{ code: BINNENBODEM_CODE, ...m.binnenbodem.plaat }] : [])],
      blokken: bouwBlokken(m),
      bekleding: kraagdoosVlakken(m),
      // H4: het deksel rust op de buitenwand; dicht = bak + hd
      buitenmaat: {
        lengte: Math.max(m.buitenmaatBak.lengte, m.buitenmaatDeksel.lengte),
        breedte: Math.max(m.buitenmaatBak.breedte, m.buitenmaatDeksel.breedte),
        hoogte: m.buitenmaatBak.hoogte + m.hd,
      },
      afgeleid: { hd: m.hd },
      segmenten: {},
      meldingen: m.meldingen.map((x) => ({ code: x.code, waarden: { hd: x.hd, minimum: x.minimum } })),
    };
  },
  // OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van de kraagdoos, in de volgorde van BV1
  // H4, H5 (6), GV1 (V849): de kartonnen binnenbodem is een eigen plaat: eerst bekleed (de omslag onder de plaat), dan in de
  // beklede bak gelijmd, vóór de kraag. Alleen papier (A6): het vel gaat direct op de bodem van de bak, zoals het was.
  bouwplan: (r) => {
    const plaat = r.blokken.some((b) => b.groep === "binnenbodem" && b.materiaal === "karton");
    return {
    delen: [
      { id: "bak", soort: "bak", bij: plaat ? groep("bak") : groep("bak", "binnenbodem") },
      ...(plaat ? [{ id: "binnenbodem", soort: "plaat" as const, bij: groep("binnenbodem"), lid: "lid.binnenbodem" }] : []),
      { id: "kraag", soort: "kraag", bij: groep("kraag") },
      { id: "deksel", soort: "deksel", bij: groep("deksel") },
    ],
    samen: [
      ...(plaat ? [{ id: "binnenbodemInBak", delen: ["bak", "binnenbodem"], verbinding: "lijm" as const }] : []),
      // (GV4, DK4: de kraag staat op de binnenbodem, H4, en komt dus na het plaatsen van die plaat)
      { id: "kraagInBak", ...(plaat ? { na: ["binnenbodemInBak"] } : {}), delen: ["bak", "kraag"], verbinding: "lijm" },
      { id: "dekselPassen", delen: ["bak", "kraag", "deksel"], verbinding: "schuif" },
    ],
    };
  },
};

/** Templates die in deze versie gebouwd zijn, in de volgorde van de templatekeuze. */
export const TEMPLATE_INFO: Record<TemplateId, TemplateInfo> = {
  kraagdoos: KRAAGDOOS,
  o1: O1,
  o2: O2,
  o3a: O3A,
  o3: O3,
  o4: O4,
  o5: O5,
  chitsu: CHITSU,
  bakkentoren: BAKKENTOREN,
  d2: D2,
  d3: D3,
  d4: D4,
  d6: D6,
  d7: D7,
  veelhoek: VEELHOEK,
  modulair: MODULAIR,
  magneetdoos: MAGNEETDOOS,
};

export function templateInfo(id: TemplateId): TemplateInfo {
  const info = TEMPLATE_INFO[id];
  if (!info) throw new Error(`template ${id} bestaat nog niet`);
  return info;
}

export function berekenTemplate(o: Ontwerp): TemplateResultaat {
  // H12.8 (LD1–LD4): elke lade is een segment met een eigen vakindeling
  const r = metLusjes(metLadeSegmenten(o, templateInfo(o.template).bereken(o)));
  // H21, SZ6: de linnen scharnieren uit de kern; H15.7, BZ2: binnen en buiten per exemplaar
  // KP4 (bouwplan 0.8.6): de stroken van de kleppen van een modulaire doos komen uit de template zelf
  // V883, V888 (0.9.7, stap F): "Lange wand" en "Korte wand" volgen de lengte; schotten met een andere maat krijgen een nummer
  const uit = wandNamen(o, schotNummers(metExemplaren(linnenApart(o, { ...r, linnenScharnieren: [...onderSierpapier(o, linnenScharnierenVan(r), r), ...(r.linnenScharnieren ?? [])] }))));
  // H27.23, LP3, TG1, TG2 (bouwplan 0.9, 0.9.2): de meldingen over het materiaal en het kraftpapier (V309: herzien)
  const m = materiaalVan(o, uit);
  if (!m.meldingen.length && !m.hulpmiddelen.length) return uit;
  return { ...uit, meldingen: [...uit.meldingen, ...m.meldingen], ...(m.hulpmiddelen.length ? { hulpmiddelen: [...(uit.hulpmiddelen ?? []), ...m.hulpmiddelen] } : {}) };
}

/** Heeft kast.buiten een andere rol dan linnen (sierpapier)? */
function kastInSierpapier(o: Ontwerp): boolean {
  const keuze = (o.bekleding ?? []).find((b) => b.vlakken === "kast.buiten");
  const soort = keuze?.papier ? o.papiersoorten?.find((p) => p.id === keuze.papier)?.soort : undefined;
  return soort !== undefined && soort !== "linnen";
}

/**
 * N34, F10 (plan 0.6.1): linnen blijft linnen. Met sierpapier op de kast horen de linnen stroken (buiten onder het
 * papier en de binnenscharnieren) niet bij kast.buiten, maar bij een eigen vlak "kast.scharnieren" met de rol Linnen:
 * ze staan op de pagina Linnen, niet bij het sierpapier.
 */
function linnenApart(o: Ontwerp, r: TemplateResultaat): TemplateResultaat {
  const kast = r.bekleding.find((v) => v.id === "kast.buiten");
  if (!kast || !kastInSierpapier(o)) return r;
  const stroken = (r.linnenScharnieren ?? []).filter((s) => s.vlak === "kast.buiten" && (s.zijde === "binnen" || s.onderPapier));
  // BB12: een doorlopende strook staat één keer op de pagina Linnen (bij zijn eerste scharnier)
  const opPagina = stroken.filter((s) => s.apart);
  if (stroken.length === 0) return r;
  const scharnieren = vlak("kast.scharnieren", "kast", "binnenlinnen", { Lo: kast.maat.Lo, Wo: 0, Ho: 0 }, [], "kastBekleden", {
    zichtbaar: "open",
    extra: { stroken: opPagina.map((s) => ({ code: s.id, breedte: s.breedte, lengte: s.lengte, aantal: 1 })) },
  });
  return {
    ...r,
    bekleding: r.bekleding.flatMap((v) => (v === kast ? [{ ...v, extra: { ...v.extra, scharnieren: { lengte: 0, aantal: 0 } } }, scharnieren] : [v])),
    linnenScharnieren: (r.linnenScharnieren ?? []).map((s) => (stroken.includes(s) ? { ...s, vlak: "kast.scharnieren" } : s)),
  };
}

/**
 * N22, BV5 (plan 0.6, 6.6, 6.8): heeft kast.buiten een andere rol dan linnen (sierpapier), dan wordt elk buitenscharnier
 * van de kast een losse linnen strook (g + 2 × 10, BB8; lengte = plaatlengte) die vóór het sierpapier gelijmd wordt.
 */
function onderSierpapier(o: Ontwerp, lijst: LinnenScharnier[], r: TemplateResultaat): LinnenScharnier[] {
  if (!kastInSierpapier(o)) return lijst;
  // BB8: de losse strook is spleet + 2 × 10
  return lijst.map((s) => (s.vlak === "kast.buiten" && s.zijde === "buiten" ? alsLosseStrook(s, r) : s));
}

/**
 * K10, LT1, LT5: elke lade heeft altijd een lusje; het staat in de stuklijst (band). Eén lade = één bodem LB,
 * dus geen lade zonder lusje (O3, O4, O5, D2, D6).
 */
function metLusjes(r: TemplateResultaat): TemplateResultaat {
  const lades = r.karton.filter((p) => p.code === "LB").reduce((s, p) => s + p.aantal, 0);
  if (lades === 0) return r;
  return { ...r, band: [...(r.band ?? []), { code: "lusje", lengte: 2 * LUSJE.vrij + 2 * LUSJE.lijm, breedte: LUSJE.breedte, aantal: lades }] };
}

const gebruiker = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });

/** Plan 0.2, 2.4: nieuw ontwerp met de standaardmaten van een template (of een preset). */
export function nieuwOntwerpVan(template: TemplateId, taal: "nl" | "en", presetId?: string, naam?: string): Ontwerp {
  const basis = nieuwOntwerp(taal);
  if (template === "kraagdoos") return naam ? { ...basis, naam } : basis;
  const info = templateInfo(template);
  const preset = info.presets.find((p) => p.id === presetId);
  // TO1 (0.9.6): een kaart met de basis toren heeft haar hele invoer zelf (H17.2)
  const invoer = { ...(preset?.heleInvoer ? {} : info.invoer), ...(preset?.parameters ?? {}) };
  const segmentIndeling = { ...info.segmenten, ...(preset?.segmenten ?? {}) };
  const ontwerp: Ontwerp = {
    ...basis,
    naam: naam ?? template,
    template,
    parameters: {
      ...Object.fromEntries(Object.entries(invoer).map(([k, w]) => [k, gebruiker(w)])),
      // N14 (plan 0.6): een nieuw ontwerp legt "Frontplaat uit" vast; een bestand zonder dit veld is van vóór 0.6
      ...(info.schakelaars?.includes("frontplaat") ? { frontplaat: { waarde: 0, bron: "template" as const, status: "vastgezet" as const } } : {}),
      // BA3 (plan 0.8.2): bakkentoren: meeOnder, meeBoven, vo en vb alleen in een nieuw ontwerp
      ...Object.fromEntries(Object.entries(info.nieuw ?? {}).map(([k, w]) => [k, { waarde: w, bron: "template" as const, status: "vastgezet" as const }])),
    },
    bekleding: [],
  };
  // H27, MA1 (bouwplan 0.8.5, MD1): een modulair ontwerp heeft zijn boom (van de kaart, of een bak met één vak)
  if (template === "modulair") ontwerp.modulair = structuredClone(preset?.modulair ?? STANDAARD_MODULAIR);
  // Bouwplan 0.9, MT55 (ronde 0.9.0): een kaart met de basis magneet kan haar sluiting meegeven (pen en lus, folie)
  if (preset?.sluiting) ontwerp.sluiting = structuredClone(preset.sluiting);
  // Bouwplan 0.9, MT55 (ronde 0.9.2; H27.23, TG2, V308): een kale kant zonder papier, met de keuze "Tegenkasjeren"
  if (preset?.tegenkasjeren) {
    ontwerp.bekleding = preset.tegenkasjeren.map((vlakken) => ({ papier: null, vlakken, methode: "automatisch" as const }));
    ontwerp.tegenkasjeren = [...preset.tegenkasjeren];
  }
  if (Object.keys(segmentIndeling).length > 0) {
    ontwerp.segmenten = Object.fromEntries(
      Object.entries(segmentIndeling).map(([id, vakindeling]) => [id, { vakindeling: structuredClone(vakindeling) }]),
    );
  }
  // H16.2: elk vlak krijgt de standaard papiersoort; een nieuwe template heeft nooit een lege bekleding
  return vulBekleding(ontwerp);
}

/** Plan 0.6, 8.1 (N19): de 19 kaarten van de templatekeuze, in deze volgorde, met hun naam (i18n). */
export const KAARTEN: readonly { template: TemplateId; preset?: string; naam: string }[] = [
  { template: "kraagdoos", naam: "template.kraagdoos" },
  { template: "o1", naam: "template.o1" },
  { template: "o1", preset: "pennenbak", naam: "preset.pennenbak" },
  { template: "o2", naam: "template.o2" },
  // H28, MG14 (0.8.5, MM9): de Magneetdoos, in de groep Dozen direct na de scharnierdoos
  { template: "magneetdoos", naam: "template.magneetdoos" },
  { template: "o3a", naam: "template.o3a" },
  { template: "o3", naam: "template.o3" },
  { template: "o4", naam: "template.o4" },
  { template: "o5", naam: "template.o5" },
  { template: "chitsu", preset: "A", naam: "preset.A" },
  { template: "chitsu", preset: "B", naam: "preset.B" },
  { template: "chitsu", preset: "C", naam: "preset.C" },
  { template: "bakkentoren", naam: "template.bakkentoren" },
  { template: "bakkentoren", preset: "d5", naam: "preset.d5" },
  { template: "d2", naam: "template.d2" },
  { template: "d3", naam: "template.d3" },
  { template: "d4", naam: "template.d4" },
  { template: "d6", naam: "template.d6" },
  { template: "d7", naam: "template.d7" },
  { template: "veelhoek", naam: "template.veelhoek" },
  // Bouwplan 0.8.5, MU12: de groep Modulair (H27)
  { template: "modulair", preset: "leeg", naam: "preset.leeg" },
  { template: "modulair", preset: "naaidoos", naam: "preset.naaidoos" },
  { template: "modulair", preset: "schrijfdoos", naam: "preset.schrijfdoos" },
  // Bouwplan 0.8.6, MU26 (K9): de Sieradendoos (lade, stap E) en de Theedoos (dekseltjes, stap F)
  { template: "modulair", preset: "sieradendoos", naam: "preset.sieradendoos" },
  { template: "modulair", preset: "theedoos", naam: "preset.theedoos" },
  // Bouwplan 0.8.6, MU26 (K9, V90): de Doos met luikjes (deurtje, stap J)
  { template: "modulair", preset: "luikjes", naam: "preset.luikjes" },
  // Bouwplan 0.8.6, MU26 (K5, K9, V90): de Ladedoos (vaste vakken op een tussenbodem, stap L)
  { template: "modulair", preset: "ladedoos", naam: "preset.ladedoos" },
  // Bouwplan 0.8.7, stap G (MG17–MG21): de Magneetdoos als basisdoos, met inzet (H29) en met lade
  { template: "modulair", preset: "magneetInzet", naam: "preset.magneetInzet" },
  { template: "modulair", preset: "magneetLade", naam: "preset.magneetLade" },
  // Bouwplan 0.8.7, stap J/K (MU46): de Doos met venster (VN1–VN6); in stap J vergeten, in stap K gevonden
  { template: "modulair", preset: "venster", naam: "preset.venster" },
  // Bouwplan 0.9, MT55 (ronde 0.9.0): de Magneetdoos met pen en lus (PN1–PN3) en met magneetfolie (MF1–MF3)
  { template: "modulair", preset: "magneetPen", naam: "preset.magneetPen" },
  { template: "modulair", preset: "magneetFolie", naam: "preset.magneetFolie" },
  // Hotfix 0.9.1, SV11 g (MT55): de inzet met een ingelezen SVG-vorm (de sleutel)
  { template: "modulair", preset: "inzetEigen", naam: "preset.inzetEigen" },
  // Bouwplan 0.9, MT55 (ronde 0.9.2): de eigen dikte (DI1–DI3) en het tegenkasjeren (TG2)
  { template: "modulair", preset: "materiaal", naam: "preset.materiaal" },
  // Bouwplan 0.9, MT55 (ronde 0.9.2, versie 0.9.3): de klepstop (KT1), de valse bodem (VZ1) en de valklep (VL2)
  { template: "modulair", preset: "dekDeurWand", naam: "preset.dekDeurWand" },
  // Bouwplan 0.9, MT55 (ronde 0.9.3, versie 0.9.4): een vrij gat in een schot (VV5), een plateau met een bed (BE1–BE5)
  // en een acrylspiegel in het deksel (SPI1)
  { template: "modulair", preset: "vrijeVorm", naam: "preset.vrijeVorm" },
  // Bouwplan 0.9, MT55 (ronde 0.9.4, versie 0.9.5): lades boven elkaar (LK1), frontplaten met een knop (FP1–FP3) en
  // een ruimte met een bakje in een lade (LR1–LR3)
  { template: "modulair", preset: "ladekastje", naam: "preset.ladekastje" },
  // Bouwplan 0.9, MT55 (ronde 0.9.5, versie 0.9.6; 27.31): de toren met inhoud (TO1–TO3), de ladetoren van de foto
  // (LO1–LO3), de zwenkniveaus (ZN1–ZN4) en de sierkeuzes (SI1–SI3)
  { template: "modulair", preset: "toren", naam: "preset.toren" },
  { template: "modulair", preset: "ladetoren", naam: "preset.ladetoren" },
  { template: "modulair", preset: "zwenkdoos", naam: "preset.zwenkdoos" },
  { template: "modulair", preset: "sierdoos", naam: "preset.sierdoos" },
];

/**
 * 8.1: de naam (i18n-sleutel) van de kaart waar een ontwerp bij hoort, voor de PDF-titel: een preset als zijn
 * parameters overeenkomen (chitsu: de kleppen; bakkentoren: het deksel), anders de template.
 */
export function kaartNaam(o: Ontwerp): string {
  const p = (k: string) => o.parameters[k]?.waarde;
  if (o.template === "chitsu") return (p("kleppen") ?? 0) === 0 ? "preset.A" : (p("verhouding") ?? 0.5) === 0.5 ? "preset.B" : "preset.C";
  if (o.template === "bakkentoren") return (p("bovenkant") ?? 0) === 1 ? "preset.d5" : "template.bakkentoren";
  // H27: een modulaire doos is geen kaart meer zodra de boom verandert; de titel is de naam van de template
  if (o.template === "modulair") return "template.modulair";
  for (const k of KAARTEN.filter((x) => x.template === o.template && x.preset)) {
    const preset = TEMPLATE_INFO[o.template].presets.find((x) => x.id === k.preset);
    if (preset && Object.entries(preset.parameters).every(([n, w]) => p(n) === w)) return k.naam;
  }
  return `template.${o.template}`;
}
