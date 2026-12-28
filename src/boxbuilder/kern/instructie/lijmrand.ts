// PH-10 (0.9.7, stap F; vraag 10 ii; V903; W17): lijm op een rand die in het beeld niet te zien is. Het symbool "lijm" staat in
// het beeld, maar de arcering ligt achter een plaat of aan de kant die van de lezer af ligt. Zo'n lijmstrook krijgt een gestreepte
// omtrek in de kleur van de lijm. Geen DOM; geen maat verandert.
import { projecteer, vlakkenVan } from "../zicht";
import type { Vec3 } from "../ruimte";
import type { Beeld } from "./handeling";
import { diepteFunctie, inCamera, normaalVan, veelhoekenVan, zichtbaarVanKijker, type Veelhoek } from "./raster";

/** Vanaf zoveel arcering op papier (mm², samen) is te zien waar de lijm komt: een streep van 1 mm over 16 mm. */
export const LIJM_TE_ZIEN = 16;
/** Een lijmvlak dat voor minder dan dit deel te zien is, is een rand die je niet ziet. */
const VERBORGEN = 0.25;
/** Een lijmvlak kleiner dan dit op papier (mm²) krijgt geen omtrek: hij zou een punt zijn. */
const KLEINST = 1;
const RASTER = 16;
/** Wereld-mm: een vlak dat hierbinnen op het lijmvlak ligt, dekt het niet af. */
const OP = 0.15;

type P2 = { x: number; y: number };
const oppervlak = (p: P2[]): number => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a.x * b.y - b.x * a.y; }, 0)) / 2;
const binnen = (p: P2[], x: number, y: number): boolean => {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = [p[i]!, p[j]!];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) r = !r;
  }
  return r;
};

/** De punten (wereld) van een lijmvlak: de strook zelf, of het hele zijvlak. */
export function lijmPunten(b: Pick<Beeld, "delen">, l: Beeld["lijm"][number]): Vec3[] | undefined {
  if (l.punten) return l.punten;
  const d = b.delen.find((x) => x.blok.id === l.blok);
  return d && vlakkenVan(d.blok).find((v) => v.index === l.index)?.punten;
}

/** PH-10 (V903): zet `verborgen` op elke lijmstrook die in dit beeld (zijn camera en schaal) niet te zien is. */
export function merkVerborgenLijm(b: Beeld): void {
  // (een strook met `omtrekLijm` heeft al haar contour, ook achter een wand: V781)
  if (!b.lijm.length || !b.schaal || b.omtrekLijm) return;
  const alle = veelhoekenVan(b).map((v) => ({ v, k: inCamera(v, b.camera) }));
  const voor = alle
    .filter((x) => !x.v.geest && zichtbaarVanKijker(x.k))
    .map((x) => {
      const p = x.k.punten.map(projecteer);
      return { id: x.v.id, vast: x.v.vastOp, p, d: diepteFunctie(x.k), x0: Math.min(...p.map((q) => q.x)), x1: Math.max(...p.map((q) => q.x)), y0: Math.min(...p.map((q) => q.y)), y1: Math.max(...p.map((q) => q.y)) };
    });
  /** Het oppervlak op papier (mm²) en het deel dat te zien is. */
  const zicht = (k: Veelhoek, zelf: string): { mm2: number; deel: number } => {
    const q = k.punten.map(projecteer);
    const mm2 = oppervlak(q) * b.schaal! ** 2;
    if (!zichtbaarVanKijker(k)) return { mm2, deel: 0 };
    const [x0, x1, y0, y1] = [Math.min(...q.map((p) => p.x)), Math.max(...q.map((p) => p.x)), Math.min(...q.map((p) => p.y)), Math.max(...q.map((p) => p.y))];
    const ervoor = voor.filter((v) => v.id !== zelf && v.vast !== zelf && v.x0 < x1 && v.x1 > x0 && v.y0 < y1 && v.y1 > y0);
    const d = diepteFunctie(k);
    let [n, vrij] = [0, 0];
    for (let i = 0; i < RASTER; i++)
      for (let j = 0; j < RASTER; j++) {
        const [x, y] = [x0 + ((x1 - x0) * (i + 0.5)) / RASTER, y0 + ((y1 - y0) * (j + 0.5)) / RASTER];
        if (!binnen(q, x, y)) continue;
        n++;
        const z = d(x, y) + OP;
        if (!ervoor.some((v) => x > v.x0 && x < v.x1 && y > v.y0 && y < v.y1 && binnen(v.p, x, y) && v.d(x, y) > z)) vrij++;
      }
    return { mm2, deel: n ? vrij / n : 0 };
  };
  let samen = 0;
  for (const p of b.papier) if (p.lijm && !p.geest) for (const x of alle) if (x.v.id === `papier:${p.id}`) { const z = zicht(x.k, x.v.id); samen += z.mm2 * z.deel; }
  if (samen > LIJM_TE_ZIEN) return;
  const weg: Beeld["lijm"] = [];
  for (const l of b.lijm) {
    const id = `${l.blok}#${l.index}`;
    const punten = lijmPunten(b, l);
    if (!punten) continue;
    const normaal = alle.find((x) => x.v.id === id)?.v.normaal ?? normaalVan(punten);
    const z = zicht(inCamera({ id, deel: l.blok, punten, normaal }, b.camera), id);
    samen += z.mm2 * z.deel;
    if (samen > LIJM_TE_ZIEN) return;
    if (z.deel < VERBORGEN && z.mm2 >= KLEINST) weg.push(l);
  }
  for (const l of weg) l.verborgen = true;
}
