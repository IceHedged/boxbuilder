// Plan 0.2, 2.1: wat elke template teruggeeft en wat het register over een template weet.
import type { Vouwkartondeel } from "../modulair/module/inzet";
import type { Blok, Plaat, Rechthoek } from "../bouwstenen/karton";
import type { VakMaten } from "../bouwstenen/vakindeling";
import type { Ontwerp, Sluiting, TemplateId, Vakindeling } from "../ontwerp";
import type { Blok3D, Ladebeweging, Scharnier } from "../ruimte";
import type { Bekledingsvlak } from "../bekleding/vlakken";
import type { LinnenScharnier } from "../scharnieren";
import type { BouwplanFunctie } from "../bouwplan";
import type { Modulair } from "../modulair/boom";
import type { UitsnedeVorm } from "../bouwstenen/vorm";
import type { ModulairPlan } from "../modulair/modules";

export interface TemplateMelding {
  /** Sleutel in i18n onder "melding." */
  code: string;
  waarden?: Record<string, number | string>;
  /**
   * RP5, MR22 (0.9.6, stap D; V581): de rompen waar de melding over gaat (een doos met meer rompen: de ladetoren en de
   * zwenkniveaus): het venster Meldingen noemt ze. Ontbreekt = de hele doos (elk ontwerp van vóór 0.9.6, G22).
   */
  rompen?: string[];
}

export interface SegmentResultaat {
  /** H12, V1: netto binnenmaat van het segment (na binnenbekleding). */
  netto: Rechthoek;
  vakindeling: Vakindeling;
  maten: VakMaten;
  hs: number;
  /** Hoogte van de bovenkant van de beklede bodem van het segment in 3D. */
  voet: number;
}

/** H13: sluiting met pen en lus, zoals de stuklijst en de handleiding hem nodig hebben. */
export interface SluitingResultaat {
  /** S2: de klep die als laatste sluit. */
  penAan: string;
  /** S2: het vlak waar die klep op valt. */
  lusOp: string;
  /** S3: plaats van elke sluiting langs de rand (vanaf het begin). */
  posities: number[];
  /** SG6: de plaatsen zijn versleept (slotje). */
  vastgezet: boolean;
  /** Lengte van de rand waarlangs de sluitingen liggen. */
  rand: number;
  /** S4 */
  vrijeLengte: number;
  pen: { lengte: number; breedte: number; dikte: number };
  lipje: { breedte: number; lengte: number };
  lus: { afstandSneden: number; snedeLengte: number; hoogte: number; breedte: number };
  /**
   * H28.12, PN2 (bouwplan 0.9, ronde 0.9.0; V252): de plaat `lusOp` (de voorwand) is de bron: de plaatsen tellen vanaf
   * haar linkerrand, en de lus ligt op die plaat ónder de vrije rand van de klep `penAan`. Ontbreekt = het gedrag van
   * H13 (de rand begint bij de kleinste waarde van de pen- en de lusplaat).
   */
  bron?: "lus";
  /** PN2 (zoals MG20): het blok `lusOp` is een stuk van de voorwand; zijn linkerrand ligt zo ver rechts van die van de hele wand. */
  lusLinks?: number;
}

/** H28 (vanaf 0.8.5, MM1–MM6): de magneetsluiting, zoals 3D, de stuklijst, de tekeningen en de handleiding hem nodig hebben. */
export interface MagneetResultaat {
  /** MG4: de magneet. Een schijf heeft l = b = de doorsnee; d = de dikte. */
  vorm: "blok" | "schijf";
  l: number;
  b: number;
  d: number;
  /**
   * MG3: magneet + magneet of magneet + staalplaatje. H28.13, MF1 (0.9.0): "folie" = één paar stroken magneetfolie:
   * `l` is de lengte van de strook, `b` de breedte en `d` de dikte; `plaatsen` en `inKlep` hebben één midden.
   */
  paar: "magneet" | "staal" | "folie";
  /** MF2 (0.9.0): de folie ligt op het papier (zelfklevend). */
  opPapier?: boolean;
  /** MG12: de paren spiegelen om het midden van de voorwand. */
  symmetrisch: boolean;
  /** MG2: de voorwand (de bron) en de voorklep (blok-ids). */
  wand: string;
  klep: string;
  /**
   * MG20 (bouwplan 0.8.7): de plaat `wand` is een deel van de voorwand (de strook boven een volle opening): haar
   * onderrand ligt `wandOnder` boven die van de voorwand, haar linkerrand `wandLinks` rechts ervan. De plaatsen blijven
   * gemeten op de hele voorwand (MG12).
   */
  wandOnder?: number;
  wandLinks?: number;
  /** MG12, MG13: het midden van elk paar op de voorwand: x van de linkerrand (van voren gezien), y van de onderkant. */
  plaatsen: { x: number; y: number }[];
  /** MG2: dezelfde paren in de voorklep, via de dichte stand: x van de rand (van voren gezien), y van de vrije rand. */
  inKlep: { x: number; y: number }[];
  /** MG12: de plaatsen zijn getypt of versleept (slotje); de knop Automatisch zet MG13 terug. */
  vastgezet: boolean;
  /** MG5: de inkeping in de voorwand. MF1 (0.9.0): folie heeft geen inkeping (het veld ontbreekt). */
  inkeping?: { l: number; b: number; diepte: number; rond?: boolean };
  /** MG3: het staalplaatje in de voorklep (alleen bij magneet + staalplaatje). */
  staal?: { l: number; b: number; d: number };
  /** MG7: alle lagen tussen de twee magneten in de dichte stand, plus de speling. */
  tussenlaag: number;
  lagen: { papier: number; linnen: number; binnenvel: number; speling: number };
  /** MG6, MG12: de maten en grenzen voor het slepen (MM10). */
  grenzen: { wand: { lengte: number; hoogte: number }; klep: { lengte: number; hoogte: number }; vrij: number; rand: number; randKlep: number };
}

/**
 * H28, 28.11 (bouwplan 0.8.7, MG22): een ladevanger, per lade in een cel. De plaatsen zijn de middens van de paren:
 * `inLade` in de achterwand van de lade (x langs de wand vanaf haar begin, y van haar onderrand), `inWand` in de
 * achtergrens van het ladevak (x langs dezelfde as vanaf het begin van die plaat, y van haar onderrand).
 */
export interface VangerResultaat {
  /** Het pad van de cel met de lade. */
  pad: string;
  kant: "voor" | "achter" | "links" | "rechts";
  vorm: "blok" | "schijf";
  l: number;
  b: number;
  d: number;
  paar: "magneet" | "staal";
  /** De achterwand van de lade en de achtergrens van het ladevak (blok-ids). */
  lade: string;
  wand: string;
  inLade: { x: number; y: number }[];
  inWand: { x: number; y: number }[];
  /** MG5: de inkeping in de achtergrens (in de lade: die van het deel in de lade, MG3). */
  inkeping: { l: number; b: number; diepte: number; rond?: boolean };
  staal?: { l: number; b: number; d: number };
  /** MG7, V150: papier + lucht tussen de twee magneten in de dichte stand. */
  tussenlaag: number;
  lagen: { papier: number; lucht: number };
  /** MG6: de kleinste afstand van een midden tot een rand, in de achtergrens en in de lade. */
  rand: number;
  randLade: number;
  /** MU41: de achterwand van de lade (lengte langs de wand, hoogte), voor het slepen binnen MG6. */
  achterwand: { lengte: number; hoogte: number };
  /**
   * MG23, MG24 (bouwplan 0.8.7, stap I): de module van het paar; ontbreekt = de lade. Bij een klep (of dekseltje) is
   * `lade` de klep en `wand` het magneetvlak; bij een deurtje is `lade` het deurtje en `wand` de aanslag.
   */
  module?: "lade" | "klep" | "deur";
  /**
   * De assen van de platen (ontbreekt bij een lade: zie `vangerAssen`): x langs `a` en y langs `h`, elk vanaf het minimum
   * van de plaat; `d` de dikte; `naar` = de richting (langs d) van de plaat `lade` naar de plaat `wand`; `onder` = de
   * richting die op tafel naar de lezer wijst (het recept).
   */
  assen?: { a: 0 | 1 | 2; h: 0 | 1 | 2; d: 0 | 1 | 2; naar: 1 | -1; onder: [number, number, number] };
}

/** GV3, H28 MG4: een hulpmiddel in de stuklijst (de mal van de ladekast; magneten en staalplaatjes met dikte en vorm). */
export interface Hulpmiddel {
  code: string;
  lengte: number;
  breedte: number;
  aantal: number;
  dikte?: number;
  vorm?: "blok" | "schijf";
  /** H28.13, MF3 (0.9.0): zelfklevende magneetfolie (de folie op het papier, MF2). */
  zelfklevend?: boolean;
  /** H27.27, SPI3 (0.9.4, V377): de vorm van een acrylspiegel ("Acrylspiegel (vorm) l × b × d"); ontbreekt = geen. */
  omtrek?: UitsnedeVorm;
  /** H27.23, TG2, V890 (0.9.7, stap F): de plaat waar het kraftpapier op komt ("Kraftpapier voor TB1 (tegenkasjeren)"). */
  voor?: string;
  /** GV3, V997 (0.9.7, stap H; STOP 3, vraag 11): de mal voor de legplanken past in geen rest van de vellen: uit een extra stuk karton. */
  extra?: true;
  /** 27.35, BO6 (0.9.12): de sleutel van de eigen regel in de stuklijst; {l}, {b} en {n} zijn de lengte, de breedte en het aantal. */
  regel?: string;
}

/** Linnen (H2.1) of een linnen deel zonder bord (stofklep chitsu B). */
export interface Linnendeel {
  code: string;
  lengte: number;
  breedte: number;
  aantal: number;
  /** LT5, V623 (0.9.6): bij lusjes van meer lengten: de codes van de fronten waar deze lengte bij hoort (de stuklijst). */
  bij?: string[];
}

export interface TemplateResultaat {
  template: TemplateId;
  /** Parametrische stuklijst karton (H9.2). Uitvoer leest de effectieve stuklijst (H14, F1). */
  karton: Plaat[];
  /** H15: de bekledingsvlakken van deze template. */
  bekleding: Bekledingsvlak[];
  blokken: Blok3D[];
  /** Buitenmaat van de gesloten doos. */
  buitenmaat: Blok;
  /** Afgeleide parameters (status "afgeleid", vast te zetten): hs, uk, g … */
  afgeleid: Record<string, number>;
  segmenten: Record<string, SegmentResultaat>;
  meldingen: TemplateMelding[];
  /** H21, SZ6: elk linnen scharnier (buiten en binnen); 3D, stuklijst en handleiding lezen deze lijst. */
  linnenScharnieren?: LinnenScharnier[];
  /** Linnen van de kast (H2.1). Vanaf 0.3 alleen nog invoer voor het vlak kast.buiten (F3). */
  linnen?: Linnendeel[];
  sluiting?: SluitingResultaat;
  /** Plan 0.2, hoofdstuk 9: scharnieren met as (schuif "open – dicht") en lades (eigen schuif). */
  scharnieren?: Scharnier[];
  lades?: Ladebeweging[];
  /** LT5, M5, M8: band en lint (lusjes, lint van D4, linnen scharnieren) voor de stuklijst. */
  band?: Linnendeel[];
  /** GV3 (plan 0.6.1): hulpmiddelen, bijv. een mal van grijsbord met de vakhoogte (uit de rest van het grijsbord). */
  hulpmiddelen?: Hulpmiddel[];
  /** H28, MG1 (vanaf 0.8.5): de magneetsluiting; ontbreekt = geen magneten. De magneetblokken staan niet in `blokken` (MG5a). */
  magneet?: MagneetResultaat;
  /** H28, MG22 (bouwplan 0.8.7): de ladevangers; de magneetblokken staan niet in `blokken` (MG5a). */
  vangers?: VangerResultaat[];
  /** H17.6: de botsingscontrole (KB) geldt voor deze template (bakkentoren, D2, D3, D4, D7). */
  botsing?: boolean;
  /** H27, MR21 (bouwplan 0.8.5): de modules van een modulaire doos (steunen, losse bakken) voor het bouwplan. */
  modulair?: ModulairPlan;
  /** H29, IZ9, MD22 (bouwplan 0.8.7): de delen van vouwkarton (de gevouwen inzetten), elk met omtrek, snijlijnen en rillijnen. */
  vouwkarton?: Vouwkartondeel[];
  /** H17, BT1: bakkentoren: per laag de helft en de onderkant van de bak. */
  lagen?: { i: number; helft: "A" | "B"; y0: number }[];
}

export interface Preset {
  id: string;
  parameters: Record<string, number>;
  segmenten?: Record<string, Vakindeling>;
  /** H27, MA1 (bouwplan 0.8.5, MU12): de boom van een kaart van de groep Modulair. */
  modulair?: Modulair;
  /** Bouwplan 0.9, MT55 (ronde 0.9.0): de sluiting van een kaart met de basis magneet (PN1, MF1). */
  sluiting?: Sluiting;
  /** Bouwplan 0.9, MT55 (ronde 0.9.2; H27.23, TG2): de kale kanten met kraftpapier (V308). */
  tegenkasjeren?: string[];
  /** 27.31, TO1 (0.9.6): `parameters` is de hele invoer; de standaardinvoer van de template komt er niet bij (een toren heeft geen Li, Wi en Hi). */
  heleInvoer?: true;
}

export interface TemplateInfo {
  /** Plan 0.5, 8.3: schakelaars (parameter 0/1), bijv. O1 "Heeft deksel". */
  schakelaars?: string[];
  /** 8.6: standaardstand van een schakelaar als het ontwerp hem niet heeft (anders 0 = uit). */
  schakelaarStandaard?: Record<string, number>;
  /** 8.7 (N8): keuzes (parameter = index in de lijst, standaard 0), bijv. bovenkant en hoekmethode van de veelhoekbak. */
  keuzes?: Record<string, string[]>;
  id: TemplateId;
  /** H11.6: invoer (bron "gebruiker") met de standaardwaarde. */
  invoer: Record<string, number>;
  /** Afgeleide parameters die de gebruiker kan vastzetten (plan 0.2, 2.3). */
  afgeleid: string[];
  /** Extra invoer die leeg mag blijven (chitsu: aantal × dikte in plaats van T). */
  extra?: string[];
  /** H12.4: segmenten met hun standaard vakindeling. */
  segmenten: Record<string, Vakindeling>;
  presets: Preset[];
  /** BA3 (plan 0.8.2, D): parameters die alleen een nieuw ontwerp krijgt; een bestand zonder deze velden houdt het oude gedrag. */
  nieuw?: Record<string, number>;
  /** SP3 (plan 0.8.2, C): het paneel Sluiting toont altijd de keuze "Pen en lus" / "Geen sluitpennen". */
  sluitingKeuze?: boolean;
  bereken: (o: Ontwerp) => TemplateResultaat;
  /** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
  bouwplan: BouwplanFunctie;
}
