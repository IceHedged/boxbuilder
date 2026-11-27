// Plan 0.7, S2 (2.4 "Motief knippen"): een motief uit een patroon knippen (port van stabapp/app/cut.py).
// Motiefpatroon: `cutMotifEntry` kopieert één motief ongewijzigd in een motiefbestand.
// Instance: `cutModule` neemt één module: de gaten van de module; lijnen met beide einden erin; omslagen op die
// gaten (schuine punten ten opzichte van het motief, kop- en staartomslag krijgen "only": "first"/"last");
// `wrap_first` en weefregels binnen de module gaan mee; lokale x = x − x0, y blijft.
// x0: bij een herhalende module halverwege de middens van de buurmodules (gemeten bij de eerste herhaling met
// buren aan beide kanten, voor elke herhaling gelijk); anders het midden van de gaten, op het raster.
// Grenslijnen: een vlakke lijn naar de vorige/volgende module is de stengel (entry/exit); elke andere grenslijn
// wordt niet geknipt en gemeld. Lokale nummering naar eerste gebruik (het testpatroon van 3 kopieën, het middelste).
// Elk motief wordt bewaard als `draft`; de motiefcontrole en `fill` lopen over het resultaat.
import { kloonJson } from "./json";
import { fill, tinyPattern, validate } from "./motief";
import { expand, holesOf, isInstance, moduleBase, sizesOf, type Instance, type Patroon, type Punt } from "./patroon";
import { pyG, pyRound } from "./py";
import { write } from "./reeks";

export const GRIDS = [5, 2.5, 1.25, 1, 0.5];
const TOL = 1e-4;
export const MAX_RENUMBER = 3;
export const NOT_CUT = "not cut – needs rails or prev, edit by hand";

type Obj = Record<string, unknown>;

export interface Knipuitkomst {
  motif_file: Obj;
  problems: string[];
  notes: string[];
  not_cut: [number, number][];
  messages: string[];
  x0: number | null;
  pitch: number | null;
}

const num = (v: number): number => pyRound(Number(v), 4);

export function slug(tekst: string): string {
  return (
    String(tekst)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "motif"
  );
}

/** De grootste van 5 / 2,5 / 1,25 / 1 / 0,5 mm waar elke coördinaat op ligt. */
export function gridFor(punten: number[][]): number {
  for (const g of GRIDS) if (punten.every((p) => p.every((v) => Math.abs(v / g - pyRound(v / g)) < TOL))) return g;
  throw new Error(`the motif's coordinates fit none of the grids ${GRIDS.map(pyG).join(", ")} mm`);
}

/** mirror_x als elk gat en elke lijn een spiegelbeeld heeft om x = 0. */
export function symmetryOf(holes: Map<number, Punt>, lines: [number, number][]): "mirror_x" | "none" {
  const pts = [...holes.values()];
  const has = (q: Punt) => pts.some((p) => Math.abs(q[0] - p[0]) < TOL && Math.abs(q[1] - p[1]) < TOL);
  if (!pts.every(([x, y]) => has([-x, y]))) return "none";
  const segs = lines.filter(([a, b]) => holes.has(a) && holes.has(b)).map(([a, b]) => [holes.get(a)!, holes.get(b)!] as [Punt, Punt]);
  const same = (s: [Punt, Punt], t: [Punt, Punt]) => [...s[0], ...s[1]].every((u, i) => Math.abs(u - [...t[0], ...t[1]][i]!) < TOL);
  for (const [p, q] of segs) {
    const mp: Punt = [-p[0], p[1]];
    const mq: Punt = [-q[0], q[1]];
    if (!segs.some((s) => same([mp, mq], s) || same([mq, mp], s))) return "none";
  }
  return "mirror_x";
}

/** Wat het venster toont: motieven van een motiefpatroon, of modules (gegroepeerd per basisnaam). */
export function choices(p: Patroon): ["motif", string[]] | ["module", [string, string[]][]] {
  if (!isInstance(p)) return ["motif", Object.keys((p.motifs as Obj) ?? {})];
  const groepen = new Map<string, string[]>();
  for (const m of (p.modules ?? []) as { name: string }[]) {
    const b = moduleBase(m.name);
    if (!groepen.has(b)) groepen.set(b, []);
    groepen.get(b)!.push(m.name);
  }
  return ["module", [...groepen]];
}

const mods = (inst: Instance) => inst.modules ?? [];
function index(inst: Instance, naam: string): number {
  const i = mods(inst).findIndex((m) => m.name === naam);
  if (i < 0) throw new Error(`no module named '${naam}'`);
  return i;
}
const centre = (H: Map<number, Punt>, mod: { holes: number[] }) => {
  const xs = mod.holes.map((h) => H.get(h)![0]);
  return (Math.min(...xs) + Math.max(...xs)) / 2;
};
const repeats = (inst: Instance, naam: string) => {
  const b = moduleBase(naam);
  return mods(inst).flatMap((m, i) => (moduleBase(m.name) === b ? [i] : []));
};
/** x0 − midden van de gaten, gelijk voor elke herhaling (0 voor een enkele module). */
function offset(inst: Instance, naam: string): number {
  const M = mods(inst);
  const H = holesOf(inst);
  for (const i of repeats(inst, naam)) if (i > 0 && i < M.length - 1) return (centre(H, M[i - 1]!) + centre(H, M[i + 1]!)) / 2 - centre(H, M[i]!);
  return 0.0;
}

export function defaultX0(inst: Instance, naam: string): number {
  const M = mods(inst);
  const H = holesOf(inst);
  const i = index(inst, naam);
  if (repeats(inst, naam).length >= 2) return num(centre(H, M[i]!) + offset(inst, naam));
  const g = Number(inst.grid ?? 5);
  return num(pyRound(centre(H, M[i]!) / g) * g);
}

/** Afstand tot de volgende herhaling (de vorige voor de laatste); null voor een module die niet herhaalt. */
export function defaultPitch(inst: Instance, naam: string): number | null {
  const reps = repeats(inst, naam);
  if (reps.length < 2) return null;
  const M = mods(inst);
  const H = holesOf(inst);
  const i = index(inst, naam);
  const k = reps.indexOf(i);
  const j = k + 1 < reps.length ? reps[k + 1]! : reps[k - 1]!;
  return num(Math.abs(centre(H, M[j]!) - centre(H, M[i]!)));
}

function match(pos: Punt, tabel: Map<number, Punt>): number | null {
  for (const [k, p] of tabel) if (Math.abs(p[0] - pos[0]) < 1e-3 && Math.abs(p[1] - pos[1]) < 1e-3) return k;
  return null;
}

export interface KnipOpties {
  x0?: number | null;
  pitch?: number | null;
  title?: string | null;
  motifName?: string | null;
  tags?: string[];
  sourceFile?: string | null;
  designer?: string | null;
  date: string; // ISO-datum (de app geeft vandaag)
}

/** Knipt module `naam` van een instance tot een motiefbestand. */
export function cutModule(inst: Instance, naam: string, o: KnipOpties): Knipuitkomst {
  const M = mods(inst);
  const H = holesOf(inst);
  const i = index(inst, naam);
  const mod = M[i]!;
  const own = new Set(mod.holes);
  const ownS = [...own].sort((a, b) => a - b);
  const x0 = o.x0 === null || o.x0 === undefined ? defaultX0(inst, naam) : Number(o.x0);
  const pitch = o.pitch === null || o.pitch === undefined ? defaultPitch(inst, naam) : o.pitch;
  const messages: string[] = [];
  const loc = new Map<number, Punt>(ownS.map((h) => [h, [num(H.get(h)![0] - x0), num(H.get(h)![1])]]));
  const nr = new Map(ownS.map((h, k) => [h, k + 1])); // eerste gok: volgorde van het patroon (hieronder hernummerd)
  const N = (h: number) => nr.get(h)!;
  const lines = inst.lines.filter(([a, b]) => own.has(a) && own.has(b)).map(([a, b]) => [N(a), N(b)]);
  const prevH = new Set(i > 0 ? M[i - 1]!.holes : []);
  const nextH = new Set(i + 1 < M.length ? M[i + 1]!.holes : []);
  let entry: number | null = null;
  let exit: number | null = null;
  const notCut: [number, number][] = [];
  for (const [a, b] of inst.lines) {
    if (own.has(a) === own.has(b)) continue;
    const [binnen, buiten] = own.has(a) ? [a, b] : [b, a];
    const vlak = Math.abs(H.get(binnen)![1] - H.get(buiten)![1]) < TOL;
    if (vlak && prevH.has(buiten) && entry === null) entry = binnen;
    else if (vlak && nextH.has(buiten) && exit === null) exit = binnen;
    else notCut.push([a, b]);
  }
  const stemY = entry !== null ? H.get(entry)![1] : exit !== null ? H.get(exit)![1] : null;
  if (stemY !== null) {
    const vlakke = ownS.filter((h) => Math.abs(H.get(h)![1] - stemY) < TOL).sort((a, b) => H.get(a)![0] - H.get(b)![0]);
    if (entry === null) {
      entry = vlakke[0]!;
      messages.push("no stem line on the head side: entry is the head-most hole at the stem depth");
    }
    if (exit === null) {
      exit = vlakke[vlakke.length - 1]!;
      messages.push("no stem line on the tail side: exit is the tail-most hole at the stem depth");
    }
  } else {
    entry = exit = Math.min(...own);
    messages.push("no stem line found: entry and exit set to the first hole; set them by hand");
  }
  if (notCut.length) messages.push(`${notCut.length} boundary line${notCut.length === 1 ? "" : "s"} ${NOT_CUT}`);

  const wraps: Obj[] = [];
  const namen = new Set<string>();
  for (const w of inst.wraps ?? []) {
    if (!own.has(w.hole)) continue;
    if (w.kind === "bridge") {
      messages.push(`bridge wrap at hole ${w.hole} not cut (motifs don't hold bridges)`);
      continue;
    }
    const w2: Obj = { ...w, hole: N(w.hole) };
    if (w2.kind === "angled") {
      w2.point = num(Number(w2.point ?? x0) - x0);
      if ("point_name" in w2) namen.add(w2.point_name as string);
    }
    if (w2.kind === "head") w2.only = "first";
    else if (w2.kind === "tail") w2.only = "last";
    wraps.push(w2);
  }
  let pointName: string | null = null;
  if (namen.size === 1) {
    // expand kopieert de puntnaam van het motief op elke schuine omslag
    pointName = [...namen][0]!;
    for (const w of wraps) delete w.point_name;
  }
  const weave: Obj[] = [];
  let weg = 0;
  for (const wv of inst.weave ?? []) {
    const items = [localRef(wv.over, own, N, x0), localRef(wv.under, own, N, x0)];
    if (items.includes(null)) {
      weg += 1;
      continue;
    }
    weave.push({ ...wv, over: items[0], under: items[1] });
  }
  if (weg) messages.push(`${weg} weave entr${weg === 1 ? "y" : "ies"} with a thread outside the module dropped`);

  const m: Obj = { holes: Object.fromEntries(ownS.map((h) => [String(N(h)), [...loc.get(h)!]])), lines, wraps };
  const wf = (inst.wrap_first ?? []).filter((h) => own.has(h)).map(N);
  if (wf.length) m.wrap_first = wf;
  const tie = tieLocal(inst, naam, x0, own, N, loc);
  if (Array.isArray(tie)) m.tie_local = tie;
  m.entry = N(entry!);
  m.exit = N(exit!);
  if (pointName) m.point_name = pointName;
  m.weave = weave;
  const base = moduleBase(naam);
  let mf = header(inst as unknown as Obj, o.motifName || slug(`${inst.name ?? ""} ${base}`), o.title || capitalize(base), o.sourceFile ?? null, naam, o.designer ?? null, o.date, m, pitch, o.tags ?? []);
  const [mf2, meer] = renumber(mf, tie === "stem");
  mf = mf2;
  messages.push(...meer);
  if (notCut.length) (mf.notes as Obj).reading += ` Boundary lines ${notCut.map(([a, b]) => `${a}–${b}`).join(", ")} were ${NOT_CUT}.`;
  return finish(mf, notCut, messages, x0, pitch);
}

/** Python str.capitalize(): eerste letter hoofdletter, de rest klein. */
const capitalize = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1).toLowerCase() : s);

function localRef(r: unknown, own: Set<number>, N: (h: number) => number, x0: number): unknown {
  if (Array.isArray(r)) return own.has(r[0]) && own.has(r[1]) ? [N(r[0]), N(r[1])] : null;
  const o = r as Obj;
  if ("wrap" in o) {
    const [h, p] = o.wrap as [number, number];
    return own.has(h) ? { wrap: [N(h), num(Number(p) - x0)] } : null;
  }
  if ("spine_wrap" in o) return own.has(o.spine_wrap as number) ? { spine_wrap: N(o.spine_wrap as number) } : null;
  return null;
}

/** De afhechtlijn in lokale nummers: een lijn binnen een herhaling van de module, "stem" voor een verbinding
 * tussen twee modules, anders null. */
function tieLocal(inst: Instance, naam: string, x0: number, own: Set<number>, N: (h: number) => number, loc: Map<number, Punt>): number[] | "stem" | null {
  if (!inst.tie) return null;
  const a = Math.trunc(inst.tie[0]);
  const b = Math.trunc(inst.tie[1]);
  const M = mods(inst);
  const H = holesOf(inst);
  const d = offset(inst, naam);
  for (const j of repeats(inst, naam)) {
    const hs = new Set(M[j]!.holes);
    if (hs.has(a) && hs.has(b)) {
      const xj = repeats(inst, naam).length >= 2 ? centre(H, M[j]!) + d : x0;
      const tabel = new Map([...own].map((h) => [h, loc.get(h)!]));
      const la = match([H.get(a)![0] - xj, H.get(a)![1]], tabel);
      const lb = match([H.get(b)![0] - xj, H.get(b)![1]], tabel);
      return la !== null && lb !== null ? [N(la), N(lb)] : null;
    }
    if (hs.has(a) !== hs.has(b) && M.some((mm) => new Set(mm.holes).has(a) !== new Set(mm.holes).has(b)))
      if (Math.abs(H.get(a)![1] - H.get(b)![1]) < TOL) return "stem";
  }
  return null;
}

/** Een motief van een motiefpatroon, ongewijzigd, in een motiefbestand. */
export function cutMotifEntry(p: Patroon, naam: string, o: KnipOpties & { pitchPaar?: [number, number] | null }): Knipuitkomst {
  const motifs = (p.motifs ?? {}) as Obj;
  if (!(naam in motifs)) throw new Error(`no motif named '${naam}'`);
  const m = kloonJson(motifs[naam]) as Obj;
  let pitch: [number, number] | null = o.pitchPaar ?? null;
  if (pitch === null) {
    const pitches: number[] = [];
    const unit = (p.unit ?? {}) as Record<string, number>;
    const xsVan = (s: number) => {
      const u = unit[String(s)] ?? 1.0;
      return plaatsingenVan(p, s, u)
        .filter((pl) => pl.motif === naam)
        .map((pl) => pl.x / u);
    };
    for (const s of sizesOf(p)) {
      const xs = xsVan(s);
      for (let k = 0; k < xs.length - 1; k++) pitches.push(num(xs[k + 1]! - xs[k]!));
    }
    if (pitches.length) {
      const maten = sizesOf(p);
      const pref = maten.includes(210) ? 210 : maten[0]!;
      const xs = xsVan(pref);
      const voorkeur = xs.length > 1 ? num(xs[1]! - xs[0]!) : Math.max(...pitches);
      pitch = [Math.min(...pitches), voorkeur];
    }
  }
  const mf = header(p, o.motifName || slug(naam), o.title || capitalize(naam), o.sourceFile ?? null, naam, (p.designer as string) ?? null, o.date, m, pitch, o.tags ?? [], true);
  return finish(mf, [], [], null, pitch);
}

// plaatsingen zoals PT._placements (zonder de instance op te bouwen)
function plaatsingenVan(p: Patroon, spine: number, u: number): { motif: string; x: number }[] {
  const lay = p.layout as Obj;
  const s = String(spine);
  if (lay.placements) return (lay.placements as Record<string, { motif: string; x: number }[]>)[s]!;
  const mode = (lay.mode as string) ?? "fill";
  const namen = (lay.motifs as string[]) ?? [lay.motif as string];
  const count = (lay.count as Record<string, number>)[s]!;
  if (mode === "fill") return Array.from({ length: count }, (_, k) => ({ motif: namen[0]!, x: (spine / count) * (k + 0.5) }));
  const pitch = (lay.pitch as number) * u;
  const eerste = spine / 2 - (pitch * (count - 1)) / 2;
  const uit: { motif: string; x: number }[] = [];
  for (let k = 0; k < count; k++) {
    uit.push({ motif: namen[0]!, x: eerste + k * pitch });
    if (k < count - 1 && namen.length > 1) uit.push({ motif: namen[1]!, x: eerste + (k + 0.5) * pitch });
  }
  return uit;
}

function header(
  p: Obj,
  motifName: string,
  title: string,
  sourceFile: string | null,
  module: string,
  designer: string | null,
  date: string,
  m: Obj,
  pitch: number | [number, number] | null,
  tags: string[],
  copied = false,
): Obj {
  const holes = new Map(Object.entries(m.holes as Obj).map(([k, v]) => [Number(k), [(v as number[])[0]!, (v as number[])[1]!] as Punt]));
  const lead = Object.values(((m.lead as Obj | undefined)?.holes ?? {}) as Obj).map((v) => v as number[]);
  const ownLines = ((m.lines ?? []) as unknown[][]).filter((l) => l.every((e) => !(e && typeof e === "object"))) as [number, number][];
  const entry = Math.trunc(Number(m.entry ?? 1));
  const [pmin, ppref] = Array.isArray(pitch) ? pitch : [pitch, pitch];
  const n = holes.size;
  const complexiteit = Math.max(1, Math.min(5, pyRound(n / 4)));
  const naam = (p.name as string) ?? "the pattern";
  return {
    format: "stab-motif",
    format_version: 3,
    name: motifName,
    title,
    designer: designer || (p.designer as string) || "own design",
    status: "draft",
    source: { kind: "pattern", file: sourceFile || `${(p.name as string) ?? "pattern"}_pattern.json`, module, date },
    grid: gridFor([...holes.values(), ...lead]),
    motif: m,
    generator: {
      role: "main",
      symmetry: symmetryOf(holes, ownLines),
      transforms: [],
      stem: { depth: holes.has(entry) ? num(holes.get(entry)![1]) : null, kind: "straight" },
      scale: { min: 1.0, max: 1.0 },
      pitch: { min: pmin, preferred: ppref },
      tags: tags.filter((t) => t),
      complexity: complexiteit,
    },
    notes: {
      reading: copied ? `Copied unchanged from the ${module} motif of ${naam}.` : `Cut from module ${module} of ${naam}.`,
      complexity: `complexity ${complexiteit} is a guess (holes / 4)`,
    },
  };
}

/** Hernummert een motiefobject met mp (oud → nieuw); prev-einden, rails en lead-gaten volgen dezelfde kaart. */
export function remapMotif(m0: Obj, mp: Map<number, number>): Obj {
  const m = kloonJson(m0);
  const M = (x: unknown) => mp.get(Math.trunc(Number(x)))!;
  m.holes = Object.fromEntries(Object.entries(m.holes as Obj).sort((a, b) => M(a[0]) - M(b[0])).map(([k, v]) => [String(M(k)), v]));
  const h = (e: unknown) => (e && typeof e === "object" ? ("prev" in (e as Obj) ? { prev: M((e as Obj).prev) } : e) : M(e));
  m.lines = ((m.lines ?? []) as unknown[][]).map(([a, b]) => [h(a), h(b)]);
  if ("rails" in m) m.rails = (m.rails as number[][]).map(([a, b]) => [M(a), M(b)]);
  if ("lead" in m) {
    const lead = m.lead as Obj;
    lead.holes = Object.fromEntries(Object.entries((lead.holes ?? {}) as Obj).map(([k, v]) => [String(M(k)), v]));
    if ("wraps" in lead) lead.wraps = (lead.wraps as Obj[]).map((w) => ({ ...w, hole: M(w.hole) }));
  }
  m.wraps = ((m.wraps ?? []) as Obj[]).map((w) => ({ ...w, hole: M(w.hole) }));
  if ("wrap_first" in m) m.wrap_first = (m.wrap_first as number[]).map(M);
  for (const k of ["entry", "exit"]) if (k in m) m[k] = M(m[k]);
  if (Array.isArray(m.tie_local)) m.tie_local = (m.tie_local as number[]).map(M);
  const ref = (r: unknown): unknown => {
    if (Array.isArray(r)) return [h(r[0]), h(r[1])];
    const o = r as Obj;
    if ("wrap" in o) return { wrap: [M((o.wrap as unknown[])[0]), (o.wrap as unknown[])[1]] };
    if ("spine_wrap" in o) return { spine_wrap: M(o.spine_wrap) };
    if ("rail" in o) return { ...o, rail: [M((o.rail as unknown[])[0]), M((o.rail as unknown[])[1])] };
    return r;
  };
  m.weave = ((m.weave ?? []) as Obj[]).map((wv) => ({ ...wv, over: ref(wv.over), under: ref(wv.under) }));
  return m;
}

/** Lokale gaten van de middelste kopie van het testpatroon (3 kopieën), in de volgorde van eerste gebruik. */
export function firstUseOrder(mf: Obj, spine = 210): number[] {
  const inst = expand(tinyPattern(mf, 3, spine), spine);
  const H = holesOf(inst);
  const mid = spine / 2; // het testpatroon zet de kopieën in het midden: de middelste staat op het midden
  const local = new Map<number, number>();
  for (const [k, [x, y]] of Object.entries((mf.motif as Obj).holes as Record<string, [number, number]>)) {
    const g = match([mid + Number(x), Number(y)], H);
    if (g !== null) local.set(g, Number(k));
  }
  const order: number[] = [];
  for (const st of write(inst)) {
    const k = local.get(st.hole);
    if (k !== undefined && !order.includes(k)) order.push(k);
  }
  return order;
}

/** Nummert de gaten van het motief naar eerste gebruik (hoogstens MAX_RENUMBER rondes). Motiefmodus "Hernummeren". */
export function renumber(mf0: Obj, stemTie = false): [Obj, string[]] {
  const mf = kloonJson(mf0);
  const msgs: string[] = [];
  const motif = () => mf.motif as Obj;
  if (stemTie && Math.trunc(Number(motif().exit ?? 0)) === 1) motif().tie_local = "stem";
  let stabiel = false;
  for (let n = 0; n < MAX_RENUMBER; n++) {
    let order: number[];
    try {
      order = firstUseOrder(mf);
    } catch (e) {
      msgs.push(`numbering not checked: jsb cannot sew the test pattern (${(e as Error).message})`);
      return [mf, msgs];
    }
    const ks = Object.keys(motif().holes as Obj)
      .map(Number)
      .sort((a, b) => a - b);
    order.push(...ks.filter((k) => !order.includes(k)));
    const mp = new Map(order.map((oud, i) => [oud, i + 1]));
    if (ks.every((k) => mp.get(k) === k)) {
      stabiel = true;
      break;
    }
    mf.motif = remapMotif(motif(), mp);
    if (stemTie && Math.trunc(Number(motif().exit ?? 0)) === 1) motif().tie_local = "stem";
  }
  if (!stabiel) {
    msgs.push("numbering not stable");
    ((mf.notes ??= {}) as Obj).numbering = `numbering not stable after ${MAX_RENUMBER} rounds`;
  }
  if (stemTie && motif().tie_local !== "stem") msgs.push('the tie is the stem, but "stem" needs exit = 1: no tie_local set');
  return [mf, msgs];
}

function finish(mf0: Obj, notCut: [number, number][], messages: string[], x0: number | null, pitch: number | [number, number] | null): Knipuitkomst {
  let mf = mf0;
  let c: ReturnType<typeof validate>;
  try {
    c = validate(mf);
  } catch (e) {
    c = { problems: [`jsb could not validate this motif: ${(e as Error).name}: ${(e as Error).message}`], notes: [], info: {} };
  }
  if (c.info.size && c.info.features) mf = fill(mf, c.info);
  if (pitch === null || (Array.isArray(pitch) && pitch[0] === null && pitch[1] === null)) messages.push("the module does not repeat: give the pitch");
  return { motif_file: mf, problems: c.problems, notes: c.notes, not_cut: notCut, messages, x0, pitch: Array.isArray(pitch) ? pitch[1] : pitch };
}
