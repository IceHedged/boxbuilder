// H6, P1–P7 (A13): print 1:1 over A4. Een vel wordt verdeeld in tegels. Zuivere functies, maten in mm.
import type { VelMaat } from "./indeling";

/** P1: A4, 210 × 297 mm. */
export const A4 = { kort: 210, lang: 297 } as const;
/** P2: marge rondom 10, overlap tussen tegels 10. */
export const MARGE = 10;
export const OVERLAP = 10;
/** P4: controlevierkant 50 × 50. */
export const CONTROLE = 50;

export type Oriëntatie = "staand" | "liggend";

export interface Tegel {
  /** P3: rij (letter) + kolom (getal), bijv. "B2". */
  code: string;
  rij: number;
  kolom: number;
  /** Plaats van het bruikbare deel op het vel (vanaf de linker- en bovenrand). */
  x: number;
  y: number;
  b: number;
  h: number;
  /** P3: codes van de buren. */
  buren: { boven?: string; onder?: string; links?: string; rechts?: string };
}

export interface Tegelindeling {
  oriëntatie: Oriëntatie;
  /** Paginamaat (A4 staand of liggend). */
  pagina: { b: number; h: number };
  /** P2: bruikbaar per tegel: 190 × 277 (staand) of 277 × 190 (liggend). */
  bruikbaar: { b: number; h: number };
  /** P2: stap = bruikbaar − overlap. */
  stap: { b: number; h: number };
  rijen: number;
  kolommen: number;
  tegels: Tegel[];
}

const letter = (i: number) => String.fromCharCode(65 + i);
export const tegelcode = (rij: number, kolom: number) => `${letter(rij)}${kolom + 1}`;

function aantal(maat: number, bruikbaar: number, stap: number): number {
  return 1 + Math.max(0, Math.ceil((maat - bruikbaar) / stap - 1e-9));
}

function indeling(vel: VelMaat, oriëntatie: Oriëntatie): Tegelindeling {
  const pagina = oriëntatie === "staand" ? { b: A4.kort, h: A4.lang } : { b: A4.lang, h: A4.kort };
  const bruikbaar = { b: pagina.b - 2 * MARGE, h: pagina.h - 2 * MARGE };
  const stap = { b: bruikbaar.b - OVERLAP, h: bruikbaar.h - OVERLAP };
  const kolommen = aantal(vel.breedte, bruikbaar.b, stap.b);
  const rijen = aantal(vel.hoogte, bruikbaar.h, stap.h);
  const tegels: Tegel[] = [];
  for (let r = 0; r < rijen; r++) {
    for (let k = 0; k < kolommen; k++) {
      tegels.push({
        code: tegelcode(r, k),
        rij: r,
        kolom: k,
        x: k * stap.b,
        y: r * stap.h,
        b: bruikbaar.b,
        h: bruikbaar.h,
        buren: {
          ...(r > 0 ? { boven: tegelcode(r - 1, k) } : {}),
          ...(r < rijen - 1 ? { onder: tegelcode(r + 1, k) } : {}),
          ...(k > 0 ? { links: tegelcode(r, k - 1) } : {}),
          ...(k < kolommen - 1 ? { rechts: tegelcode(r, k + 1) } : {}),
        },
      });
    }
  }
  return { oriëntatie, pagina, bruikbaar, stap, rijen, kolommen, tegels };
}

/** P2: de oriëntatie met de minste tegels (bij gelijk aantal: staand). */
export function verdeelInTegels(vel: VelMaat): Tegelindeling {
  const staand = indeling(vel, "staand");
  const liggend = indeling(vel, "liggend");
  return liggend.tegels.length < staand.tegels.length ? liggend : staand;
}

export interface Rechthoek {
  x: number;
  y: number;
  b: number;
  h: number;
}

const snijdt = (a: Rechthoek, b: Rechthoek) => a.x < b.x + b.b && b.x < a.x + a.b && a.y < b.y + b.h && b.y < a.y + a.h;

/** P5: alleen tegels met inhoud worden geprint. */
export function tegelsMetInhoud(ind: Tegelindeling, inhoud: Rechthoek[]): Tegel[] {
  return ind.tegels.filter((t) => inhoud.some((r) => snijdt(t, r)));
}

/**
 * P6: een maat wordt nooit over een tegelrand verdeeld. Het label komt op één tegel: de tegel waarvan het
 * eigen deel (zonder de overlap met de volgende tegel) het midden bevat, en schuift zo nodig binnen die tegel.
 */
export function tegelVoorLabel(ind: Tegelindeling, midden: { x: number; y: number }, label: { b: number; h: number }): { tegel: Tegel; x: number; y: number } {
  const k = Math.min(ind.kolommen - 1, Math.max(0, Math.floor(midden.x / ind.stap.b)));
  const r = Math.min(ind.rijen - 1, Math.max(0, Math.floor(midden.y / ind.stap.h)));
  const tegel = ind.tegels.find((t) => t.rij === r && t.kolom === k)!;
  const x = Math.min(Math.max(midden.x - label.b / 2, tegel.x), tegel.x + tegel.b - label.b);
  const y = Math.min(Math.max(midden.y - label.h / 2, tegel.y), tegel.y + tegel.h - label.h);
  return { tegel, x, y };
}

type Veelhoek = { x: number; y: number }[];

function binnen(p: { x: number; y: number }, v: Veelhoek): boolean {
  let in_ = false;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
    const a = v[i]!;
    const b = v[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
}

/** Raakt de veelhoek (omtrek of binnenkant) de rechthoek? */
function raakt(v: Veelhoek, r: Rechthoek): boolean {
  if (v.some((p) => p.x >= r.x && p.x <= r.x + r.b && p.y >= r.y && p.y <= r.y + r.h)) return true;
  const hoeken = [
    { x: r.x, y: r.y },
    { x: r.x + r.b, y: r.y },
    { x: r.x + r.b, y: r.y + r.h },
    { x: r.x, y: r.y + r.h },
  ];
  if (hoeken.some((h) => binnen(h, v))) return true;
  // een rand van de veelhoek dwars door de rechthoek
  for (let i = 0; i < v.length; i++) {
    const a = v[i]!;
    const b = v[(i + 1) % v.length]!;
    for (let k = 0; k < 4; k++) {
      const c = hoeken[k]!;
      const d = hoeken[(k + 1) % 4]!;
      const o = (p: typeof a, q: typeof a, s: typeof a) => Math.sign((q.x - p.x) * (s.y - p.y) - (q.y - p.y) * (s.x - p.x));
      if (o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0) return true;
    }
  }
  return false;
}

/**
 * P4: plaats van het controlevierkant op een tegel: een plek in het bruikbare deel waar geen deel ligt;
 * eerst de hoeken, dan een raster van 10 mm. Lukt dat niet, dan rechtsonder.
 */
export function plaatsControle(tegel: Tegel, delen: Veelhoek[]): { x: number; y: number } {
  const z = CONTROLE + 4;
  const vrij = (x: number, y: number) => !delen.some((v) => raakt(v, { x, y, b: z, h: z }));
  const hoeken = [
    { x: tegel.x + tegel.b - z, y: tegel.y + tegel.h - z },
    { x: tegel.x, y: tegel.y + tegel.h - z },
    { x: tegel.x + tegel.b - z, y: tegel.y },
    { x: tegel.x, y: tegel.y },
  ];
  let plek = hoeken.find((h) => vrij(h.x, h.y));
  for (let y = tegel.y + tegel.h - z; !plek && y >= tegel.y; y -= 10) {
    for (let x = tegel.x + tegel.b - z; !plek && x >= tegel.x; x -= 10) if (vrij(x, y)) plek = { x, y };
  }
  const h = plek ?? hoeken[0]!;
  return { x: h.x + 2, y: h.y + 2 };
}
