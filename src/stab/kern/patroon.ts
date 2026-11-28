// Plan 0.7, S2: het patroonmodel van de steekbinding (port van jsb/pattern.py).
// SKILL.md "Pattern file": coördinaten in mm, x vanaf de kop (kop links, staart rechts), y = diepte vanaf
// de rugrand. Gat 1 = knoopgat. Twee vormen: een instance (gaten, lijnen, omslagen voor één rugmaat) en een
// motiefpatroon (motieven langs de rug; uitbreiden geeft een instance per maat).
import { z } from "zod";
import { pyRound } from "./py";
import { kloonJson, leesJson, sleutels } from "./json";
// kringverwijzing met reeks.ts: walk wordt pas bij het aanroepen gebruikt (functiedeclaratie, veilig in ES-modules)
import { walk } from "./reeks";

export type Punt = [number, number];
export type Lijn = [number, number];
export type OmslagSoort = "spine" | "head" | "tail" | "angled" | "bridge";

export interface Omslag {
  hole: number;
  kind: OmslagSoort;
  point?: number;
  to?: number;
  hook?: boolean;
  hook_style?: string;
  visit?: number | "first" | "last";
  point_name?: string;
  only?: string;
  hook_from?: number | null;
  hook_kind?: string | null;
  needle?: string | null;
  [k: string]: unknown;
}

export type WeefRef = Lijn | { wrap: [number, number] } | { bridge: [number, number] } | { spine_wrap: number };
export interface Weef {
  over: WeefRef;
  under: WeefRef;
  back: "same" | "swap" | string;
}
export interface Module {
  name: string;
  holes: number[];
}

/** Een uitgebreid patroon voor één rugmaat (PT.expand). */
export interface Instance {
  name: string;
  title: string;
  designer: string;
  copyright?: unknown;
  status: string;
  names_nl: Record<string, string>;
  spine: number;
  grid: number;
  block: number;
  holes: Record<string, Punt>;
  lines: Lijn[];
  links?: Lijn[];
  rails?: Lijn[];
  knot: number;
  tie: Lijn | null;
  tie_wrap: "head" | "tail" | null;
  wraps: Omslag[];
  wrap_first: number[];
  weave: Weef[];
  modules: Module[];
  hook_prev: boolean;
  hook_style: string;
  notes: Record<string, string>;
  motif_pitch?: number | null;
  return_name?: string;
  route?: (number | { hole: number; via?: string })[];
  hidden_knot?: boolean;
  [k: string]: unknown;
}

/** Het bestand zoals het op schijf staat (B4: de vorm blijft gelijk; onbekende velden blijven bewaard). */
export type Patroon = Record<string, unknown> & { name: string };

// B4: een zod-schema controleert de vorm. Ruim: elk bestaand bestand moet lezen.
const punt = z.tuple([z.number(), z.number()]);
const omslag = z.looseObject({ hole: z.number(), kind: z.enum(["spine", "head", "tail", "angled", "bridge"]), point: z.number().optional() });
const motief = z.looseObject({
  holes: z.record(z.string(), punt),
  lines: z.array(z.tuple([z.any(), z.any()])).optional(),
  wraps: z.array(omslag).optional(),
});
export const instanceSchema = z.looseObject({
  name: z.string(),
  spine: z.number().positive(),
  holes: z.record(z.string().regex(/^\d+$/), punt),
  lines: z.array(z.tuple([z.number(), z.number()])),
  wraps: z.array(omslag).optional(),
  tie: z.tuple([z.number(), z.number()]).nullable().optional(),
});
export const motiefpatroonSchema = z.looseObject({
  name: z.string(),
  motifs: z.record(z.string(), motief),
  layout: z.looseObject({
    mode: z.enum(["fill", "pitch"]).optional(),
    count: z.record(z.string(), z.number()).optional(),
    placements: z.record(z.string(), z.array(z.looseObject({ motif: z.string(), x: z.number() }))).optional(),
  }),
});

export type Leesuitkomst = { ok: true; patroon: Patroon } | { ok: false; fouten: string[] };

/** Leest en controleert een patroonbestand (tekst). */
export function leesPatroon(tekst: string): Leesuitkomst {
  let data: unknown;
  try {
    data = leesJson(tekst);
  } catch (e) {
    return { ok: false, fouten: [`geen JSON: ${(e as Error).message}`] };
  }
  const schema = data && typeof data === "object" && "motifs" in data ? motiefpatroonSchema : instanceSchema;
  const r = schema.safeParse(data);
  if (!r.success) return { ok: false, fouten: r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) };
  return { ok: true, patroon: data as Patroon };
}

export const DEFAULT_SIZES = [297, 210];

/** "funnel 2" → "funnel"; namen zonder getal aan het eind blijven heel. */
export function moduleBase(naam: string): string {
  const i = naam.lastIndexOf(" ");
  if (i < 0) return naam;
  const staart = naam.slice(i + 1);
  return /^\d+$/.test(staart) ? naam.slice(0, i) : naam;
}

/** Twee of meer modules met dezelfde basisnaam (herhalend ontwerp). */
export function modulesRepeat(inst: Instance): boolean {
  const namen = (inst.modules ?? []).map((m) => moduleBase(m.name));
  return new Set(namen).size < namen.length;
}

export const sleutel = (a: number, b: number): Lijn => (a < b ? [a, b] : [b, a]);

export const isInstance = (p: Record<string, unknown>): boolean => "holes" in p && !("motifs" in p);

const kloon = <T>(x: T): T => kloonJson(x);

/** Rugmaten waarvoor het patroon gebouwd kan worden. */
export function sizesOf(p: Patroon): number[] {
  if (isInstance(p)) return [p.spine as number];
  const lay = p.layout as { placements?: Record<string, unknown>; count: Record<string, number> };
  // volgorde van het bestand (zoals Python; json.ts): JavaScript zou getal-sleutels oplopend zetten
  return sleutels(lay.placements ?? lay.count).map((s) => Math.trunc(Number(s)));
}

type Plaatsing = { motif: string; x: number; [k: string]: unknown };
type Motief = {
  holes: Record<string, Punt>;
  lines?: [unknown, unknown][];
  wraps?: (Omslag & { only?: string })[];
  weave?: Record<string, unknown>[];
  wrap_first?: number[];
  tie_local?: Lijn | "stem";
  entry?: number;
  exit?: number;
  rails?: Lijn[];
  lead?: { holes: Record<string, Punt>; wraps?: Omslag[] };
  point_name?: string;
};

function plaatsingen(p: Patroon, spine: number, u = 1.0): Plaatsing[] {
  const lay = p.layout as Record<string, unknown>;
  const s = String(spine);
  if (lay.placements) return (lay.placements as Record<string, Plaatsing[]>)[s]!.map((pl) => ({ ...pl }));
  const mode = (lay.mode as string) ?? "fill";
  const namen = (lay.motifs as string[]) ?? [lay.motif as string];
  const count = (lay.count as Record<string, number>)[s]!;
  if (mode === "fill") {
    // count hoofdmotieven gelijk verdeeld over de rug, in het midden van elke cel
    const pitch = spine / count;
    return Array.from({ length: count }, (_, k) => ({ motif: namen[0]!, x: pitch * (k + 0.5) }));
  }
  if (mode === "pitch") {
    // hoofdmotief elke pitch mm, de set in het midden van de rug; een tweede motief halverwege
    const pitch = (lay.pitch as number) * u;
    const eerste = spine / 2 - (pitch * (count - 1)) / 2;
    const uit: Plaatsing[] = [];
    for (let k = 0; k < count; k++) {
      uit.push({ motif: namen[0]!, x: eerste + k * pitch });
      if (k < count - 1 && namen.length > 1) uit.push({ motif: namen[1]!, x: eerste + (k + 0.5) * pitch });
    }
    return uit;
  }
  throw new Error(`unknown layout mode '${mode}'`);
}

const isPrev = (h: unknown): h is { prev: number | string } => typeof h === "object" && h !== null && "prev" in h;

/** Geeft een instance voor `spine` (standaard de eigen maat van het patroon). */
export function expand(p: Patroon, spine?: number): Instance {
  if (isInstance(p)) {
    const inst = kloon(p) as unknown as Instance;
    if (spine && spine !== inst.spine) throw new Error(`instance is for spine ${inst.spine}`);
    inst.modules ??= [];
    inst.wraps ??= [];
    inst.weave ??= [];
    inst.wrap_first ??= [];
    if (!("hook_prev" in (inst as object))) inst.hook_prev = true;
    if (!("tie_wrap" in (inst as object))) inst.tie_wrap = null;
    return inst;
  }
  spine = spine || sizesOf(p)[0]!;
  const u = ((p.unit as Record<string, number> | undefined) ?? {})[String(spine)] ?? 1.0;
  const pls = plaatsingen(p, spine, u);
  const motifs = p.motifs as Record<string, Motief>;
  const holes = new Map<number, Punt>();
  const lines: Lijn[] = [];
  const wraps: Omslag[] = [];
  const weave: [number, Record<string, unknown>][] = [];
  const modules: Module[] = [];
  const wrapFirst: number[] = [];
  const counters = new Map<string, number>();
  let offset = 0;
  const locmaps: Map<number, number>[] = [];
  let tie: Lijn | null = null;
  const leadmap = new Map<number, number>(); // prev-lokaal gat → globaal nummer van het lead-gat (eerste plaatsing)
  pls.forEach((pl, i) => {
    const m = motifs[pl.motif]!;
    let n = Object.keys(m.holes).length;
    counters.set(pl.motif, (counters.get(pl.motif) ?? 0) + 1);
    const g = new Map<number, number>(Object.keys(m.holes).map((k) => [Number(k), offset + Number(k)]));
    const first = i === 0;
    const last = i === pls.length - 1;
    if (first && m.lead) {
      // lead-gaten: alleen in de eerste plaatsing, ze staan voor de gaten van de vorige kopie
      const lh = Object.entries(m.lead.holes).sort((a, b) => Number(a[0]) - Number(b[0]));
      lh.forEach(([k, [dx, dy]], j) => {
        leadmap.set(Number(k), offset + n + 1 + j);
        holes.set(offset + n + 1 + j, [pyRound(pl.x + dx * u, 3), pyRound(dy * u, 3)]);
      });
      n += lh.length;
    }
    locmaps.push(g);
    for (const [k, [dx, dy]] of Object.entries(m.holes)) holes.set(g.get(Number(k))!, [pyRound(pl.x + dx * u, 3), pyRound(dy * u, 3)]);
    const h = (x: unknown): number | undefined => {
      if (isPrev(x)) return i > 0 ? locmaps[i - 1]!.get(Number(x.prev)) : leadmap.get(Number(x.prev));
      return g.get(x as number);
    };
    for (const [a, b] of m.lines ?? []) {
      const ga = h(a);
      const gb = h(b);
      if (ga !== undefined && gb !== undefined) lines.push([ga, gb]);
    }
    if (first && m.lead) for (const w of m.lead.wraps ?? []) wraps.push({ ...w, hole: leadmap.get(Number(w.hole))! });
    for (const w of m.wraps ?? []) {
      const only = w.only;
      if ((only === "first" && !first) || (only === "last" && !last) || (only === "not_first" && first) || (only === "not_last" && last)) continue;
      const w2: Omslag = Object.fromEntries(Object.entries(w).filter(([k]) => k !== "only")) as Omslag;
      w2.hole = g.get(w.hole)!;
      if (w2.kind === "angled") {
        w2.point = pyRound(pl.x + (w2.point ?? 0) * u, 3);
        if (!("point_name" in w2)) w2.point_name = m.point_name ?? `${pl.motif} point`;
      }
      wraps.push(w2);
    }
    for (const wv of m.weave ?? []) weave.push([i, wv]);
    wrapFirst.push(...(m.wrap_first ?? []).map((x) => g.get(x)!));
    const gaten = [...g.values(), ...(first ? [...leadmap.values()] : [])].sort((a, b) => a - b);
    modules.push({ name: `${pl.motif} ${counters.get(pl.motif)}`, holes: gaten });
    if (first && m.tie_local !== undefined && m.tie_local !== "stem") tie = [g.get(m.tie_local[0])!, g.get(m.tie_local[1])!];
    offset += n;
  });
  // weefverwijzingen oplossen; "pl": n verwijst naar de plaatsing n verder
  const resolved: Weef[] = [];
  for (const [i, wv] of weave) {
    const ref = (r: unknown): WeefRef | null => {
      const j = i + (r && typeof r === "object" && !Array.isArray(r) ? ((r as { pl?: number }).pl ?? 0) : 0);
      if (j < 0 || j >= pls.length) return null;
      const gj = locmaps[j]!;
      const plj = pls[j]!;
      const hh = (x: unknown): number | undefined => {
        if (isPrev(x)) return j > 0 ? locmaps[j - 1]!.get(Number(x.prev)) : leadmap.get(Number(x.prev));
        return gj.get(x as number);
      };
      if (r && typeof r === "object" && !Array.isArray(r)) {
        const o = r as Record<string, unknown>;
        if ("rail" in o) {
          // rail: lijn van gat a van deze kopie naar gat b van de volgende
          if (j + 1 >= pls.length) return null;
          const rl = o.rail as Lijn;
          return [gj.get(rl[0])!, locmaps[j + 1]!.get(rl[1])!];
        }
        if ("spine_wrap" in o) return { spine_wrap: hh(o.spine_wrap)! };
        if ("bridge" in o) {
          const br = o.bridge as [unknown, unknown];
          const a = hh(br[0]);
          const b = hh(br[1]);
          return a === undefined || b === undefined ? null : { bridge: [a, b] };
        }
        const wr = o.wrap as [unknown, number];
        return { wrap: [hh(wr[0])!, pyRound(plj.x + wr[1] * u, 3)] };
      }
      const rr = r as [unknown, unknown];
      const a = hh(rr[0]);
      const b = hh(rr[1]);
      return a === undefined || b === undefined ? null : [a, b];
    };
    const o = ref(wv.over);
    const un = ref(wv.under);
    if (o !== null && un !== null) resolved.push({ over: o, under: un, back: (wv.back as string) ?? "same" });
  }
  // verbindingen tussen opeenvolgende plaatsingen: uitgang vorige → ingang volgende (de stengel)
  const link = (p.link as string) ?? "chain";
  const links: Lijn[] = [];
  const rails: Lijn[] = [];
  if (link === "chain") {
    for (let i = 1; i < pls.length; i++) {
      const ma = motifs[pls[i - 1]!.motif]!;
      const mb = motifs[pls[i]!.motif]!;
      const a = locmaps[i - 1]!.get(ma.exit ?? 1)!;
      const b = locmaps[i]!.get(mb.entry ?? 1)!;
      lines.push([a, b]);
      links.push([a, b]);
      for (const [ra, rb] of ma.rails ?? []) {
        lines.push([locmaps[i - 1]!.get(ra)!, locmaps[i]!.get(rb)!]);
        rails.push([locmaps[i - 1]!.get(ra)!, locmaps[i]!.get(rb)!]);
      }
    }
  }
  // tie_local "stem": het afhechten vormt het eerste stuk van de stengel
  const m0 = motifs[pls[0]!.motif]!;
  if (m0.tie_local === "stem" && pls.length > 1 && links.length) tie = [...links[0]!] as Lijn;
  // weefregels weglaten die verwijzen naar omslagen die door een "only"-regel zijn weggevallen
  const have = new Set<string>();
  for (const w of wraps) {
    if (w.kind === "angled") have.add(itemKeyStr(["wrap", w.hole, Number(w.point)]));
    if (w.kind === "bridge") have.add(itemKeyStr(["bridge", w.hole, Math.trunc(Number(w.to))]));
    if (w.kind === "spine") have.add(itemKeyStr(["swrap", w.hole]));
  }
  for (const [a, b] of lines) have.add(itemKeyStr(["line", ...sleutel(a, b)]));
  const wv2 = resolved.filter((wv) => have.has(itemKeyStr(itemKey(wv.over))) && have.has(itemKeyStr(itemKey(wv.under))));
  const gesorteerd = [...holes.keys()].sort((a, b) => a - b);
  let inst: Instance = {
    name: p.name,
    title: (p.title as string) ?? p.name,
    designer: (p.designer as string) ?? "",
    copyright: p.copyright ?? null,
    status: (p.status as string) ?? "draft",
    names_nl: (p.names_nl as Record<string, string>) ?? {},
    spine,
    grid: (p.grid as number) ?? 5,
    block: (p.block as number) ?? 5,
    holes: Object.fromEntries(gesorteerd.map((k) => [String(k), holes.get(k)!])),
    lines,
    links,
    rails,
    knot: 1,
    tie: tie ?? (p.tie as Lijn | undefined) ?? null,
    tie_wrap: (p.tie_wrap as "head" | "tail" | undefined) ?? null,
    wraps,
    wrap_first: wrapFirst,
    weave: wv2,
    modules,
    hook_prev: (p.hook_prev as boolean) ?? true,
    hook_style: (p.hook_style as string) ?? "twist",
    notes: (p.notes as Record<string, string>) ?? {},
    motif_pitch: null,
    return_name: (p.return_name as string) ?? "back along the stem",
  };
  if (pls.length > 1) {
    const xs = pls.filter((pl) => pl.motif === pls[0]!.motif).map((pl) => pl.x);
    if (xs.length > 1) inst.motif_pitch = pyRound(xs[1]! - xs[0]!, 3);
  }
  // lead-gaten worden in de eerste plaatsing genummerd naar eerste gebruik; latere plaatsingen houden hun blok
  if (leadmap.size) inst = renumber(inst);
  return inst;
}

// ---------------------------------------------------------------- meetkunde

export function holesOf(inst: Instance): Map<number, Punt> {
  return new Map(sleutels(inst.holes).map((k) => [Number(k), [inst.holes[k]![0], inst.holes[k]![1]] as Punt]));
}

export const dist = (a: Punt, b: Punt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Kleinste afstand tussen twee gaten en het paar. */
export function minSpacing(inst: Instance): [number, Lijn | null] {
  const H = holesOf(inst);
  const ks = [...H.keys()].sort((a, b) => a - b);
  let best: [number, Lijn | null] = [1e9, null];
  for (let i = 0; i < ks.length; i++)
    for (let j = i + 1; j < ks.length; j++) {
      const d = dist(H.get(ks[i]!)!, H.get(ks[j]!)!);
      if (d < best[0]) best = [d, [ks[i]!, ks[j]!]];
    }
  return best;
}

/** Doorsteken per gat: 2 per lijneinde (één per kant), 1 per omslag; het afhechten is geen doorsteek. */
export function passesPerHole(inst: Instance): Map<number, number> {
  const n = new Map<number, number>([...holesOf(inst).keys()].map((h) => [h, 0]));
  const plus = (h: number, d: number) => n.set(h, (n.get(h) ?? 0) + d);
  for (const [a, b] of inst.lines) {
    plus(a, 1);
    plus(b, 1);
  }
  for (const w of inst.wraps) plus(w.hole, 1);
  plus(inst.knot, 1);
  if (inst.tie) plus(inst.knot, -1);
  return n;
}

/** Genormaliseerde sleutel van een weefitem: line, wrap, bridge of swrap. */
export type ItemKey = ["line", number, number] | ["wrap", number, number] | ["bridge", number, number] | ["swrap", number];

export function itemKey(r: WeefRef): ItemKey {
  if (!Array.isArray(r)) {
    if ("bridge" in r) return ["bridge", Math.trunc(r.bridge[0]), Math.trunc(r.bridge[1])];
    if ("spine_wrap" in r) return ["swrap", Math.trunc(r.spine_wrap)];
    return ["wrap", r.wrap[0], Number(r.wrap[1])];
  }
  return ["line", ...sleutel(Math.trunc(r[0]), Math.trunc(r[1]))];
}

export const itemKeyStr = (k: readonly (string | number)[]): string => k.join("|");

export type Segment = [ItemKey, Punt, Punt];

/** Alle draadstukken op de voorkant: lijnen en schuine omslagen. */
export function segments(inst: Instance): Segment[] {
  const H = holesOf(inst);
  const uit: Segment[] = inst.lines.map(([a, b]) => [["line", ...sleutel(a, b)], H.get(a)!, H.get(b)!]);
  for (const w of inst.wraps ?? [])
    if (w.kind === "angled") uit.push([["wrap", w.hole, Number(w.point)], H.get(w.hole)!, [w.point!, 0.0]]);
  return uit;
}

const zelfdePunt = (a: Punt, b: Punt) => a[0] === b[0] && a[1] === b[1];

/** Paren van segmenten die elkaar kruisen zonder een gedeeld eind. */
export function crossings(inst: Instance): [ItemKey, ItemKey][] {
  const S = segments(inst);
  const uit: [ItemKey, ItemKey][] = [];
  const o = (a: Punt, b: Punt, c: Punt) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const kruist = (p1: Punt, p2: Punt, p3: Punt, p4: Punt) => {
    const d1 = o(p3, p4, p1);
    const d2 = o(p3, p4, p2);
    const d3 = o(p1, p2, p3);
    const d4 = o(p1, p2, p4);
    return d1 * d2 < -1e-9 && d3 * d4 < -1e-9;
  };
  for (let i = 0; i < S.length; i++)
    for (let j = i + 1; j < S.length; j++) {
      const [ka, pa, qa] = S[i]!;
      const [kb, pb, qb] = S[j]!;
      if (zelfdePunt(pa, pb) || zelfdePunt(pa, qb) || zelfdePunt(qa, pb) || zelfdePunt(qa, qb)) continue;
      if (kruist(pa, qa, pb, qb)) uit.push([ka, kb]);
    }
  return uit;
}

export function lineLength(inst: Instance, a: number, b: number): number {
  const H = holesOf(inst);
  return dist(H.get(a)!, H.get(b)!);
}

export interface Omvang {
  x_min: number;
  x_max: number;
  y_min: number;
  y_max: number;
  head: number;
  tail: number;
}

export function extent(inst: Instance): Omvang {
  const H = [...holesOf(inst).values()];
  const xs = H.map((v) => v[0]);
  const ys = H.map((v) => v[1]);
  const xmin = Math.min(...xs);
  const xmax = Math.max(...xs);
  return { x_min: xmin, x_max: xmax, y_min: Math.min(...ys), y_max: Math.max(...ys), head: xmin, tail: inst.spine - xmax };
}

/** Kopie van een instance met de gatnummers via m (oud → nieuw). */
export function remap(inst: Instance, m: Map<number, number>): Instance {
  const M = (h: number) => m.get(h)!;
  const out = kloon(inst);
  const nieuw = Object.entries(inst.holes).map(([k, v]) => [M(Number(k)), v] as const).sort((a, b) => a[0] - b[0]);
  out.holes = Object.fromEntries(nieuw.map(([k, v]) => [String(k), v]));
  out.lines = inst.lines.map(([a, b]) => [M(a), M(b)]);
  out.links = (inst.links ?? []).map(([a, b]) => [M(a), M(b)]);
  out.rails = (inst.rails ?? []).map(([a, b]) => [M(a), M(b)]);
  out.knot = M(inst.knot);
  if (inst.tie) out.tie = [M(inst.tie[0]), M(inst.tie[1])];
  for (const w of out.wraps ?? []) {
    w.hole = M(w.hole);
    if ("to" in w && w.to !== undefined) w.to = M(Math.trunc(Number(w.to)));
  }
  out.wrap_first = (inst.wrap_first ?? []).map(M);
  for (const wv of out.weave ?? [])
    for (const k of ["over", "under"] as const) {
      const r = wv[k];
      if (!Array.isArray(r)) {
        if ("spine_wrap" in r) wv[k] = { spine_wrap: M(r.spine_wrap) };
        else if ("bridge" in r) wv[k] = { bridge: [M(r.bridge[0]), M(r.bridge[1])] };
        else wv[k] = { wrap: [M(r.wrap[0]), r.wrap[1]] };
      } else wv[k] = [M(r[0]), M(r[1])];
    }
  for (const mod of out.modules ?? []) mod.holes = mod.holes.map(M).sort((a, b) => a - b);
  return out;
}

/** Nummert de gaten in de volgorde van eerste gebruik door de reeksschrijver (gat 1 = knoop). */
export function renumber(inst: Instance): Instance {
  return renumberMet(inst).inst;
}

/** Als renumber(), met ook de totale toewijzing van de oude (interne) naar de nieuwe gatnummers. */
export function renumberMet(inst: Instance): { inst: Instance; naar: Map<number, number> } {
  let cur = inst;
  let naar = new Map(Object.keys(inst.holes).map((k) => [Number(k), Number(k)] as const));
  for (let n = 0; n < 3; n++) {
    const order = walk(cur);
    const seen: number[] = [];
    for (const h of order) if (!seen.includes(h)) seen.push(h);
    const m = new Map(seen.map((h, i) => [h, i + 1]));
    if ([...m].every(([k, v]) => k === v)) return { inst: cur, naar };
    cur = remap(cur, m);
    naar = new Map([...naar].map(([o, c]) => [o, m.get(c) ?? c] as const));
  }
  return { inst: cur, naar };
}
