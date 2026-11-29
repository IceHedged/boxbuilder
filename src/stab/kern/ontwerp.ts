// Plan 0.7, S4: het ontwerpmodel van de Studio (port van stabapp/app/design.py). Een patroonbestand zoals de
// kern het leest, met de delen die de Studio bewerkt (gaten, lijnen, omslagen, knoop, afhechtlijn) eruit gehaald;
// de rest blijft onaangeroerd voor de heen-en-terugweg (A7). Coördinaten in mm: x vanaf de kop, y vanaf de rugrand.
// Geen DOM. Ongedaan maken: de Studio bewaart vóór elke handeling een momentopname (momentopname/herstel).
// Fouten hebben een code (OntwerpFout); de schermen vertalen die (B14).
import { describe as beschrijfPunt } from "./punten";
import { expand, isInstance, itemKey, itemKeyStr, renumber, sleutel, type Instance, type Omslag, type Patroon, type WeefRef } from "./patroon";
import { kloonJson } from "./json";
import { pyRound } from "./py";

export const EDGE_WRAPS = ["spine", "head", "tail"] as const;
export const POINT_TOL = 0.05; // mm: twee punten op de rug zo dicht bij elkaar zijn hetzelfde punt
export const FRACTIONS: [number, number][] = [
  [1, 2],
  [1, 3],
  [2, 3],
];
export const EDGE_TOL = 0.01; // mm: zo dicht bij x = 0, x = rug of y = 0 is een rand
export const STUDIO_DEFAULTS = { grid: 2.5, depth: 40.0, zoom: null, reference: null, drill: 1.5 };
export const GRID_CHOICES = [1.0, 1.25, 2.5, 5.0];
const EXTRA_KEYS = ["weave", "modules", "wrap_first", "links", "notes", "spine"] as const;

type Obj = Record<string, unknown>;
export type P = [number, number];
export type DraadSleutel = ["line", number, number] | ["wrap", number, number] | ["swrap", number];

/** Een fout met een code (studio.fout.<code> in de taalbestanden) en waarden voor de tekst. */
export class OntwerpFout extends Error {
  constructor(
    public code: string,
    public waarden: Record<string, string | number> = {},
  ) {
    super(`${code} ${JSON.stringify(waarden)}`);
  }
}
const fout = (code: string, waarden: Record<string, string | number> = {}) => new OntwerpFout(code, waarden);

export interface Snap {
  x: number;
  y: number;
  kind: "hole" | "grid" | "spine" | "angled" | "head" | "tail" | "corner";
  hole?: number;
  corner?: ["head" | "tail", "spine"];
  target?: "point" | "column" | "fraction" | "grid";
  name?: string;
}
export const isRand = (s: Snap) => ["spine", "head", "tail", "corner", "angled"].includes(s.kind);

export const lineKey = (a: number, b: number): DraadSleutel => ["line", ...sleutel(a, b)];
export function wrapKey(w: Omslag): string | null {
  if (w.kind === "spine") return itemKeyStr(["swrap", Math.trunc(w.hole)]);
  if (w.kind === "angled") return itemKeyStr(["wrap", Math.trunc(w.hole), Number(w.point)]);
  if (w.kind === "bridge") return itemKeyStr(["bridge", Math.trunc(w.hole), Math.trunc(Number(w.to))]);
  return null;
}
const ks = (k: readonly (string | number)[]) => itemKeyStr(k);
const rond = (v: number, n: number) => pyRound(v, n);

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "design"
  );
}

/** Getal zoals jsb het bewaart: een geheel getal als geheel getal, anders op 4 decimalen. */
export const num = (v: number) => (Number.isInteger(v) ? v : rond(v, 4));

export interface Toestand {
  holes: [number, P][];
  lines: [number, number][];
  wraps: Omslag[];
  knot: number | null;
  tie: [number, number] | null;
  extra: Record<string, unknown>;
  studio: Obj;
}

export class Ontwerp {
  holes = new Map<number, P>();
  lines: [number, number][] = [];
  wraps: Omslag[] = [];
  knot: number | null = null;
  tie: [number, number] | null = null;
  studio: Obj = { ...STUDIO_DEFAULTS };
  editable = true; // false voor motiefpatronen: getekend, nooit bewerkt

  constructor(public pattern: Obj) {}

  // ------------------------------------------------------------------ maken
  static nieuw(title: string, spine = 210, depth = 40.0, grid = 2.5, block = 5, designer = "own design"): Ontwerp {
    const p = { name: slugify(title), title, designer, status: "draft", spine, grid, block, holes: {}, lines: [], knot: null, tie: null, wraps: [] };
    const d = new Ontwerp(p);
    d.studio = { ...d.studio, grid: Number(grid), depth: Number(depth) };
    return d;
  }

  static vanPatroon(p0: Patroon): Ontwerp {
    const p = kloonJson(p0) as Obj;
    const d = new Ontwerp(p);
    d.studio = { ...STUDIO_DEFAULTS, ...((p.studio as Obj) ?? {}) };
    if (!isInstance(p)) {
      d.editable = false;
      const inst = expand(p as Patroon);
      d.holes = new Map(Object.entries(inst.holes).map(([k, v]) => [Number(k), [Number(v[0]), Number(v[1])] as P]));
      d.lines = inst.lines.map((l) => [l[0], l[1]]);
      d.wraps = kloonJson(inst.wraps ?? []);
      d.knot = inst.knot ?? null;
      d.tie = inst.tie ? [inst.tie[0], inst.tie[1]] : null;
      if (!("depth" in ((p.studio as Obj) ?? {}))) d.studio.depth = d.diepteUitGaten();
      return d;
    }
    d.holes = new Map(Object.entries((p.holes as Record<string, number[]>) ?? {}).map(([k, v]) => [Number(k), [Number(v[0]), Number(v[1])] as P]));
    d.lines = ((p.lines as number[][]) ?? []).map((l) => [l[0]!, l[1]!]);
    d.wraps = kloonJson((p.wraps as Omslag[]) ?? []);
    d.knot = (p.knot as number | null | undefined) ?? null;
    d.tie = p.tie ? [(p.tie as number[])[0]!, (p.tie as number[])[1]!] : null;
    if (!("studio" in p)) {
      d.studio.grid = Number(p.grid ?? STUDIO_DEFAULTS.grid) || STUDIO_DEFAULTS.grid;
      d.studio.depth = d.diepteUitGaten();
    }
    return d;
  }

  private diepteUitGaten(): number {
    const ys = [...this.holes.values()].map((v) => v[1]);
    return ys.length ? Math.ceil((Math.max(...ys) + 10) / 5) * 5 : STUDIO_DEFAULTS.depth;
  }

  /** Het patroon om te bewaren: het origineel met de bewerkte delen en het studio-object erover. */
  naarPatroon(): Obj {
    const p = kloonJson(this.pattern);
    if (this.editable) {
      p.holes = Object.fromEntries([...this.holes].sort((a, b) => a[0] - b[0]).map(([k, [x, y]]) => [String(k), [num(x), num(y)]]));
      p.lines = this.lines.map((l) => [...l]);
      p.wraps = kloonJson(this.wraps);
      p.knot = this.knot;
      p.tie = this.tie ? [...this.tie] : null;
    }
    p.studio = kloonJson(this.studio);
    return p;
  }

  /** Knoop en afhechtlijn gezet, elk gat bereikbaar vanaf de knoop: de schrijver kan het naaien. */
  naaibaar(): boolean {
    if (!this.editable || this.holes.size <= 1 || this.knot === null || !this.holes.has(this.knot) || !this.tie) return false;
    return this.bereikbaar().size === this.holes.size;
  }

  /** A3: om te bewaren; gaten hernummerd naar de naaivolgorde als het ontwerp naaibaar is (en geen vaste route). */
  bewaarPatroon(): Obj {
    const p = this.naarPatroon();
    if (!this.naaibaar() || p.route) return p;
    let inst: Instance;
    try {
      inst = renumber(expand(p as Patroon));
    } catch {
      return p;
    }
    for (const k of ["holes", "lines", "knot", "tie", "wraps"] as const) p[k] = inst[k];
    for (const k of ["links", "wrap_first", "weave", "modules"] as const) if (p[k] && (p[k] as unknown[]).length) p[k] = inst[k];
    p.holes = Object.fromEntries(Object.entries(p.holes as Record<string, number[]>).map(([k, v]) => [k, [num(v[0]!), num(v[1]!)]]));
    return p;
  }

  // ------------------------------------------------------------------ kenmerken
  get spine(): number {
    return Number(this.pattern.spine ?? 210);
  }
  get grid(): number {
    return Number(this.studio.grid) || STUDIO_DEFAULTS.grid;
  }
  get depth(): number {
    return Number(this.studio.depth) || STUDIO_DEFAULTS.depth;
  }
  get name(): string {
    return (this.pattern.name as string) ?? "design";
  }
  get title(): string {
    return (this.pattern.title as string) ?? this.name;
  }
  get block(): number {
    return (this.pattern.block as number) ?? 5;
  }

  /** A8: wat de Studio niet kan bewerken: motiefpatronen, bruggen en een vaste route. */
  vergrendeld(): Record<string, number> {
    const out: Record<string, number> = {};
    if (!this.editable) out["motif pattern"] = Object.keys((this.pattern.motifs as Obj) ?? {}).length;
    const n = this.wraps.filter((w) => w.kind === "bridge").length;
    if (n) out.bridges = n;
    if (this.pattern.route) out.route = (this.pattern.route as unknown[]).length;
    return out;
  }

  // ------------------------------------------------------------------ modules, notities, koppelingen (G4, G5)
  modules(): { name: string; holes: number[] }[] {
    return ((this.pattern.modules as { name: string; holes: number[] }[]) ?? []).map((m) => ({ ...m, holes: [...m.holes] }));
  }
  moduleVan(h: number): number | null {
    const i = ((this.pattern.modules as { holes: number[] }[]) ?? []).findIndex((m) => m.holes.includes(h));
    return i < 0 ? null : i;
  }
  voegModuleToe(naam: string, gaten: number[]): number {
    naam = (naam ?? "").trim();
    const hs = [...new Set(gaten.filter((h) => this.holes.has(h)))].sort((a, b) => a - b);
    if (!naam) throw fout("moduleNaam");
    if (!hs.length) throw fout("moduleGaten");
    const mods: Obj[] = [];
    for (const m of (this.pattern.modules as { holes: number[] }[]) ?? []) {
      const rest = m.holes.filter((h) => !hs.includes(h));
      if (rest.length) mods.push({ ...m, holes: rest });
    }
    mods.push({ name: naam, holes: hs });
    this.pattern.modules = mods;
    return mods.length - 1;
  }
  hernoemModule(i: number, naam: string) {
    naam = (naam ?? "").trim();
    if (!naam) throw fout("moduleNaam");
    (this.pattern.modules as Obj[])[i]!.name = naam;
  }
  verwijderModule(i: number) {
    (this.pattern.modules as Obj[]).splice(i, 1);
  }
  verplaatsModule(i: number, j: number) {
    const mods = this.pattern.modules as Obj[];
    const [m] = mods.splice(i, 1);
    mods.splice(j, 0, m!);
  }
  notities(): Record<string, string> {
    return { ...((this.pattern.notes as Record<string, string>) ?? {}) };
  }
  zetNotitie(k: string, tekst: string) {
    k = (k ?? "").trim();
    if (!k) throw fout("notitieNaam");
    this.pattern.notes = { ...((this.pattern.notes as Obj) ?? {}), [k]: tekst };
  }
  verwijderNotitie(k: string) {
    const n = { ...((this.pattern.notes as Obj) ?? {}) };
    delete n[k];
    this.pattern.notes = n;
  }
  hernoemNotitie(oud: string, nieuw: string) {
    nieuw = (nieuw ?? "").trim();
    if (!nieuw) throw fout("notitieNaam");
    const n = (this.pattern.notes as Obj) ?? {};
    if (oud in n) this.pattern.notes = Object.fromEntries(Object.entries(n).map(([k, v]) => [k === oud ? nieuw : k, v]));
  }
  koppelingen(): [number, number][] {
    return ((this.pattern.links as number[][]) ?? []).map((l) => [l[0]!, l[1]!]);
  }
  zetKoppelingen(paren: [number, number][]) {
    const out: [number, number][] = [];
    for (const [a, b] of paren) {
      if (!this.holes.has(a) || !this.holes.has(b)) throw fout("koppelingGat", { a, b });
      if (!this.heeftLijn(a, b)) throw fout("koppelingLijn", { a, b });
      out.push([a, b]);
    }
    if (out.length || "links" in this.pattern) this.pattern.links = out;
  }
  static leesKoppelingen(tekst: string): [number, number][] {
    const out: [number, number][] = [];
    for (const deel of (tekst ?? "").trim().split(/[,;\s]+/)) {
      if (!deel) continue;
      const m = /^(\d+)\s*[-–]\s*(\d+)$/.exec(deel);
      if (!m) throw fout("koppelingVorm");
      out.push([Number(m[1]), Number(m[2])]);
    }
    return out;
  }

  routeGaten(): number[] {
    return ((this.pattern.route as unknown[]) ?? []).map((r) => Math.trunc(Number(typeof r === "object" ? (r as Obj).hole : r)));
  }
  vergrendeldeLijnen(): Set<string> {
    const rh = this.routeGaten();
    const s = new Set<string>();
    for (let i = 0; i < rh.length - 1; i++) if (rh[i] !== rh[i + 1]) s.add(sleutel(rh[i]!, rh[i + 1]!).join("|"));
    return s;
  }
  /** Gaten van wat de Studio niet kan bewerken (bruggen, vaste route): verplaatsen mag, verwijderen niet. */
  vergrendeldeGaten(): Set<number> {
    const s = new Set<number>();
    for (const w of this.wraps)
      if (w.kind === "bridge") {
        s.add(Math.trunc(w.hole));
        if (w.to !== undefined && w.to !== null) s.add(Math.trunc(Number(w.to)));
      }
    for (const h of this.routeGaten()) s.add(h);
    return s;
  }
  omslagenVan(h: number) {
    return this.wraps.filter((w) => Math.trunc(w.hole) === h);
  }
  lijnenVan(h: number) {
    return this.lines.filter((l) => l.includes(h));
  }
  /** Doorsteken zonder reeks: 2 per lijneinde, 1 per omslag. */
  doorsteken(h: number) {
    return 2 * this.lijnenVan(h).length + this.omslagenVan(h).length;
  }
  volgendId() {
    return Math.max(0, ...this.holes.keys()) + 1;
  }
  /** Gaten via lijnen verbonden met de knoop. */
  bereikbaar(): Set<number> {
    if (this.knot === null || !this.holes.has(this.knot)) return new Set();
    const seen = new Set([this.knot]);
    const todo = [this.knot];
    while (todo.length) {
      const h = todo.pop()!;
      for (const [a, b] of this.lines) {
        const o = a === h ? b : b === h ? a : null;
        if (o !== null && !seen.has(o)) {
          seen.add(o);
          todo.push(o);
        }
      }
    }
    return seen;
  }

  // ------------------------------------------------------------------ vangen (B5)
  /** Waar een klik op (x, y) mm landt: een bestaand gat binnen tol; dan een rand; anders het raster. */
  snap(x: number, y: number, tol?: number, shiftVan?: P | null, start?: number | null): Snap {
    const g = this.grid;
    tol ??= g * 0.6;
    let best: [number, number] | null = null;
    for (const [h, [hx, hy]] of this.holes) {
      const d = Math.hypot(hx - x, hy - y);
      if (d <= tol && (best === null || d < best[0])) best = [d, h];
    }
    if (best) {
      const [hx, hy] = this.holes.get(best[1])!;
      return { x: hx, y: hy, kind: "hole", hole: best[1] };
    }
    if (shiftVan) {
      // B4: hoeken van 45°
      const [x0, y0] = shiftVan;
      const ang = pyRound(Math.atan2(y - y0, x - x0) / (Math.PI / 4)) * (Math.PI / 4);
      const r = Math.hypot(x - x0, y - y0);
      [x, y] = [x0 + r * Math.cos(ang), y0 + r * Math.sin(ang)];
    }
    const s = this.classify(x, y, tol);
    if (s.kind === "spine") return this.snapSpine(x, tol, start ?? null);
    return s;
  }

  /** Verschillende x-posities van gaten, elk met het gat dat de kern kiest (dichtst bij de rug, dan laagste nummer). */
  kolommen(): [number, number][] {
    const H = this.holes;
    const cols: [number, number][] = [];
    for (const h of [...H.keys()].sort((a, b) => H.get(a)![0] - H.get(b)![0] || H.get(a)![1] - H.get(b)![1] || a - b)) {
      const x = H.get(h)![0];
      if (cols.length && Math.abs(cols[cols.length - 1]![0] - x) < POINT_TOL) continue;
      cols.push([x, h]);
    }
    return cols;
  }

  /** D3: elke x waar een omslag op de rugkant mag eindigen. */
  rugDoelen(): [number, "point" | "column" | "fraction" | "grid", string | null][] {
    const out: [number, "point" | "column" | "fraction" | "grid", string | null][] = [...this.punten().keys()].map((x) => [x, "point", null]);
    const cols = this.kolommen();
    for (const [x, h] of cols) out.push([x, "column", `below hole ${h}`]);
    for (let i = 0; i < cols.length - 1; i++) {
      const [xa, a] = cols[i]!;
      const [xb, b] = cols[i + 1]!;
      for (const [p, q] of FRACTIONS) {
        const x = rond(xa + (p / q) * (xb - xa), 7);
        out.push([x, "fraction", p === 1 && q === 2 ? `halfway between holes ${a} and ${b}` : `${p}/${q} of the way from hole ${a} to hole ${b}`]);
      }
    }
    const g = this.grid;
    for (let k = 0; k <= Math.trunc(this.spine / g); k++) if (k * g <= this.spine + 1e-9) out.push([rond(k * g, 6), "grid", null]);
    return out;
  }

  snapSpine(x: number, tol: number, start: number | null = null): Snap {
    x = Math.min(Math.max(x, 0.0), this.spine);
    const rang = { point: 0, column: 1, fraction: 2, grid: 3 };
    let best: [number, number, number, string, string | null] | null = null;
    for (const [tx, kind, name] of this.rugDoelen()) {
      const d = Math.abs(tx - x);
      if (d <= (kind === "point" ? tol * 1.5 : tol)) {
        const k1 = rond(d, 4);
        if (best === null || k1 < best[0] || (k1 === best[0] && rang[kind] < best[1])) best = [k1, rang[kind], tx, kind, name];
      }
    }
    let tx: number;
    let kind: string;
    let name: string | null;
    if (best === null) {
      const g = this.grid;
      [tx, kind, name] = [Math.min(Math.max(rond(pyRound(x / g) * g, 6), 0.0), this.spine), "grid", null];
    } else [, , tx, kind, name] = best;
    if (start !== null && this.holes.has(start) && Math.abs(this.holes.get(start)![0] - tx) <= POINT_TOL)
      return { x: this.holes.get(start)![0], y: 0.0, kind: "spine", target: "column", name: `below hole ${start}` };
    return { x: tx, y: 0.0, kind: "angled", target: kind as Snap["target"], name: name ?? this.puntNaam(tx) };
  }

  /** Een lijn vanaf een rand die in `hole` eindigt: welke omslag dat geeft. */
  omslagVanRand(hole: number, rand: Snap, tol = 0.0): [Omslag["kind"], number | null] {
    if (rand.kind === "head" || rand.kind === "tail") return [rand.kind, null];
    const hx = this.holes.get(hole)![0];
    if (Math.abs(hx - rand.x) <= Math.max(tol, POINT_TOL)) return ["spine", null];
    return ["angled", rond(rand.x, 7)];
  }

  /** De twistpunten op de rugkant: x → omslagindexen (schuin en brug), op x. */
  punten(): Map<number, number[]> {
    const pts = new Map<number, number[]>();
    this.wraps.forEach((w, i) => {
      if ((w.kind === "angled" || w.kind === "bridge") && w.point !== undefined && w.point !== null && this.holes.has(Math.trunc(w.hole))) {
        const x = Number(w.point);
        const k = [...pts.keys()].find((p) => Math.abs(p - x) < POINT_TOL);
        const sl = k ?? x;
        if (!pts.has(sl)) pts.set(sl, []);
        pts.get(sl)!.push(i);
      }
    });
    return new Map([...pts].sort((a, b) => a[0] - b[0]));
  }

  /** De naam die de schrijver aan een punt geeft. */
  puntNaam(x: number, lang: "en" | "nl" = "en"): string {
    if (!this.holes.size) return `${x} mm from the head`;
    const inst = { holes: Object.fromEntries([...this.holes].map(([h, p]) => [String(h), p])) } as unknown as Instance;
    return beschrijfPunt(inst, x, lang)[0];
  }
  puntVergrendeld(x: number) {
    return (this.punten().get(x) ?? []).some((i) => this.wraps[i]!.kind === "bridge");
  }

  /** D4: elke schuine omslag naar x_oud gaat naar x_nieuw (samen met een punt dat er al is); weefregels volgen. */
  verplaatsPunt(xOud: number, xNieuw: number) {
    xNieuw = rond(xNieuw, 7);
    if (!(xNieuw >= 0 && xNieuw <= this.spine)) throw fout("puntBuitenRug");
    const idx = this.punten().get(xOud) ?? [];
    if (!idx.length) throw fout("geenPunt", { x: xOud });
    if (idx.some((i) => this.wraps[i]!.kind === "bridge")) throw fout("puntVergrendeld");
    for (const i of idx) {
      const w = this.wraps[i]!;
      this.hernoemOmslagRefs(Math.trunc(w.hole), Number(w.point), xNieuw);
      w.point = xNieuw;
    }
    const seen = new Set<string>();
    this.wraps = this.wraps.filter((w) => {
      const k = `${Math.trunc(w.hole)}|${w.kind}|${w.point}`;
      if (w.kind === "angled" && seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  // ------------------------------------------------------------------ draden, kruisingen en weven (E)
  /** Elk draadstuk op de voorkant: sleutel → [p, q], p het eind waar de draad vandaan komt. */
  draden(): Map<string, { sleutel: DraadSleutel; p: P; q: P }> {
    const H = this.holes;
    const out = new Map<string, { sleutel: DraadSleutel; p: P; q: P }>();
    for (const [a, b] of this.lines)
      if (H.has(a) && H.has(b)) {
        const k = lineKey(a, b);
        out.set(ks(k), { sleutel: k, p: a <= b ? H.get(a)! : H.get(b)!, q: a <= b ? H.get(b)! : H.get(a)! });
      }
    for (const w of this.wraps) {
      const h = Math.trunc(w.hole);
      if (!H.has(h)) continue;
      if (w.kind === "angled" && w.point !== undefined && w.point !== null) {
        const k: DraadSleutel = ["wrap", h, Number(w.point)];
        out.set(ks(k), { sleutel: k, p: H.get(h)!, q: [Number(w.point), 0.0] });
      } else if (w.kind === "spine") {
        const k: DraadSleutel = ["swrap", h];
        out.set(ks(k), { sleutel: k, p: H.get(h)!, q: [H.get(h)![0], 0.0] });
      }
    }
    return out;
  }

  static refVan(k: DraadSleutel): WeefRef {
    return k[0] === "line" ? [k[1], k[2]] : k[0] === "wrap" ? { wrap: [k[1], k[2]] } : { spine_wrap: k[1] };
  }

  draadLabel(k: DraadSleutel): string {
    if (k[0] === "line") return `line ${k[1]}–${k[2]}`;
    if (k[0] === "swrap") return `spine wrap of ${k[1]}`;
    return `wrap of ${k[1]} to the point ${this.puntNaam(k[2])}`;
  }

  private static kruis(p: P, q: P, p2: P, q2: P): [number, number, P] | null {
    const d1 = [q[0] - p[0], q[1] - p[1]];
    const d2 = [q2[0] - p2[0], q2[1] - p2[1]];
    const den = d1[0]! * d2[1]! - d1[1]! * d2[0]!;
    if (Math.abs(den) < 1e-12) return null;
    const t = ((p2[0] - p[0]) * d2[1]! - (p2[1] - p[1]) * d2[0]!) / den;
    const u = ((p2[0] - p[0]) * d1[1]! - (p2[1] - p[1]) * d1[0]!) / den;
    if (1e-9 < t && t < 1 - 1e-9 && 1e-9 < u && u < 1 - 1e-9) return [t, u, [p[0] + t * d1[0]!, p[1] + t * d1[1]!]];
    return null;
  }

  /** Elke kruising zonder gat: [ka, kb, punt], elk paar één keer (ka < kb). */
  kruisingen(): [DraadSleutel, DraadSleutel, P][] {
    const T = this.draden();
    const sleutels = [...T.keys()].sort(vergelijkSleutelTekst);
    const out: [DraadSleutel, DraadSleutel, P][] = [];
    const zelfde = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];
    sleutels.forEach((ka, i) => {
      const { p, q, sleutel: sa } = T.get(ka)!;
      for (const kb of sleutels.slice(i + 1)) {
        const { p: p2, q: q2, sleutel: sb } = T.get(kb)!;
        if (zelfde(p, p2) || zelfde(p, q2) || zelfde(q, p2) || zelfde(q, q2)) continue;
        const c = Ontwerp.kruis(p, q, p2, q2);
        if (c) out.push([sa, sb, [rond(c[2][0], 6), rond(c[2][1], 6)]]);
      }
    });
    return out;
  }

  weefregel(ka: DraadSleutel, kb: DraadSleutel): [number, Obj] | null {
    const a = ks(ka);
    const b = ks(kb);
    const lijst = (this.pattern.weave as Obj[]) ?? [];
    for (let i = 0; i < lijst.length; i++) {
      const wv = lijst[i]!;
      const s = new Set([ks(itemKey(wv.over as WeefRef)), ks(itemKey(wv.under as WeefRef))]);
      if (s.size === new Set([a, b]).size && s.has(a) && s.has(b)) return [i, wv];
    }
    return null;
  }
  /** Wat ka doet bij kb op de voorkant: "over" / "under"; null = niet geweven. */
  weefRelatie(ka: DraadSleutel, kb: DraadSleutel): "over" | "under" | null {
    const e = this.weefregel(ka, kb);
    if (!e) return null;
    return ks(itemKey(e[1].over as WeefRef)) === ks(ka) ? "over" : "under";
  }
  zetWeef(over: DraadSleutel, under: DraadSleutel, back: "same" | "swap" = "same") {
    const entry: Obj = { over: Ontwerp.refVan(over), under: Ontwerp.refVan(under) };
    const lijst = (this.pattern.weave as Obj[]) ?? [];
    if (back === "swap" || lijst.some((wv) => wv.back)) entry.back = back;
    const e = this.weefregel(over, under);
    if (e) lijst[e[0]] = entry;
    else lijst.push(entry);
    this.pattern.weave = lijst;
  }
  /** E2: over en onder omdraaien (een kruising zonder regel krijgt er een: ka over kb). */
  draaiWeef(ka: DraadSleutel, kb: DraadSleutel) {
    const e = this.weefregel(ka, kb);
    if (!e) return this.zetWeef(ka, kb);
    this.zetWeef(itemKey(e[1].under as WeefRef) as DraadSleutel, itemKey(e[1].over as WeefRef) as DraadSleutel, (e[1].back as "same" | "swap") ?? "same");
  }
  zetWeefAchter(ka: DraadSleutel, kb: DraadSleutel, back: "same" | "swap") {
    const e = this.weefregel(ka, kb);
    if (!e) throw fout("nietGeweven");
    this.zetWeef(itemKey(e[1].over as WeefRef) as DraadSleutel, itemKey(e[1].under as WeefRef) as DraadSleutel, back);
  }
  /** "Erop": elke regel met deze draad weg. */
  wisWeef(k: DraadSleutel): number {
    const lijst = (this.pattern.weave as Obj[]) ?? [];
    const keep = lijst.filter((e) => ![ks(itemKey(e.over as WeefRef)), ks(itemKey(e.under as WeefRef))].includes(ks(k)));
    if (keep.length !== lijst.length) this.pattern.weave = keep;
    return lijst.length - keep.length;
  }
  draadWeefToestand(k: DraadSleutel): "plain" | "top" | "mixed" | "none" {
    const xs = this.kruisingen().filter((c) => ks(c[0]) === ks(k) || ks(c[1]) === ks(k));
    if (!xs.length) return "none";
    const n = xs.filter(([a, b]) => this.weefregel(a, b) !== null).length;
    return n === xs.length ? "plain" : n === 0 ? "top" : "mixed";
  }
  /** E1: om en om weven voor een nieuwe draad, onder beginnend (of andersom als een evenwijdige buur al geweven is). */
  autoWeef(k: DraadSleutel, vervang = false): number {
    const T = this.draden();
    const eigen = T.get(ks(k));
    if (!eigen) return 0;
    const { p, q } = eigen;
    const hits: [number, DraadSleutel][] = [];
    for (const [ka, kb] of this.kruisingen()) {
      if (ks(k) !== ks(ka) && ks(k) !== ks(kb)) continue;
      const ander = ks(ka) === ks(k) ? kb : ka;
      const o = T.get(ks(ander))!;
      const c = Ontwerp.kruis(p, q, o.p, o.q);
      if (c) hits.push([c[0], ander]);
    }
    hits.sort((a, b) => a[0] - b[0] || vergelijkSleutelTekst(ks(a[1]), ks(b[1])));
    if (!hits.length) return 0;
    let eerste: "over" | "under" = "under";
    const d = [q[0] - p[0], q[1] - p[1]];
    const L = Math.hypot(d[0]!, d[1]!) || 1.0;
    let best: [number, string] | null = null;
    for (const [okS, o] of T) {
      if (okS === ks(k) || okS === ks(hits[0]![1])) continue;
      const d2 = [o.q[0] - o.p[0], o.q[1] - o.p[1]];
      const L2 = Math.hypot(d2[0]!, d2[1]!) || 1.0;
      const cos = Math.abs(d[0]! * d2[0]! + d[1]! * d2[1]!) / (L * L2);
      if (cos < Math.cos((10 * Math.PI) / 180)) continue; // niet evenwijdig
      const rel = this.weefRelatie(o.sleutel, hits[0]![1]);
      if (rel === null) continue;
      const afstand = Math.abs((o.p[0] - p[0]) * d[1]! - (o.p[1] - p[1]) * d[0]!) / L;
      if (best === null || afstand < best[0]) best = [afstand, rel];
    }
    if (best) eerste = best[1] === "under" ? "over" : "under";
    let n = 0;
    let rel = eerste;
    for (const [, ander] of hits) {
      if (vervang || this.weefregel(k, ander) === null) {
        if (rel === "over") this.zetWeef(k, ander);
        else this.zetWeef(ander, k);
        n++;
      }
      rel = rel === "under" ? "over" : "under";
    }
    return n;
  }

  // ------------------------------------------------------------------ haken bij een twistpunt (D5)
  static HAAKSTIJLEN = ["twist", "loop"];
  standaardHaak(): string {
    return (this.pattern.hook_style as string) ?? "twist";
  }
  omslagHaak(i: number): string {
    return this.wraps[i]!.hook_style ?? this.standaardHaak();
  }
  puntHaak(x: number): string {
    const s = new Set((this.punten().get(x) ?? []).filter((i) => this.wraps[i]!.kind === "angled").map((i) => this.omslagHaak(i)));
    return s.size === 1 ? [...s][0]! : s.size ? "mixed" : this.standaardHaak();
  }
  zetPuntHaak(x: number, stijl: string) {
    if (!Ontwerp.HAAKSTIJLEN.includes(stijl)) throw fout("haakstijl");
    for (const i of this.punten().get(x) ?? []) if (this.wraps[i]!.kind === "angled") this.wraps[i]!.hook_style = stijl;
  }
  zetOmslagHaak(i: number, stijl: string | null) {
    const w = this.wraps[i]!;
    if (w.kind !== "angled") throw fout("haakAlleenSchuin");
    if (stijl === null) delete w.hook_style;
    else if (Ontwerp.HAAKSTIJLEN.includes(stijl)) w.hook_style = stijl;
    else throw fout("haakstijl");
  }
  /** "no hook": false schrijft "hook": false; true haalt de sleutel weg. */
  zetOmslagHaakAan(i: number, aan: boolean) {
    const w = this.wraps[i]!;
    if (aan) delete w.hook;
    else w.hook = false;
  }

  private hernoemOmslagRefs(hole: number, oud: number, nieuw: number) {
    for (const wv of (this.pattern.weave as Obj[]) ?? [])
      for (const k of ["over", "under"]) {
        const r = wv[k] as Obj;
        if (r && !Array.isArray(r) && "wrap" in r) {
          const [h, pt] = r.wrap as [number, number];
          if (Math.trunc(h) === hole && Math.abs(Number(pt) - oud) < POINT_TOL) r.wrap = [hole, nieuw];
        }
      }
  }

  private herkoppelGat(h: number, o: number) {
    const p = this.pattern;
    for (const wv of (p.weave as Obj[]) ?? [])
      for (const k of ["over", "under"]) {
        const r = wv[k];
        if (Array.isArray(r)) wv[k] = r.map((a) => (Math.trunc(a) === h ? o : Math.trunc(a)));
        else {
          const ro = r as Obj;
          for (const sk of ["wrap", "bridge"]) if (sk in ro && Math.trunc((ro[sk] as number[])[0]!) === h) ro[sk] = [o, (ro[sk] as number[])[1]];
          if ("bridge" in ro && Math.trunc((ro.bridge as number[])[1]!) === h) ro.bridge = [(ro.bridge as number[])[0], o];
          if ("spine_wrap" in ro && Math.trunc(ro.spine_wrap as number) === h) ro.spine_wrap = o;
        }
      }
    for (const m of (p.modules as { holes: number[] }[]) ?? []) if (m.holes.includes(h)) m.holes = [...new Set(m.holes.map((x) => (x === h ? o : x)))].sort((a, b) => a - b);
    if ((p.wrap_first as number[] | undefined)?.length) p.wrap_first = [...new Set((p.wrap_first as number[]).map((x) => (x === h ? o : x)))];
    if ((p.links as number[][] | undefined)?.length) p.links = (p.links as number[][]).map(([a, b]) => [a === h ? o : a, b === h ? o : b]);
  }

  /** De randregel van het lijngereedschap, gat, verplaatsen en kopiëren (zonder gaten op te zoeken). */
  classify(x: number, y: number, tol = 0.0): Snap {
    const { grid: g, spine, depth } = this;
    const gx = pyRound(x / g) * g;
    let gy = pyRound(y / g) * g;
    const t = Math.max(tol, EDGE_TOL);
    const opKop = x <= t || gx <= EDGE_TOL;
    const opStaart = x >= spine - t || gx >= spine - EDGE_TOL;
    const opRug = y <= t || gy <= EDGE_TOL;
    if ((opKop || opStaart) && opRug) return { x: opKop ? 0.0 : spine, y: 0.0, kind: "corner", corner: [opKop ? "head" : "tail", "spine"] };
    if (opRug) return { x: rond(Math.min(Math.max(gx, 0.0), spine), 6), y: 0.0, kind: "spine" };
    if (opKop) return { x: 0.0, y: rond(Math.min(Math.max(gy, g), depth), 6), kind: "head" };
    if (opStaart) return { x: spine, y: rond(Math.min(Math.max(gy, g), depth), 6), kind: "tail" };
    gy = Math.min(Math.max(gy, g), depth);
    if (gx <= EDGE_TOL || gx >= spine - EDGE_TOL || gy <= EDGE_TOL) return this.classify(gx, gy, tol); // afronden bracht het op een rand
    return { x: rond(gx, 6), y: rond(gy, 6), kind: "grid" };
  }

  randVan(x: number, y: number): "spine" | "head" | "tail" | null {
    if (y <= EDGE_TOL) return "spine";
    if (x <= EDGE_TOL) return "head";
    if (x >= this.spine - EDGE_TOL) return "tail";
    return null;
  }

  /** D2: gaten op een rand met precies één lijn: [gat, rand, ander gat]. */
  randGaten(): [number, "spine" | "head" | "tail", number][] {
    const out: [number, "spine" | "head" | "tail", number][] = [];
    const lock = this.vergrendeldeGaten();
    for (const [h, [x, y]] of [...this.holes].sort((a, b) => a[0] - b[0])) {
      const e = this.randVan(x, y);
      const l = this.lijnenVan(h);
      if (e && l.length === 1 && !lock.has(h)) out.push([h, e, l[0]![0] === h ? l[0]![1] : l[0]![0]]);
    }
    return out;
  }
  /** D2 "Fix": het randgat (en zijn lijn) weg, het andere gat krijgt de randomslag. */
  randGatNaarOmslag(h: number, rand: "spine" | "head" | "tail", ander: number) {
    this.verwijderGat(h);
    try {
      this.voegOmslagToe(ander, rand);
    } catch {
      // de omslag was er al
    }
  }

  gatBij(x: number, y: number, tol: number): number | null {
    const s = this.snap(x, y, tol);
    return s.kind === "hole" ? s.hole! : null;
  }
  /** Geen ander gat dichter dan één rasterstap. */
  kanPlaatsen(x: number, y: number, negeer: number | null = null): boolean {
    return [...this.holes].every(([h, [hx, hy]]) => h === negeer || Math.hypot(hx - x, hy - y) >= this.grid - 1e-6);
  }

  // ------------------------------------------------------------------ bewerkingen
  voegGatToe(x: number, y: number, hid: number | null = null): number {
    const e = this.randVan(x, y);
    if (e) throw fout("gatOpRand", { rand: e });
    if (!this.kanPlaatsen(x, y)) throw fout("gatTeDicht", { mm: this.grid });
    hid ??= this.volgendId();
    this.holes.set(hid, [x, y]);
    return hid;
  }
  verplaatsGat(hid: number, x: number, y: number): P {
    const oud = this.holes.get(hid)!;
    if (!this.kanPlaatsen(x, y, hid)) throw fout("gatTeDicht", { mm: this.grid });
    this.holes.set(hid, [x, y]);
    return oud;
  }

  /** Het gat met zijn lijnen en omslagen weg; knoop en afhechtlijn erop vervallen; weefregels, modules,
   * wrap_first en koppelingen die ernaar verwijzen ook. */
  verwijderGat(hid: number) {
    if (this.vergrendeldeGaten().has(hid)) throw fout("gatVergrendeld", { gat: hid });
    const weg = new Set<string>();
    for (const l of this.lines) if (l.includes(hid)) weg.add(ks(lineKey(l[0], l[1])));
    for (const w of this.wraps) if (Math.trunc(w.hole) === hid) {
      const k = wrapKey(w);
      if (k) weg.add(k);
    }
    this.lines = this.lines.filter((l) => !l.includes(hid));
    this.wraps = this.wraps.filter((w) => Math.trunc(w.hole) !== hid);
    if (this.knot === hid) this.knot = null;
    if (this.tie?.includes(hid)) this.tie = null;
    this.holes.delete(hid);
    this.zuiverRefs(weg, [hid]);
  }

  /** Weefregels met verwijderde items weg, en verwijderde gaten uit modules (een lege module gaat weg), wrap_first en koppelingen. */
  private zuiverRefs(weg: Set<string>, gaten: number[] = []) {
    const p = this.pattern;
    const hs = new Set(gaten);
    if ((p.weave as unknown[] | undefined)?.length)
      p.weave = (p.weave as Obj[]).filter((wv) => !weg.has(ks(itemKey(wv.over as WeefRef))) && !weg.has(ks(itemKey(wv.under as WeefRef))));
    if (hs.size) {
      if ((p.modules as unknown[] | undefined)?.length) {
        const mods: Obj[] = [];
        for (const m of p.modules as { holes: number[] }[]) {
          const rest = m.holes.filter((h) => !hs.has(Math.trunc(h)));
          if (rest.length) mods.push({ ...m, holes: rest });
          else if (!m.holes.length) mods.push(m);
        }
        p.modules = mods;
      }
      if ((p.wrap_first as unknown[] | undefined)?.length) p.wrap_first = (p.wrap_first as number[]).filter((h) => !hs.has(Math.trunc(h)));
      if ((p.links as unknown[] | undefined)?.length) p.links = (p.links as number[][]).filter((l) => !l.some((x) => hs.has(Math.trunc(x))));
    }
  }

  private puntOmslagen(punten: number[]): number[] {
    const pts = this.punten();
    return punten.flatMap((x) => pts.get(x) ?? []);
  }

  /** null als verwijderen iets doet, anders de reden (code) waarom niet. */
  verwijderbaar(holes: number[] = [], lines: [number, number][] = [], wraps: number[] = [], points: number[] = []): string | null {
    const hs = new Set(holes);
    const lk = new Set(lines.map(([a, b]) => sleutel(a, b).join("|")));
    const recs = [...new Set([...wraps, ...this.puntOmslagen(points)])].filter((i) => i >= 0 && i < this.wraps.length).map((i) => this.wraps[i]!);
    if (!hs.size && !lk.size && !recs.length) return "nietsTeVerwijderen";
    const lockH = this.vergrendeldeGaten();
    const lockL = this.vergrendeldeLijnen();
    if ([...hs].some((h) => !lockH.has(h)) || [...lk].some((l) => !lockL.has(l)) || recs.some((w) => w.kind !== "bridge")) return null;
    return "alleenVergrendeld";
  }

  /** C4: een selectie in één keer weg. Gaten met hun lijnen en omslagen; een lijn alleen; gaten die daarna niets
   * meer hebben gaan ook; vergrendelde delen blijven en worden geteld. */
  verwijderSelectie(holes: number[] = [], lines: [number, number][] = [], wraps: number[] = [], points: number[] = []) {
    const hs0 = new Set(holes);
    const lk0 = new Set(lines.map(([a, b]) => sleutel(a, b).join("|")));
    let recs = [...new Set([...wraps, ...this.puntOmslagen(points)])]
      .sort((a, b) => a - b)
      .filter((i) => i >= 0 && i < this.wraps.length)
      .map((i) => this.wraps[i]!);
    const lockH = this.vergrendeldeGaten();
    const lockL = this.vergrendeldeLijnen();
    const locked = [...hs0].filter((h) => lockH.has(h)).length + [...lk0].filter((l) => lockL.has(l)).length + recs.filter((w) => w.kind === "bridge").length;
    const hs = new Set([...hs0].filter((h) => !lockH.has(h)));
    const lk = new Set([...lk0].filter((l) => !lockL.has(l)));
    recs = recs.filter((w) => w.kind !== "bridge");
    if (!hs.size && !lk.size && !recs.length) throw fout(locked ? "alleenVergrendeld" : "nietsTeVerwijderen");
    const knoopVoor = this.knot;
    const geraakt = new Set<number>();
    const lijnWeg = (l: [number, number]) => lk.has(sleutel(l[0], l[1]).join("|")) || l.some((h) => hs.has(h));
    for (const l of this.lines) if (lijnWeg(l)) l.forEach((h) => geraakt.add(h));
    for (const w of this.wraps) if (recs.includes(w) || hs.has(Math.trunc(w.hole))) geraakt.add(Math.trunc(w.hole));
    const nLines = this.lines.filter(lijnWeg).length;
    const nWraps = this.wraps.filter((w) => hs.has(Math.trunc(w.hole))).length + recs.filter((w) => !hs.has(Math.trunc(w.hole))).length;
    const weg = new Set<string>([...lk].map((l) => `line|${l}`));
    for (const w of recs) {
      const k = wrapKey(w);
      if (k) weg.add(k);
    }
    this.lines = this.lines.filter((l) => !lk.has(sleutel(l[0], l[1]).join("|")));
    if (this.tie && lk.has(sleutel(this.tie[0], this.tie[1]).join("|"))) this.tie = null;
    this.wraps = this.wraps.filter((w) => !recs.includes(w));
    this.zuiverRefs(weg);
    for (const h of [...hs].sort((a, b) => a - b)) this.verwijderGat(h);
    const wezen = [...geraakt]
      .filter((h) => !hs.has(h) && this.holes.has(h) && !lockH.has(h) && !this.lijnenVan(h).length && !this.omslagenVan(h).length)
      .sort((a, b) => a - b);
    for (const h of wezen) this.verwijderGat(h);
    return { holes: hs.size, lines: nLines, wraps: nWraps, orphans: wezen.length, locked, knot_cleared: knoopVoor !== null && this.knot === null };
  }

  heeftLijn(a: number, b: number) {
    return this.lines.some((l) => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a));
  }
  voegLijnToe(a: number, b: number): [number, number] {
    if (a === b || !this.holes.has(a) || !this.holes.has(b)) throw fout("lijnTweeGaten");
    if (this.heeftLijn(a, b)) throw fout("lijnBestaat");
    this.lines.push([a, b]);
    return [a, b];
  }
  verwijderLijn(a: number, b: number) {
    const i = this.lines.findIndex((l) => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a));
    if (i < 0) throw fout("geenLijn");
    this.lines.splice(i, 1);
    if (this.tie && new Set(this.tie).has(a) && new Set(this.tie).has(b)) this.tie = null;
    this.zuiverRefs(new Set([ks(lineKey(a, b))]));
  }

  /** Een rug-, kop- of staartomslag, of een schuine omslag naar `point` (een punt binnen POINT_TOL van een bestaand
   * twistpunt sluit daarbij aan; recht onder het gat = een rugomslag). Geeft de index. */
  voegOmslagToe(hid: number, kind: string, point: number | null = null): number {
    if (!this.holes.has(hid) || ![...EDGE_WRAPS, "angled"].includes(kind)) throw fout("omslagSoort");
    if (kind === "angled") {
      if (point === null || !(point >= 0 && point <= this.spine)) throw fout("omslagPunt");
      point = rond(point, 7);
      const p0 = point;
      point = [...this.punten().keys()].find((p) => Math.abs(p - p0) < POINT_TOL) ?? point;
      if (Math.abs(this.holes.get(hid)![0] - point) <= POINT_TOL) [kind, point] = ["spine", null];
    }
    if (this.wraps.some((w) => Math.trunc(w.hole) === hid && w.kind === kind && (kind !== "angled" || Math.abs(Number(w.point ?? -1) - point!) < POINT_TOL)))
      throw fout("omslagBestaat", { gat: hid, soort: kind });
    this.wraps.push((point === null ? { hole: hid, kind } : { hole: hid, kind, point }) as Omslag);
    return this.wraps.length - 1;
  }
  verwijderOmslag(i: number) {
    const w = this.wraps[i]!;
    if (w.kind === "bridge") throw fout("brugVergrendeld");
    this.wraps.splice(i, 1);
    const k = wrapKey(w);
    if (k) this.zuiverRefs(new Set([k]));
  }

  zetKnoop(hid: number | null) {
    this.knot = hid;
  }
  /** B8: de afhechtlijn begint bij het knoopgat; bestaat de lijn niet, dan komt hij erbij. */
  zetAfhechting(a: number, b: number) {
    if (this.knot === null || (a !== this.knot && b !== this.knot)) throw fout("eerstKnoop");
    if (!this.heeftLijn(a, b)) this.voegLijnToe(a, b);
    this.tie = [this.knot, b === this.knot ? a : b];
  }

  /** C7: spiegelen om x = as; lijnen en omslagen volgen hun gaten. */
  spiegel(ids: number[], as: number) {
    const nieuw = new Map(ids.map((h) => [h, [rond(2 * as - this.holes.get(h)![0], 6), this.holes.get(h)![1]] as P]));
    for (const [h, [x, y]] of nieuw)
      for (const [o, [ox, oy]] of this.holes) if (!ids.includes(o) && Math.hypot(ox - x, oy - y) < this.grid - 1e-6) throw fout("spiegelTeDicht", { gat: h });
    for (const [h, p] of nieuw) this.holes.set(h, p);
  }

  // ------------------------------------------------------------------ momentopnamen (ongedaan maken)
  momentopname(): Toestand {
    return kloonJson({
      holes: [...this.holes],
      lines: this.lines,
      wraps: this.wraps,
      knot: this.knot,
      tie: this.tie,
      extra: Object.fromEntries(EXTRA_KEYS.map((k) => [k, k in this.pattern ? this.pattern[k] : "__afwezig__"])),
      studio: this.studio,
    });
  }
  herstel(t: Toestand) {
    const s = kloonJson(t);
    this.holes = new Map(s.holes);
    this.lines = s.lines;
    this.wraps = s.wraps;
    this.knot = s.knot;
    this.tie = s.tie;
    this.studio = s.studio;
    for (const [k, v] of Object.entries(s.extra)) {
      if (v === "__afwezig__") delete this.pattern[k];
      else this.pattern[k] = v;
    }
  }

  // ------------------------------------------------------------------ groepen: verplaatsen en kopiëren (B10, B11)
  /** De gaten van een selectie: de gaten plus beide einden van de lijnen. */
  groepVan(gaten: number[] = [], lijnen: [number, number][] = []): number[] {
    const ids = new Set(gaten);
    for (const [a, b] of lijnen) (ids.add(a), ids.add(b));
    return [...ids].filter((h) => this.holes.has(h));
  }
  inGebied(x: number, y: number) {
    return -EDGE_TOL <= x && x <= this.spine + EDGE_TOL && -EDGE_TOL <= y && y <= this.depth + EDGE_TOL;
  }

  /** Wat verplaatsen over (dx, dy) zou doen, zonder iets te veranderen. */
  voorbeeldVerplaatsen(ids0: number[], dx: number, dy: number) {
    const ids = new Set(ids0);
    const pos = new Map([...ids].map((h) => [h, [rond(this.holes.get(h)![0] + dx, 6), rond(this.holes.get(h)![1] + dy, 6)] as P]));
    const out = { pos, merge: new Map<number, number>(), edge: new Map<number, "spine" | "head" | "tail">(), outside: [] as number[], blocked: [] as [string, Record<string, string | number>][] };
    const lock = this.vergrendeldeGaten();
    for (const [h, [x, y]] of pos) {
      if (!this.inGebied(x, y)) {
        out.outside.push(h);
        continue;
      }
      const e = this.randVan(x, y);
      if (e) {
        const l = this.lijnenVan(h);
        if (l.length === 1 && h !== this.knot && !lock.has(h)) out.edge.set(h, e);
        else out.blocked.push(h === this.knot ? ["randKnoop", { gat: h, rand: e }] : ["randLijnen", { gat: h, rand: e, n: l.length }]);
        continue;
      }
      for (const [o, [ox, oy]] of this.holes)
        if (!ids.has(o) && Math.hypot(ox - x, oy - y) <= EDGE_TOL) {
          out.merge.set(h, o);
          break;
        }
    }
    if (out.outside.length) out.blocked.push(["buitenGebied", {}]);
    if (dx && this.puntenBuitenRug(this.wraps.filter((w) => ids.has(Math.trunc(w.hole))), dx).length) out.blocked.push(["puntBuitenRug", {}]);
    for (const [h, [x, y]] of pos) {
      if (out.merge.has(h) || out.edge.has(h) || out.outside.includes(h)) continue;
      for (const [o, [ox, oy]] of this.holes)
        if (!ids.has(o) && Math.hypot(ox - x, oy - y) > 0 && Math.hypot(ox - x, oy - y) < this.grid - 1e-6) {
          out.blocked.push(["teDichtBij", { gat: h, mm: this.grid, ander: o }]);
          break;
        }
    }
    return out;
  }

  verplaatsGroep(ids0: number[], dx: number, dy: number) {
    const ids = new Set(ids0);
    const pv = this.voorbeeldVerplaatsen(ids0, dx, dy);
    if (pv.blocked.length) throw fout(pv.blocked[0]![0], pv.blocked[0]![1]);
    const snap = this.momentopname();
    try {
      for (const [h, p] of pv.pos) this.holes.set(h, p);
      if (dx)
        for (const w of this.wraps)
          if (ids.has(Math.trunc(w.hole)) && w.kind === "angled") {
            const nieuw = rond(Math.min(Math.max(Number(w.point) + dx, 0.0), this.spine), 7);
            this.hernoemOmslagRefs(Math.trunc(w.hole), Number(w.point), nieuw);
            w.point = nieuw;
          }
      for (const [h, e] of pv.edge) {
        const [[a, b]] = this.lijnenVan(h) as [[number, number]];
        const ander = a === h ? b : a;
        this.verwijderGat(h);
        try {
          this.voegOmslagToe(ander, e);
        } catch {
          /* bestond al */
        }
      }
      for (const [h, o] of pv.merge) this.smeltGat(h, o);
    } catch (e) {
      this.herstel(snap);
      throw e;
    }
    return { merged: pv.merge.size, wraps: pv.edge.size };
  }

  /** Gat h verdwijnt in gat o: lijnen en omslagen wijzen naar o (dubbele weg), knoop en afhechtlijn volgen. */
  private smeltGat(h: number, o: number) {
    const nl: [number, number][] = [];
    for (const [a, b] of this.lines) {
      const [a2, b2] = [a === h ? o : a, b === h ? o : b];
      if (a2 !== b2 && !nl.some((l) => new Set(l).has(a2) && new Set(l).has(b2))) nl.push([a2, b2]);
    }
    this.lines = nl;
    const nw: Omslag[] = [];
    for (const w of this.wraps) {
      const w2 = { ...w };
      if (Math.trunc(w2.hole) === h) w2.hole = o;
      if (!nw.some((x) => Math.trunc(x.hole) === Math.trunc(w2.hole) && x.kind === w2.kind && x.point === w2.point)) nw.push(w2);
    }
    this.wraps = nw;
    if (this.knot === h) this.knot = o;
    if (this.tie) {
      this.tie = [this.tie[0] === h ? o : this.tie[0], this.tie[1] === h ? o : this.tie[1]];
      if (this.tie[0] === this.tie[1]) this.tie = null;
    }
    this.holes.delete(h);
    this.herkoppelGat(h, o);
  }

  /** Klembord van een groep: gaten, de lijnen erbinnen, hun rechte en schuine omslagen (bruggen geteld, niet gekopieerd). */
  kopieerGroep(ids0: number[]): Klembord {
    const ids = new Set(ids0);
    return {
      holes: new Map([...ids].map((h) => [h, [...this.holes.get(h)!] as P])),
      lines: this.lines.filter((l) => ids.has(l[0]) && ids.has(l[1])).map((l) => [...l] as [number, number]),
      wraps: this.wraps.filter((w) => ids.has(Math.trunc(w.hole)) && ([...EDGE_WRAPS, "angled"] as string[]).includes(w.kind)).map((w) => ({ ...w })),
      skipped: this.wraps.filter((w) => ids.has(Math.trunc(w.hole)) && w.kind === "bridge").length,
    };
  }

  private puntenBuitenRug(ws: Omslag[], dx: number) {
    return ws.filter((w) => w.kind === "angled" && !(-EDGE_TOL <= Number(w.point) + dx && Number(w.point) + dx <= this.spine + EDGE_TOL)).map((w) => rond(Number(w.point) + dx, 7));
  }

  voorbeeldPlakken(clip: Klembord, dx: number, dy: number) {
    const pos = new Map([...clip.holes].map(([h, [x, y]]) => [h, [rond(x + dx, 6), rond(y + dy, 6)] as P]));
    const out = { pos, merge: new Map<number, number>(), edge: new Map<number, "spine" | "head" | "tail">(), outside: [] as number[], blocked: [] as [string, Record<string, string | number>][] };
    const deg = new Map([...pos.keys()].map((h) => [h, clip.lines.filter((l) => l.includes(h)).length]));
    for (const [h, [x, y]] of pos) {
      if (!this.inGebied(x, y)) {
        out.outside.push(h);
        continue;
      }
      const e = this.randVan(x, y);
      if (e) {
        if (deg.get(h) === 1) out.edge.set(h, e);
        else out.blocked.push(["kopieRand", { n: deg.get(h)!, rand: e }]);
        continue;
      }
      let gevonden = false;
      for (const [o, [ox, oy]] of this.holes)
        if (Math.hypot(ox - x, oy - y) <= EDGE_TOL) {
          out.merge.set(h, o);
          gevonden = true;
          break;
        }
      if (!gevonden)
        for (const [o, [ox, oy]] of this.holes)
          if (Math.hypot(ox - x, oy - y) < this.grid - 1e-6) {
            out.blocked.push(["kopieTeDicht", { mm: this.grid, ander: o }]);
            break;
          }
    }
    if (out.outside.length) out.blocked.push(["kopieBuiten", {}]);
    if (this.puntenBuitenRug(clip.wraps, dx).length) out.blocked.push(["kopiePuntBuiten", {}]);
    return out;
  }

  /** Een kopie van het klembord op (dx, dy); gaten op een bestaand gat smelten samen; een gat met één lijn op een rand
   * wordt een omslag. Knoop en afhechtlijn worden nooit gekopieerd. */
  plakGroep(clip: Klembord, dx: number, dy: number) {
    const pv = this.voorbeeldPlakken(clip, dx, dy);
    if (pv.blocked.length) throw fout(pv.blocked[0]![0], pv.blocked[0]![1]);
    const snap = this.momentopname();
    try {
      const map = new Map<number, number | null>();
      const nieuw: number[] = [];
      for (const [h, p] of pv.pos) {
        if (pv.merge.has(h)) map.set(h, pv.merge.get(h)!);
        else if (pv.edge.has(h)) map.set(h, null);
        else {
          const id = this.volgendId();
          this.holes.set(id, p);
          map.set(h, id);
          nieuw.push(id);
        }
      }
      let gemaakt = 0;
      for (const [a, b] of clip.lines) {
        const [ma, mb] = [map.get(a)!, map.get(b)!];
        if (ma === null || mb === null) {
          const [ander, e] = ma === null ? [mb, pv.edge.get(a)!] : [ma, pv.edge.get(b)!];
          if (ander !== null)
            try {
              this.voegOmslagToe(ander, e);
              gemaakt++;
            } catch {
              /* bestond al */
            }
          continue;
        }
        if (ma !== mb && !this.heeftLijn(ma, mb)) this.lines.push([ma, mb]);
      }
      for (const w of clip.wraps) {
        const m = map.get(Math.trunc(w.hole));
        if (m === null || m === undefined) continue;
        try {
          this.voegOmslagToe(m, w.kind, w.kind !== "angled" ? null : Math.min(Math.max(Number(w.point) + dx, 0.0), this.spine));
        } catch {
          /* bestond al */
        }
      }
      return { new: nieuw, merged: pv.merge.size, wraps: gemaakt ? pv.edge.size : 0 };
    } catch (e) {
      this.herstel(snap);
      throw e;
    }
  }

  // ------------------------------------------------------------------ rij van kopieën (N7, S7)
  /** RK2/RK5: de plekken van een rij: verschuiving van het midden van de groep, op het raster, en spiegelen. */
  private rijPlekken(ids: number[], o: RijOpties) {
    if (!Number.isInteger(o.n) || o.n < 1 || o.n > 99) throw fout("rijAantal", { n: o.n });
    const xs = ids.map((h) => this.holes.get(h)![0]);
    const midden = (Math.min(...xs) + Math.max(...xs)) / 2;
    const [L, R] = [o.kop, this.spine - o.staart];
    let doelen: number[];
    if (o.verdeling === "afstand") {
      const a = o.afstand ?? 0;
      if (!(a > 0)) throw fout("rijAfstand");
      const eerste = (L + R) / 2 - (a * (o.n - 1)) / 2;
      doelen = Array.from({ length: o.n }, (_, k) => eerste + k * a);
    } else {
      // zoals de layout "fill": het midden van n gelijke cellen tussen de randafstanden
      const cel = (R - L) / o.n;
      doelen = Array.from({ length: o.n }, (_, k) => L + cel * (k + 0.5));
    }
    return doelen.map((doel, k) => {
      const dx = doel - midden;
      const dxRaster = rond(Math.round(dx / this.grid) * this.grid, 6);
      const spiegel = (o.spiegelElkeTweede && k % 2 === 1) !== (o.spiegelMidden && doel > this.spine / 2 + 1e-9);
      return { midden: rond(midden + dxRaster, 6), dx: dxRaster, afwijking: rond(dxRaster - dx, 6), spiegel };
    });
  }
  /** Het klembord van de groep, gespiegeld om zijn eigen midden. */
  private gespiegeld(clip: Klembord, midden: number): Klembord {
    return {
      ...clip,
      holes: new Map([...clip.holes].map(([h, [x, y]]) => [h, [rond(2 * midden - x, 6), y] as P])),
      wraps: clip.wraps.map((w) => (w.kind === "angled" ? { ...w, point: rond(2 * midden - Number(w.point), 7) } : { ...w })),
    };
  }
  /** Zet de rij neer (of probeert het, voor het voorbeeld). Plek 1 is het origineel zelf. */
  private zetRij(ids: number[], plekken: ReturnType<Ontwerp["rijPlekken"]>, doorgaan: boolean) {
    const xs = ids.map((h) => this.holes.get(h)![0]);
    const midden = (Math.min(...xs) + Math.max(...xs)) / 2;
    const clip = this.kopieerGroep(ids);
    const spiegelClip = this.gespiegeld(clip, midden);
    const fouten: ([string, Record<string, string | number>] | null)[] = [];
    const nieuw: number[][] = [];
    plekken.forEach((p, k) => {
      try {
        if (k === 0) {
          if (p.dx) this.verplaatsGroep(ids, p.dx, 0);
          if (p.spiegel) this.spiegel(ids, p.midden);
          nieuw.push(ids);
        } else nieuw.push(this.plakGroep(p.spiegel ? spiegelClip : clip, p.dx, 0).new);
        fouten.push(null);
      } catch (e) {
        if (!doorgaan || !(e instanceof OntwerpFout)) throw e;
        fouten.push([e.code, e.waarden]);
        nieuw.push([]);
      }
    });
    return { fouten, nieuw, clip, spiegelClip, midden };
  }
  /** RK3: wat de rij zou doen, zonder iets te veranderen: per plek de verschuiving, spiegelen en of hij past. */
  rijVoorbeeld(ids0: number[], o: RijOpties) {
    const ids = ids0.filter((h) => this.holes.has(h));
    if (!ids.length) throw fout("rijLeeg");
    const plekken = this.rijPlekken(ids, o);
    const snap = this.momentopname();
    try {
      const r = this.zetRij(ids, plekken, true);
      return {
        plekken: plekken.map((p, k) => ({ ...p, fout: r.fouten[k]! })),
        afwijkingen: plekken.flatMap((p, k) => (Math.abs(p.afwijking) > 1e-6 ? [{ kopie: k + 1, mm: p.afwijking }] : [])),
        clip: r.clip,
        spiegelClip: r.spiegelClip,
        midden: r.midden,
      };
    } finally {
      this.herstel(snap);
    }
  }
  /** RK4: de rij neerzetten (één stap); elke kopie wordt een module. Een plek die niet past: niets gebeurt. */
  rijPlaatsen(ids0: number[], o: RijOpties) {
    const v = this.rijVoorbeeld(ids0, o);
    const mis = v.plekken.find((p) => p.fout);
    if (mis) throw fout(mis.fout![0], mis.fout![1]);
    const ids = ids0.filter((h) => this.holes.has(h));
    const snap = this.momentopname();
    try {
      const mods = (this.pattern.modules as { name: string; holes: number[] }[]) ?? [];
      const zelf = mods.find((m) => m.holes.length === ids.length && ids.every((h) => m.holes.includes(h)));
      let basis = o.naam ?? "rij";
      let eerste = 2;
      if (zelf) {
        const m = /^(.*\S)\s+(\d+)$/.exec(zelf.name);
        basis = m ? m[1]! : zelf.name;
        eerste = m ? Number(m[2]) + 1 : 2;
      } else this.voegModuleToe(`${basis} 1`, ids);
      const r = this.zetRij(ids, v.plekken, false);
      r.nieuw.slice(1).forEach((hs, k) => {
        if (hs.length) this.voegModuleToe(`${basis} ${eerste + k}`, hs);
      });
      return { kopieen: r.nieuw.length - 1, afwijkingen: v.afwijkingen };
    } catch (e) {
      this.herstel(snap);
      throw e;
    }
  }

  /** B2/B3: de tweede klik van het lijngereedschap. `start` is een gat, `snap` waar de klik landde. */
  maakLijnAf(start: number, snap: Snap, hoekKeuze: "head" | "tail" | "spine" | null = null): ["line", [number, number]] | ["wrap", number] | ["hole+line", number, [number, number]] {
    if (snap.kind === "hole") return ["line", this.voegLijnToe(start, snap.hole!)];
    if (snap.kind === "angled") return ["wrap", this.voegOmslagToe(start, "angled", snap.x)];
    if (snap.kind === "corner") {
      if (!hoekKeuze || !snap.corner!.includes(hoekKeuze as "head")) throw fout("hoekKiezen", { rand: snap.corner![0] });
      return ["wrap", this.voegOmslagToe(start, hoekKeuze)];
    }
    if (snap.kind === "spine" || snap.kind === "head" || snap.kind === "tail") return ["wrap", this.voegOmslagToe(start, snap.kind)];
    const hid = this.voegGatToe(snap.x, snap.y);
    try {
      return ["hole+line", hid, this.voegLijnToe(start, hid)];
    } catch (e) {
      this.holes.delete(hid);
      throw e;
    }
  }
}

/** N7: de keuzes van een rij van kopieën (RK2). */
export interface RijOpties {
  /** Aantal in de rij, het origineel meegeteld. */
  n: number;
  verdeling: "gelijk" | "afstand";
  /** Bij "afstand": de afstand tussen de middens (mm). */
  afstand?: number;
  /** Randafstand bij kop en staart (mm). */
  kop: number;
  staart: number;
  spiegelElkeTweede: boolean;
  spiegelMidden: boolean;
  /** De naam van de modules als de groep nog geen module is. */
  naam?: string;
}

export interface Klembord {
  holes: Map<number, P>;
  lines: [number, number][];
  wraps: Omslag[];
  skipped: number;
}

/** Python sorteert sleutels als tupels; hier als tekst met getallen numeriek. */
function vergelijkSleutelTekst(a: string, b: string): number {
  const x = a.split("|");
  const y = b.split("|");
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    if (x[i] === y[i]) continue;
    const nx = Number(x[i]);
    const ny = Number(y[i]);
    if (!Number.isNaN(nx) && !Number.isNaN(ny)) return nx - ny;
    return x[i]! < y[i]! ? -1 : 1;
  }
  return x.length - y.length;
}
