// H25.15: kleine zuivere meetkunde voor de export voor de Cricut. Eigen functies (CI7): de export wijzigt niets in de kern.
import { TOL, type Lijn, type Punt } from "./soorten";

export const gelijk = (a: Punt, b: Punt, tol = TOL): boolean => Math.abs(a.x - b.x) <= tol && Math.abs(a.y - b.y) <= tol;
export const afstand = (a: Punt, b: Punt): number => Math.hypot(a.x - b.x, a.y - b.y);
/** Het kruisproduct (b − a) × (c − a): 0 als de drie punten op één rechte liggen. */
export const kruis = (a: Punt, b: Punt, c: Punt): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

/** Het oppervlak van een gesloten veelhoek (altijd positief). */
export function oppervlak(c: readonly Punt[]): number {
  let s = 0;
  for (let i = 0; i < c.length; i++) {
    const a = c[i]!;
    const b = c[(i + 1) % c.length]!;
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}

export interface Vak {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export function omhullende(punten: readonly Punt[]): Vak {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of punten) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  return { x0, y0, x1, y1 };
}

/** Stap 2: dubbele punten weg, het herhaalde sluitpunt weg, punten op een rechte lijn weg. */
export function schoonVeelhoek(punten: readonly Punt[], tol = TOL): Punt[] {
  const p: Punt[] = [];
  for (const q of punten) if (!p.length || !gelijk(p.at(-1)!, q, tol)) p.push({ x: q.x, y: q.y });
  while (p.length > 1 && gelijk(p[0]!, p.at(-1)!, tol)) p.pop();
  for (let weg = true; weg && p.length > 3; ) {
    weg = false;
    for (let i = 0; i < p.length; i++) {
      const a = p[(i + p.length - 1) % p.length]!;
      const b = p[i]!;
      const c = p[(i + 1) % p.length]!;
      // op een rechte lijn: de afstand van b tot de lijn a–c is kleiner dan de tolerantie
      if (Math.abs(kruis(a, b, c)) <= tol * Math.max(afstand(a, c), tol)) {
        p.splice(i, 1);
        weg = true;
        break;
      }
    }
  }
  return p;
}

/** De afstand van punt p tot het lijnstuk a–b. */
export function afstandTotStuk(p: Punt, a: Punt, b: Punt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const s = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + s * dx), p.y - (a.y + s * dy));
}
export const opStuk = (p: Punt, a: Punt, b: Punt, tol = TOL): boolean => afstandTotStuk(p, a, b) <= tol;

/** Ligt p binnen de veelhoek of op haar rand? */
export function inVeelhoek(p: Punt, c: readonly Punt[], tol = TOL): boolean {
  let binnen = false;
  for (let i = 0; i < c.length; i++) {
    const a = c[i]!;
    const b = c[(i + 1) % c.length]!;
    if (opStuk(p, a, b, tol)) return true;
    if (a.y > p.y !== b.y > p.y && p.x < a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x)) binnen = !binnen;
  }
  return binnen;
}

/** De kleinste afstand van p tot de rand van de veelhoek. */
export function afstandTotRand(p: Punt, c: readonly Punt[]): number {
  let d = Infinity;
  for (let i = 0; i < c.length; i++) d = Math.min(d, afstandTotStuk(p, c[i]!, c[(i + 1) % c.length]!));
  return d;
}

/**
 * Het snijpunt van de lijnstukken a–b en c–d als plaats op a–b (0…1) en op c–d (0…1); null als zij evenwijdig zijn of
 * elkaar niet raken. Raken aan een eind telt mee.
 */
export function snijpunt(a: Punt, b: Punt, c: Punt, d: Punt, tol = TOL): { s: number; t: number; punt: Punt } | null {
  const n = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
  if (Math.abs(n) < 1e-12) return null;
  const s = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / n;
  const t = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / n;
  const punt = { x: a.x + s * (b.x - a.x), y: a.y + s * (b.y - a.y) };
  const ruim = (u: number, l: number) => u >= -tol / Math.max(l, tol) && u <= 1 + tol / Math.max(l, tol);
  return ruim(s, afstand(a, b)) && ruim(t, afstand(c, d)) ? { s, t, punt } : null;
}

/** Een kwartslag met de klok mee in een deel van hoogte h: (x, y) → (h − y, x). Terug: `terug`. */
export const kwartslag = (p: Punt, h: number): Punt => ({ x: h - p.y, y: p.x });
export const terug = (p: Punt, h: number): Punt => ({ x: p.y, y: h - p.x });
/** Een punt van een deel op zijn plaats in het blok: eerst draaien (als `gedraaid`), dan verschuiven. `h` = hoogte vóór het draaien. */
export const opPlaats = (p: Punt, plaats: { x: number; y: number; gedraaid: boolean }, h: number): Punt => {
  const q = plaats.gedraaid ? kwartslag(p, h) : p;
  return { x: q.x + plaats.x, y: q.y + plaats.y };
};
export const lijnOpPlaats = (l: Lijn, plaats: { x: number; y: number; gedraaid: boolean }, h: number): Lijn => ({ van: opPlaats(l.van, plaats, h), naar: opPlaats(l.naar, plaats, h) });
