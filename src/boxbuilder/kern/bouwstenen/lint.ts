// H27.25 (bouwplan 0.9, ronde 0.9.2, versie 0.9.3): de bouwstenen lint (LI1, LI2) en geleider (GL1), en de klepstop
// (KT1–KT4) die het lint gebruikt. Zuivere functies, geen DOM; maten in mm, hoeken in graden.
import { rondKarton } from "../afronden";

/** LI1, V321: een lint is 8 breed en 0,3 dik; elk eind ligt 20 onder het papier (het lijmvlak). */
export const LINT = { breedte: 8, dikte: 0.3, lijm: 20 } as const;

/** LI2: het lusje van lint: 8 × 40, dubbel gevouwen tot 8 × 20; 10 steekt uit, 10 is gelijmd. */
export const LUSJE_LINT = { breedte: 8, lengte: 40, vrij: 10, lijm: 10 } as const;
/** Voorstel Q6 (H10): trekker van lint aan de voorrand van de klep, 10 breed, 15 verlijmd onder de klep + 25 vrij. */
export const TREKKER = { breedte: 10, lijm: 15, vrij: 25, lengte: 15 + 25 } as const;

/** GL1, V322: een geleider is ten minste 5 breed (het lijmvlak langs de wand). */
export const GELEIDER = { breedte: 5 } as const;

/** GL1: de sleuf is de beklede dikte van de plaat die erin glijdt + 0,5: dikte + 2p + 0,5. */
export const sleufWijdte = (dikte: number, p: number): number => dikte + 2 * p + 0.5;

/** LI1: de lengte van een lint met vrije lengte L: L + 2 × 20. */
export const lintLengte = (L: number): number => L + 2 * LINT.lijm;

/** KT2, V318: de openingshoek α ligt van 90° tot en met 120°; standaard 100°. */
export const KLEPSTOP = { min: 90, max: 120, standaard: 100, a: 30, rand: 20, lus: 5, breed: 150 } as const;

/**
 * KT2, V316: de afstand tussen het punt op de klep (a van de as) en het punt op de zijkant (b onder en c vóór de as)
 * bij de hoek α: √(a² + b² + c² − 2ac·cos α + 2ab·sin α).
 */
export function lintAfstand(a: number, b: number, c: number, graden: number): number {
  const r = (graden * Math.PI) / 180;
  return Math.sqrt(a * a + b * b + c * c - 2 * a * c * Math.cos(r) + 2 * a * b * Math.sin(r));
}

/** KT2, H1.1: de vrije lengte L van het lint voor de hoek α, naar beneden op 0,5 (de klep gaat niet voorbij α). */
export const klepstopLengte = (a: number, b: number, c: number, graden: number): number => rondKarton(lintAfstand(a, b, c, graden), "in");

/**
 * KT2, KT4 (V316): de hoek waarop een lint van vrije lengte L spant. De afstand groeit van 0° tot 180° − atan(b ÷ c);
 * daartussen zoekt de app de hoek (bisectie, 60 stappen: exact op 1e-15°).
 */
export function klepstopHoek(a: number, b: number, c: number, L: number): number {
  let lo = 0;
  let hi = 180 - (Math.atan2(b, c) * 180) / Math.PI;
  if (lintAfstand(a, b, c, hi) <= L) return hi;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (lintAfstand(a, b, c, m) < L) lo = m;
    else hi = m;
  }
  return lo;
}

/** KT1: standaard 2 linten bij een klep breder dan 150 (langs het scharnier), anders 1. */
export const standaardLinten = (breedte: number): 1 | 2 => (breedte > KLEPSTOP.breed + 1e-9 ? 2 : 1);

/**
 * KT2, V317: de punten van het lint: a = 30, ten hoogste de diepte van de klep haaks op de as − 20; b ook ten hoogste de
 * hoogte van het vlak onder de as − 20; c = a (V316).
 */
export function klepstopPunten(diepte: number, vlak: number): { a: number; b: number; c: number } {
  const a = Math.max(0, Math.min(KLEPSTOP.a, diepte - KLEPSTOP.rand));
  const b = Math.max(0, Math.min(a, vlak - KLEPSTOP.rand));
  return { a, b, c: a };
}

/**
 * KT2, KT4, V318: de klepstop van een klep. `vrij` = de hoek tot waar de klep zonder stop draait (KP7, KP8, V311).
 * De hoek: gekozen, of standaard 100° en ten hoogste de vrije hoek (naar beneden op 1°). `teVeel`: de gekozen hoek ligt
 * boven de vrije hoek (de weigering `klepstopHoek`); de app rekent dan met de vrije hoek.
 */
export interface KlepstopMaat {
  hoek: number;
  a: number;
  b: number;
  c: number;
  /** KT2: de vrije lengte (naar beneden op 0,5). */
  L: number;
  /** LI1: de lengte van het lint (L + 2 × 20). */
  lengte: number;
  /** KT2, KT4: de hoek waarop het lint spant. */
  stopt: number;
  /** KT3, V319: de lus hangt (L + b) ÷ 2 onder de as. */
  lus: number;
  teVeel: boolean;
}

export function klepstopMaat(keuze: number | undefined, vrij: number, diepte: number, vlak: number): KlepstopMaat {
  const standaard = Math.min(KLEPSTOP.standaard, Math.floor(vrij + 1e-9));
  const teVeel = keuze !== undefined && keuze > vrij + 1e-9;
  const hoek = keuze === undefined ? standaard : Math.min(keuze, vrij);
  const { a, b, c } = klepstopPunten(diepte, vlak);
  const L = klepstopLengte(a, b, c, hoek);
  return { hoek, a, b, c, L, lengte: lintLengte(L), stopt: klepstopHoek(a, b, c, L), lus: (L + b) / 2, teVeel };
}
