// Bouwplan 0.8.6, B6 (O9): een lus van band (H27, MR20) steekt 25 mm boven de rand van haar bak. In een dichte doos
// ligt zij plat: het deel met lijm blijft op de wand, het vrije deel ligt over de rand naar binnen. Alleen de
// 3D-weergave; de kern en de handleiding veranderen niet (G1). Zuiver, zonder renderer.
import { LUS } from "../kern/modulair/modules";
import type { Blok3D, Vec3 } from "../kern/ruimte";

/** De dikte van de platte lus (zoals de staande lus in de kern). */
const DIKTE = 0.3;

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
  platMax[1] = rand + DIKTE;
  platMin[dik] = Math.min(vlak, vlak + binnen * LUS.vrij);
  platMax[dik] = Math.max(vlak, vlak + binnen * LUS.vrij);
  const volgt = lus.volgt ?? wand.id;
  return [
    { ...lus, id: `${lus.id}:vast`, max: vastMax, volgt },
    { ...lus, id: `${lus.id}:plat`, min: platMin, max: platMax, volgt },
  ];
}
