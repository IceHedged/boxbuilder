// Plan 0.7, S3: het stappenblad: één getekend vakje per naaistap (port van jsb/steps.py; SKILL.md "Step sheets").
// Stijl (afgesproken 2026-10): zwart-wit voor een inkjet, A4 staand, marges 5 mm, 2 of 3 kolommen; titel = naam van
// het patroon; ondertitel = gaten · stappen · draad × rug. Elk vakje toont het boek schuin, rug naar de lezer; de
// wijkende randen vervagen waar het blok uit het vakje loopt (geen grijze vlakken). Eerdere draad dun grijs, deze stap
// vet zwart met een witte rand en pijlpunten halverwege, verborgen draad gestreept, een naald aan het eind.
// Ware verhoudingen; drukke patronen zoomen in (MIN_GAP). Twists waaieren uit op de rugkant; een haak kruist over de
// bundel en gaat er helemaal onder door terug. Over/onder uit de weefregels. Een stap die op beide kanten weeft wordt
// gesplitst (a/b). Achterkant boven: label "back cover up" en een fijne arcering. Loep bij twists.
// 3 kolommen: compacte kop (S3-K1), zodat pagina 1 een extra rij vakjes heeft. Koplijn dun en ononderbroken (S3-K3).
// Laatste kaart: alleen het genaaide patroon (geen knoop, gaten of nummers). Verborgen knoop: zie scènes.
//
// K4 (snelheid en grootte): dezelfde meetkunde en scènes als de Python-versie, maar zuiniger getekend: een vervagende
// boekrand in 8 stukjes (was 90–140; stukjes met dezelfde tint worden één lijn), de arcering per lijn gegroepeerd per grijstint (was duizenden stukjes), elke
// draad één pad. Doel: < 1 MB en < 1 s per stappenblad.
import { breedtePt, MM, type Letter } from "../../gedeeld/lettertype/maten";
import { pyFixed, pyRound } from "../kern/py";
import { holesOf, itemKey, itemKeyStr, minSpacing, type Instance } from "../kern/patroon";
import type { Draad } from "../kern/draad";
import type { Step } from "../kern/reeks";
import { Pagina } from "./svg";

const mm = MM; // 1 mm in punten
const R: Letter = "Libron";
const B: Letter = "Libron-Bold";
const I: Letter = "Libron-Italic";

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const CUR = hex("#111111");
const INK = hex("#1A1A1A");
const GREY = hex("#707070");
const OLD = hex("#858585");
const LGREY = hex("#DADADA");
const EDGE = hex("#1A1A1A");
const STEEL = hex("#3B4048");
const RULE = hex("#BBBBBB");
const NUM = hex("#3A3A3A");
const BORDER = hex("#9A9A9A");
const HATCH = hex("#8A8A8A");
const WHITE: RGB = [1, 1, 1];
// RS5, V617 (0.9.6): zonder tussenlijsten (kleur en afstand), dezelfde uitkomst
const kanaal = (v: number) => {
  const h = Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16);
  return h.length < 2 ? `0${h}` : h;
};
const kleur = (c: RGB) => `#${kanaal(c[0])}${kanaal(c[1])}${kanaal(c[2])}`;

interface Layout {
  gap: number;
  unit: number;
  nl: number;
  labf: number;
  cf1: number;
  cf2: number;
  br: number;
  tw: number;
  asz: number;
  cap: number;
  min_gap: number;
  lens_r: number;
  zoom: number;
  /** S3-K1: ruimte tussen de rijen vakjes (mm). */
  vgap: number;
}
const LAYOUTS: Record<number, Layout> = {
  2: { gap: 5, unit: 0.7, nl: 6.8, labf: 6.2, cf1: 7.6, cf2: 7.2, br: 1.85, tw: 1.8, asz: 1.7, cap: 10.5, min_gap: 4.5, lens_r: 11, zoom: 2.4, vgap: 4 },
  3: { gap: 4, unit: 0.47, nl: 5.0, labf: 5.0, cf1: 6.6, cf2: 6.3, br: 1.55, tw: 1.4, asz: 1.35, cap: 8.5, min_gap: 3.4, lens_r: 8.2, zoom: 2.6, vgap: 3 },
};
const MARGIN = 5 * mm;
const PAGE_W = 210 * mm;
const PAGE_H = 297 * mm;
const ANG = (55 * Math.PI) / 180;
const KO = 0.9;
const C = KO * Math.cos(ANG);
const S = KO * Math.sin(ANG);
const FADE_MAX = 0.88;
const N_VERVAAG = 8; // K4: stukjes per vervagende rand (de Python-versie: 90 en 140)

type P3 = [number, number, number];
type P2 = [number, number];
const dist = (a: number[], b: number[]) => (a.length === 2 ? Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!) : Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!));

// ====================================================================== tekenen in punten (ReportLab-canvas)
/** Een canvas in punten (y omhoog), zoals ReportLab; schrijft naar een Pagina in mm. */
class Doek {
  /** Een ronde uitsnede (de loep): tekst die er helemaal buiten valt, is onzichtbaar en wordt niet geschreven. */
  loep: [number, number, number] | null = null;
  /** De uitsnede van het kaartje: tekst die er helemaal buiten valt, wordt niet geschreven. */
  kader: [number, number, number, number] | null = null;
  constructor(public p: Pagina) {}
  private X = (x: number) => x / mm;
  private Y = (y: number) => this.p.hoogte - y / mm;
  /** K4: 0,01 mm is fijn genoeg voor print. */
  private f = (v: number) => {
    const r = Math.round(v * 100) / 100;
    return Object.is(r, -0) ? "0" : String(r);
  };
  d(pts: P2[], dicht = false): string {
    return vereenvoudig(pts).map(([x, y], i) => `${i ? "L" : "M"}${this.f(this.X(x))} ${this.f(this.Y(y))}`).join("") + (dicht ? "Z" : "");
  }
  /** line2: polylijn, ronde kappen (cap 1) of platte (cap 0), ronde hoeken. */
  lijn(pts: P2[], w: number, col: RGB, dash?: number[], cap = 1) {
    if (pts.length < 2) return;
    this.p.ruw(
      `<path d="${this.d(pts)}" fill="none" stroke="${kleur(col)}" stroke-width="${this.f(w / mm)}" stroke-linecap="${cap === 1 ? "round" : "butt"}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash.map((v) => this.f(v / mm)).join(" ")}"` : ""}/>`,
    );
  }
  /** Meer polylijnen met dezelfde stijl als één pad (K4). */
  lijnen(stukken: P2[][], w: number, col: RGB) {
    const d = stukken.filter((p) => p.length > 1).map((p) => this.d(p)).join("");
    if (!d) return;
    this.p.ruw(`<path d="${d}" fill="none" stroke="${kleur(col)}" stroke-width="${this.f(w / mm)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  vlak(pts: P2[], vul: RGB | null, lijn: RGB | null = null, w = 0, join = false) {
    this.p.ruw(
      `<path d="${this.d(pts, true)}" fill="${vul ? kleur(vul) : "none"}"${lijn ? ` stroke="${kleur(lijn)}" stroke-width="${this.f(w / mm)}"${join ? ' stroke-linejoin="round"' : ""}` : ""}/>`,
    );
  }
  cirkel(x: number, y: number, r: number, vul: RGB | null, lijn: RGB | null = null, w = 0) {
    this.p.ruw(`<circle cx="${this.f(this.X(x))}" cy="${this.f(this.Y(y))}" r="${this.f(r / mm)}" fill="${vul ? kleur(vul) : "none"}"${lijn ? ` stroke="${kleur(lijn)}" stroke-width="${this.f(w / mm)}"` : ""}/>`);
  }
  ellips(x1: number, y1: number, x2: number, y2: number, vul: RGB) {
    this.p.ruw(
      `<ellipse cx="${this.f(this.X((x1 + x2) / 2))}" cy="${this.f(this.Y((y1 + y2) / 2))}" rx="${this.f((x2 - x1) / 2 / mm)}" ry="${this.f((y2 - y1) / 2 / mm)}" fill="${kleur(vul)}"/>`,
    );
  }
  rechthoek(x: number, y: number, w: number, h: number, vul: RGB | null, lijn: RGB | null = null, lw = 0, r = 0) {
    this.p.ruw(
      `<rect x="${this.f(this.X(x))}" y="${this.f(this.Y(y + h))}" width="${this.f(w / mm)}" height="${this.f(h / mm)}"${r ? ` rx="${this.f(r / mm)}"` : ""} fill="${vul ? kleur(vul) : "none"}"${lijn ? ` stroke="${kleur(lijn)}" stroke-width="${this.f(lw / mm)}"` : ""}/>`,
    );
  }
  rondeRechthoekVorm(x: number, y: number, w: number, h: number, r: number): string {
    return `<rect x="${this.f(this.X(x))}" y="${this.f(this.Y(y + h))}" width="${this.f(w / mm)}" height="${this.f(h / mm)}" rx="${this.f(r / mm)}"/>`;
  }
  cirkelVorm(x: number, y: number, r: number): string {
    return `<circle cx="${this.f(this.X(x))}" cy="${this.f(this.Y(y))}" r="${this.f(r / mm)}"/>`;
  }
  padVorm(pts: P2[]): string {
    return `<path d="${this.d(pts, true)}"/>`;
  }
  knip(vorm: string, f: () => void) {
    this.p.knip(vorm, f);
  }
  tekst(x: number, y: number, s: string, font: Letter, size: number, col: RGB, uitlijn: "l" | "c" | "r" = "l") {
    if (!s) return;
    const w = breedtePt(s, font, size);
    const x0 = uitlijn === "l" ? x : uitlijn === "c" ? x - w / 2 : x - w;
    // tekst (deels) buiten de uitsnede: geheel buiten → niet schrijven; deels → gemarkeerd (data-rand), want
    // alleen het zichtbare deel telt (de tests vergelijken met PyMuPDF, dat afgeknipte tekens weglaat)
    let rand = false;
    if (this.kader) {
      const [kx, ky, kw, kh] = this.kader;
      if (x0 + w <= kx || x0 >= kx + kw || y + size * 0.7 <= ky || y >= ky + kh) return;
      rand = x0 < kx || x0 + w > kx + kw || y < ky || y + size * 0.7 > ky + kh;
    }
    if (this.loep) {
      const [lx, ly, lr] = this.loep;
      const nx = Math.min(Math.max(lx, x0), x0 + w);
      const ny = Math.min(Math.max(ly, y), y + size * 0.7);
      if (Math.hypot(lx - nx, ly - ny) >= lr) return;
      const vx = Math.max(Math.abs(lx - x0), Math.abs(lx - x0 - w));
      const vy = Math.max(Math.abs(ly - y), Math.abs(ly - y - size * 0.7));
      if (Math.hypot(vx, vy) > lr) rand = true;
    }
    this.p.tekst(x0 / mm, y / mm, s, size, font, kleur(col), 0, rand ? ' data-rand="1"' : "");
  }
}

/** K4: punten die (binnen 0,02 pt) op de rechte lijn tussen hun buren liggen weglaten: een draad is dicht gemaakt
 * voor de zichtbaarheid, maar om te tekenen zijn alleen de knikken nodig. */
function vereenvoudig(pts: P2[]): P2[] {
  if (pts.length < 3) return pts;
  const uit: P2[] = [pts[0]!];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = uit[uit.length - 1]!;
    const b = pts[i]!;
    const c = pts[i + 1]!;
    const dx = c[0] - a[0];
    const dy = c[1] - a[1];
    const l = Math.hypot(dx, dy);
    // afstand van b tot de lijn a–c, en b moet tussen a en c liggen
    const afw = l > 1e-9 ? Math.abs((b[0] - a[0]) * dy - (b[1] - a[1]) * dx) / l : Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = l > 1e-9 ? ((b[0] - a[0]) * dx + (b[1] - a[1]) * dy) / (l * l) : 0;
    if (afw > 0.02 || t < 0 || t > 1) uit.push(b);
  }
  uit.push(pts[pts.length - 1]!);
  return uit;
}

// ====================================================================== meetkunde
class Geom {
  lay: Layout;
  PW: number;
  L: number;
  maxd: number;
  k_fit: number;
  k: number;
  zoomed: boolean;
  u: number;
  T: number;
  D: number;
  FADE: number;
  E: number;
  TT: number;
  win: number;
  NL: number;
  CAP: number;
  DOWN: number;
  PH: number;
  constructor(
    inst: Instance,
    public ncols: number,
    k?: number,
  ) {
    const g = LAYOUTS[ncols]!;
    this.lay = g;
    this.PW = (PAGE_W - 2 * MARGIN - (ncols - 1) * g.gap * mm) / ncols;
    const H = holesOf(inst);
    this.L = Number(inst.spine);
    this.maxd = Math.max(...[...H.values()].map((v) => v[1]));
    const us = g.unit * mm;
    const avail = this.PW - 6 * mm - 12 * C * us;
    this.k_fit = avail / (this.L + this.maxd * C);
    const gap = H.size > 1 ? minSpacing(inst)[0] : 10.0;
    this.k = k || Math.max(this.k_fit, (g.min_gap * mm) / Math.max(gap, 0.5));
    this.zoomed = this.k > this.k_fit * 1.001;
    this.u = us / this.k;
    const u = this.u;
    this.T = 13 * u;
    this.D = this.maxd + 12 * u;
    this.FADE = this.maxd + 6 * u;
    this.E = 0.06 * u;
    this.TT = this.T + this.E;
    this.win = (this.PW - 6 * mm) / this.k - this.D * C;
    this.NL = g.nl * mm;
    this.CAP = g.cap * mm;
    this.DOWN = 4 * us + this.NL + 0.6 * mm;
    const up = Math.max((13 + 6.5) * us + (this.maxd - 2.5 * u) * S * this.k + this.NL, (this.T + this.D * S) * this.k) + 1.6 * mm;
    this.PH = this.CAP + this.DOWN + up;
  }
  proj(p: P3): P2 {
    return [p[0] + p[1] * C, p[2] + p[1] * S];
  }
  hidden(p: P3): boolean {
    const o = [p[0] + C * 1e-3, p[1] - 1e-3, p[2] + S * 1e-3];
    const V = [C, -1.0, S];
    let tmin = 1e-6;
    let tmax = 1e9;
    const grenzen: [number, number][] = [
      [0, this.L],
      [0, this.D],
      [0, this.T],
    ];
    for (let i = 0; i < 3; i++) {
      const [lo, hi] = grenzen[i]!;
      const t1 = (lo - o[i]!) / V[i]!;
      const t2 = (hi - o[i]!) / V[i]!;
      tmin = Math.max(tmin, Math.min(t1, t2));
      tmax = Math.min(tmax, Math.max(t1, t2));
      if (tmin > tmax) return false;
    }
    return true;
  }
  tf(p: P3, view: string): P3 {
    return view === "front" ? p : [this.L - p[0], p[1], this.T - p[2]];
  }
  cz(cover: string): number {
    return cover === "front" ? this.TT : -this.E;
  }
  surf(p: P3): "S" | "top" | "bottom" | null {
    const [, y, z] = p;
    if (y <= 0.06 * this.u && -0.5 * this.u <= z && z <= this.T + 0.5 * this.u) return "S";
    if (z >= this.T - 0.02 * this.u) return "top";
    if (z <= 0.02 * this.u) return "bottom";
    return null;
  }
}

class Pen {
  constructor(
    public c: Doek,
    public g: Geom,
    public ox: number,
    public oy: number,
    public k: number,
  ) {}
  xy(p: P3): P2 {
    const [X, Y] = this.g.proj(p);
    return [this.ox + X * this.k, this.oy + Y * this.k];
  }
}

function chaikin(pts: P3[], n = 3, keep: number[] = []): P3[] {
  for (let it = 0; it < n; it++) {
    const out: P3[] = [pts[0]!];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      if (it === 0 && keep.includes(i)) {
        const l = out[out.length - 1]!;
        if (l[0] !== a[0] || l[1] !== a[1] || l[2] !== a[2]) out.push(a);
        out.push(b);
        continue;
      }
      out.push(a.map((v, j) => v * 0.75 + b[j]! * 0.25) as P3, a.map((v, j) => v * 0.25 + b[j]! * 0.75) as P3);
    }
    out.push(pts[pts.length - 1]!);
    pts = out;
  }
  return pts;
}

function dense(g: Geom, pts: P3[], step = 0.6): P3[] {
  const st = step * g.u;
  const out: P3[] = [pts[0]!];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!;
    const b = pts[i + 1]!;
    const n = Math.max(1, Math.trunc(dist(a, b) / st));
    for (let j = 1; j <= n; j++) out.push([0, 1, 2].map((q) => a[q]! + ((b[q]! - a[q]!) * j) / n) as P3);
  }
  return out;
}

function runs(g: Geom, pts: P3[]): [boolean, P3[]][] {
  const res: [boolean, P3[]][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!;
    const b = pts[i + 1]!;
    const v = !g.hidden([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
    if (res.length && res[res.length - 1]![0] === v) res[res.length - 1]![1].push(b);
    else res.push([v, [a, b]]);
  }
  return res;
}

function mix(col: RGB, t: number): RGB {
  t = Math.max(0.0, Math.min(1.0, t));
  t = t * t * (3 - 2 * t) * FADE_MAX;
  return col.map((v) => v + (1 - v) * t) as RGB;
}

// ====================================================================== boek
type Kaart = [number, number, number, number];

function drawBook(c: Doek, pen: Pen, card: Kaart) {
  const g = pen.g;
  const [cx, cy, PW, PH] = card;
  const yEdge = ((cy + PH - pen.oy) / pen.k - g.T) / S;
  const DE = yEdge + 40 * g.u;
  const fade = (y: number) => (y - g.FADE) / Math.max(1e-6, yEdge - g.FADE);
  const cb = 1.6 * g.u;
  const { L, T } = g;
  c.knip(c.rondeRechthoekVorm(cx, cy, PW, PH, 2.6 * mm), () => {
    const leftOff = pen.xy([0, 0, 0])[0] < cx + 0.5 * mm;
    const rightOff = pen.xy([L, 0, T])[0] > cx + PW - 0.5 * mm;
    const XF = 9 * mm;
    const xfade = (X: number) => {
      let t = 0.0;
      if (leftOff) t = Math.max(t, 1 - (X - cx) / XF);
      if (rightOff) t = Math.max(t, 1 - (cx + PW - X) / XF);
      return t;
    };
    // K4: in N_VERVAAG stukjes (de Python-versie: 90 en 140)
    const segLine = (p0: P3, p1: P3, col: RGB, w: number, f: (a: P3, b: P3, A: P2, Bq: P2) => number) => {
      const n = N_VERVAAG;
      let begin: P2 | null = null;
      let eind: P2 | null = null;
      let tint = "";
      let kl: RGB = col;
      const schrijf = () => {
        if (begin && eind) c.lijn([begin, eind], w, kl, undefined, 0);
      };
      for (let i = 0; i < n; i++) {
        const a = [0, 1, 2].map((j) => p0[j]! + ((p1[j]! - p0[j]!) * i) / n) as P3;
        const b = [0, 1, 2].map((j) => p0[j]! + ((p1[j]! - p0[j]!) * (i + 1.04)) / n) as P3;
        const A = pen.xy(a);
        const Bq = pen.xy(b);
        const k = mix(col, f(a, b, A, Bq));
        if (kleur(k) === tint) eind = Bq;
        else {
          schrijf();
          [begin, eind, tint, kl] = [A, Bq, kleur(k), k];
        }
      }
      schrijf();
    };
    const hl = (p0: P3, p1: P3, col: RGB, w: number) =>
      leftOff || rightOff ? segLine(p0, p1, col, w, (_a, _b, A, Bq) => xfade((A[0] + Bq[0]) / 2)) : c.lijn([pen.xy(p0), pen.xy(p1)], w, col);
    const fl = (p0: P3, p1: P3, col: RGB, w: number) => segLine(p0, p1, col, w, (a, b) => fade((a[1] + b[1]) / 2));
    const poly = (pts: P3[]) => c.vlak(pts.map((p) => pen.xy(p)), WHITE);
    poly([
      [0, 0, 0],
      [L, 0, 0],
      [L, 0, T],
      [0, 0, T],
    ]);
    poly([
      [L, 0, 0],
      [L, DE, 0],
      [L, DE, T],
      [L, 0, T],
    ]);
    poly([
      [0, 0, T],
      [L, 0, T],
      [L, DE, T],
      [0, DE, T],
    ]);
    for (let i = 1; i < 9; i++) {
      const z = cb + ((T - 2 * cb) * i) / 9;
      hl([0, 0, z], [L, 0, z], LGREY, 0.25);
      fl([L, 0, z], [L, DE, z], LGREY, 0.25);
    }
    for (const z of [cb, T - cb]) {
      hl([0, 0, z], [L, 0, z], EDGE, 0.45);
      fl([L, 0, z], [L, DE, z], EDGE, 0.45);
    }
    hl([0, 0, 0], [L, 0, 0], EDGE, 0.6);
    hl([0, 0, T], [L, 0, T], EDGE, 0.6);
    for (const q of [
      [
        [0, 0, T],
        [0, 0, 0],
      ],
      [
        [L, 0, 0],
        [L, 0, T],
      ],
    ] as P3[][])
      c.lijn(
        q.map((r) => pen.xy(r)),
        0.6,
        EDGE,
      );
    for (const [p0, p1] of [
      [
        [L, 0, 0],
        [L, DE, 0],
      ],
      [
        [0, 0, T],
        [0, DE, T],
      ],
      [
        [L, 0, T],
        [L, DE, T],
      ],
    ] as [P3, P3][])
      fl(p0, p1, EDGE, 0.6);
  });
}

/** K4: het boek (en de arcering bij de achterkant) is in veel vakjes gelijk: één keer per pagina tekenen als blok
 * in <defs>, en per vakje een <use> met een verschuiving. Sleutel: aanzicht, schaal en de plaats van de pen
 * ten opzichte van het kaartje. */
const blokkenPerPagina = new WeakMap<Pagina, Map<string, { id: string; cx: number; cy: number; leeg: boolean; plat?: string }>>();
/** Tekent `teken` één keer per pagina als blok (sleutel + de plaats van de pen ten opzichte van het kaartje) en
 * zet per gebruik een <use> met de verschuiving van het kaartje. */
function blok(c: Doek, pen: Pen, card: Kaart, sleutel: string, teken: () => void) {
  const [cx, cy, PW, PH] = card;
  const r = (x: number) => Math.round(x * 1000) / 1000;
  const k = [sleutel, r(pen.k), r(pen.ox - cx), r(pen.oy - cy), r(PW), r(PH)].join("|");
  let blokken = blokkenPerPagina.get(c.p);
  if (!blokken) blokkenPerPagina.set(c.p, (blokken = new Map()));
  let b = blokken.get(k);
  if (!b) {
    const echt = c.p.delen;
    c.p.delen = [];
    teken();
    const inhoud = c.p.delen.join("");
    c.p.delen = echt;
    b = { id: `b${blokken.size + 1}`, cx, cy, leeg: !inhoud };
    blokken.set(k, b);
    b.plat = isPlat(inhoud) ? inhoud : undefined; // P3
    if (!b.leeg && !b.plat) c.p.defs.push(`<g id="${b.id}">${inhoud}</g>`);
  }
  if (b.leeg) return;
  const dx = Math.round(((cx - b.cx) / mm) * 1000) / 1000;
  const dy = Math.round((-(cy - b.cy) / mm) * 1000) / 1000;
  if (b.plat) return void c.p.ruw(`<g transform="translate(${dx} ${dy})">${b.plat}</g>`);
  c.p.ruw(`<use href="#${b.id}" x="${dx}" y="${dy}"/>`);
}

/** K4: de eerdere draden groeien van vakje tot vakje met één draad aan. Per kader (zoals `blok`) houdt de pagina een
 * keten bij: een vakje waarvan de getekende draden met die van het vorige vakje beginnen, tekent de blokken van het
 * vorige vakje (<use>) en alleen de nieuwe draden als een nieuw blok erbij. Geen <use> binnen een blok: svg2pdf
 * rekent het kader van een blok zonder de <use>'s erin, en knipt de rest dan weg. Er wordt vergeleken op de getekende tekst zelf (getekend alsof het
 * vakje op de plek van het eerste vakje van de keten staat), dus het beeld is altijd gelijk aan alles opnieuw tekenen.
 * Twee lagen: eerst `laag1` voor alle draden, dan `laag2` voor alle draden (de volgorde van het origineel). */
let KETENS = true;
/** Alleen voor de test die de keten vergelijkt met alles opnieuw tekenen. */
export function zetKetens(aan: boolean) {
  KETENS = aan;
}
interface Keten {
  cx: number;
  cy: number;
  lagen: [string[], string[]];
  /** Per laag de blokken van de keten, in volgorde. */
  ids: [string[], string[]];
}
/** P1: kader van een stuk getekende SVG (paden, cirkels, rechthoeken), zonder streekbreedte. null: niets te meten. */
function kaderVan(svg: string): { b: number; h: number } | null {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const punt = (x: number, y: number, r = 0) => {
    x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r);
  };
  for (const m of svg.matchAll(/\sd="([^"]*)"/g)) {
    const g = m[1]!.match(/-?\d*\.?\d+(?:e-?\d+)?/gi)?.map(Number) ?? [];
    for (let i = 0; i + 1 < g.length; i += 2) punt(g[i]!, g[i + 1]!);
  }
  const at = (t: string, n: string) => Number(new RegExp(`\\s${n}="(-?[\\d.e]+)"`).exec(t)?.[1] ?? 0);
  for (const m of svg.matchAll(/<circle[^>]*>/g)) punt(at(m[0], "cx"), at(m[0], "cy"), at(m[0], "r"));
  for (const m of svg.matchAll(/<rect[^>]*>/g)) {
    punt(at(m[0], "x"), at(m[0], "y"));
    punt(at(m[0], "x") + at(m[0], "width"), at(m[0], "y") + at(m[0], "height"));
  }
  return x0 === Infinity ? null : { b: x1 - x0, h: y1 - y0 };
}
/** P1: svg2pdf knipt een groep af op het kader zonder streekbreedte; een plat stuk (breedte of hoogte 0) verdwijnt dan. */
function isPlat(svg: string): boolean {
  const k = kaderVan(svg);
  return !!k && (k.b < 0.01 || k.h < 0.01);
}
const ketensPerPagina = new WeakMap<Pagina, Map<string, Keten>>();
const ketenTeller = new WeakMap<Pagina, number>();
function keten(c: Doek, pen: Pen, card: Kaart, sleutel: string, n: number, laag1: (i: number, p: Pen) => void, laag2: (i: number, p: Pen) => void) {
  if (!KETENS) {
    for (let i = 0; i < n; i++) laag1(i, pen);
    for (let i = 0; i < n; i++) laag2(i, pen);
    return;
  }
  const [cx, cy, PW, PH] = card;
  const r = (x: number) => Math.round(x * 1000) / 1000;
  const k = [sleutel, r(pen.k), r(pen.ox - cx), r(pen.oy - cy), r(PW), r(PH)].join("|");
  let ketens = ketensPerPagina.get(c.p);
  if (!ketens) ketensPerPagina.set(c.p, (ketens = new Map()));
  const oud = ketens.get(k);
  const [bx, by] = oud ? [oud.cx, oud.cy] : [cx, cy];
  const penB = new Pen(pen.c, pen.g, pen.ox - cx + bx, pen.oy - cy + by, pen.k);
  const vang = (f: (i: number, p: Pen) => void) => {
    const uit: string[] = [];
    const echt = c.p.delen;
    for (let i = 0; i < n; i++) {
      c.p.delen = [];
      f(i, penB);
      uit.push(c.p.delen.join(""));
    }
    c.p.delen = echt;
    return uit;
  };
  const lagen: [string[], string[]] = [vang(laag1), vang(laag2)];
  const begint = (a: string[], b: string[]) => a.length <= b.length && a.every((x, i) => x === b[i]);
  const verder = oud && begint(oud.lagen[0], lagen[0]) && begint(oud.lagen[1], lagen[1]);
  const ids: [string[], string[]] = [[], []];
  for (const l of [0, 1] as const) {
    ids[l] = verder ? [...oud.ids[l]] : [];
    const nieuw = lagen[l].slice(verder ? oud.lagen[l].length : 0).join("");
    if (nieuw) {
      const nr = (ketenTeller.get(c.p) ?? 0) + 1;
      ketenTeller.set(c.p, nr);
      if (isPlat(nieuw)) {
        // P1/P2: plat stuk niet in <defs>, maar elk vakje schrijft het zelf (zelfde volgorde van tekenen)
        ids[l].push(`=${nieuw}`);
      } else {
        c.p.defs.push(`<g id="o${nr}">${nieuw}</g>`);
        ids[l].push(`o${nr}`);
      }
    }
  }
  ketens.set(k, { cx: bx, cy: by, lagen, ids });
  const dx = Math.round(((cx - bx) / mm) * 1000) / 1000;
  const dy = Math.round((-(cy - by) / mm) * 1000) / 1000;
  for (const laag of ids)
    for (const id of laag)
      c.p.ruw(id.startsWith("=") ? `<g transform="translate(${dx} ${dy})">${id.slice(1)}</g>` : `<use href="#${id}" x="${dx}" y="${dy}"/>`);
}

function boek(c: Doek, pen: Pen, card: Kaart, v: string) {
  blok(c, pen, card, `boek|${v}`, () => {
    drawBook(c, pen, card);
    if (v === "back") backHatch(c, pen, card);
  });
}

/** Fijne schuine arcering op de kaft boven als de achterkant boven ligt. K4: per lijn gegroepeerd per grijstint. */
function backHatch(c: Doek, pen: Pen, card: Kaart, gap = 1.15 * mm, w = 0.3) {
  const g = pen.g;
  const [cx, cy, PW, PH] = card;
  const yEdge = ((cy + PH - pen.oy) / pen.k - g.T) / S;
  const poly = (
    [
      [0, 0, g.T],
      [g.L, 0, g.T],
      [g.L, yEdge + 40 * g.u, g.T],
      [0, yEdge + 40 * g.u, g.T],
    ] as P3[]
  ).map((p) => pen.xy(p));
  c.knip(c.padVorm(poly), () => {
    const seg = 1.5 * mm;
    const nSeg = Math.trunc((PH * 1.42) / seg) + 1;
    for (let i = 0; i < Math.trunc((PW + 2 * PH) / gap); i++) {
      const xa = cx - PH + i * gap;
      // opeenvolgende stukjes met dezelfde (afgeronde) tint worden één lijn
      let start = 0;
      let tint = "";
      const kleurVan = (j: number) => {
        const ya = cy + (j * seg) / 1.42;
        const dep = ((ya - pen.oy) / pen.k - g.T) / S;
        const t = (dep - g.FADE) / Math.max(1e-6, yEdge - g.FADE);
        return mix(HATCH, t);
      };
      const teken = (j0: number, j1: number, col: RGB) => {
        const ya = cy + (j0 * seg) / 1.42;
        const yb = cy + ((j1 + 1.05) * seg) / 1.42;
        c.lijn(
          [
            [xa + (ya - cy), ya],
            [xa + (yb - cy), yb],
          ],
          w,
          col,
          undefined,
          0,
        );
      };
      let col = kleurVan(0);
      tint = kleur(col);
      for (let j = 1; j < nSeg; j++) {
        const cj = kleurVan(j);
        if (kleur(cj) !== tint) {
          teken(start, j - 1, col);
          start = j;
          col = cj;
          tint = kleur(cj);
        }
      }
      teken(start, nSeg - 1, col);
    }
  });
}

// ====================================================================== draden en scènes
type Sleutel = (string | number)[];
const sk = (k: Sleutel) => k.join("|");

/** De gedeelde (zware) gegevens van een draad: dicht gemaakt, per aanzicht omgezet en op zichtbaarheid verdeeld.
 * K4: een draad met dezelfde punten komt in veel vakjes terug; dit wordt één keer per stappenblad berekend. */
let draadTeller = 0;
class DraadData {
  id = ++draadTeller;
  pts: P3[];
  xr: [number, number];
  private perAanzicht = new Map<string, { pv: P3[]; raw: P3[]; runs: [boolean, P3[]][] }>();
  constructor(
    private g: Geom,
    public raw: P3[],
  ) {
    this.pts = dense(g, raw);
    const xs = raw.map((q) => q[0]);
    this.xr = [Math.min(...xs), Math.max(...xs)];
  }
  aanzicht(v: string) {
    let a = this.perAanzicht.get(v);
    if (!a) {
      const pv = this.pts.map((p) => this.g.tf(p, v));
      a = { pv, raw: this.raw.map((p) => this.g.tf(p, v)), runs: runs(this.g, pv) };
      this.perAanzicht.set(v, a);
    }
    return a;
  }
}

class Thread {
  raw: P3[];
  pts: P3[];
  xr: [number, number];
  data: DraadData;
  /** De genormaliseerde sleutel als tekst (één keer berekend; voor de weefregels). */
  nk: string;
  constructor(
    g: Geom,
    public key: Sleutel,
    pts: P3[],
    public order: number,
  ) {
    this.nk = sk(norm(key));
    this.data = draadData(g, pts);
    this.raw = this.data.raw; // weinig hoekpunten: kruisingen worden hierop gezocht
    this.pts = this.data.pts; // dicht: zichtbaarheid, tekenen
    this.xr = this.data.xr;
  }
}

// cache per stappenblad (aan tijdens maakStappenblad), per meetkunde
let draadCaches: WeakMap<Geom, Map<string, DraadData>> | null = null;
function draadData(g: Geom, pts: P3[]): DraadData {
  if (!draadCaches) return new DraadData(g, [...pts]);
  let cache = draadCaches.get(g);
  if (!cache) draadCaches.set(g, (cache = new Map()));
  const s = pts.map((p) => p.join(",")).join(";");
  let d = cache.get(s);
  if (!d) cache.set(s, (d = new DraadData(g, [...pts])));
  return d;
}

/** Raster van punten (pt) om snel te tellen hoeveel er in een vak of cirkel liggen. */
class PuntRaster<T> {
  private cel: number;
  private vakjes = new Map<number, [number, number, T][]>();
  /** Getalsleutel per vakje (3.4: sneller dan tekst); ruim genoeg voor elke pagina (± 50.000 vakjes per as). */
  private static sleutel = (i: number, j: number) => (i + 50000) * 100000 + (j + 50000);
  constructor(punten: [number, number, T][], cel: number) {
    this.cel = cel;
    for (const p of punten) {
      const k = PuntRaster.sleutel(Math.floor(p[0] / cel), Math.floor(p[1] / cel));
      let v = this.vakjes.get(k);
      if (!v) this.vakjes.set(k, (v = []));
      v.push(p);
    }
  }
  /** Punten in het vak (x0..x1, y0..y1) (randen niet uitgesloten; de aanroeper toetst precies). */
  in(x0: number, y0: number, x1: number, y1: number): [number, number, T][] {
    const uit: [number, number, T][] = [];
    for (let i = Math.floor(x0 / this.cel); i <= Math.floor(x1 / this.cel); i++)
      for (let j = Math.floor(y0 / this.cel); j <= Math.floor(y1 / this.cel); j++) {
        const v = this.vakjes.get(PuntRaster.sleutel(i, j));
        if (v) for (const p of v) uit.push(p);
      }
    return uit;
  }
}

type Rel = (a: Sleutel, b: Sleutel, cover: string) => string | null | undefined;

class Scene {
  old: Thread[] = [];
  cur: [Sleutel, P3[]][] = [];
  cur_raw: [Sleutel, P3[]][] = [];
  rel: Rel = () => null;
  /** Weefregels op genormaliseerde sleutels (tekst) en de sleutels die erin voorkomen. */
  relTabel = new Map<string, string>();
  relSleutels = new Set<string>();
  needle = true;
  lens: P3 | null = null;
  tag: string | null = null;
  knot: number | null = null;
  holes_shown = true;
  dotted: P3[][] = [];
  opening = false;
  tail_end: P3 | null = null;
  knot_in: P3 | null = null;
  section: "start" | "finish" | null = null;
  x0 = 0.0;
  card: Kaart = [0, 0, 0, 0];
  constructor(
    public g: Geom,
    public holes: Map<number, [number, number]>,
    public view: "front" | "back" = "front",
  ) {}
  phys(s: string): string {
    if (s === "S") return "spine";
    const top = this.view === "front" ? "front" : "back";
    return s === "top" ? top : top === "front" ? "back" : "front";
  }
  relation(ka: Sleutel, kb: Sleutel, cover: string, oa: number, ob: number): string {
    let r = this.rel(ka, kb, cover);
    if (r === null || r === undefined) {
      const r2 = this.rel(kb, ka, cover);
      if (r2 !== null && r2 !== undefined) r = r2 === "over" ? "under" : "over";
    }
    return r || (oa > ob ? "over" : "under");
  }
}

const hole3 = (sc: Scene, h: number, cover: string): P3 => {
  const [x, y] = sc.holes.get(h)!;
  return [x, y, sc.g.cz(cover)];
};

function crossings(g: Geom, A: P3[], Bp: P3[], minEnd = 0.9): [P3, string][] {
  const out: [P3, string][] = [];
  const ends = [A[0]!, A[A.length - 1]!, Bp[0]!, Bp[Bp.length - 1]!];
  const me = minEnd * g.u;
  for (let ia = 0; ia < A.length - 1; ia++) {
    const a1 = A[ia]!;
    const a2 = A[ia + 1]!;
    const sa = g.surf(a1);
    if (sa === null || sa !== g.surf(a2)) continue;
    const [i, j] = sa === "top" || sa === "bottom" ? [0, 1] : [0, 2];
    for (let ib = 0; ib < Bp.length - 1; ib++) {
      const b1 = Bp[ib]!;
      const b2 = Bp[ib + 1]!;
      if (g.surf(b1) !== sa || g.surf(b2) !== sa) continue;
      if (Math.max(a1[0], a2[0]) < Math.min(b1[0], b2[0]) || Math.max(b1[0], b2[0]) < Math.min(a1[0], a2[0])) continue;
      const d1 = [a2[i]! - a1[i]!, a2[j]! - a1[j]!];
      const d2 = [b2[i]! - b1[i]!, b2[j]! - b1[j]!];
      const den = d1[0]! * d2[1]! - d1[1]! * d2[0]!;
      if (Math.abs(den) < 1e-12) continue;
      const t = ((b1[i]! - a1[i]!) * d2[1]! - (b1[j]! - a1[j]!) * d2[0]!) / den;
      const v = ((b1[i]! - a1[i]!) * d1[1]! - (b1[j]! - a1[j]!) * d1[0]!) / den;
      if (!(0 <= t && t <= 1 && 0 <= v && v <= 1)) continue;
      const p = [0, 1, 2].map((q) => a1[q]! + (a2[q]! - a1[q]!) * t) as P3;
      if (ends.some((e) => dist(p, e) < me) || (out.length && dist(out[out.length - 1]![0], p) < 0.6 * g.u)) continue;
      out.push([p, sa]);
    }
  }
  return out;
}

function localPiece(pts: P3[], p: P3, r: number): P3[] | null {
  const idx = pts.flatMap((q, i) => (dist(q, p) <= r ? [i] : []));
  if (!idx.length) return null;
  return pts.slice(Math.max(0, Math.min(...idx) - 1), Math.min(pts.length - 1, Math.max(...idx) + 1) + 1);
}

/** Ronde puntjes ongeveer 2,5 × de lijndikte uit elkaar: draad binnen in het blok. */
function dottedLine(c: Doek, xy: P2[], w: number, col: RGB = CUR) {
  if (xy.length < 2) return;
  c.lijn(xy, w, col, [0.01, 2.5 * w], 1);
}

function stroke(c: Doek, pen: Pen, pts: P3[], w: number, col: RGB, casing: number | null = null) {
  const xy = pts.map((p) => pen.xy(p));
  if (casing) c.lijn(xy, casing, WHITE);
  c.lijn(xy, w, col);
}

function needle(c: Doek, P: P2, u: P2, ln: number, wd?: number) {
  wd ??= ln * 0.06;
  const [ux, uy] = u;
  const [nx, ny] = [-uy, ux];
  const [ex, ey] = P;
  const pts: P2[] = [[ex + ux * ln, ey + uy * ln]];
  for (const [f, wf] of [
    [0.72, 0.85],
    [0.35, 1.0],
    [0.05, 1.0],
  ])
    pts.push([ex + ux * ln * f! + nx * wd * wf!, ey + uy * ln * f! + ny * wd * wf!]);
  const bk: P2 = [ex - ux * 1.3 * mm, ey - uy * 1.3 * mm];
  pts.push([bk[0] + nx * wd * 0.7, bk[1] + ny * wd * 0.7], [bk[0] - nx * wd * 0.7, bk[1] - ny * wd * 0.7]);
  for (const [f, wf] of [
    [0.05, 1.0],
    [0.35, 1.0],
    [0.72, 0.85],
  ])
    pts.push([ex + ux * ln * f! - nx * wd * wf!, ey + uy * ln * f! - ny * wd * wf!]);
  c.vlak(pts, STEEL, STEEL, 0.2);
  c.lijn(
    [
      [ex - ux * 0.55 * mm, ey - uy * 0.55 * mm],
      [ex + ux * 0.9 * mm, ey + uy * 0.9 * mm],
    ],
    0.22 * mm,
    WHITE,
  );
}

function arrowhead(c: Doek, P: P2, u: P2, sz: number) {
  const [ux, uy] = u;
  const [nx, ny] = [-uy, ux];
  c.vlak(
    [
      [P[0] + ux * sz * 0.6, P[1] + uy * sz * 0.6],
      [P[0] - ux * sz * 0.5 + nx * sz * 0.5, P[1] - uy * sz * 0.5 + ny * sz * 0.5],
      [P[0] - ux * sz * 0.5 - nx * sz * 0.5, P[1] - uy * sz * 0.5 - ny * sz * 0.5],
    ],
    CUR,
    WHITE,
    0.5,
    true,
  );
}

function midArrow(c: Doek, pts: P2[], sz: number) {
  let lng = 0;
  for (let i = 0; i < pts.length - 1; i++) lng += dist(pts[i]!, pts[i + 1]!);
  if (lng < 3.2 * mm) return;
  const half = lng / 2;
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = dist(pts[i]!, pts[i + 1]!);
    if (d > 0 && acc + d >= half) {
      const f = (half - acc) / d;
      const P: P2 = [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * f, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * f];
      arrowhead(c, P, [(pts[i + 1]![0] - pts[i]![0]) / d, (pts[i + 1]![1] - pts[i]![1]) / d], sz);
      return;
    }
    acc += d;
  }
}

/** Eén eerdere draad: dun grijs, met een witte rand behalve op de rugkant (daar komen de draden samen).
 * K4: elke draad als één pad: eerst de witte rand van alle stukken buiten de rug, dan de draad zelf. */
function tekenOudeDraad(c: Doek, pen: Pen, g: Geom, t: Thread, v: string, wo: number, caseO: number) {
  const randen: P2[][] = [];
  const draden: P2[][] = [];
  for (const [vis, run] of t.data.aanzicht(v).runs) {
    if (!vis || run.length < 2) continue;
    draden.push(run.map((p) => pen.xy(p)));
    let seg = [run[0]!];
    let onS = g.surf(run[0]!) === "S"; // geen witte rand op de rugkant (draden komen samen)
    for (const p of run.slice(1)) {
      const s_ = g.surf(p) === "S";
      seg.push(p);
      if (s_ !== onS) {
        if (!onS) randen.push(seg.map((q) => pen.xy(q)));
        seg = [p];
        onS = s_;
      }
    }
    if (seg.length > 1 && !onS) randen.push(seg.map((q) => pen.xy(q)));
  }
  c.lijnen(randen, caseO, WHITE);
  c.lijnen(draden, wo, OLD);
}

function render(c: Doek, pen: Pen, sc: Scene, card: Kaart, kk = 1.0) {
  const g = sc.g;
  const v = sc.view;
  const lay = g.lay;
  const wc = lay.tw * kk ** 0.5;
  const wo = wc * 0.55;
  const caseO = wo + 1.8 * kk ** 0.5;
  const caseC = wc * 2;
  boek(c, pen, card, v);
  const olds: [Thread, P3[]][] = [...sc.old].sort((a, b) => a.order - b.order).map((t) => [t, t.data.aanzicht(v).pv]);
  const raws = new Map(olds.map(([t]) => [t, t.data.aanzicht(v).raw]));
  // K4: de eerdere draden (eerst alle draden, dan de stukjes waar een draad onder een eerdere doorgaat)
  const onder = (ta: Thread, i: number, p_: Pen) => {
    if (!sc.relSleutels.has(ta.nk)) return; // K4: snel: deze draad staat in geen enkele weefregel
    const T = sc.relTabel;
    for (const [tb, pb] of olds.slice(0, i)) {
      if (!sc.relSleutels.has(tb.nk)) continue;
      // geen weefregel: de latere draad ligt erop
      if (!T.get(`${ta.nk}#${tb.nk}#front`) && !T.get(`${tb.nk}#${ta.nk}#front`) && !T.get(`${ta.nk}#${tb.nk}#back`) && !T.get(`${tb.nk}#${ta.nk}#back`)) continue;
      if (ta.xr[1] < tb.xr[0] || tb.xr[1] < ta.xr[0]) continue;
      for (const [p, s] of crossings(g, raws.get(ta)!, raws.get(tb)!))
        if (!g.hidden(p) && sc.relation(ta.key, tb.key, sc.phys(s), ta.order, tb.order) === "under") {
          const piece = localPiece(pb, p, 1.5 * g.u);
          if (piece) stroke(c, p_, piece, wo, OLD, caseO);
        }
    }
  };
  keten(c, pen, card, `oud|${v}|${wo}|${caseO}`, olds.length, (i, p_) => tekenOudeDraad(c, p_, g, olds[i]![0], v, wo, caseO), (i, p_) => onder(olds[i]![0], i, p_));
  if (sc.holes_shown) drawHoles(c, pen, sc, kk);
  if (sc.opening) {
    const zm = g.T / 2;
    for (const [a, b] of [
      [
        [0, 0, zm],
        [g.L, 0, zm],
      ],
      [
        [0, 0, zm],
        [0, g.D, zm],
      ],
    ] as [P3, P3][])
      c.lijn([pen.xy(g.tf(a, v)), pen.xy(g.tf(b, v))], 0.45 * kk ** 0.4, OLD);
  }
  for (const pts of sc.dotted)
    dottedLine(
      c,
      pts.map((p) => pen.xy(g.tf(p, v))),
      wc * 0.8,
    );
  if (sc.tail_end) {
    const [X, Y] = pen.xy(g.tf(sc.tail_end, v));
    c.cirkel(X, Y, 0.7 * mm * kk ** 0.3, WHITE, CUR, 0.6);
  }
  if (sc.knot_in) {
    const [X, Y] = pen.xy(g.tf(sc.knot_in, v));
    c.cirkel(X, Y, 0.55 * mm * kk ** 0.3, CUR);
  }
  if (sc.knot !== null) {
    const [X, Y] = pen.xy(g.tf(hole3(sc, sc.knot, "front"), v));
    c.cirkel(X, Y, 0.85 * mm * kk ** 0.3, CUR);
  }
  if (!sc.cur.length) return;
  const pieces = sc.cur.map(([key, pts]) => [key, pts.map((p) => g.tf(p, v))] as const);
  let allp: P3[] = [];
  for (const [, pv] of pieces) allp = allp.length ? [...allp, ...pv.slice(1)] : [...pv];
  const rr = runs(g, allp);
  for (const [vis, run] of rr)
    if (!vis)
      c.lijn(
        run.map((p) => pen.xy(p)),
        0.9 * kk ** 0.4,
        CUR,
        [1.6 * kk ** 0.5, 1.1 * kk ** 0.5],
        0,
      );
  for (const [vis, run] of rr)
    if (vis)
      c.lijn(
        run.map((p) => pen.xy(p)),
        caseC,
        WHITE,
      );
  for (const [vis, run] of rr)
    if (vis)
      c.lijn(
        run.map((p) => pen.xy(p)),
        wc,
        CUR,
      );
  const fixes: [Thread, P3[], P3][] = [];
  const overs: [Thread, P3[], P3][] = [];
  for (const [key, raw] of sc.cur_raw) {
    const pv = raw.map((p) => g.tf(p, v));
    const xr = [Math.min(...pv.map((q) => q[0])), Math.max(...pv.map((q) => q[0]))];
    for (const [t, po] of olds) {
      if (t.xr[1] < xr[0]! - 1 || xr[1]! + 1 < t.xr[0]) continue;
      for (const [p, s] of crossings(g, pv, raws.get(t)!, 0.3)) {
        if (g.hidden(p)) continue;
        (sc.relation(key, t.key, sc.phys(s), 1e9, t.order) === "under" ? fixes : overs).push([t, po, p]);
      }
    }
  }
  for (const [, po, p] of fixes) {
    const piece = localPiece(po, p, 1.6 * g.u);
    if (piece)
      c.lijn(
        piece.map((q) => pen.xy(q)),
        caseC * 1.05,
        WHITE,
      );
  }
  for (const [t, po] of olds)
    for (const [, , p] of fixes) {
      if (overs.some(([t2, , p2]) => t === t2 && dist(p, p2) < 2.5 * g.u)) continue;
      const piece = localPiece(po, p, 2.2 * g.u);
      if (piece) for (const [vis, run] of runs(g, piece)) if (vis) stroke(c, pen, run, wo, OLD);
    }
  const xyruns = rr.filter(([vis]) => vis).map(([, run]) => run.map((p) => pen.xy(p)));
  for (const xy of sc.needle ? xyruns.slice(0, -1) : xyruns) midArrow(c, xy, lay.asz * mm * kk ** 0.5);
  if (sc.needle) {
    const a = pen.xy(allp[allp.length - 4]!);
    const b = pen.xy(allp[allp.length - 1]!);
    const d = dist(a, b) || 1;
    needle(c, b, [(b[0] - a[0]) / d, (b[1] - a[1]) / d], g.NL * Math.min(kk, 1.6));
  }
}

function drawHoles(c: Doek, pen: Pen, sc: Scene, kk = 1.0) {
  const g = sc.g;
  const v = sc.view;
  const cover = v === "front" ? "front" : "back";
  const [cx, cy, PW, PH] = sc.card;
  const pts = new Map<number, P2>();
  for (const h of sc.holes.keys()) {
    const q = pen.xy(g.tf(hole3(sc, h, cover), v));
    if (cx - 3 * mm < q[0] && q[0] < cx + PW + 3 * mm && cy < q[1] && q[1] < cy + PH) pts.set(h, q);
  }
  const r = 0.5 * mm * Math.min(kk, 1.5) ** 0.5;
  const f = g.lay.labf * Math.min(kk, 1.5) ** 0.5;
  const ink: P2[] = [];
  for (const t of sc.old) for (let i = 0; i < t.pts.length; i += 2) if (!g.hidden(g.tf(t.pts[i]!, v))) ink.push(pen.xy(g.tf(t.pts[i]!, v)));
  for (const [, p_] of sc.cur) for (let i = 0; i < p_.length; i += 2) ink.push(pen.xy(g.tf(p_[i]!, v)));
  const vc = -f * 0.12 * mm;
  const inkRaster = new PuntRaster(ink.map(([x, y]) => [x, y, 0] as [number, number, number]), 3 * mm);
  // 3.4: de andere gaten in de buurt via een raster (zelfde toets als langs alle gaten, alleen sneller)
  const gatRaster = new PuntRaster([...pts].map(([h, [x, y]]) => [x, y, h] as [number, number, number]), 3 * mm);
  const placed: [number, number, number, number][] = [];
  const keuzes: [number, number, number, number, string, [number, number, number, number]][] = [];
  for (const [h, [X, Y]] of [...pts].sort((a, b) => a[0] - b[0])) {
    const w = f * 0.5 * 0.3528 * mm * String(h).length * 1.05;
    const hg = f * 0.72 * 0.3528 * mm;
    let best: [number, number, number, string, [number, number, number, number]] | null = null;
    const opties: [number, number, string][] = [
      [-0.5 * mm, 0.9 * mm, "c"],
      [-0.85 * mm, vc, "r"],
      [0.85 * mm, vc, "l"],
      [-0.5 * mm, -0.9 * mm - hg, "c"],
      [-0.85 * mm, 0.5 * mm, "r"],
      [0.85 * mm, 0.5 * mm, "l"],
    ];
    opties.forEach(([dx, dy, al], n_) => {
      const x0 = X + dx - (al === "r" ? w : al === "c" ? w / 2 : 0);
      const box: [number, number, number, number] = [x0, Y + dy, x0 + w, Y + dy + hg];
      let sc_ = n_ * 0.3 + 20 * placed.filter((b) => !(box[2] < b[0] || b[2] < box[0] || box[3] < b[1] || b[3] < box[1])).length;
      const bc: P2 = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
      const own = dist(bc, [X, Y]);
      const rd = own * 1.7;
      for (const [qx, qy, h2] of gatRaster.in(Math.min(bc[0] - rd, box[0] - 0.2 * mm), Math.min(bc[1] - rd, box[1] - 0.2 * mm), Math.max(bc[0] + rd, box[2] + 0.2 * mm), Math.max(bc[1] + rd, box[3] + 0.2 * mm)))
        if (h2 !== h && (dist(bc, [qx, qy]) < rd || (box[0] - 0.2 * mm < qx && qx < box[2] + 0.2 * mm && box[1] - 0.2 * mm < qy && qy < box[3] + 0.2 * mm)))
          sc_ += 20;
      for (const [qx, qy] of inkRaster.in(box[0], box[1], box[2], box[3])) if (box[0] < qx && qx < box[2] && box[1] < qy && qy < box[3]) sc_ += 0.6;
      if (best === null || sc_ < best[0]) best = [sc_, dx, dy, al, box];
    });
    const [, dx, , al, box] = best!;
    placed.push(box);
    keuzes.push([h, X, Y, dx, al, box]);
  }
  // K4: gaten en nummers zijn in veel vakjes gelijk (zelfde plaats op het kaartje, zelfde keuze voor elk nummer):
  // één keer per pagina tekenen als blok. De keuzes hierboven blijven per vakje berekend (ze ontwijken de draden).
  const rr = (x: number) => Math.round(x * 1000) / 1000;
  const sleutel = ["gaten", v, rr(r), rr(f), ...[...pts].map(([h, [X, Y]]) => `${h}:${rr(X - cx)},${rr(Y - cy)}`), ...keuzes.map((k) => `${k[0]}${k[4]}${rr(k[5][1] - k[2])}`)].join("|");
  blok(c, pen, sc.card, sleutel, () => {
    for (const [X, Y] of pts.values()) c.ellips(X - r, Y - r * 0.68, X + r, Y + r * 0.68, hex("#1E1E1E"));
    for (const [h, X, Y, dx, al, box] of keuzes) {
      if (v === "back") c.rechthoek(box[0] - 0.25 * mm, box[1] - 0.25 * mm, box[2] - box[0] + 0.5 * mm, box[3] - box[1] + 0.5 * mm, WHITE);
      c.tekst(X + dx, box[1], String(h), B, f, NUM, al as "l" | "c" | "r");
    }
  });
}

function lens(c: Doek, pen: Pen, sc: Scene, card: Kaart) {
  const g = sc.g;
  const zoom = g.lay.zoom;
  const Rr = g.lay.lens_r * mm;
  const [fx, fy] = pen.xy(g.tf(sc.lens!, sc.view));
  const rf = Rr / zoom;
  const [cx, cy, PW, PH] = card;
  const imp: [P2, number][] = [];
  for (const [, pts] of sc.cur) for (let i = 0; i < pts.length; i += 2) imp.push([pen.xy(g.tf(pts[i]!, sc.view)), 6]);
  const cover = sc.view === "front" ? "front" : "back";
  for (const h of sc.holes.keys()) imp.push([pen.xy(g.tf(hole3(sc, h, cover), sc.view)), 4]);
  for (const t of sc.old) for (let i = 0; i < t.pts.length; i += 4) if (!g.hidden(g.tf(t.pts[i]!, sc.view))) imp.push([pen.xy(g.tf(t.pts[i]!, sc.view)), 1]);
  const impRaster = new PuntRaster(imp.map(([[x, y], w]) => [x, y, w] as [number, number, number]), 6 * mm);
  const tagW = sc.tag ? 26 * mm : 0;
  const br = g.lay.br * mm;
  let best: [number, number, number] | null = null;
  const topC = cy + PH - Rr - 1.2 * mm;
  const loC = cy + g.CAP + Rr + 0.8 * mm;
  for (const ly of [topC, (topC + loC) / 2, loC]) {
    if (ly < loC - 1e-6) continue;
    for (let i = 0; i < 41; i++) {
      const lx = cx + Rr + 1.2 * mm + ((PW - 2 * Rr - 2.4 * mm) * i) / 40;
      if (lx - Rr < cx + 2 * br + 4 * mm + tagW && ly + Rr > cy + PH - 2 * br - 4 * mm) continue;
      if (dist([lx, ly], [fx, fy]) < Rr + rf + 2 * mm) continue;
      let s_ = 0;
      const rr = Rr + 0.8 * mm;
      for (const [px, py, w] of impRaster.in(lx - rr, ly - rr, lx + rr, ly + rr)) if ((px - lx) ** 2 + (py - ly) ** 2 < rr ** 2) s_ += w;
      s_ += (dist([lx, ly], [fx, fy]) / mm) * 0.15;
      if (best === null || s_ < best[0]) best = [s_, lx, ly];
    }
  }
  if (best === null) return;
  const [, lx, ly] = best;
  c.cirkel(fx, fy, rf, null, INK, 0.5);
  const d = dist([fx, fy], [lx, ly]);
  const [ux, uy] = [(lx - fx) / d, (ly - fy) / d];
  c.lijn(
    [
      [fx + ux * rf, fy + uy * rf],
      [lx - ux * Rr, ly - uy * Rr],
    ],
    0.5,
    INK,
    undefined,
    0,
  );
  const lp = new Pen(c, g, lx - (fx - pen.ox) * zoom, ly - (fy - pen.oy) * zoom, pen.k * zoom);
  c.knip(c.cirkelVorm(lx, ly, Rr), () => {
    c.rechthoek(lx - Rr, ly - Rr, 2 * Rr, 2 * Rr, WHITE);
    c.loep = [lx, ly, Rr];
    render(c, lp, sc, card, zoom * 0.62);
    c.loep = null;
  });
  c.cirkel(lx, ly, Rr, null, INK, 0.8);
}

// ====================================================================== kaarten
type Loop = [string, Letter, number];

function wrapRuns(runs_: Loop[], width: number): [string, Letter, number, number][][] {
  const lines: [string, Letter, number, number][][] = [];
  let cur: [string, Letter, number, number][] = [];
  let w = 0;
  for (const [txt, font, size] of runs_)
    for (const word of txt.split(/\s+/).filter(Boolean)) {
      const ww = breedtePt(word, font, size);
      let sp = cur.length ? breedtePt(" ", font, size) : 0;
      if (cur.length && w + sp + ww > width) {
        lines.push(cur);
        cur = [];
        w = 0;
        sp = 0;
      }
      cur.push([word, font, size, sp]);
      w += sp + ww;
    }
  if (cur.length) lines.push(cur);
  return lines;
}

function drawText(c: Doek, x: number, y: number, runs_: Loop[], width: number, lead: number) {
  for (const ln of wrapRuns(runs_, width)) {
    let xx = x;
    for (const [word, font, size, sp] of ln) {
      xx += sp;
      c.tekst(xx, y, word, font, size, INK);
      xx += breedtePt(word, font, size);
    }
    y -= lead;
  }
}

function badge(c: Doek, g: Geom, x: number, y: number, label: string, col: RGB = CUR) {
  const br = g.lay.br * mm;
  c.cirkel(x, y, br, col);
  const f = (br / mm) * (label.length < 2 ? 3.35 : label.length < 3 ? 2.9 : 2.4);
  c.tekst(x, y - f * 0.34, label, B, f, WHITE, "c");
}

const cardBox = (c: Doek, x: number, y: number, w: number, h: number) => c.rechthoek(x, y, w, h, WHITE, BORDER, 0.6, 2.6 * mm);

function caption(c: Doek, g: Geom, x: number, y: number, runs_: Loop[], cap: number) {
  c.lijn(
    [
      [x + 3 * mm, y + cap],
      [x + g.PW - 3 * mm, y + cap],
    ],
    0.4,
    RULE,
    undefined,
    0,
  );
  const cf1 = g.lay.cf1;
  drawText(c, x + 3.5 * mm, y + cap - cf1 * 0.5 * mm, runs_, g.PW - 7 * mm, cf1 * 1.12);
}

/** Verborgen knoop: de doorsnede door het knoopgat in een hoek van het vakje, weg van de knoop. */
function sectionInset(c: Doek, g: Geom, pen: Pen, sc: Scene, card: Kaart) {
  const [x, y, w, h] = card;
  const iw = Math.min(g.PW * 0.3, 30 * mm);
  const ih = iw * 0.45;
  const br = g.lay.br * mm;
  const ky = y + h - ih - 2.2 * mm;
  const kpt = sc.knot_in ?? (sc.dotted.length ? sc.dotted[0]![0]! : null);
  const left = kpt !== null && pen.xy(g.tf(kpt, sc.view))[0] > x + w / 2;
  const ix = left ? x + 2 * br + 6 * mm : x + w - iw - 2.2 * mm;
  c.rechthoek(ix, ky, iw, ih, WHITE, BORDER, 0.5, 1.2 * mm);
  knotSectionPt(c, ix + 2 * mm, ky + 1.2 * mm, iw - 4 * mm, ih - 2.6 * mm, sc.section!, 0.5);
}

/** template.knot_section in punten (zie handleiding.ts voor de uitleg). */
function knotSectionPt(c: Doek, x: number, y: number, w: number, h: number, kind: "start" | "finish", lw = 0.6) {
  const GR = hex("#737373");
  const top = y + h * 0.86;
  const bot = y + h * 0.14;
  const mid = (top + bot) / 2;
  const hx = x + w * 0.42;
  const gap = h * 0.07;
  const L = (x0: number, y0: number, x1: number, y1: number, b: number, col: RGB = [0, 0, 0], dash?: number[], cap = 0) =>
    c.lijn(
      [
        [x0, y0],
        [x1, y1],
      ],
      b,
      col,
      dash,
      cap,
    );
  L(x, top, x + w, top, lw * 1.6);
  L(x, bot, x + w, bot, lw * 1.6);
  for (const k of [1, 2]) {
    L(x, top - ((top - mid - gap) * k) / 3, x + w, top - ((top - mid - gap) * k) / 3, lw * 0.5, GR);
    L(x, bot + ((mid - gap - bot) * k) / 3, x + w, bot + ((mid - gap - bot) * k) / 3, lw * 0.5, GR);
  }
  L(x, mid + gap, x + w, mid + gap, lw * 0.5, GR);
  L(x, mid - gap, x + w, mid - gap, lw * 0.5, GR);
  L(x, bot, x, top, lw * 0.9);
  L(hx, bot - h * 0.04, hx, top + h * 0.04, lw * 0.5, GR, [0.6, 1.2]);
  const r = Math.max(0.8, lw * 1.6);
  const dot = (x0: number, y0: number, x1: number, y1: number) => L(x0, y0, x1, y1, lw * 1.4, [0, 0, 0], [0.01, lw * 1.4 * 2.5], 1);
  if (kind === "start") {
    dot(hx, mid, hx, bot);
    L(hx, bot, hx, y + h * 0.01, lw * 1.4, [0, 0, 0], undefined, 1);
    c.lijn(
      [
        [hx - r, y + h * 0.01 + r * 1.4],
        [hx, y + h * 0.01 - r * 0.2],
        [hx + r, y + h * 0.01 + r * 1.4],
      ],
      lw * 1.4,
      [0, 0, 0],
    );
    dot(hx, mid, x + w * 0.86, mid);
    c.cirkel(x + w * 0.86 + r, mid, r, WHITE, [0, 0, 0], lw * 0.8);
  } else {
    const fx = x + w * 0.12;
    L(fx, top + lw, hx, top + lw, lw * 2.2, [0, 0, 0], undefined, 1);
    c.cirkel(fx, top + lw, r * 0.9, [0, 0, 0]);
    dot(hx, top, hx, mid);
    const kx = x + w * 0.6;
    dot(hx, mid, kx, mid);
    dot(kx, mid, x + w * 0.74, mid);
    c.cirkel(kx, mid, r * 1.25, [0, 0, 0]);
  }
}

function frame(c: Doek, g: Geom, x: number, y: number, PH: number, CAP: number, sc: Scene, label: string, runs_: Loop[]) {
  cardBox(c, x, y, g.PW, PH);
  const card: Kaart = [x, y, g.PW, PH];
  sc.card = card;
  const ox = sc.view === "front" ? x + 3 * mm - sc.x0 * g.k : x + 3 * mm - (g.L - (sc.x0 + g.win)) * g.k;
  const pen = new Pen(c, g, ox, y + CAP + g.DOWN, g.k);
  c.p.groep(`data-vakje="${label}"`, () => {
    c.knip(c.rondeRechthoekVorm(x, y, g.PW, PH, 2.6 * mm), () => {
      c.kader = card;
      render(c, pen, sc, card);
      if (sc.lens) lens(c, pen, sc, card);
      if (sc.section) sectionInset(c, g, pen, sc, card);
      c.kader = null;
    });
  });
  const br = g.lay.br * mm;
  badge(c, g, x + br + 2.3 * mm, y + PH - br - 2.3 * mm, label);
  if (sc.tag) c.tekst(x + 2 * br + 3.6 * mm, y + PH - br - 2.3 * mm - g.lay.cf2 * 0.13 * mm, sc.tag, I, g.lay.cf2 * 0.95, INK);
  caption(c, g, x, y, runs_, CAP);
}

// ====================================================================== scènes uit de stappen van de schrijver
const holesF = (inst: Instance) => new Map([...holesOf(inst)].map(([h, v]) => [h, [Number(v[0]), Number(v[1])] as [number, number]]));

const relCache = new WeakMap<Instance, Map<string, string>>();
function relFromInst(inst: Instance): Map<string, string> {
  const c = relCache.get(inst);
  if (c) return c;
  const rel = new Map<string, string>();
  relCache.set(inst, rel);
  for (const wv of inst.weave ?? []) {
    const o = itemKeyStr(itemKey(wv.over));
    const un = itemKeyStr(itemKey(wv.under));
    for (const cov of ["front", "back"]) {
      const same = (wv.back ?? "same") === "same" || cov === "front";
      rel.set(`${o}#${un}#${cov}`, same ? "over" : "under");
      rel.set(`${un}#${o}#${cov}`, same ? "under" : "over");
    }
  }
  return rel;
}

const norm = (k: Sleutel): Sleutel => (k[0] === "line" || k[0] === "bridge" ? k.slice(0, 3) : k);

/** Pad op de rugkant dat bij px over de bundel kruist en er helemaal onder door gaat naar +d. */
function hookPath(g: Geom, px: number, d: number, half: number, z0: number, z1: number): P3[] {
  const u = g.u;
  const zz = (f: number) => z0 + (z1 - z0) * f;
  const xo = px - d * (half + 1.7 * u);
  const xe = px + d * (half + 1.7 * u);
  return chaikin(
    [
      [xo, -g.E, z0],
      [xo, -0.9 * u, zz(0.16)],
      [xo, -0.9 * u, zz(0.36)],
      [xo + d * 0.3 * u, -0.9 * u, zz(0.42)],
      [xe - d * 0.3 * u, -0.9 * u, zz(0.46)],
      [xe, -0.9 * u, zz(0.52)],
      [xe, -0.9 * u, zz(0.8)],
      [xe, -g.E, z1],
    ],
    2,
  );
}

function fanPart(g: Geom, px: number, off: number, z0: number, z1: number): P3[] {
  const a = z0 + (z1 - z0) * 0.16;
  const b = z0 + (z1 - z0) * 0.84;
  return chaikin(
    [
      [px, -g.E, z0],
      [px + off, -g.E, a],
      [px + off, -g.E, b],
      [px, -g.E, z1],
    ],
    2,
  );
}

const ander = (s: string) => (s === "back" ? "front" : "back");

/** Scène voor stap i (vanaf 0). part: null (hele stap), "a" (tot de haak, kant waar de omslag begint), "b" (de rest). */
function sceneFor(inst: Instance, steps: Step[], i: number, g: Geom, H: Map<number, [number, number]>, part0: string | null = null): Scene {
  let part = part0;
  const { u, T, E } = g;
  const sc = new Scene(g, H);
  const rel = relFromInst(inst);
  let order = 0;
  const strands = new Map<number, [number, number, number | undefined, string][]>(); // punt → [(gat, volgorde, to, s0)]
  for (const st of steps.slice(0, i)) {
    if (st.segment) {
      const [a, b, side] = st.segment;
      order += 1;
      sc.old.push(new Thread(g, ["line", Math.min(a, b), Math.max(a, b), side], [hole3(sc, a, side), hole3(sc, b, side)], order));
    }
    for (const w of st.wrap_data) {
      order += 1;
      const [x, y] = H.get(st.hole)!;
      if (w.kind === "spine")
        sc.old.push(
          new Thread(
            g,
            ["swrap", st.hole],
            [
              [x, y, g.TT],
              [x, -E, g.TT],
              [x, -E, -E],
              [x, y, -E],
            ],
            order,
          ),
        );
      else if (w.kind === "head" || w.kind === "tail") {
        const xe = w.kind === "head" ? -E : g.L + E;
        sc.old.push(
          new Thread(
            g,
            ["edge", st.hole, w.kind],
            [
              [x, y, g.TT],
              [xe, y, g.TT],
              [xe, y, -E],
              [x, y, -E],
            ],
            order,
          ),
        );
      } else {
        const s0 = st.verb === "enter" ? "back" : "front";
        const pt = Number(w.point);
        if (!strands.has(pt)) strands.set(pt, []);
        strands.get(pt)!.push([st.hole, order, w.to, s0]);
      }
    }
  }
  const st = i < steps.length ? steps[i]! : null;
  const hookD = new Map<number, number>();
  if (st)
    for (const w of st.wrap_data)
      if ((w.kind === "angled" || w.kind === "bridge") && w.hook_from !== null && w.hook_from !== undefined) {
        const pt = Number(w.point);
        if (w.hook_kind === "loop" || w.hook_kind === "through") hookD.set(pt, pt > H.get(st.hole)![0] ? 1 : -1);
        else hookD.set(pt, w.needle === "RIGHT" ? 1 : -1);
      }
  const halfs = new Map<number, number>();
  const Gs = 1.0 * u;
  for (const [pt, lst] of strands) {
    const n = lst.length;
    const half = ((n - 1) / 2) * Gs;
    halfs.set(pt, half);
    const sgn = hookD.get(pt) ?? -1;
    lst.forEach(([h, o, to, s0], j) => {
      const off = sgn * (half - j * Gs);
      if (to === undefined || to === null) {
        const [x, y] = H.get(h)!;
        sc.old.push(
          new Thread(
            g,
            ["wrap", h, pt],
            [
              [x, y, g.TT],
              [pt, -E, g.TT],
              ...fanPart(g, pt, off, T, 0),
              [pt, -E, -E],
              [x, y, -E],
            ],
            o,
          ),
        );
      } else {
        const s1 = ander(s0);
        const [za, zb] = s0 === "front" ? [T, 0] : [0, T];
        sc.old.push(
          new Thread(
            g,
            ["bridge", h, Math.trunc(Number(to)), pt],
            [hole3(sc, h, s0), [pt, -E, g.cz(s0)], ...fanPart(g, pt, off, za, zb), [pt, -E, g.cz(s1)], hole3(sc, Math.trunc(Number(to)), s1)],
            o,
          ),
        );
      }
    });
  }
  const hooked = new Map<string, number>();
  sc.relTabel = rel;
  for (const k of rel.keys()) {
    const [x, y] = k.split("#");
    sc.relSleutels.add(x!);
    sc.relSleutels.add(y!);
  }
  sc.rel = (a, b, cover) => {
    if (cover === "spine") {
      const hp = hooked.get(sk(a));
      if (hp !== undefined && (b[0] === "wrap" || b[0] === "bridge") && Math.abs((b[b.length - 1] as number) - hp) < 1e-6) return "under";
      return null;
    }
    return rel.get(`${sk(norm(a))}#${sk(norm(b))}#${cover}`) ?? null;
  };
  if (st === null) {
    sc.needle = false;
    return sc;
  }
  const h = st.hole;
  const [x, y] = H.get(h)!;
  let cur: [Sleutel, P3[]][];
  if (i === 0 && st.half === "start") {
    // verborgen knoop: vanuit de opening tussen de bladen (z = T/2) naar buiten door de kant waar de stap heen gaat
    const zm = g.T / 2;
    const out_ = st.verb === "enter" ? "back" : "front";
    cur = [[["start"], [hole3(sc, h, out_)]]];
    sc.dotted = [
      [[x, y, zm], hole3(sc, h, out_)],
      [
        [x, y, zm],
        [x, y + 10.0, zm],
      ],
    ];
    sc.tail_end = [x, y + 10.0, zm];
    sc.opening = true;
    sc.section = "start";
  } else if (i === 0) {
    cur = [[["start"], [[x - 7 * u, y + 7 * u, g.TT], hole3(sc, h, "front"), hole3(sc, h, "back")]]];
    sc.old.push(new Thread(g, ["tail"], [[x - 7 * u, y + 7 * u, g.TT], hole3(sc, h, "front")], 0));
  } else if (st.via === "bridge") {
    // over de rug aangekomen: recht door het gat
    const sIn = st.verb === "enter" ? "front" : "back";
    cur = [[["through", h], [hole3(sc, h, sIn), hole3(sc, h, ander(sIn))]]];
  } else {
    const prev = steps[i - 1]!.hole;
    const side = st.verb === "enter" ? "front" : "back";
    cur = [[["line", Math.min(prev, h), Math.max(prev, h), side], [hole3(sc, prev, side), hole3(sc, h, side), hole3(sc, h, ander(side))]]];
  }
  const s = st.verb === "enter" ? "back" : "front";
  let splitDone = false;
  let lands: number | null = null; // het gat waar een brug in landt
  for (const w of st.wrap_data) {
    const k = w.kind;
    const [zs, zo] = s === "front" ? [T + 1.2 * u, -1.2 * u] : [-1.2 * u, T + 1.2 * u];
    if (k === "spine")
      cur.push([
        ["swrap", h],
        [hole3(sc, h, s), [x, -4 * u, zs], [x, -4 * u, zo], hole3(sc, h, ander(s)), hole3(sc, h, s)],
      ]);
    else if (k === "head" || k === "tail") {
      const xe = k === "head" ? -11 * u : g.L + 6 * u;
      cur.push([
        ["edge", h, k],
        [hole3(sc, h, s), [xe, y, zs], [xe, y, zo], hole3(sc, h, ander(s)), hole3(sc, h, s)],
      ]);
    } else {
      const pt = Number(w.point);
      const to = w.kind === "bridge" ? Math.trunc(Number(w.to)) : null;
      const key: Sleutel = to ? ["bridge", h, to, pt] : ["wrap", h, pt];
      const [z0, z1] = s === "front" ? [T, 0.0] : [0.0, T];
      let pts: P3[] = [hole3(sc, h, s)];
      if (w.hook_from !== null && w.hook_from !== undefined && halfs.has(pt)) {
        const d = hookD.get(pt)!;
        const hp = hookPath(g, pt, d, halfs.get(pt)!, z0, z1);
        pts.push([hp[0]![0], -E, g.cz(s)]);
        hooked.set(sk(key), pt);
        sc.lens = [pt, -0.5 * u, T * 0.6];
        if (part === "a") {
          const n = Math.trunc(hp.length * 0.62);
          pts = [...pts, ...hp.slice(0, n), [hp[n]![0] + d * 4.5 * u, -3.0 * u, z0 + (z1 - z0) * 0.62]];
          cur.push([key, pts]);
          splitDone = true;
          break;
        }
        if (part === "b") {
          const n = Math.trunc(hp.length * 0.62);
          sc.old.push(new Thread(g, key, [hole3(sc, h, s), [hp[0]![0], -E, g.cz(s)], ...hp.slice(0, n)], 10 ** 6));
          const tail_: P3[] = to ? [hole3(sc, to, ander(s))] : [hole3(sc, h, ander(s)), hole3(sc, h, s)];
          cur = [[key, [...hp.slice(n - 1), [hp[hp.length - 1]![0], -E, g.cz(ander(s))], ...tail_]]];
          lands = to;
          part = "b-done";
          continue;
        }
        pts = [...pts, ...hp, [hp[hp.length - 1]![0], -E, g.cz(ander(s))]];
      } else
        pts.push(
          [pt, -E, g.cz(s)],
          [pt, -E, z0],
          [pt, -E, z1],
          [pt, -E, g.cz(ander(s))],
        );
      if (to) {
        pts.push(hole3(sc, to, ander(s)));
        lands = to;
      } else pts.push(hole3(sc, h, ander(s)), hole3(sc, h, s));
      cur.push([key, pts]);
    }
  }
  if (lands) splitDone = true; // de naald eindigt op de kaft, naar het gat waar hij in landt
  if (!splitDone) {
    const end: P3 = s === "front" ? [x + 2.5 * u, y - 2.5 * u, T + 6.5 * u] : [x + 1 * u, y - 1 * u, -(4 * u + (y - 1 * u) * S)];
    const l = cur[cur.length - 1]!;
    cur[cur.length - 1] = [l[0], [...l[1], end]];
  }
  sc.cur = cur.map(([kk, p]) => [kk, dense(g, p)]);
  sc.cur_raw = cur;
  return sc;
}

/** Een schuine omslag of brug die op beide kanten weeft krijgt twee vakjes (a = beginkant, b = andere kant). */
function splitNeeded(st: Step): boolean {
  for (const t of st.wraps) {
    const i = t.indexOf("on the other cover");
    if (i >= 0) {
      const a = t.slice(0, i);
      const b = t.slice(i + "on the other cover".length);
      if (a.includes("weaving") && (b.includes("weaving") || b.includes("back through"))) return true;
    }
  }
  return false;
}

/** Begin van het zichtbare venster (mm, vooraanzicht): de hele rug, of bij zoomen het deel rond de stap. */
function venster(g: Geom, lo: number, hi: number, end: number): number {
  if (!g.zoomed) return 0.0;
  const m = 6 * g.u;
  let x0: number;
  if (hi - lo <= g.win - 2 * m) x0 = lo - (g.win - (hi - lo)) / 2;
  else x0 = end - lo < hi - end ? end - m : end + m - g.win; // het naaldeinde in beeld, en zoveel van de draad erachter als past
  const step = g.win / 16;
  x0 = pyRound(x0 / step) * step;
  return Math.max(-m, Math.min(g.L - g.win + m, x0));
}

function span(sc: Scene, H: Map<number, [number, number]>, st: Step | null): [number, number, number] {
  const xs: number[] = [];
  for (const [, pts] of sc.cur_raw) for (const p of pts) if (-1 <= p[1] && p[1] <= sc.g.maxd + 1) xs.push(p[0]);
  if (!xs.length) {
    const x = st ? H.get(st.hole)![0] : sc.g.L / 2;
    return [x, x, x];
  }
  return [Math.min(...xs), Math.max(...xs), xs[xs.length - 1]!];
}

const hoofd = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const capitalize = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1).toLowerCase() : s);

function captionRuns(g: Geom, steps: Step[], i: number, part: string | null = null): Loop[] {
  const { cf1, cf2 } = g.lay;
  const st = steps[i]!;
  let main = `${capitalize(st.verb)} ${st.hole}${i === 0 ? ", leave a tail on the front" : ""}.`;
  if (st.half === "start") {
    const out_ = st.verb === "enter" ? "back" : "front";
    main = `${capitalize(st.verb)} ${st.hole} from inside.`;
    const wr = st.wraps.map((w) => hoofd(w) + ".");
    return [
      [main, B, cf1],
      [`Open the block halfway at hole ${st.hole}; push the needle from between the pages out through the ${out_} cover. Leave an 8 cm tail between the pages.`, R, cf2],
      ...wr.map((w) => [w, R, cf2] as Loop),
    ];
  }
  if (st.note) main = main.slice(0, -1) + " " + st.note + ".";
  let wraps = st.wraps.map(hoofd);
  if (part === "a") {
    for (let j = 0; j < wraps.length; j++)
      if (wraps[j]!.includes("on the other cover")) {
        wraps = [...wraps.slice(0, j), wraps[j]!.split(", on the other cover")[0] + " …"];
        break;
      }
    return [[main, B, cf1], ...wraps.map((w) => [w + (w.endsWith("…") ? "" : "."), R, cf2] as Loop)];
  }
  if (part === "b")
    for (let j = 0; j < wraps.length; j++) {
      const w = wraps[j]!;
      if (w.includes("on the other cover")) {
        const i2 = w.indexOf(", on the other cover");
        const rest = "… on the other cover" + w.slice(i2 + ", on the other cover".length);
        return [[rest + ".", R, cf2], ...wraps.slice(j + 1).map((w2) => [w2 + ".", R, cf2] as Loop)];
      }
    }
  return [[main, B, cf1], ...wraps.map((w) => [w + ".", R, cf2] as Loop)];
}

function tieRuns(g: Geom, inst: Instance): Loop[] {
  const { cf1, cf2 } = g.lay;
  if (inst.tie_wrap) return [[`Wrap around the ${inst.tie_wrap} edge to the front and tie off with the tail.`, B, cf1]];
  const [a, b] = inst.tie!;
  const far = b === inst.knot ? a : b;
  return [
    [`On the front, take the thread from ${far} to ${inst.knot} and tie off with the tail.`, B, cf1],
    [`The knot sits in hole ${inst.knot}.`, R, cf2],
  ];
}

/** Verborgen knoop, laatste stap: de afhechtlijn vet op de voorkant (of de omslag), dan gestippeld naar de knoop. */
function endScene(inst: Instance, steps: Step[], g: Geom, H: Map<number, [number, number]>): Scene {
  const n = steps.length - 1;
  const sc = sceneFor(inst, steps, n, g, H);
  sc.cur = [];
  sc.cur_raw = [];
  sc.lens = null;
  const k = inst.knot;
  const [x, y] = H.get(k)!;
  const zm = g.T / 2;
  const st = steps[steps.length - 1]!;
  let cur: [Sleutel, P3[]][];
  let lo: number;
  let hi: number;
  if (st.segment) {
    const far = st.segment[0];
    cur = [[["line", Math.min(far, k), Math.max(far, k), "front"], [hole3(sc, far, "front"), hole3(sc, k, "front")]]];
    [lo, hi] = [Math.min(H.get(far)![0], x), Math.max(H.get(far)![0], x)];
  } else {
    const xe = st.edge === "head" ? -11 * g.u : g.L + 6 * g.u;
    const [zs, zo] = [g.T + 1.2 * g.u, -1.2 * g.u];
    cur = [[["edge", k, st.edge!], [hole3(sc, k, "back"), [xe, y, zo], [xe, y, zs], hole3(sc, k, "front")]]];
    [lo, hi] = st.edge === "head" ? [0.0, x] : [x, g.L];
  }
  sc.cur_raw = cur;
  sc.cur = cur.map(([kk, p]) => [kk, dense(g, p)]);
  sc.needle = false;
  sc.dotted = [
    [hole3(sc, k, "front"), [x, y, zm]],
    [
      [x, y, zm],
      [x, y + 10.0, zm],
    ],
  ];
  sc.knot_in = [x, y + 4.0, zm];
  sc.opening = true;
  sc.section = "finish";
  sc.x0 = venster(g, lo, hi, x);
  return sc;
}

function endRuns(g: Geom, inst: Instance, steps: Step[]): Loop[] {
  const { cf1, cf2 } = g.lay;
  const st = steps[steps.length - 1]!;
  const k = inst.knot;
  let main = `Enter ${k} halfway${st.note ? " " + st.note : ""}.`;
  if (st.edge) main = `Wrap around the ${st.edge} edge to the front, then enter ${k} halfway.`;
  return [
    [main, B, cf1],
    [`Push the needle into hole ${k} and bring it out between the pages next to the starting tail.`, R, cf2],
    ["Tie thread and tail inside with a double knot, trim both to 5 mm, let the knot sink into the gap and close the block.", R, cf2],
  ];
}

function framesOf(inst: Instance, steps: Step[], g: Geom, H: Map<number, [number, number]>): [string, Scene, Loop[]][] {
  const out: [string, Scene, Loop[]][] = [];
  const hidden = steps.length > 0 && steps[steps.length - 1]!.half === "end";
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i]!;
    if (hidden && i === steps.length - 1) {
      out.push([String(i + 1), endScene(inst, steps, g, H), endRuns(g, inst, steps)]);
      return out;
    }
    for (const part of splitNeeded(st) ? ["a", "b"] : [null]) {
      const sc = sceneFor(inst, steps, i, g, H, part);
      if (part === "a") sc.view = st.verb === "enter" ? "back" : "front";
      else if (part === "b") {
        sc.view = st.verb === "enter" ? "front" : "back";
        sc.lens = null;
      }
      if (sc.view === "back") sc.tag = "back cover up";
      sc.x0 = venster(g, ...span(sc, H, st));
      out.push([`${i + 1}${part ?? ""}`, sc, captionRuns(g, steps, i, part)]);
    }
  }
  // afhechten
  const sc = sceneFor(inst, steps, steps.length, g, H);
  if (inst.tie) {
    const [a, b] = inst.tie;
    const far = b === inst.knot ? a : b;
    sc.cur_raw = [[["tie"], [hole3(sc, far, "front"), hole3(sc, inst.knot, "front")]]];
    sc.cur = sc.cur_raw.map(([k_, p_]) => [k_, dense(g, p_)]);
    sc.needle = false;
    sc.knot = inst.knot;
    sc.x0 = venster(g, Math.min(H.get(far)![0], H.get(inst.knot)![0]), Math.max(H.get(far)![0], H.get(inst.knot)![0]), H.get(inst.knot)![0]);
  } else {
    const x_ = H.get(inst.knot)![0];
    sc.x0 = venster(g, x_, x_, x_);
  }
  out.push([String(steps.length + 1), sc, tieRuns(g, inst)]);
  return out;
}

/** Het laatste vakje: elke draad op de voorkant, de afhechtlijn (of de omslag) erbij; geen knoop, geen gaten. */
function doneScene(inst: Instance, steps: Step[], g: Geom, H: Map<number, [number, number]>): Scene {
  const sc = sceneFor(inst, steps, steps.length, g, H);
  const order = Math.max(...sc.old.map((t) => t.order), 0) + 1;
  const k = inst.knot;
  const hidden = steps.length > 0 && steps[steps.length - 1]!.half === "end";
  if (inst.tie && hidden) {
    // de afhechtlijn is door de laatste stap genaaid (al in sc.old)
  } else if (inst.tie) {
    const [a, b] = inst.tie;
    const far = b === k ? a : b;
    sc.old.push(new Thread(g, ["line", Math.min(far, k), Math.max(far, k), "front"], [hole3(sc, far, "front"), hole3(sc, k, "front")], order));
  } else if (inst.tie_wrap) {
    const [x, y] = H.get(k)!;
    const xe = inst.tie_wrap === "head" ? -g.E : g.L + g.E;
    sc.old.push(
      new Thread(
        g,
        ["edge", k, inst.tie_wrap],
        [
          [x, y, g.TT],
          [xe, y, g.TT],
          [xe, y, -g.E],
          [x, y, -g.E],
        ],
        order,
      ),
    );
  }
  sc.knot = null;
  sc.holes_shown = false;
  return sc;
}

// ====================================================================== pagina's
function templateCard(c: Doek, g: Geom, inst: Instance, x: number, y: number, PH: number, CAP: number) {
  cardBox(c, x, y, g.PW, PH);
  const br = g.lay.br * mm;
  badge(c, g, x + br + 2.3 * mm, y + PH - br - 2.3 * mm, "T", INK);
  const H = holesOf(inst);
  const w = g.PW - 10 * mm;
  const s = w / inst.spine;
  const [px, py] = [x + 5 * mm, y + CAP + 6 * mm];
  const dep = (g.maxd + 6) * s;
  c.rechthoek(px, py, w, dep, WHITE, EDGE, 0.6);
  c.lijn(
    [
      [px, py],
      [px + w, py],
    ],
    1.3,
    INK,
    undefined,
    0,
  );
  const gapPt = minSpacing(inst)[0] * s;
  for (const [h, [hx, hy]] of H) {
    const [X, Y] = [px + hx * s, py + hy * s];
    c.cirkel(X, Y, 0.35 * mm, INK);
    if (gapPt >= 2.6 * mm) c.tekst(X + 0.5 * mm, Y + 0.6 * mm, String(h), B, g.lay.labf * 0.85, INK);
  }
  c.tekst(px + w, py - 3.2 * mm, "spine edge · whole spine, to scale", I, 6.0, GREY, "r");
  caption(
    c,
    g,
    x,
    y,
    [
      ["Hole template.", B, g.lay.cf1],
      [`Punch the holes with ${inst.name}_template_${Math.trunc(inst.spine)}.pdf (print at 100 %).`, R, g.lay.cf2],
    ],
    CAP,
  );
}

/** S3-K1: de maten van de legenda. 2 kolommen: kader van 10 mm (zoals de Python-versie); 3 kolommen: één regel van 5 mm, geen kader. */
interface LegendaMaat {
  kader: boolean;
  tekst: number;
  noot: number;
  lijn: number;
  tussen: number;
  naald: number;
  pijl: number;
}
const LEGENDA_2: LegendaMaat = { kader: true, tekst: 7.0, noot: 6.6, lijn: 9, tussen: 6, naald: 8, pijl: 1.7 };
const LEGENDA_3: LegendaMaat = { kader: false, tekst: 5.8, noot: 5.5, lijn: 6, tussen: 4, naald: 6, pijl: 1.4 };

function legend(c: Doek, x: number, y: number, w: number, h: number, hidden = false, maat: LegendaMaat = LEGENDA_2) {
  if (maat.kader) cardBox(c, x, y, w, h);
  const cy = y + h / 2;
  const L = maat.lijn * mm;
  const af = (maat.lijn + 2) * mm; // lijntje + 2 mm tot de tekst
  const lijntje = (X: number, b: number, col: RGB, dash?: number[], cap = 1) =>
    c.lijn(
      [
        [X, cy],
        [X + L, cy],
      ],
      maat.kader ? b : b * 0.8,
      col,
      dash,
      cap,
    );
  const items: [(X: number) => void, string][] = [
    [(X) => lijntje(X, 1.0, OLD), "earlier steps"],
    [
      (X) => {
        lijntje(X, 1.8, CUR);
        arrowhead(c, [X + L / 2, cy], [1, 0], maat.pijl * mm);
      },
      "this step, arrow = direction",
    ],
    [(X) => lijntje(X, 0.9, CUR, [1.6, 1.1], 0), "hidden"],
    [(X) => needle(c, [X + 1.5 * mm, cy], [1, 0], maat.naald * mm), "needle"],
  ];
  if (hidden)
    items.push([
      (X) =>
        dottedLine(
          c,
          [
            [X, cy],
            [X + L, cy],
          ],
          1.4,
        ),
      "inside the block",
    ]);
  let xx = x + (maat.kader ? 5 * mm : 0);
  for (const [teken, text] of items) {
    teken(xx);
    c.tekst(xx + af, cy - maat.tekst * 0.129 * mm, text, R, maat.tekst, INK);
    xx += af + breedtePt(text, R, maat.tekst) + (maat.kader ? (hidden ? 4 : 6) : maat.tussen) * mm;
  }
  const rechts = x + w - (maat.kader ? 5 * mm : 0);
  const note = "front cover up unless marked · thickness not to scale";
  if (xx + breedtePt(note, I, maat.noot) > rechts) {
    // met de verborgen knoop één item meer: de noot op twee regels
    const d = maat.noot / 6.6;
    c.tekst(rechts, cy + 0.5 * mm * d, "front cover up unless marked", I, maat.noot, GREY, "r");
    c.tekst(rechts, cy - 2.3 * mm * d, "thickness not to scale", I, maat.noot, GREY, "r");
  } else c.tekst(rechts, cy - maat.noot * 0.129 * mm, note, I, maat.noot, GREY, "r");
}

/** S3-K3: de koplijn is dun (0,5 pt) en ononderbroken, in 2 en 3 kolommen (was 1,3 pt gestreept). */
function koplijn(c: Doek, x1: number, x2: number, y: number) {
  c.lijn(
    [
      [x1, y],
      [x2, y],
    ],
    0.5,
    INK,
    undefined,
    0,
  );
}

function mini(c: Doek, inst: Instance, x: number, y: number, w: number) {
  const H = holesOf(inst);
  const s = w / inst.spine;
  const P = (h: number): P2 => [x + H.get(h)![0] * s, y + H.get(h)![1] * s];
  c.lijn(
    [
      [x, y],
      [x + w, y],
    ],
    0.5,
    GREY,
    undefined,
    0,
  );
  const L = (a: P2, b: P2) => c.lijn([a, b], 0.9, CUR, undefined, 1);
  for (const [a, b] of inst.lines) L(P(a), P(b));
  for (const wr of inst.wraps ?? []) {
    const [hx, hy] = P(wr.hole);
    if (wr.kind === "spine") L([hx, hy], [hx, y]);
    else if (wr.kind === "head") L([hx, hy], [x, hy]);
    else if (wr.kind === "tail") L([hx, hy], [x + w, hy]);
    else L([hx, hy], [x + Number(wr.point) * s, y]);
  }
}

export interface Stappenblad {
  titel: string;
  paginas: string[];
  verslag: { frames: number; pages: number; zoomed: boolean; window_mm: number; scale: number; split: number };
}

/** Het stappenblad voor een instance. simple: alleen titel en lijntekening in de kop. thread: de ene draadberekening van de export. */
export function maakStappenblad(inst: Instance, steps: Step[], thread: Draad, ncols: 2 | 3 = 2, simple = false): Stappenblad {
  draadCaches = new WeakMap();
  try {
    return maakStappenbladIn(inst, steps, thread, ncols, simple);
  } finally {
    draadCaches = null;
  }
}

function maakStappenbladIn(inst: Instance, steps: Step[], thread: Draad, ncols: 2 | 3, simple: boolean): Stappenblad {
  const g = new Geom(inst, ncols);
  const H = holesF(inst);
  const frames = framesOf(inst, steps, g, H);
  const t = thread;
  // hoogte van het onderschrift: het hoogste bepaalt (rijen blijven gelijk)
  const width = g.PW - 7 * mm;
  const lines = Math.max(...frames.map(([, , r]) => wrapRuns(r, width).length));
  const CAP = g.CAP + Math.max(0, lines - 2) * g.lay.cf1 * 1.12;
  const PH = g.PH - g.CAP + CAP;
  const paginas: Pagina[] = [new Pagina(210, 297)];
  let c = new Doek(paginas[0]!);
  const title = inst.title ?? inst.name;
  const m = MARGIN;
  const gap = g.lay.gap * mm;
  const cols = Array.from({ length: ncols }, (_, j) => m + j * (g.PW + gap));
  const hidden = steps.length > 0 && steps[steps.length - 1]!.half === "end";
  const vgap = g.lay.vgap * mm;
  const sub = `${H.size} holes  ·  ${frames.length} steps  ·  thread ${pyFixed(t.x_spine, 1)} × spine (${Math.trunc(inst.spine)} mm spine)`;
  let ty: number;
  if (ncols === 3) {
    // S3-K1: compacte kop alleen bij 3 kolommen (maten vanaf de bovenkant: titel 11, koplijn 14, legenda 15,5–20,5, vakjes 23)
    c.tekst(m, PAGE_H - 11 * mm, title, B, 16, INK);
    let extra = 0;
    if (!simple) {
      const naast = m + breedtePt(title, B, 16) + 4 * mm;
      // S3-K2 (R2): past de ondertitel niet naast de titel en de lijntekening, dan op een tweede regel (8 pt, basislijn 15)
      if (breedtePt(sub, R, 8) > PAGE_W - m - 40 * mm - 4 * mm - naast) {
        c.tekst(m, PAGE_H - 15 * mm, sub, R, 8, GREY);
        extra = 3.5 * mm;
      } else c.tekst(naast, PAGE_H - 11 * mm, sub, R, 8, GREY);
    }
    mini(c, inst, PAGE_W - m - 40 * mm, PAGE_H - 13 * mm, 40 * mm);
    koplijn(c, m, PAGE_W - m, PAGE_H - 14 * mm - extra);
    legend(c, m, PAGE_H - 20.5 * mm - extra, PAGE_W - 2 * m, 5 * mm, hidden, LEGENDA_3);
    ty = PAGE_H - 23 * mm - extra;
  } else {
    c.tekst(m, PAGE_H - m - 8 * mm, title, B, 24, INK);
    let up = 0.0;
    if (!simple) c.tekst(m, PAGE_H - m - 14.5 * mm, sub, R, 9.5, EDGE);
    else up = 5.0 * mm; // de ruimte van de ondertitel; de tekening (onderkant op 14 mm) blijft vrij van de lijn
    mini(c, inst, PAGE_W - m - 50 * mm, PAGE_H - m - 14 * mm + (simple ? 2.0 * mm : 0), 50 * mm);
    koplijn(c, m, PAGE_W - m, PAGE_H - m - 19 * mm + up);
    ty = PAGE_H - m - 23 * mm + up;
    legend(c, m, ty - 10 * mm, PAGE_W - 2 * m, 10 * mm, hidden);
    ty -= 10 * mm + vgap;
  }
  const cells: ("T" | "done" | [string, Scene, Loop[]])[] = ["T", ...frames, "done"];
  const gf = new Geom(inst, ncols, new Geom(inst, ncols).k_fit);
  let k = 0;
  while (k < cells.length) {
    // S3-K1 (R5): de extra rij komt alleen als hij past; een vakje wordt niet kleiner
    const rows = Math.floor((ty - m + vgap) / (PH + vgap));
    for (let n = 0; n < rows * ncols; n++) {
      if (k >= cells.length) break;
      const [r, col] = [Math.floor(n / ncols), n % ncols];
      const [x, y] = [cols[col]!, ty - PH * (r + 1) - vgap * r];
      const cell = cells[k]!;
      if (cell === "T") templateCard(c, g, inst, x, y, PH, CAP);
      else if (cell === "done") {
        const sc = doneScene(inst, steps, gf, H);
        frame(c, gf, x, y, PH, CAP, sc, "", [
          ["Finished.", B, g.lay.cf1],
          [`The back cover mirrors the front.${hidden ? ` The knot is hidden inside the block at hole ${inst.knot}.` : ""}`, R, g.lay.cf2],
        ]);
        const br = g.lay.br * mm;
        const [bx, by] = [x + br + 2.3 * mm, y + PH - br - 2.3 * mm];
        c.lijn(
          [
            [bx - br * 0.55, by],
            [bx - br * 0.15, by - br * 0.45],
            [bx + br * 0.55, by + br * 0.45],
          ],
          1.0,
          WHITE,
        );
      } else {
        const [label, sc, runs_] = cell;
        frame(c, g, x, y, PH, CAP, sc, label, runs_);
      }
      k += 1;
    }
    if (k < cells.length) {
      paginas.push(new Pagina(210, 297));
      c = new Doek(paginas[paginas.length - 1]!);
    }
    ty = PAGE_H - m;
  }
  return {
    titel: `${title} – step sheet (${Math.trunc(inst.spine)} mm)`,
    paginas: paginas.map((p) => p.svg()),
    verslag: {
      frames: frames.length,
      pages: paginas.length,
      zoomed: g.zoomed,
      window_mm: pyRound(g.win, 1),
      scale: pyRound(g.k / mm, 3),
      split: frames.filter(([l]) => "ab".includes(l[l.length - 1]!)).length,
    },
  };
}

/** G6: één vakje van het stappenblad als SVG (het voorbeeld van één stap in de Studio). nr = het label ("5", "5a"). */
export function maakVakje(inst: Instance, steps: Step[], nr: string, ncols: 2 | 3 = 2): { svg: string; label: string; onderschrift: string } | null {
  draadCaches = new WeakMap();
  try {
    const g = new Geom(inst, ncols);
    const H = holesF(inst);
    const frames = framesOf(inst, steps, g, H);
    const f = frames.find(([l]) => l === nr);
    if (!f) return null;
    const width = g.PW - 7 * mm;
    const lines = Math.max(...frames.map(([, , r]) => wrapRuns(r, width).length));
    const CAP = g.CAP + Math.max(0, lines - 2) * g.lay.cf1 * 1.12;
    const PH = g.PH - g.CAP + CAP;
    const p = new Pagina(g.PW / mm, PH / mm);
    const c = new Doek(p);
    frame(c, g, 0, 0, PH, CAP, f[1], f[0], f[2]);
    return { svg: p.svg(), label: f[0], onderschrift: f[2].map(([s]) => s).join(" ") };
  } finally {
    draadCaches = null;
  }
}

/** G6: in welke stap (label) een punt of een draad gemaakt wordt. */
export function stapVan(steps: Step[], soort: "punt" | "draad", sleutel: (string | number)[]): string | null {
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i]!;
    if (soort === "punt") {
      if (st.wrap_data.some((w) => (w.kind === "angled" || w.kind === "bridge") && Math.abs(Number(w.point) - Number(sleutel[0])) < 0.05)) return String(i + 1);
    } else if (sleutel[0] === "line" && st.segment) {
      const [a, b] = [Math.min(st.segment[0], st.segment[1]), Math.max(st.segment[0], st.segment[1])];
      if (a === sleutel[1] && b === sleutel[2]) return String(i + 1);
    } else if (sleutel[0] === "wrap" && st.wrap_data.some((w) => w.kind === "angled" && st.hole === sleutel[1] && Math.abs(Number(w.point) - Number(sleutel[2])) < 0.05)) return String(i + 1);
    else if (sleutel[0] === "swrap" && st.hole === sleutel[1] && st.wrap_data.some((w) => w.kind === "spine")) return String(i + 1);
  }
  return null;
}
