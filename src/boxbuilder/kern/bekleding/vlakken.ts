// H15: bekledingsvlakken. Een samenhangend deel van de buiten- of binnenkant dat met één papiersoort
// bekleed wordt (F2). Elke template geeft de lijst van zijn vlakken (H15.2). Zuiver, geen DOM. Alle maten in mm.
import { STROOK_PER_KANT } from "../scharnieren";
import type { Bak } from "../bouwstenen/bak";
import type { Kast } from "../bouwstenen/kast";
import type { Lade } from "../bouwstenen/lade";
import type { Romp } from "../bouwstenen/romp";
import type { Schotten, Schotpapier } from "../bouwstenen/schotten";
import type { Vorm } from "../bouwstenen/vorm";
import type { Maten } from "../maten";
import type { Onderdeel } from "../ontwerp";
import type { Blok3D } from "../ruimte";
import { omhulling } from "../ruimte";
import type { PolyDeel } from "./schuin";

export type VlakGroep = "buiten" | "binnen" | "lade" | "schotten" | "kast" | "vrij";
export const VLAKGROEPEN: readonly VlakGroep[] = ["buiten", "binnen", "lade", "schotten", "kast", "vrij"];

export type VlakType =
  | "bak-buiten"
  | "bak-buiten-zonder-bodem"
  | "wand-3"
  | "binnen-kruis"
  | "kast-buiten"
  // CH4 (plan 0.5): binnenlinnen op de dunne platen van een chitsu
  | "binnenlinnen"
  // VH8 (plan 0.5, 8.7): strook rondom een n-hoek met V-inkepingen, plus de plaat (bodem of dekselplaat)
  | "veelhoek-buiten"
  | "kast-binnen"
  | "schotpapier"
  | "lade-front"
  | "vrij-plaat"
  // H19.4, BK4 (vanaf 0.4): stuk per stuk met polygoonplaten, omslag per rand
  | "polygoon"
  // kraagdoos (H4): de bestaande lagen
  | "deksel-buiten"
  | "kraag"
  | "binnenbodem"
  | "binnen-deksel"
  // H20.9, 6.1 (plan 0.6.1): een legplank los bekleed: boven, over de voorrand, onder
  | "legplank"
  // H18.6, VK1 (plan 0.6.1): de kraag van de veelhoekbak in één stuk papier (variant B)
  | "veelhoek-kraag";

/** De zes zijden van een blok: −x links, +x rechts, −y onder, +y boven, −z achter (rug), +z voor. */
export type Zijde6 = "links" | "rechts" | "onder" | "boven" | "achter" | "voor";
/** Volgorde van de materialen van een doos in Three.js: +x, −x, +y, −y, +z, −z. */
export const ZIJDEN6: readonly Zijde6[] = ["rechts", "links", "boven", "onder", "voor", "achter"];

export interface Blokzijde {
  id: string;
  zijde: "buiten" | "binnen";
  /** Alleen deze zijden (bijv. de bovenkant van de binnenbodem). */
  alleen?: Zijde6[];
  /** Deze zijden niet (bijv. het front van een lade hoort bij lade.front). */
  zonder?: Zijde6[];
  /**
   * Alleen het vlak van de dikte-as ("vlak": bijv. het front van een lade zonder frontplaat) of juist alleen de randen
   * zonder dat vlak ("randen": de voorwand onder het front). Werkt ook voor een gedraaide lade (D6).
   */
  deel?: "vlak" | "randen";
  /** Blokken die het midden bepalen als het vlak zelf geen midden heeft (het front van een lade: front en achterwand). */
  ref?: string[];
  /** H15.7, BZ1: het exemplaar (één bak, één lade) waarvan het midden "binnen" bepaalt; zonder: het hele vlak. */
  exemplaar?: string;
}

/** H15.3, BK1: opening in een wand, z0 … z1 vanaf de onderrand. */
export interface Opening {
  wand: "voor" | "achter" | "links" | "rechts";
  z0: number;
  z1: number;
  /**
   * H30, MD15 (vanaf 0.8.6): een gedeeltelijke opening, x0 … x1 langs de wand vanaf de linkerrand van de wand, van buiten
   * gezien (zoals Gat.x, OP5). Met z0 = 0 een uitsparing aan de onderrand, anders een gat. Zonder x0 en x1: een volle
   * opening, zoals vóór 0.8.6.
   */
  x0?: number;
  x1?: number;
  /**
   * LK1, BK1 (0.9.5, herstel na de controle van stap G): de volle opening van een LK-groep van de onderrand tot de
   * bovenrand: de wand ontbreekt helemaal, en het buitenvel is een strook om de drie andere wanden. Alleen bij een groep
   * (G22: een lade over een hele korte wand van vóór 0.9.5 houdt haar vel, V276).
   */
  weg?: true;
  /** LO1, V623 (0.9.6): bij `weg` in een romp van de ladetoren: de wanden C en de bodem A lopen t door tot de voorrand. */
  door?: true;
  /** DT4, N54 (stap J): het gat van een deurtje: aan de scharnierzijde (van buiten gezien) geen flap; het papier stopt op de rand. H27.25, VL1: ook onder of boven. */
  zonderFlap?: "links" | "rechts" | "onder" | "boven";
  /**
   * GP3, BK4 (stap K): een halve maan of duimuitsparing in de bovenrand (z1 = de hoogte van de wand, z0 = z1 − straal):
   * de omvattende rechthoek is x0 … x1 × z0 … z1; de rand is een boog om het midden van de bovenrand.
   */
  boog?: { straal: number };
  /**
   * H27.27, VV1, VV3, VV5 (0.9.4): een vrij gat met een vorm: x en y het midden in de assen van de wand (x vanaf de
   * linkerrand, van buiten gezien; y vanaf de onderrand, zoals z). x0 … x1 × z0 … z1 blijft de omvattende rechthoek.
   * Ontbreekt (of een rechthoek zonder draai) = het gat van OP6 (G22).
   */
  vorm?: Vorm;
}

/** Gegevens die een vlaktype nodig heeft voor zijn uitslag (H15.3). */
export interface VlakExtra {
  /** H27.31, SI1 (0.9.6, V536): op het bovenvlak van dit losse deksel ligt een vulling van deze dikte (Ho van het kruisvel is al zoveel meer). */
  vulling?: number;
  /**
   * H27.23, DI3: de eigen dikte van het deel dat dit vlak bekleedt (een losse bak of een lade met het veld `dikte`). De
   * uitslag (H3, H15: de omslag over de rand, de wanden) rekent met deze dikte in plaats van t van het ontwerp.
   */
  t?: number;
  /**
   * N55 (besluit V19): aan de onderrand van de korte wanden (wandC) hangt een deel met een scharnier onder het papier
   * (D2: de deuren aan de achterranden van de zijwanden). Het vlak wordt dan stuk per stuk bekleed, en het stuk van zo'n
   * wand stopt op die rand (N54: geen flap om de scharnierrand).
   */
  scharnierOnder?: "wandC";
  /**
   * N50 (besluit V13, V14, V21): aan de bovenrand van de achterwand hangt een klep die in hetzelfde vel bekleed wordt
   * (D7: de middenklep MK aan B1). Het vlak is dan altijd een kruis; `blok` is de plaat van de klep.
   */
  klep?: { breedte: number; lengte: number; omslag: number; blok: string };
  /** Kraagdoos: de oude laag-id (H16.3) en de maten (H4). */
  laag?: "buiten-bak" | "buiten-deksel" | "kraag" | "binnenbodem" | "binnen-deksel";
  maten?: Maten;
  /**
   * 27.31, LO1 (0.9.6): het vlak "scharnier" noemt per scharnier van de beweging (in haar volgorde) de twee platen van
   * de strook: de plaat die draait en de vaste plaat. Ontbreekt = de platen het dichtst bij de as (zoals altijd).
   */
  strookPlaten?: [string, string][];
  /**
   * 27.31, LO1, V596 (0.9.6, stap E): de twee platen van elke binnenstrook (BB16): de wand van de romp tegen het
   * middendeel en de zijwand van het middendeel. Ontbreekt = geen eigen binnenstrook in de lijst van scharnieren.
   */
  strookBinnen?: [string, string][];
  /**
   * 27.31, LO1, V597 (0.9.6, stap E; N54): het buitenvel van een romp van de ladetoren stopt op deze hoek: daar loopt het
   * linnen van de wand met het scharnier naar het middendeel. De strook rondom wordt op die ribbe geknipt.
   */
  scharnierHoek?: "achter-links" | "achter-rechts";
  /**
   * 27.31, LO1, V597 (0.9.6, stap E; N54, N55): aan de bovenrand (de open kant) van de korte wanden (wandC) hangt een deel
   * met een scharnier onder het papier (het middendeel van de ladetoren): stuk per stuk, het stuk van die wand zonder
   * omslag aan de bovenrand.
   */
  scharnierBoven?: "wandC";
  /**
   * 27.31, LO1, V625 (0.9.6; N49, N54): de korte wanden van een binnenkruis met linnen langs hun open rand: het
   * binnenpapier dekt daar het linnen, tot 2 van de rand (`armTotScharnier`). `kanten` = de armen van het kruis, `platen` =
   * de platen van die wanden (bij een vierkante bodem past het kruis anders ook een kwart gedraaid).
   */
  totScharnier?: { kanten: readonly ("links" | "rechts")[]; platen: readonly string[] };
  /**
   * H18.5, N49, N50, V625, O-096-55 (0.9.7, stap C1; V662, V686): een lange wand van een binnenkruis met linnen langs haar
   * open rand en zonder omslag van het buitenvel (de achterwand B1 van D7, waar de middenklep aan hangt): de arm op die
   * wand loopt over het linnen door tot 2 van de rand (`armTotScharnier`). In de uitslag is het de arm "voor" (+ y);
   * `platen` = de plaat van die wand (het kruis past ook een halve slag gedraaid).
   */
  armTotRand?: { platen: readonly string[] };
  /**
   * 27.31, LO1, V597, V626 (0.9.6): de platen waarvan de voorrand onder de binnenstrook van dit scharnier ligt: daar is
   * linnen te zien, geen papier (het buitenvel heeft er geen omslag, N54).
   */
  linnenVoorrand?: readonly string[];
  /** F5: welke 3D-blokken welke wand zijn (lengte langs x voor achter en voor, langs z voor links en rechts). */
  wanden?: { achter: string; voor: string; links: string; rechts: string };
  /** H2 punt 5: dekselbak met 3 wanden, kruis zonder arm aan de open kant. */
  zonderArm?: "achter" | "voor" | "links" | "rechts" | readonly ("achter" | "voor" | "links" | "rechts")[];
  /** H2.1: kast-buiten: platen op linnen in één stuk (chitsu B, C: twee stukken). */
  stukken?: { naam: string; rij: number[]; lengte: number; spleten?: number[]; kolom?: number[]; kolomBreedte?: number }[];
  /** N10, CH3: hoekmarge van de knip van 45° (standaard 1,5 × t + 0,5). */
  hm?: number;
  /** VH8: strook rondom een n-hoek (zijde buiten, hoogte, omslag boven en onder) en de plaat met zijn omslag (− 2 = spiegel). */
  veelhoek?: { n: number; zijde: number; hoogte: number; boven: number; onder: number; plaat: [number, number][]; plaatOmslag: number };
  /** CH4: stroken binnenlinnen (breedte S + 2g + 2 × 15, lengte plaatlengte − 2). */
  stroken?: { code: string; breedte: number; lengte: number; aantal: number }[];
  /** Chitsu B: stofkleppen van linnen zonder bord. */
  linnenDelen?: { code: string; lengte: number; breedte: number; aantal: number }[];
  g?: number;
  /** H2.1: kast-binnen: spiegel per plaat; binnenscharnier van linnen over elke spleet. */
  platen?: { code: string; lengte: number; breedte: number; aantal: number }[];
  /** BB9: kast-binnen als één vel over alle platen en spleten (vervangt de spiegels per plaat). */
  binnenVel?: import("./vormen").BinnenVelSpec;
  /** BB12: `doorlopend` = indexen van middelste platen (in de rij) zonder binnenbekleding: één strook over die plaat. */
  scharnieren?: { lengte: number; aantal: number; breedtes?: number[]; doorlopend?: number[] };
  /** H11.2: schotpapier. */
  schotten?: Schotpapier[];
  /** BK2: front van de lade(s). */
  /** V109 (voorlopig V139): `boog` = de halve maan in de bovenrand van het front (midden vanaf links, straal). */
  front?: { lengte: number; hoogte: number; tf: number; aantal: number; boog?: { midden: number; straal: number }; /** FP3 (0.9.5): dit vel hoort bij de frontplaat van een lade. */ frontplaat?: true };
  /** O5: alle lades samen (G2). */
  /** `blokken`, `front`: de platen van deze lade (BR1, N56: het doel van het vel van deze lade). */
  /** `nr` (0.9.6, TO1 met RP5, N35): het nummer van de bak in de toren als de bakken niet 1 … n zijn (de basis toren bouwt een bak met inhoud zelf); ontbreekt: de plaats in de lijst + 1. */
  /**
   * `lusje` (0.9.7, stap C1; BV3, O-096-50, V679; alleen in het binnenkruis): deze lade heeft een lusje waarvan de einden vóór
   * het binnenvel op de binnenkant van `voorwand` gelijmd zijn; `tot` = zo hoog boven de ladebodem ligt het bovenste eind.
   */
  lades?: { lengte: number; diepte: number; hoogte: number; blokken?: string[]; front?: string; nr?: number; lusje?: { tot: number; voorwand: string } }[];
  /** N35, O-097-11 (0.9.7, V774): dit vlak staat voor meer bakken met hetzelfde papier: de ids van hun vlakken (elk met zijn eigen vel). */
  samen?: string[];
  /** BK3: vrije plaat. */
  /** BK3: de plaat; `omslag` (standaard 15): 0 = een spiegel zonder omslag (DK9: de onderkant van een dek). */
  /**
   * `inslag` (besluit V55, stap I): een spiegel zonder omslag die aan één rand om de dikte van de plaat wordt geslagen
   * (de rand bij een opening); het vel is `maat` langer aan die rand, met een vouwlijn.
   */
  /**
   * `zonderOmslag` (DT6, N54, stap J): het buitenvel van een deurtje heeft aan de scharnierrand geen omslag (het linnen
   * ligt daar); links of rechts, van buiten gezien.
   */
  /**
   * VN3 (bouwplan 0.8.7): `gat` = het venster in de plaat (x vanaf de linkerrand, y vanaf de voorrand van de plaat; bij
   * een spiegel in de assen van de spiegel). Het bovenvel krijgt de flappen van OP6, de spiegel een uitgesneden gat.
   */
  plaat?: {
    lengte: number;
    breedte: number;
    omslag?: number;
    /** 27.31, ZN2, V602 (0.9.6): zoveel gelijke platen (de armen, × 8): een vel per plaat; `doel` = de blokken van elke plaat. Ontbreekt = 1. */
    aantal?: number;
    doel?: string[][];
    /** 27.31, SI1 (0.9.6, V536): onder dit vel ligt een laag vulling van deze dikte (de omslag is al zoveel langer); voor de handleiding (drogen zonder gewicht). */
    vulling?: number;
    inslag?: { rand: "boven" | "onder"; maat: number };
    zonderOmslag?: "links" | "rechts" | "onder" | "boven";
    /**
     * N10, V669 (0.9.7, O-096-72): de hoekmarge van het vel: de knip van 45° ligt zoveel (haaks gemeten) van de hoek van
     * de plaat. Het vel van een arm van de zwenkdoos: 1,5 × de dikte van de arm + 0,5. Ontbreekt: de dikte × √2 (H3).
     */
    hoekmarge?: number;
    /**
     * H27.27, VV6, V367, SPI2 (0.9.4): met een vorm (VV1) ook de vorm en de omtrek (VV2), in dezelfde assen: het bovenvel
     * krijgt het recept VV3, het binnenvel een uitgesneden gat langs de omtrek. Zonder omtrek: de rechthoek (G22).
     */
    gat?: {
      x: number;
      y: number;
      l: number;
      b: number;
      vorm?: Vorm;
      omtrek?: [number, number][];
      /** H27.28, BE4, V383 (0.9.4): de diepte waar het papier omheen gaat (bed: de diepte; door: n × t); zonder: t. */
      diepte?: number;
      /** H27.28, BE4: de flap gaat het bed in, niet langs de plaatrand (V44 telt niet). */
      zonderRand?: true;
    };
    /**
     * GP3, SF3, V360 (O-093-4): de duimuitsparing in een rand van de plaat (achter = de bovenrand, y = breedte; x vanaf
     * de linkerrand, y vanaf de voorrand), het midden langs die rand (vanaf links of vanaf de voorrand) en de straal.
     */
    boog?: { rand: "achter" | "voor" | "links" | "rechts"; midden: number; straal: number };
    /**
     * H27.28, BE4 (0.9.4): een vel zonder omslag met een eigen vorm (het bedvel van een plateau): de omtrek in de assen van
     * het vel (x vanaf links, y vanaf de voorrand), binnen lengte × breedte. Zonder: de rechthoek (G22).
     */
    omtrek?: [number, number][];
  };
  /**
   * H27.27, SPI2, V385 (0.9.4): het venster in het binnenvel van het deksel van de basisdoos voor de acrylspiegel: in het
   * binnenvel van F (de bodem van het omgekeerde deksel, `deksel.binnen`) of in het deel `code` (K3) van het gedeelde
   * binnenvel (BB9, `kast.binnen`). De omtrek in de assen van het karton van de plaat (x vanaf links, y vanaf de voorrand),
   * al 3 kleiner rondom; vooraf uitgesneden.
   */
  spiegelGat?: { code?: string; omtrek: [number, number][] };
  /** VK1 (plan 0.6.1): kraag van de veelhoekbak: n delen van breedte w, spleet g, kraaghoogte kh, dikte t. */
  veelhoekKraag?: { n: number; w: number; g: number; kh: number; t: number };
  /** 6.1 (plan 0.6.1): legplanken (lengte, diepte, dikte, aantal). */
  legplank?: { lengte: number; diepte: number; t: number; aantal: number; /** LK1 (0.9.5): ladeplanken: het vel heet daarnaar (V443). */ lade?: true; /** LO1, V628 (0.9.6): de bovenplaat van een romp van de ladetoren (buitenpapier): het vel heet "bovenplaat". */ boven?: true };
  /** H19.4, BK4: polygoondelen met omslag per rand (nieuwe templates van 0.4). */
  polygonen?: PolyDeel[];
  /**
   * LO1, V628 (0.9.6; antwoord 3a bij STOP 2, O-096-40): een vlak van de groep binnen (het recept blijft) dat van buiten in
   * zicht ligt: de bovenkant van wat een romp van de ladetoren sluit. Het krijgt standaard het buitenpapier (Sierpapier 1;
   * `rol` in toewijzing.ts). Ontbreekt = de standaard van de groep (G22).
   */
  buitenpapier?: true;
}

export interface Bekledingsvlak {
  /** Bijv. "deksel.buiten", "bak.binnen", "lade.front". */
  id: string;
  groep: VlakGroep;
  type: VlakType;
  /** Karton-buitenmaat of binnenmaat, volgens het type. */
  maat: { Lo: number; Wo: number; Ho: number };
  randen: { boven: "omslag" | "verborgen"; onder: "omslag" | "bodem" | "verborgen" };
  openingen?: Opening[];
  zichtbaar: "dicht" | "open" | "nooit";
  /** 3D: welke blokzijden dit vlak kleurt. */
  blokken: Blokzijde[];
  /** Bouwstap in de handleiding (H15.4). */
  stap: string;
  extra?: VlakExtra;
}

type Opties = Partial<Pick<Bekledingsvlak, "randen" | "openingen" | "zichtbaar" | "extra">>;

export function vlak(
  id: string,
  groep: VlakGroep,
  type: VlakType,
  maat: Bekledingsvlak["maat"],
  blokken: Blokzijde[],
  stap: string,
  opties: Opties = {},
): Bekledingsvlak {
  return {
    id,
    groep,
    type,
    maat,
    randen: opties.randen ?? { boven: "omslag", onder: "bodem" },
    ...(opties.openingen ? { openingen: opties.openingen } : {}),
    zichtbaar: opties.zichtbaar ?? "dicht",
    blokken,
    stap,
    ...(opties.extra ? { extra: opties.extra } : {}),
  };
}

export const buiten = (...ids: string[]): Blokzijde[] => ids.map((id) => ({ id, zijde: "buiten" }));
export const binnen = (...ids: string[]): Blokzijde[] => ids.map((id) => ({ id, zijde: "binnen" }));

// ------------------------------------------------------------------ bouwstenen → vlakken

/** H15.2: bak buiten (H11.1), blokken A, B1, B2, C1, C2 zoals in bakBlokken. */
export function bakBuiten(bak: Bak, opties: { zonderBodem?: boolean; id?: string; stap?: string } = {}): Bekledingsvlak {
  const m = bak.karton;
  return vlak(
    opties.id ?? "bak.buiten",
    "buiten",
    opties.zonderBodem ? "bak-buiten-zonder-bodem" : "bak-buiten",
    { Lo: m.lengte, Wo: m.breedte, Ho: m.hoogte },
    buiten("A", "B1", "B2", "C1", "C2"),
    opties.stap ?? "bakBekleden",
    {
      randen: { boven: "omslag", onder: opties.zonderBodem ? "verborgen" : "bodem" },
      extra: { wanden: { achter: "B1", voor: "B2", links: "C1", rechts: "C2" } },
    },
  );
}

/** H15.3 binnen-kruis: midden Li × Wi, armen Hi − o + 2. */
export function bakBinnen(Li: number, Wi: number, Hi: number, blokken: Blokzijde[], stap = "bakBinnen", id = "bak.binnen", extra?: VlakExtra): Bekledingsvlak {
  return vlak(id, "binnen", "binnen-kruis", { Lo: Li, Wo: Wi, Ho: Hi }, blokken, stap, {
    randen: { boven: "verborgen", onder: "bodem" },
    zichtbaar: "open",
    ...(extra ? { extra } : {}),
  });
}

/** H11.2: schotpapier, alleen als er schotten zijn. */
export function schotVlak(schotten: Schotten, blokken: Blok3D[], ts: number): Bekledingsvlak[] {
  const ids = blokken.filter((b) => b.groep === "schot").map((b) => b.id);
  if (ids.length === 0 || schotten.papier.length === 0) return [];
  const eerste = schotten.lang[0] ?? schotten.kort[0]!;
  return [
    vlak("schotten", "schotten", "schotpapier", { Lo: eerste.lengte, Wo: ts, Ho: schotten.hs }, ids.map((id) => ({ id, zijde: "buiten", alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
      zichtbaar: "open",
      extra: { schotten: schotten.papier },
    }),
  ];
}

/** H2.1: kast buiten (linnen) en binnen (spiegel per plaat + binnenscharnieren). */
export function kastVlakken(kast: Kast, codes: string[], opties: { binnen: boolean; zonderBinnen?: string[] }): Bekledingsvlak[] {
  const platen = codes.map((c) => kast[c as "K1"]!).filter(Boolean);
  const rij = platen.map((p) => p.breedte);
  const lengte = platen[0]!.lengte;
  // H11.3, N3: een vaste hoek (L-deksel) heeft afstand t op het linnen en binnen een hoekversterking 2 × 15
  const spleten = kast.spleten.length === rij.length - 1 ? kast.spleten : rij.slice(1).map(() => kast.g);
  // BB8: binnenscharnier g + 2 × 10; de hoekversterking (vaste hoek) blijft 2 × 15
  const breedtes = spleten.map((_, i) => (kast.hoeken.includes(i) ? 2 * 15 : kast.g + 2 * STROOK_PER_KANT));
  // BB12 (besluit gebruiker): een plaat tussen twee scharnieren zonder binnenbekleding krijgt één strook linnen over
  // de plaat en beide spleten (niet bij een vaste hoek: daar ligt een hoekversterking)
  const zonder = opties.binnen ? (opties.zonderBinnen ?? []) : codes;
  const doorlopend = codes.map((_, i) => i).filter((i) => i > 0 && i < codes.length - 1 && zonder.includes(codes[i]!) && !kast.hoeken.includes(i - 1) && !kast.hoeken.includes(i));
  const scharnieren = { lengte, aantal: rij.length - 1, ...(kast.hoeken.length > 0 ? { breedtes } : {}), ...(doorlopend.length ? { doorlopend } : {}) };
  const uit = [
    vlak("kast.buiten", "kast", "kast-buiten", { Lo: lengte, Wo: rij.reduce((s, w) => s + w, 0) + spleten.reduce((s, x) => s + x, 0), Ho: 0 }, buiten(...codes), "kastBekleden", {
      randen: { boven: "omslag", onder: "omslag" },
      extra: { stukken: [{ naam: "linnen", rij, lengte, ...(kast.hoeken.length > 0 ? { spleten } : {}) }], g: kast.g, scharnieren },
    }),
  ];
  if (opties.binnen) {
    const ids = codes.filter((c) => !(opties.zonderBinnen ?? []).includes(c));
    uit.push(
      vlak("kast.binnen", "kast", "kast-binnen", { Lo: lengte, Wo: 0, Ho: 0 }, binnen(...ids), "kastBinnen", {
        zichtbaar: "open",
        extra: {
          platen: platen.filter((p) => ids.includes(p.code)).map((p) => ({ code: p.code, lengte: p.lengte, breedte: p.breedte, aantal: 1 })),
          g: kast.g,
          scharnieren,
          // BB9: één vel over alle platen en spleten (alleen als elke plaat van de rij binnenbekleding heeft)
          ...(ids.length === codes.length ? { binnenVel: { rij: codes.map((c, i) => ({ code: c, breedte: rij[i]! })), spleten, lengte } } : {}),
        },
      }),
    );
  }
  return uit;
}

/** H11.4: romp buiten (onderkant op K1 verborgen) met de opening van het ladevak in de voorwand (BK1). */
export function rompBuiten(romp: Romp, t: number, groep: VlakGroep): Bekledingsvlak {
  const m = romp.karton;
  return vlak(
    "romp.buiten",
    groep,
    "bak-buiten-zonder-bodem",
    { Lo: m.lengte, Wo: m.breedte, Ho: m.hoogte },
    [...buiten("RA", "RZ1", "RZ2", "RV"), { id: "A", zijde: "buiten", alleen: [] }],
    "rompBekleden",
    {
      randen: { boven: "omslag", onder: "verborgen" },
      // BK1: het ladevak is open aan de voorkant, van de onderrand tot onder de voorwand boven
      openingen: [{ wand: "voor", z0: 0, z1: t + romp.ladevak.hoogte }],
      zichtbaar: groep === "buiten" ? "dicht" : "open",
      extra: { wanden: { achter: "RA", voor: "RV", links: "RZ1", rechts: "RZ2" } },
    },
  );
}

/**
 * H11.5: lade buiten, binnen en front. `ids` per lade: front-, achter-, zij- en bodemblok.
 * Zonder frontplaat (tf = 0) is de voorwand het front; met frontplaat (O5) de plaat LF.
 */
export function ladeVlakken(
  lades: Lade[],
  ids: { front: string; voorwand: string; achter: string; zij: [string, string]; bodem: string }[],
  t: number,
  tf: number,
  /** BV3, O-096-50 (0.9.7, V679): per lade zo hoog boven de ladebodem ligt het bovenste eind van haar lusje (`lusjeEindBoven`); geen lusje onder het binnenvel: undefined. */
  lusjeTot?: readonly (number | undefined)[],
): Bekledingsvlak[] {
  const l = lades[0]!;
  const blokBuiten: Blokzijde[] = [];
  const blokBinnen: Blokzijde[] = [];
  const blokFront: Blokzijde[] = [];
  for (const i of ids) {
    blokBuiten.push({ id: i.achter, zijde: "buiten" }, { id: i.zij[0], zijde: "buiten" }, { id: i.zij[1], zijde: "buiten" }, { id: i.bodem, zijde: "buiten", alleen: ["onder"] });
    blokBinnen.push({ id: i.achter, zijde: "binnen" }, { id: i.zij[0], zijde: "binnen" }, { id: i.zij[1], zijde: "binnen" }, { id: i.bodem, zijde: "binnen", alleen: ["boven"] });
    if (tf > 0) {
      blokBuiten.push({ id: i.voorwand, zijde: "buiten", alleen: ["boven", "onder"] });
      blokBinnen.push({ id: i.voorwand, zijde: "binnen" });
      blokFront.push({ id: i.front, zijde: "buiten", ref: [i.front, i.achter] });
    } else {
      blokBuiten.push({ id: i.voorwand, zijde: "buiten", deel: "randen" });
      blokBinnen.push({ id: i.voorwand, zijde: "binnen" });
      blokFront.push({ id: i.front, zijde: "buiten", deel: "vlak", ref: [i.front, i.achter] });
    }
  }
  // BR1, N56 (plan 0.8.1, P3): elke lade noemt zijn platen; het vel van lade i komt op de platen van lade i
  const maten = lades.map((x, i) => ({ lengte: x.lengte, diepte: x.diepte, hoogte: x.hoogte, ...(ids[i] ? { blokken: [...new Set([ids[i]!.bodem, ids[i]!.achter, ...ids[i]!.zij, ids[i]!.voorwand])], front: ids[i]!.front } : {}) }));
  return [
    vlak("lade.buiten", "lade", "bak-buiten", { Lo: l.lengte, Wo: l.diepte, Ho: l.hoogte }, blokBuiten, "ladeBekleden", {
      zichtbaar: "open",
      extra: { lades: maten, wanden: { achter: ids[0]!.achter, voor: ids[0]!.voorwand, links: ids[0]!.zij[0], rechts: ids[0]!.zij[1] } },
    }),
    vlak("lade.binnen", "lade", "binnen-kruis", { Lo: l.lengte - 2 * t, Wo: l.diepte - 2 * t, Ho: l.hoogte - t }, blokBinnen, "ladeBekleden", {
      randen: { boven: "verborgen", onder: "bodem" },
      zichtbaar: "open",
      // BV3, O-096-50 (V679): het lusje van lade i, voor de arm van het binnenvel op haar voorwand
      extra: { lades: maten.map((x, i) => ({ ...x, lengte: x.lengte - 2 * t, diepte: x.diepte - 2 * t, hoogte: x.hoogte - t, ...(lusjeTot?.[i] !== undefined && ids[i] ? { lusje: { tot: lusjeTot[i]!, voorwand: ids[i]!.voorwand } } : {}) })) },
    }),
    vlak("lade.front", "lade", "lade-front", { Lo: l.lengte, Wo: tf, Ho: l.hoogte }, blokFront, "ladeBekleden", {
      extra: { front: { lengte: l.lengte, hoogte: l.hoogte, tf, aantal: lades.length }, lades: maten },
    }),
  ];
}

/** H15.2: vrije delen: vrij.V1 …, standaard geen bekleding (BK3). */
export function vrijeVlakken(onderdelen: Record<string, Onderdeel> | undefined, blokken: Blok3D[]): Bekledingsvlak[] {
  const uit: Bekledingsvlak[] = [];
  for (const [id, o] of Object.entries(onderdelen ?? {})) {
    if (o.status !== "vrij") continue;
    const d = [o.lengte, o.dikte, o.breedte].sort((a, b) => b - a);
    void blokken;
    uit.push(
      vlak(`vrij.${id}`, "vrij", "vrij-plaat", { Lo: d[0]!, Wo: d[1]!, Ho: d[2]! }, [{ id, zijde: "buiten" }], "drogen", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: { plaat: { lengte: d[0]!, breedte: d[1]! } },
      }),
    );
  }
  return uit;
}

// ------------------------------------------------------------------ 3D: blokzijden van een vlak

const AS: Record<Zijde6, { as: 0 | 1 | 2; plus: boolean }> = {
  links: { as: 0, plus: false },
  rechts: { as: 0, plus: true },
  onder: { as: 1, plus: false },
  boven: { as: 1, plus: true },
  achter: { as: 2, plus: false },
  voor: { as: 2, plus: true },
};
const ZIJDE: Record<string, Zijde6> = { "0+": "rechts", "0-": "links", "1+": "boven", "1-": "onder", "2+": "voor", "2-": "achter" };
const zijdeVan = (as: number, plus: boolean): Zijde6 => ZIJDE[`${as}${plus ? "+" : "-"}`]!;

function dunste(b: Blok3D): 0 | 1 | 2 {
  const m = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]];
  return m.indexOf(Math.min(...m)) as 0 | 1 | 2;
}

/**
 * H15.1: welke zijden van welk blok dit vlak kleurt. Buiten: de zijde van de dikte-as die van het midden
 * van het vlak af ligt, met de randen op de omhulling en de bovenrand (omslag); binnen: de andere zijde.
 */
export function blokzijden(v: Bekledingsvlak, blokken: Blok3D[]): { id: string; zijde: Blokzijde["zijde"]; zijden: Zijde6[] }[] {
  const perId = new Map(blokken.map((b) => [b.id, b]));
  const leden = v.blokken.map((z) => perId.get(z.id)).filter((b): b is Blok3D => b !== undefined);
  if (leden.length === 0) return [];
  // H15.7, BZ1, BZ4: midden en randen per exemplaar (één bak, één lade), niet van het hele vlak
  const omPer = new Map<string, ReturnType<typeof omhulling>>();
  for (const sleutel of new Set(v.blokken.map((z) => z.exemplaar ?? ""))) {
    const groep = v.blokken.filter((z) => (z.exemplaar ?? "") === sleutel).map((z) => perId.get(z.id)).filter((b): b is Blok3D => b !== undefined);
    if (groep.length) omPer.set(sleutel, omhulling(groep));
  }
  const uit: { id: string; zijde: Blokzijde["zijde"]; zijden: Zijde6[] }[] = [];
  for (const z of v.blokken) {
    const b = perId.get(z.id);
    if (!b) continue;
    const refs = (z.ref ?? []).map((id) => perId.get(id)).filter((x): x is Blok3D => x !== undefined);
    const om = refs.length ? omhulling(refs) : omPer.get(z.exemplaar ?? "")!;
    const midden = [0, 1, 2].map((i) => (om.min[i]! + om.max[i]!) / 2);
    let zijden: Zijde6[];
    if (z.alleen) zijden = [...z.alleen];
    else {
      const d = dunste(b);
      const c = (b.min[d] + b.max[d]) / 2;
      const naarPlus = c >= midden[d]! - 1e-9;
      if (z.zijde === "binnen") zijden = [zijdeVan(d, !naarPlus)];
      else if (z.deel === "vlak") zijden = [zijdeVan(d, naarPlus)];
      else {
        zijden = z.deel === "randen" ? [] : [zijdeVan(d, naarPlus)];
        for (const [naam, { as, plus }] of Object.entries(AS) as [Zijde6, (typeof AS)[Zijde6]][]) {
          if (as === d || zijden.includes(naam)) continue;
          const rand = plus ? Math.abs(b.max[as] - om.max[as]!) < 1e-6 : Math.abs(b.min[as] - om.min[as]!) < 1e-6;
          // H3: de bovenrand van een wand krijgt de omslag
          if (rand || (naam === "boven" && d !== 1 && v.randen.boven === "omslag")) zijden.push(naam);
        }
      }
    }
    if (v.randen.onder === "verborgen") zijden = zijden.filter((x) => x !== "onder");
    // H15.3 (wand-3): een bovenrand onder K3 is verborgen
    if (v.randen.boven === "verborgen" && z.zijde === "buiten" && !z.alleen) zijden = zijden.filter((x) => x !== "boven");
    if (z.zonder) zijden = zijden.filter((x) => !z.zonder!.includes(x));
    if (zijden.length > 0) uit.push({ id: z.id, zijde: z.zijde, zijden });
  }
  return uit;
}

// ------------------------------------------------------------------ 0.4: polygoonvlakken (H19.4, BK4)

/** H19.4: een vlak van polygoondelen (stuk per stuk) met omslag per rand. Ho = 0: platte delen. */
export function polyVlak(
  id: string,
  groep: VlakGroep,
  delen: PolyDeel[],
  blokken: Blokzijde[],
  stap: string,
  opties: Omit<Opties, "extra"> = {},
): Bekledingsvlak {
  const xs = delen.flatMap((d) => d.punten.map((p) => p[0]));
  const ys = delen.flatMap((d) => d.punten.map((p) => p[1]));
  const maat = { Lo: Math.max(...xs) - Math.min(...xs), Wo: Math.max(...ys) - Math.min(...ys), Ho: 0 };
  return vlak(id, groep, "polygoon", maat, blokken, stap, { randen: { boven: "omslag", onder: "omslag" }, ...opties, extra: { polygonen: delen } });
}

/** H19.4: omslag per rand: `open` (10, K8) op de langste rand (de schuine zijde van een driehoek), anders `rest`. */
export function schuineRand(punten: [number, number][], open = 10, rest = 0): number[] {
  const l = punten.map((p, i) => Math.hypot(punten[(i + 1) % punten.length]![0] - p[0], punten[(i + 1) % punten.length]![1] - p[1]));
  const max = Math.max(...l);
  return l.map((x) => (x === max ? open : rest));
}

/** H19.4: omslag `open` op elke rand die niet langs een as loopt (de schuine randen), anders `rest`. */
export function schuineRanden(punten: [number, number][], open = 10, rest = 0): number[] {
  return punten.map((p, i) => {
    const q = punten[(i + 1) % punten.length]!;
    return Math.abs(q[0] - p[0]) > 1e-6 && Math.abs(q[1] - p[1]) > 1e-6 ? open : rest;
  });
}
