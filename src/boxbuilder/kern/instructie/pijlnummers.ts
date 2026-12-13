// HS28 (bouwplan 0.8.8, blinde lezer B-9; K8, V211): volgorde bij meer pijlen. Komen twee delen van een vel die in
// één beeld vouwen over elkaar, dan gaat het deel dat onder ligt eerst; hun pijlen krijgen een nummer (1, 2, …).
// Pijlen zonder volgorde hebben geen nummer. Het papier van een beeld ligt in de volgorde van de lijst op elkaar (een
// later vel ligt boven, zoals de tekening het legt: `veelhoekenVan`, lift per index). Geen DOM.
import type { Vec3 } from "../ruimte";
import type { Beeld } from "./handeling";
import { dot, eenheid, midden } from "./geometrie";

/** Van een pijl (vouwboog) het paneel waar hij eindigt: het actiepapier waarvan het midden het eind van de pijl is. */
export function paneelVanPijl(b: Pick<Beeld, "papier">, naar: Vec3): number | undefined {
  let best: number | undefined;
  let d = 1;
  b.papier.forEach((p, i) => {
    if (!p.actie || p.geest || p.punten.length < 3) return;
    const m = midden(p.punten);
    const a = Math.hypot(m[0] - naar[0], m[1] - naar[1], m[2] - naar[2]);
    if (a < d) [best, d] = [i, a];
  });
  return best;
}

function normaal(p: Vec3[]): Vec3 {
  let n: Vec3 = [0, 0, 0];
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const c = p[(i + 1) % p.length]!;
    n = [n[0] + (a[1] - c[1]) * (a[2] + c[2]), n[1] + (a[2] - c[2]) * (a[0] + c[0]), n[2] + (a[0] - c[0]) * (a[1] + c[1])];
  }
  return eenheid(n);
}

function binnen(p: [number, number][], x: number, y: number): boolean {
  let in_ = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[i]!;
    const [bx, by] = p[j]!;
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) in_ = !in_;
  }
  return in_;
}

/**
 * Liggen twee vlakke stukken papier over elkaar: in één vlak (≤ 0,5 mm) en met ten minste 1 mm² samen? (Een gedeelde
 * rand telt niet: de monsterpunten liggen binnen de vakjes.)
 */
export function overElkaar(a: Vec3[], c: Vec3[]): boolean {
  const n = normaal(a);
  const m = normaal(c);
  if (Math.abs(dot(n, m)) < 0.999) return false;
  if (Math.abs(dot(n, a[0]!) - dot(n, c[0]!)) > 0.5) return false;
  const hulp: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = eenheid([hulp[1] * n[2] - hulp[2] * n[1], hulp[2] * n[0] - hulp[0] * n[2], hulp[0] * n[1] - hulp[1] * n[0]]);
  const e2: Vec3 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  const plat = (q: Vec3): [number, number] => [dot(q, e1), dot(q, e2)];
  const A = a.map(plat);
  const C = c.map(plat);
  const x0 = Math.max(Math.min(...A.map((q) => q[0])), Math.min(...C.map((q) => q[0])));
  const x1 = Math.min(Math.max(...A.map((q) => q[0])), Math.max(...C.map((q) => q[0])));
  const y0 = Math.max(Math.min(...A.map((q) => q[1])), Math.min(...C.map((q) => q[1])));
  const y1 = Math.min(Math.max(...A.map((q) => q[1])), Math.max(...C.map((q) => q[1])));
  if (x1 - x0 < 0.5 || y1 - y0 < 0.5) return false;
  const N = 24;
  let samen = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = x0 + ((i + 0.5) / N) * (x1 - x0);
    const y = y0 + ((j + 0.5) / N) * (y1 - y0);
    if (binnen(A, x, y) && binnen(C, x, y)) samen++;
  }
  return (samen / (N * N)) * (x1 - x0) * (y1 - y0) >= 1;
}

/**
 * HS28: de pijlen van een beeld met een volgorde, in die volgorde (de indexen in `b.pijlen`). Een vouwboog hoort bij
 * het paneel waar hij eindigt; twee panelen met een pijl die over elkaar komen, hebben een volgorde: het paneel dat
 * onder ligt (eerder in de lijst van het papier) eerst. Minder dan twee: geen volgorde.
 */
export function pijlVolgorde(b: Pick<Beeld, "pijlen" | "papier">): number[] {
  const bij = b.pijlen.map((p) => (p.soort === "boog" ? paneelVanPijl(b, p.naar) : undefined));
  const mee = new Set<number>();
  for (let i = 0; i < bij.length; i++) for (let j = i + 1; j < bij.length; j++) {
    const [pi, pj] = [bij[i], bij[j]];
    if (pi === undefined || pj === undefined || pi === pj) continue;
    if (overElkaar(b.papier[pi]!.punten, b.papier[pj]!.punten)) mee.add(i).add(j);
  }
  if (mee.size < 2) return [];
  return [...mee].sort((i, j) => bij[i]! - bij[j]! || i - j);
}

/** HS28: zet de nummers op de pijlen van een beeld (1, 2, …); een pijl zonder volgorde heeft geen nummer. */
export function nummerPijlen(b: Pick<Beeld, "pijlen" | "papier">): void {
  const volgorde = pijlVolgorde(b);
  volgorde.forEach((i, n) => (b.pijlen[i] = { ...b.pijlen[i]!, nummer: n + 1 }));
}
