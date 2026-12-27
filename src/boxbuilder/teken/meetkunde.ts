// Rekenen met lijnen en vakken op papier, voor de plaatsing van de labels (teken/beeld.ts; HT3, PH-9, V695). RS4 (0.9.7, stap F,
// V880): deze functies draaien in de binnenste lus (duizenden plekken per tekst). Zij maken daarom geen lijsten of kleine objecten en
// kijken eerst grof (rechthoeken); de uitkomst is precies die van de gewone formule. Zonder DOM. Maten in mm op papier.

export type P2 = { x: number; y: number };
/** Een rechthoek op papier (mm). */
export type Vak = { x0: number; x1: number; y0: number; y1: number };

/** De marge van een grove voortoets: wat dichter bij de grens ligt, rekent de gewone formule uit. */
const MARGE = 1e-6;

/** Loopt het lijnstuk a–e door het vak v (Liang–Barsky)? */
export function lijnDoorVak(a: P2, e: P2, v: Vak): boolean {
  // grof: het lijnstuk ligt helemaal naast het vak
  if ((a.x < v.x0 - MARGE && e.x < v.x0 - MARGE) || (a.x > v.x1 + MARGE && e.x > v.x1 + MARGE) || (a.y < v.y0 - MARGE && e.y < v.y0 - MARGE) || (a.y > v.y1 + MARGE && e.y > v.y1 + MARGE)) return false;
  let t0 = 0;
  let t1 = 1;
  const dx = e.x - a.x;
  const dy = e.y - a.y;
  for (let k = 0; k < 4; k++) {
    const p = k === 0 ? -dx : k === 1 ? dx : k === 2 ? -dy : dy;
    const q = k === 0 ? a.x - v.x0 : k === 1 ? v.x1 - a.x : k === 2 ? a.y - v.y0 : v.y1 - a.y;
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = r > t0 ? r : t0;
    else t1 = r < t1 ? r : t1;
    if (t0 > t1) return false;
  }
  return true;
}

/** Het deel [t0, t1] van het lijnstuk a–e dat binnen het vak ligt (Liang–Barsky); niets: undefined. */
export function lijnInVak(a: P2, e: P2, v: Vak): [number, number] | undefined {
  if ((a.x < v.x0 - MARGE && e.x < v.x0 - MARGE) || (a.x > v.x1 + MARGE && e.x > v.x1 + MARGE) || (a.y < v.y0 - MARGE && e.y < v.y0 - MARGE) || (a.y > v.y1 + MARGE && e.y > v.y1 + MARGE)) return undefined;
  let t0 = 0;
  let t1 = 1;
  const dx = e.x - a.x;
  const dy = e.y - a.y;
  for (let k = 0; k < 4; k++) {
    const p = k === 0 ? -dx : k === 1 ? dx : k === 2 ? -dy : dy;
    const q = k === 0 ? a.x - v.x0 : k === 1 ? v.x1 - a.x : k === 2 ? a.y - v.y0 : v.y1 - a.y;
    if (p === 0) {
      if (q <= 0) return undefined;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = r > t0 ? r : t0;
    else t1 = r < t1 ? r : t1;
    if (t0 >= t1 - 1e-9) return undefined;
  }
  return [t0, t1];
}

export const kruisen = (a: P2, e: P2, p: P2, q: P2): boolean =>
  ((q.x - p.x) * (a.y - p.y) - (q.y - p.y) * (a.x - p.x)) * ((q.x - p.x) * (e.y - p.y) - (q.y - p.y) * (e.x - p.x)) < 0 &&
  ((e.x - a.x) * (p.y - a.y) - (e.y - a.y) * (p.x - a.x)) * ((e.x - a.x) * (q.y - a.y) - (e.y - a.y) * (q.x - a.x)) < 0;

/** De afstand van c tot het lijnstuk a–b. */
export function afstandTotLijn(c: P2, a: P2, b: P2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / l2));
  return Math.hypot(c.x - a.x - t * dx, c.y - a.y - t * dy);
}

/** Het kwadraat van `afstandTotLijn` (zonder wortel; alleen voor een voortoets). */
function kwadraatTotLijn(cx: number, cy: number, a: P2, b: P2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  let t = l2 < 1e-12 ? 0 : ((cx - a.x) * dx + (cy - a.y) * dy) / l2;
  t = t > 1 ? 1 : t > 0 ? t : 0;
  const x = cx - a.x - t * dx;
  const y = cy - a.y - t * dy;
  return x * x + y * y;
}

/** De kleinste afstand tussen twee lijnstukken (0: zij kruisen). */
export const afstandLijnen = (a: P2, e: P2, p: P2, q: P2): number => (kruisen(a, e, p, q) ? 0 : Math.min(afstandTotLijn(a, p, q), afstandTotLijn(e, p, q), afstandTotLijn(p, a, e), afstandTotLijn(q, a, e)));

/** Is `afstandLijnen(a, e, p, q) < grens`? */
export function lijnenDichterDan(a: P2, e: P2, p: P2, q: P2, grens: number): boolean {
  const ruim = grens + MARGE;
  if (Math.min(a.x, e.x) - Math.max(p.x, q.x) > ruim || Math.min(p.x, q.x) - Math.max(a.x, e.x) > ruim || Math.min(a.y, e.y) - Math.max(p.y, q.y) > ruim || Math.min(p.y, q.y) - Math.max(a.y, e.y) > ruim) return false;
  if (kruisen(a, e, p, q)) return grens > 0;
  const k = Math.min(kwadraatTotLijn(a.x, a.y, p, q), kwadraatTotLijn(e.x, e.y, p, q), kwadraatTotLijn(p.x, p.y, a, e), kwadraatTotLijn(q.x, q.y, a, e));
  if (k > ruim * ruim) return false;
  const krap = grens - MARGE;
  if (krap > 0 && k < krap * krap) return true;
  return afstandLijnen(a, e, p, q) < grens;
}

/** Is `afstandTotLijn(c, a, b) < grens`? */
export function dichterDan(c: P2, a: P2, b: P2, grens: number): boolean {
  const k = kwadraatTotLijn(c.x, c.y, a, b);
  const ruim = grens + MARGE;
  if (k > ruim * ruim) return false;
  const krap = grens - MARGE;
  if (krap > 0 && k < krap * krap) return true;
  return afstandTotLijn(c, a, b) < grens;
}

/** De kleinste afstand van c tot de rand van de veelhoek q: het minimum van `afstandTotLijn` over de randen. */
export function afstandTotRand(c: P2, q: readonly P2[]): number {
  let min = Infinity;
  for (let i = 0; i < q.length; i++) min = Math.min(min, kwadraatTotLijn(c.x, c.y, q[i]!, q[(i + 1) % q.length]!));
  // alleen de randen die de kleinste kunnen zijn, met de wortel
  const grens = min * (1 + 1e-9) + 1e-12;
  let uit = Infinity;
  for (let i = 0; i < q.length; i++) {
    const [a, b] = [q[i]!, q[(i + 1) % q.length]!];
    if (kwadraatTotLijn(c.x, c.y, a, b) <= grens) uit = Math.min(uit, afstandTotLijn(c, a, b));
  }
  return uit;
}

/** Ligt het punt ten hoogste `grens` van de rand van de veelhoek q (`afstandTotRand` ≤ grens)? */
export function bijRand(x: number, y: number, q: readonly P2[], grens: number): boolean {
  const [ruim, krap] = [(grens + MARGE) ** 2, grens > MARGE ? (grens - MARGE) ** 2 : 0];
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const k = kwadraatTotLijn(x, y, q[j]!, q[i]!);
    if (k < krap || (k <= ruim && afstandTotLijn({ x, y }, q[j]!, q[i]!) <= grens)) return true;
  }
  return false;
}

/** De omhulling van een veelhoek. */
export function omhullingVan(q: readonly P2[]): Vak {
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of q) {
    if (p.x < x0) x0 = p.x;
    if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.y > y1) y1 = p.y;
  }
  return { x0, x1, y0, y1 };
}

const NIETS: readonly number[] = [];

/**
 * Een rooster over rechthoeken: welke kunnen bij een punt (of in een vak) liggen? Alleen om sneller te zoeken: het antwoord is een
 * lijst nummers op volgorde, met ten minste elke rechthoek die het punt bevat (met `ruimte` mm marge). De aanroeper toetst zelf.
 */
export class Rooster {
  private readonly cellen: (number[] | undefined)[];
  private readonly x0: number;
  private readonly y0: number;
  private readonly nx: number;
  private readonly ny: number;
  private readonly cel: number;
  /** Per rechthoek de ronde waarin `eenInVak` haar het laatst zag (elke rechthoek één keer). */
  private readonly gezien: Int32Array;
  private ronde = 0;
  /** De grenzen van elke rechthoek achter elkaar (x0, x1, y0, y1): snel te lezen in `eenInVak`. */
  private readonly grenzen: Float64Array;

  constructor(vakken: readonly Vak[], cel: number, ruimte = 0.01) {
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const v of vakken) {
      x0 = Math.min(x0, v.x0);
      x1 = Math.max(x1, v.x1);
      y0 = Math.min(y0, v.y0);
      y1 = Math.max(y1, v.y1);
    }
    const leeg = !(x1 >= x0 && y1 >= y0);
    this.x0 = leeg ? 0 : x0 - ruimte;
    this.y0 = leeg ? 0 : y0 - ruimte;
    const [b, h] = leeg ? [0, 0] : [x1 + ruimte - this.x0, y1 + ruimte - this.y0];
    // ten hoogste 100 × 100 vakjes (een tekening die ver buiten haar kader loopt)
    this.cel = Math.max(cel, b / 100, h / 100);
    this.nx = leeg ? 0 : Math.floor(b / this.cel) + 1;
    this.ny = leeg ? 0 : Math.floor(h / this.cel) + 1;
    this.cellen = new Array<number[] | undefined>(this.nx * this.ny).fill(undefined);
    this.gezien = new Int32Array(vakken.length);
    this.grenzen = new Float64Array(4 * vakken.length);
    vakken.forEach((v, i) => {
      this.grenzen.set([v.x0, v.x1, v.y0, v.y1], 4 * i);
      if (!(v.x1 >= v.x0 && v.y1 >= v.y0)) return;
      const [gx0, gx1] = [this.kolom(v.x0 - ruimte), this.kolom(v.x1 + ruimte)];
      const [gy0, gy1] = [this.rij(v.y0 - ruimte), this.rij(v.y1 + ruimte)];
      for (let gx = gx0; gx <= gx1; gx++)
        for (let gy = gy0; gy <= gy1; gy++) {
          const k = gx * this.ny + gy;
          const l = this.cellen[k];
          if (l) l.push(i);
          else this.cellen[k] = [i];
        }
    });
  }

  private kolom(x: number): number {
    return Math.min(this.nx - 1, Math.max(0, Math.floor((x - this.x0) / this.cel)));
  }
  private rij(y: number): number {
    return Math.min(this.ny - 1, Math.max(0, Math.floor((y - this.y0) / this.cel)));
  }

  /** De rechthoeken bij een punt, op volgorde. */
  bij(x: number, y: number): readonly number[] {
    const gx = Math.floor((x - this.x0) / this.cel);
    const gy = Math.floor((y - this.y0) / this.cel);
    if (!(gx >= 0 && gy >= 0 && gx < this.nx && gy < this.ny)) return NIETS;
    return this.cellen[gx * this.ny + gy] ?? NIETS;
  }

  /** Geeft `proef` waar voor een van de rechthoeken die v raken (niet alleen met de rand)? Elke hooguit één keer, in willekeurige volgorde. */
  eenInVak(v: Vak, proef: (i: number) => boolean): boolean {
    if (!this.nx) return false;
    const r = ++this.ronde;
    const z = this.grenzen;
    const [gx0, gx1, gy0, gy1] = [this.kolom(v.x0), this.kolom(v.x1), this.rij(v.y0), this.rij(v.y1)];
    for (let gx = gx0; gx <= gx1; gx++)
      for (let gy = gy0; gy <= gy1; gy++) {
        const l = this.cellen[gx * this.ny + gy];
        if (!l) continue;
        for (let n = 0; n < l.length; n++) {
          const i = l[n]!;
          if (this.gezien[i] === r) continue;
          this.gezien[i] = r;
          const k = 4 * i;
          if (z[k + 1]! <= v.x0 || z[k]! >= v.x1 || z[k + 3]! <= v.y0 || z[k + 2]! >= v.y1) continue;
          if (proef(i)) return true;
        }
      }
    return false;
  }
}
