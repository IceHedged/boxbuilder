// H27, MR20: een lus van band steekt 25 mm boven de rand van haar bak. In een dichte doos ligt zij plat: het deel met
// lijm blijft op de wand, het vrije deel ligt over de rand naar binnen.
// Bouwplan 0.8.6, B6 (O9): eerst alleen in de 3D-weergave (`drie-d/lus.ts`).
// 27.33, HZ4 (0.9.7, stap C1; V659, V683, antwoord 8a): de functie staat in de kern; 3D en de handleiding gebruiken dezelfde.
// De handleiding legt de lussen plat in elk beeld dat de doos dicht toont: "Klaar: de doos dicht", "Deksel passen", het
// voorblad en de locator, ook bij de basis toren (V37 in 27.19, O-096-38, PH-095-18). Zuiver, geen DOM.
import type { Blok3D, Vec3 } from "../ruimte";
import { GROEP_LUS, LUS } from "./module/gedeeld";

/** MR20: de dikte van de platte lus: dubbel band, 2 × 0,3 = 0,6 (binnen de 1,0 van MS3). */
export const LUS_PLAT_DIKTE = 0.6;

/** HZ4: de id's van de twee blokken van een platte lus: het deel met lijm en het vrije deel. */
const VAST = ":vast";
const PLAT = ":plat";

/**
 * De lus `lus` op de wand `wand`, plat: twee blokken. "vast": het deel met lijm (tot de rand); "plat": het vrije deel,
 * liggend op de rand, van de binnenkant van de wand LUS.vrij naar binnen. Beide volgen de wand (`volgt`).
 */
export function lusPlat(lus: Blok3D, wand: Blok3D): Blok3D[] {
  const rand = wand.max[1];
  // de dunne as van de lus (dwars op de wand) en de richting naar binnen (van de wand naar de lus)
  const dik = [0, 2].reduce((a, i) => (lus.max[i]! - lus.min[i]! < lus.max[a]! - lus.min[a]! ? i : a), 0);
  const wandMidden = (wand.min[dik]! + wand.max[dik]!) / 2;
  const lusMidden = (lus.min[dik]! + lus.max[dik]!) / 2;
  const binnen = lusMidden >= wandMidden ? 1 : -1;
  const vlak = binnen > 0 ? Math.max(lus.min[dik]!, lus.max[dik]!) : Math.min(lus.min[dik]!, lus.max[dik]!);
  const vastMax: Vec3 = [...lus.max];
  vastMax[1] = rand;
  const platMin: Vec3 = [...lus.min];
  const platMax: Vec3 = [...lus.max];
  platMin[1] = rand;
  // MR20 (V659): 0,6 dik
  platMax[1] = rand + LUS_PLAT_DIKTE;
  platMin[dik] = Math.min(vlak, vlak + binnen * LUS.vrij);
  platMax[dik] = Math.max(vlak, vlak + binnen * LUS.vrij);
  const volgt = lus.volgt ?? wand.id;
  return [
    { ...lus, id: `${lus.id}${VAST}`, max: vastMax, volgt },
    { ...lus, id: `${lus.id}${PLAT}`, min: platMin, max: platMax, volgt },
  ];
}

/** HZ4: het id van de staande lus bij een blok van een platte lus ("lus.B1:plat" → "lus.B1"); een ander id blijft gelijk. */
export function lusBron(id: string): string {
  return id.endsWith(VAST) ? id.slice(0, -VAST.length) : id.endsWith(PLAT) ? id.slice(0, -PLAT.length) : id;
}

/**
 * 27.33, HZ4 (MR20; V659): de blokken van een dichte doos met elke lus van band plat. Elke staande lus (`GROEP_LUS`)
 * waarvan de wand (`volgt`) in `blokken` of in `alle` staat, wordt de twee blokken van `lusPlat`, op haar plaats in de
 * lijst. Een lus zonder wand, of een lus of wand die gedraaid is (`vorm`: een open stand), blijft staan. Zonder lussen:
 * dezelfde lijst (G22).
 */
export function lussenPlat(blokken: Blok3D[], alle: readonly Blok3D[] = blokken): Blok3D[] {
  if (!blokken.some((b) => b.groep === GROEP_LUS)) return blokken;
  const perId = new Map([...alle, ...blokken].map((b) => [b.id, b]));
  return blokken.flatMap((b) => {
    if (b.groep !== GROEP_LUS || b.vorm || b.id !== lusBron(b.id)) return [b];
    const wand = b.volgt ? perId.get(b.volgt) : undefined;
    return wand && !wand.vorm ? lusPlat(b, wand) : [b];
  });
}
