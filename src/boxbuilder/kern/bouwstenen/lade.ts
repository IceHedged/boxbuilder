// H11.5: bouwsteen lade (O3, O4, O5).
import { rondKarton } from "../afronden";
import { karton, type Karton } from "./karton";

export interface LadeInvoer {
  /** Vak (karton) B × H × D, bekleed met p. */
  B: number;
  H: number;
  D: number;
  t: number;
  p: number;
  /** Ladespeling, totaal per richting. */
  sl: number;
  /** Dikte frontplaat (0 = geen). */
  tf: number;
  /** Terugligging van de front. */
  r: number;
  /** H11.5: de ruimte achter de lade (de stopstrook, A10); ontbreekt = 1. MG22, V150 (bouwplan 0.8.7): met een ladevanger 0,1. */
  stop?: number;
}

export interface Lade {
  lengte: number;
  hoogte: number;
  diepte: number;
  bodem: Karton;
  voorAchter: Karton;
  zij: Karton;
  front?: Karton;
  /** LT1: elke lade heeft een lusje in het midden van het front, op 0,5 × fronthoogte (vanaf de onderkant). */
  lusje: { breedte: number; vrij: number; lengte: number; hoogte: number };
}

export function bouwLade(l: LadeInvoer): Lade {
  const { t, p } = l;
  // H11.5: lade buiten = vak − 2p − sl − 2p, naar beneden (de lade past ín het vak)
  const lengte = rondKarton(l.B - 2 * p - l.sl - 2 * p, "in");
  const hoogte = rondKarton(l.H - 2 * p - l.sl - 2 * p, "in");
  // H11.5: diepte = D − p − 1 − tf − 3p − r, naar beneden; de 1 mm vult een stopstrook (A10)
  // MG22, V150: met een ladevanger vervalt de stopstrook: 0,1 in plaat van 1 (de tussenlaag wordt 0,5 tot 1,0)
  const diepte = rondKarton(l.D - p - (l.stop ?? 1) - l.tf - 3 * p - l.r, "in");
  // H11.5: bodem (L − 2t) × (D − 2t); voor/achter L × H, 2×; zij (D − 2t) × H, 2×; front L × H
  return {
    lengte,
    hoogte,
    diepte,
    bodem: karton(lengte - 2 * t, diepte - 2 * t, "in", 1),
    voorAchter: karton(lengte, hoogte, "in", 2),
    zij: karton(diepte - 2 * t, hoogte, "in", 2),
    ...(l.tf > 0 ? { front: karton(lengte, hoogte, "in", 1) } : {}),
    // LT1, LT5: lusje 6 breed, 25 vrij; lengte 2 × 25 + 2 × 15
    lusje: { breedte: LUSJE.breedte, vrij: LUSJE.vrij, lengte: 2 * LUSJE.vrij + 2 * LUSJE.lijm, hoogte: hoogte / 2 },
  };
}

/** LT1, LT5: lusje van linnen of lint: breedte 6, vrije lengte 25, aan elke kant 15 binnen verlijmd. */
export const LUSJE = { breedte: 6, vrij: 25, lijm: 15 } as const;
/** LT3, M2: dikte van het lusje = 2l (dubbel linnen, l = 0,3). */
export const DIKTE_LUSJE = 0.6;
/**
 * LO1 (0.9.6, stap F; V623): zo ver ligt het front van een lade met een lusje terug van de voorrand van een romp van de
 * ladetoren: de dikte van het lusje, naar boven op 0,5 (0,6 → 1). Het lusje past dan in de opening van zijn eigen romp en
 * de dichte rompen sluiten tegen elkaar. Alleen de ladetoren (de tabel BASIS, `lusjeTerug`); elke andere lade: 0 (G22).
 */
export const LUSJE_TERUG = rondKarton(DIKTE_LUSJE, "om");

/** LO1, V623: het korte lusje van een lade in de ladetoren (`kortLusje`); alle maten in mm. */
export interface LusjeMaat {
  /** De lengte van het band in de stuklijst. */
  lengte: number;
  /** Zo ver hangt het dubbele lusje buiten de snede. */
  buiten: number;
  /** De lijmeinden aan de binnenkant van het front: boven en onder de snede. */
  boven: number;
  onder: number;
  /** De snede: vanaf de onderrand van de buitenste plaat (het front, of de frontplaat erop). */
  hoogte: number;
}

/**
 * BV3, O-096-50 (0.9.7, stap C1; V662, V679): zo hoog boven de ladebodem (van binnen gemeten) ligt het bovenste eind van het
 * lusje op de binnenkant van de voorwand: de snede op de halve hoogte (LT1) + 15 (BV3), min de bodem t. Met een kort lusje
 * (V623): zijn eigen snede en zijn eigen lijmeind boven.
 */
export function lusjeEindBoven(lade: { hoogte: number }, t: number, kort?: Pick<LusjeMaat, "hoogte" | "boven">): number {
  return (kort ? kort.hoogte + kort.boven : lade.hoogte / 2 + LUSJE.lijm) - t;
}

/** LO1, V623: het lusje steekt ten minste ongeveer 8 uit (om vast te pakken) en eindigt 1 boven de onderrand van zijn front. */
export const LUSJE_KORT = { pak: 8, rand: 1 } as const;

/**
 * LO1 (0.9.6, stap F; V623, voorlopig): het lusje van een lade in de ladetoren hangt dicht plat voor zijn EIGEN front en komt
 * niet voor een ladeplank, de bodem of de lade eronder: daar is dicht 0 tot 0,5 ruimte (V623). De snede zit op de halve
 * hoogte (LT1), of hoger als het lusje dan korter dan 8 wordt. Buiten: ten hoogste de hoogte van de snede − 1, nooit langer
 * dan het lusje van LT5. De lijmeinden zijn ten hoogste 15 (BV3), tot de bovenrand van het front en tot de ladebodem, naar
 * beneden op 0,5 (met een frontplaat ligt het binnenpapier er dan al: p minder). De lengte = 2 × buiten + 2 × de dikte van
 * het front (met papier, en de frontplaat) + de lijmeinden, naar beneden op 0,5. `front`: per exemplaar de hoogte van het front en, met een frontplaat, haar hoogte, haar dikte en hoe ver
 * haar onderrand boven die van het front ligt (negatief: eronder); bij meer exemplaren telt overal het kleinste.
 */
export function kortLusje(front: readonly { hoogte: number; plaat?: { hoogte: number; dikte: number; onder: number } }[], t: number, p: number): LusjeMaat {
  const klein = (f: (x: (typeof front)[number]) => number) => Math.min(...front.map(f));
  const hoogte = Math.max(klein((x) => (x.plaat ?? x).hoogte) / 2, LUSJE_KORT.pak + LUSJE_KORT.rand);
  // de snede vanaf de onderrand van het front van de lade (de gleuf loopt recht door de frontplaat en het front)
  const opFront = (x: (typeof front)[number]) => hoogte + (x.plaat?.onder ?? 0);
  const boven = rondKarton(Math.min(LUSJE.lijm, klein((x) => x.hoogte - opFront(x))), "in");
  const onder = rondKarton(Math.min(LUSJE.lijm, klein((x) => opFront(x) - t - (x.plaat ? p : 0))), "in");
  const dik = Math.max(...front.map((x) => t + 2 * p + (x.plaat ? x.plaat.dikte + 2 * p : 0)));
  // LT5: 2 × 25 + 2 × 15 = 80: zo ver steekt dat lusje echt uit
  const lang = (2 * LUSJE.vrij - 2 * dik) / 2;
  const lengte = rondKarton(2 * Math.min(hoogte - LUSJE_KORT.rand, lang) + 2 * dik + boven + onder, "in");
  return { lengte, buiten: Math.round(((lengte - boven - onder) / 2 - dik) * 1000) / 1000, boven, onder, hoogte };
}
