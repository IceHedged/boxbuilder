// KaftCraft, KC:KB11, KC:RL4: de pijlen op het model: waar zij staan, en wat slepen met de maat doet. Geen DOM.
import type { Boek3D } from "../drie-d/boek";
import type { Doos3D } from "../drie-d/doos";
import type { P3, Toneel } from "../drie-d/toneel";
import { klem } from "../kern/omslag";
import { KANTEN, SLEEPGRENZEN, type Kaftvorm, type Kant } from "../kern/ontwerp";
import { groepMaat } from "../../boxbuilder/kern/bouwstenen/relief";
import { wijzigGroep, wijzigVorm } from "../kern/reliefbewerken";
import type { Reliefvlak } from "../kern/reliefvlakken";
import type { Kaftstaat } from "./staat.svelte";

/** Het veld dat een pijl wijzigt. "r.*" = een vorm van het reliëf. */
export type Pijlveld = "W" | "T" | "kL" | "kD" | "hoekm" | `strookb.${Kant}` | `strip.${Kant}` | "r.l" | "r.b" | "r.s" | "r.plek";
export interface Trekpunt {
  id: string;
  veld: Pijlveld;
  waarde: number;
  /** De tekst bij de pijl (leeg = geen). */
  tekst: string;
  /** Het punt op het model, de richting waarin de maat groeit, en de normaal van het vlak (null = altijd te zien). */
  plek: P3;
  richting: P3;
  normaal: P3 | null;
  /** Alleen bij verplaatsen: de tweede richting. */
  dwars?: P3;
}
/** Een trekpunt op het scherm. */
export interface Pijl extends Trekpunt {
  x: number;
  y: number;
  hoek: number;
  zichtbaar: boolean;
  /** Eenheidsvector op het scherm, en beeldpunten per mm. */
  ux: number;
  uy: number;
  px: number;
  ax: [number, number];
  ay: [number, number];
}

const plus = (a: P3, b: P3, f = 1): P3 => [a[0] + b[0] * f, a[1] + b[1] * f, a[2] + b[2] * f];
const min = (a: P3, b: P3): P3 => plus(a, b, -1);

/** Een punt van een vlak (x, y vanaf het midden van het veld) op het model, in de stand van nu. */
export function plekOp(boek: Boek3D, doos: Doos3D, q: Reliefvlak, x: number, y: number, uit = 0.3): P3 {
  if (q.doos) return doos.punt(q.doos, x, y, uit);
  const v = q.veld!;
  const p = boek.ops[v.zijde](v.mid + x * v.kant);
  return [p.x + p.nx * uit, v.y + y, p.z + p.nz * uit];
}
/** De gekozen vorm, of de groep als één vorm. */
export function doelVan(k: Kaftstaat): { l: number; b: number; x: number; y: number; draai: number; vast: boolean } | null {
  const l = k.vormen;
  if (!l.length) return null;
  const v = l[0]!;
  return l.length === 1 ? { l: v.l, b: v.b, x: v.x, y: v.y, draai: v.draai ?? 0, vast: !!v.vast } : { ...groepMaat(l), draai: 0, vast: true };
}
/** De hoekpunten van de gekozen vorm, voor de stippellijn. */
export function omtrekOp(k: Kaftstaat, boek: Boek3D, doos: Doos3D): P3[] {
  const r = k.sel === "relief" && !k.penseel ? doelVan(k) : null;
  if (!r || !k.vlak) return [];
  const a = (r.draai * Math.PI) / 180;
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => {
    const x = (i * r.l) / 2;
    const y = (j * r.b) / 2;
    return plekOp(boek, doos, k.vlak!, r.x + x * Math.cos(a) - y * Math.sin(a), r.y + x * Math.sin(a) + y * Math.cos(a));
  });
}

function reliefpunten(k: Kaftstaat, boek: Boek3D, doos: Doos3D, f: (v: number) => string): Trekpunt[] {
  const q = k.vlak;
  const r = doelVan(k);
  if (!q || !r) return [];
  const a = (r.draai * Math.PI) / 180;
  const ex = [Math.cos(a), Math.sin(a)] as const;
  const ey = [-Math.sin(a), Math.cos(a)] as const;
  const P = (x: number, y: number, uit?: number) => plekOp(boek, doos, q, x, y, uit);
  const normaal = min(P(r.x, r.y, 1), P(r.x, r.y, 0));
  const maak = (id: "l" | "b" | "s", waarde: number, kx: number, ky: number, tekst: string): Trekpunt => {
    const x = r.x + ex[0] * kx + ey[0] * ky;
    const y = r.y + ex[1] * kx + ey[1] * ky;
    const l = Math.hypot(kx, ky) || 1;
    return { id: `r.${id}`, veld: `r.${id}`, waarde, tekst, normaal, plek: P(x, y), richting: min(P(x + (ex[0] * kx + ey[0] * ky) / l, y + (ex[1] * kx + ey[1] * ky) / l), P(x, y)) };
  };
  return [
    maak("l", r.l, r.l / 2, 0, `${f(r.l)} mm`),
    maak("b", r.b, 0, r.b / 2, `${f(r.b)} mm`),
    maak("s", Math.hypot(r.l / 2, r.b / 2), r.l / 2, r.b / 2, `${f(r.l)} × ${f(r.b)}`),
    { id: "r.plek", veld: "r.plek", waarde: 0, tekst: "", normaal, plek: P(r.x, r.y), richting: min(P(r.x + 1, r.y), P(r.x, r.y)), dwars: min(P(r.x, r.y + 1), P(r.x, r.y)) },
  ];
}

export function trekpunten(k: Kaftstaat, boek: Boek3D, doos: Doos3D, f: (v: number) => string): Trekpunt[] {
  if (k.penseel) return [];
  if (k.sel === "relief") return reliefpunten(k, boek, doos, f);
  if (k.blik !== "boek") return [];
  const { S, m } = k;
  const uit: Trekpunt[] = [];
  const H = m.H;
  const op = (q: Kant, s: number, y: number, terug = 1, normaal = true) => {
    const v = boek.ops[q](s);
    return { plek: [v.x + v.nx * 0.4, y, v.z + v.nz * 0.4] as P3, richting: [v.tx * terug, 0, v.tz * terug] as P3, normaal: normaal ? ([v.nx, 0, v.nz] as P3) : null };
  };
  const mm = (v: number) => `${f(v)} mm`;
  const bij = (veld: Pijlveld, waarde: number, p: Pick<Trekpunt, "plek" | "richting" | "normaal">, id = "") => uit.push({ id: veld + id, veld, waarde, tekst: mm(waarde), ...p });
  if (k.sel === "strook" && S.strook) for (const q of KANTEN) bij(`strookb.${q}`, m.linnen[q], op(q, m.linnen[q], H / 2));
  if (k.sel === "voor" || k.sel === "achter") {
    const q = k.sel;
    bij("W", S.W, op(q, m.W, H / 2, 1, false));
    if (S.sch[q].soort !== "geen") bij(`strip.${q}`, m.strook[q], op(q, m.strook[q], H * 0.28));
  }
  if (k.sel === "hoek" && S.hoek) for (const q of KANTEN) bij("hoekm", m.hoek, op(q, m.W - m.hoek, m.y1, -1), q);
  if (k.sel === "kado" && S.kado)
    for (const [id, y, r] of [["kop", H, -1], ["staart", 0, 1]] as const) {
      bij("kL", S.kL, { plek: [0, y + r * S.kL, m.T / 2], richting: [0, r, 0], normaal: [-1, 0, 0] }, id);
      bij("kD", S.kD, { plek: [S.kD, y, m.T / 2], richting: [1, 0, 0], normaal: [0, -r, 0] }, id);
    }
  if (k.sel === "blok") {
    bij("W", S.W, { plek: [S.W, H / 2, m.T / 2], richting: [1, 0, 0], normaal: null });
    bij("T", S.T, { plek: [S.W, H * 0.2, m.T], richting: [0, 0, 1], normaal: null });
  }
  return uit;
}

/** Van het model naar het scherm. Een pijl die recht op de camera wijst of op de achterkant ligt, is niet te zien. */
export function opScherm(t: Trekpunt, tn: Toneel): Pijl {
  const A = tn.punt(t.plek);
  const B = tn.punt(plus(t.plek, t.richting, 10));
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const lang = Math.hypot(dx, dy) || 1e-6;
  const kan = !!t.dwars || lang > (t.veld.startsWith("r.") ? 1 : 6);
  const D = t.dwars ? tn.punt(plus(t.plek, t.dwars, 10)) : A;
  const uit = t.dwars ? 0 : 22;
  return {
    ...t, x: A[0] + (dx / lang) * uit, y: A[1] + (dy / lang) * uit, hoek: Math.atan2(dy, dx), zichtbaar: kan && (!t.normaal || tn.kijktNaar(t.plek, t.normaal)),
    ux: dx / lang, uy: dy / lang, px: lang / 10, ax: [dx / 10, dy / 10], ay: [(D[0] - A[0]) / 10, (D[1] - A[1]) / 10],
  };
}

/** KC:KB11: een maat van het boek, op hele mm en binnen de grenzen. */
export function zetMaat(k: Kaftstaat, veld: Pijlveld, v: number): void {
  const { S } = k;
  const [naam, q] = veld.split(".") as [keyof typeof SLEEPGRENZEN, Kant | undefined];
  const [kleinste, grootste] = SLEEPGRENZEN[naam];
  const w = klem(Math.round(v), kleinste, grootste);
  if (naam === "W") k.zetBreedte(w);
  else if (naam === "strookb") k.zet({ strookb: { ...S.strookb, [q!]: w } }, veld);
  else if (naam === "strip") k.zet({ sch: { ...S.sch, [q!]: { ...S.sch[q!], strip: w } } }, veld);
  else k.zet({ [naam]: w }, veld);
}
/** KC:RL4, KC:RL15: de gekozen vorm of groep wijzigen. `was` = de vormen aan het begin van het slepen. */
export function zetVormen(k: Kaftstaat, nieuw: Partial<Kaftvorm>, was: readonly Kaftvorm[] = k.vormen, veld = ""): void {
  const q = k.vlak;
  const v = was[0];
  if (!q || !v) return;
  if (was.length === 1) k.zet({ relief: wijzigVorm(k.S.relief, v.id, nieuw, q) }, veld);
  else k.zet({ relief: wijzigGroep(k.S.relief, was, nieuw, q) }, veld);
}

/** Slepen: `dx`, `dy` in px vanaf het begin. Het midden van een vorm blijft; verplaatsen klikt vast in het midden. */
export function sleep(k: Kaftstaat, p: Pijl, was: readonly Kaftvorm[], doel: ReturnType<typeof doelVan>, dx: number, dy: number): void {
  if (!p.veld.startsWith("r.")) return zetMaat(k, p.veld, p.waarde + (dx * p.ux + dy * p.uy) / p.px);
  const q = k.vlak;
  if (!q || !doel) return;
  // elke stap rekent vanaf het begin: eerst de vormen van toen terug, dan de wijziging
  const begin = (nieuw: Partial<Kaftvorm>) => {
    const relief = k.S.relief.map((r) => was.find((x) => x.id === r.id) ?? r);
    const v = was[0]!;
    k.zet({ relief: was.length === 1 ? wijzigVorm(relief, v.id, nieuw, q) : wijzigGroep(relief, was, nieuw, q) });
  };
  if (p.veld === "r.plek") {
    const [a, b] = p.ax;
    const [c, d] = p.ay;
    const det = a * d - b * c;
    if (Math.abs(det) < 1e-3) return;
    const vast = (v: number) => (Math.abs(v) < 2 ? 0 : Math.round(v));
    return begin({ x: vast(doel.x + (dx * d - dy * c) / det), y: vast(doel.y + (a * dy - b * dx) / det) });
  }
  const mm = (dx * p.ux + dy * p.uy) / p.px;
  if (p.veld === "r.s") {
    const l = klem(Math.round(doel.l * Math.max(0.02, (p.waarde + mm) / p.waarde)), 2, q.l);
    return begin({ l, b: Math.max(2, (doel.b * l) / doel.l) });
  }
  const as = p.veld === "r.l" ? "l" : "b";
  const v = klem(Math.round(p.waarde + 2 * mm), 2, q[as]);
  begin(doel.vast ? (as === "l" ? { l: v, b: (doel.b * v) / doel.l } : { b: v, l: (doel.l * v) / doel.b }) : { [as]: v });
}
/** Een pijltjestoets op een pijl: 1 mm. */
export function stapje(k: Kaftstaat, p: Pijl, toets: string): void {
  const plus1 = /Up|Right/.test(toets) ? 1 : -1;
  const doel = doelVan(k);
  if (!p.veld.startsWith("r.")) return zetMaat(k, p.veld, p.waarde + plus1);
  if (!doel) return;
  if (p.veld === "r.plek") return zetVormen(k, /Up|Down/.test(toets) ? { y: doel.y + plus1 } : { x: doel.x + plus1 }, k.vormen, "r.plek");
  if (p.veld === "r.b") return zetVormen(k, { b: doel.b + plus1 }, k.vormen, p.veld);
  zetVormen(k, p.veld === "r.s" ? { l: doel.l + plus1, b: (doel.b * (doel.l + plus1)) / doel.l } : { l: doel.l + plus1 }, k.vormen, p.veld);
}
