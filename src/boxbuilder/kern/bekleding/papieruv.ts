// H26 (plan 0.8.2, E3 en E4): het papier uit de bibliotheek op het 3D-model. Zuiver: geen three, geen DOM.
// PR2: ware maat, 1 mm op het model = 1 mm op het papier, in beide richtingen gelijk (nooit rek).
// PR3: rechtop: "boven" = de wereldrichting omhoog (+y) op het vlak; een liggend vlak: naar achter (−z).
// PR4: doorlopend patroon: UV = wereldmaten (gesloten stand) langs "rechts" en "boven", midden van de scan op het midden
// van het bekledingsvlak. PO1, PO2: een draai van 0, 90, 180 of 270° om dat midden.
import type { Vec3 } from "../ruimte";

export type Draai = 0 | 90 | 180 | 270;
export const DRAAIEN: readonly Draai[] = [0, 90, 180, 270];

/** PO1: een draai op 0, 90, 180 of 270 (stappen van 90°, B3). */
export function normaliseerDraai(graden: number): Draai {
  const d = ((Math.round(graden / 90) * 90) % 360 + 360) % 360;
  return d as Draai;
}

const punt = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kruis = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const eenheid = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const projectie = (r: Vec3, n: Vec3): Vec3 => {
  const d = punt(r, n);
  return [r[0] - d * n[0], r[1] - d * n[1], r[2] - d * n[2]];
};

/** PR3, PO2: de richtingen "rechts" en "boven" van het beeld op een vlak met deze buitennormaal. */
export function papierAssen(normaal: Vec3, draai: Draai = 0): { rechts: Vec3; boven: Vec3 } {
  const n = eenheid(normaal);
  let b = projectie([0, 1, 0], n);
  // PR3: een liggend vlak (bodem, deksel, dak): "boven" = naar achter
  if (Math.hypot(...b) < 0.1) b = projectie([0, 0, -1], n);
  const boven = eenheid(b);
  // PR3: rechts = boven × normaal: van buiten gezien niet gespiegeld
  const rechts = eenheid(kruis(boven, n));
  // PO2: draai met de klok mee (van buiten gezien) om het midden
  const h = (draai * Math.PI) / 180;
  const c = Math.round(Math.cos(h));
  const s = Math.round(Math.sin(h));
  return {
    boven: [c * boven[0] + s * rechts[0], c * boven[1] + s * rechts[1], c * boven[2] + s * rechts[2]],
    rechts: [c * rechts[0] - s * boven[0], c * rechts[1] - s * boven[1], c * rechts[2] - s * boven[2]],
  };
}

/** PR2, PR4: UV van één punt (wereld, gesloten stand); 0,5 = het midden van de scan. */
export function uvVanPunt(p: Vec3, assen: { rechts: Vec3; boven: Vec3 }, midden: Vec3, vel: { breedte: number; hoogte: number }): [number, number] {
  const d: Vec3 = [p[0] - midden[0], p[1] - midden[1], p[2] - midden[2]];
  return [punt(d, assen.rechts) / vel.breedte + 0.5, punt(d, assen.boven) / vel.hoogte + 0.5];
}

/** PR10: UV's van een zijvlak (hoekpunten en buitennormaal) met het midden van zijn bekledingsvlak. */
export function papierUv(zijvlak: { punten: Vec3[]; normaal: Vec3 }, vlakMidden: Vec3, papier: { breedte: number; hoogte: number }, draai: Draai = 0): [number, number][] {
  const assen = papierAssen(zijvlak.normaal, draai);
  return zijvlak.punten.map((p) => uvVanPunt(p, assen, vlakMidden, papier));
}

/** PR4: het midden van een bekledingsvlak = het midden van de omvattende doos van al zijn zijvlakken. */
export function vlakMidden(zijvlakken: { punten: Vec3[] }[]): Vec3 {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const f of zijvlakken)
    for (const p of f.punten)
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i]!, p[i]!);
        max[i] = Math.max(max[i]!, p[i]!);
      }
  if (!Number.isFinite(min[0])) return [0, 0, 0];
  return [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
}
