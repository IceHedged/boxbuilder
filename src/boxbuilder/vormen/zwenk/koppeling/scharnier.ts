// H27, 27.35 KL4, SA3, VG1, 7.9 (0.9.12, fase F): de koppeling scharnier: een schaal van de kap draait om de onderste
// buitenribbe van haar lange wand (H18.3, M5), met een losse strook linnen die 10 op elke plaat ligt (H10, BB8). Zuivere
// functies, zonder het ontwerp, geen DOM. Alle maten in mm, de hoeken in graden tenzij anders gezegd.
//
// De assen zijn die van het geheel: x langs de lengte, y omhoog, z langs de breedte (+z = voor).
import { polyVlak, type Bekledingsvlak } from "../../../kern/bekleding/vlakken";
import { rechthoekDeel } from "../../../kern/bekleding/schuin";
import type { Blok3D, Scharnier } from "../../../kern/ruimte";
import { STROOK_PER_KANT } from "../../../kern/scharnieren";

/**
 * SA3, FA34 (voorlopig): een open schaal gaat ten minste 90° open, en ten hoogste 165°: staat de rand hoger dan de schaal hoog is, dan raakt zij de
 * tafel niet, en voorbij 165° komt haar wand tegen de koppen van de splitpennen op de wand van de doos.
 */
export const SCHARNIER_HOEK = { min: 90, max: 165 } as const;

/**
 * SA3, 7.9: de open hoek tot de schaal op de tafel rust. `hoogte`: de schaal van de ribbe tot haar bovenkant; `vrij`: zo hoog ligt de ribbe
 * boven de tafel (de doos, de romp eronder en de voetjes samen). De bovenste buitenribbe van de lange wand raakt de tafel het
 * eerst: hoogte × cos(hoek) = −vrij. Voorbeeld: hoogte 95 en vrij 62,2: 130,9°. `uitsteek`: andere punten die ook boven de tafel blijven (het
 * handvat): zo ver naar binnen vanaf de buitenkant van de lange wand, en zo hoog boven de ribbe.
 */
export function openHoek(hoogte: number, vrij: number, uitsteek: readonly (readonly [number, number])[] = []): number {
  const graden = [[0, hoogte] as const, ...uitsteek].map(([a, b]) => {
    const r = Math.hypot(a, b);
    return r <= vrij ? 180 : ((Math.atan2(a, b) + Math.acos(-vrij / r)) * 180) / Math.PI;
  });
  return Math.min(SCHARNIER_HOEK.max, ...graden);
}

/** KL4, VG1: het scharnier van één schaal: zij opent in de eerste fase. `kant`: 1 = voor (+z), −1 = achter. */
export const schaalScharnier = (id: string, blokken: string[], kant: 1 | -1, y: number, z: number, graden: number): Scharnier => ({ id, blokken, punt: [0, y, kant * z], as: [kant, 0, 0], hoek: (graden * Math.PI) / 180, volgorde: 1, fase: 1 });

/** De wand van de ouder onder de schaal aan deze kant: de buitenste plaat van haar bak die tot de rand komt (een wand met een opening: haar langste stuk). */
export function wandOnder(blokken: readonly Blok3D[], kant: 1 | -1): string | undefined {
  const lang = (b: Blok3D) => b.max[0] - b.min[0];
  const wanden = blokken.filter((b) => b.groep === "bak" && b.materiaal === "karton" && lang(b) > b.max[2] - b.min[2]);
  const buiten = Math.max(0, ...wanden.map((b) => (kant > 0 ? b.max[2] : -b.min[2])));
  const rand = Math.max(0, ...wanden.map((b) => b.max[1]));
  return wanden.filter((b) => (kant > 0 ? b.max[2] : -b.min[2]) > buiten - 1e-6 && b.max[1] > rand - 1e-6).sort((a, b) => lang(b) - lang(a))[0]?.id;
}

/**
 * SA3, H10, BB8 (H18.3): de losse stroken linnen: per schaal één, buiten over de naad tussen de wand van de ouder en de lange wand: de
 * lengte van de wand − 4, en 10 op elke plaat (er is geen spleet: de wanden staan op elkaar). `platen`: per schaal haar lange wand en
 * de wand eronder, in de volgorde van de scharnieren. Binnen is geen strook: de as ligt buiten, daar gaat de naad open.
 */
export function scharnierVlak(lengte: number, platen: [string, string][]): Bekledingsvlak {
  const v = polyVlak("scharnier", "kast", [rechthoekDeel("scharnier", lengte - 4, 2 * STROOK_PER_KANT, [0, 0, 0, 0], platen.length)], [], "scharnierMaken");
  return { ...v, extra: { ...v.extra, strookPlaten: platen } };
}
