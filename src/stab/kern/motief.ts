// Plan 0.7, S2: motiefbestanden (`<naam>_motif.json`, motif-format.md versie 3): controle en het kleine
// testpatroon (port van jsb/motif.py). Regels (genummerd zoals in motif-format.md):
//  1 gaten op het raster; ≥ 5 mm uit elkaar bij scale.min (ook tussen buurkopieën)
//  2 gaten 4–45 mm van de rug; ≤ 5 doorsteken per gat tenzij notes.passes het uitlegt
//  3 één samenhangende tekening: eigen lijnen + `prev`-lijnen (met de lead-gaten), rails tellen niet
//  4 ten minste één rug-, schuine of brugomslag
//  5 entry/exit bestaan; met een rechte stengel beide op stem.depth, entry aan de kopkant
//  6 symmetrie past bij de vorm (mirror_x met de lead-gaten in plaats van de vorige kopie)
//  7 kruisingen zonder gat hebben een weefregel
//  8 punten van schuine omslagen op eenvoudige breuken tussen gaten of onder een gat
//  9 drie kopieën op pitch.preferred op een rug van 210 mm doorstaan `check`
import { checkGeometry, checkSequence, report } from "./controles";
import { kloonJson } from "./json";
import { expand, minSpacing, type Patroon, type Punt } from "./patroon";
import { pyFixed, pyG, pyRepr, pyRound } from "./py";
import { write } from "./reeks";

const EPS = 1e-6;
type Obj = Record<string, unknown>;

const pt = (v: unknown[]): Punt => [pyRound(Number(v[0]), 4), pyRound(Number(v[1]), 4)];
const eind = (e: unknown): ["own" | "prev", number] =>
  e && typeof e === "object" ? ["prev", Math.trunc(Number((e as { prev: number }).prev))] : ["own", Math.trunc(Number(e))];

/** Het motief als klein motiefpatroon: `count` kopieën op pitch.preferred, in het midden van een rug van 210 mm. */
export function tinyPattern(mf: Obj, count = 3, spine = 210, scale = 1.0): Patroon {
  const m = kloonJson(mf.motif) as Obj;
  const gen = (mf.generator ?? {}) as Obj;
  const pitch = ((gen.pitch ?? {}) as Obj).preferred || ((gen.pitch ?? {}) as Obj).min || 30;
  const p: Patroon = {
    name: ((mf.name as string) ?? "motif") + "-test",
    title: (mf.title as string) ?? (mf.name as string) ?? "motif",
    designer: (mf.designer as string) ?? "",
    status: "draft",
    grid: mf.grid ?? 5,
    block: 5,
    motifs: { m },
    notes: { ...((mf.notes ?? {}) as Obj) },
    layout: { mode: "pitch", motif: "m", count: { [String(spine)]: count }, pitch },
  };
  if (scale !== 1.0) p.unit = { [String(spine)]: scale };
  if (!("tie_local" in m)) p.tie_wrap = "head"; // een boomvormig motief heeft geen lus voor een afhechtlijn
  return p;
}

const opRaster = (v: number, g: number) => Math.abs(v / g - pyRound(v / g)) < 1e-4;

export interface Motiefcontrole {
  problems: string[];
  notes: string[];
  info: { report?: string; size?: { width: number; depth: number }; features?: string[] };
}

export function validate(mf: Obj, count = 3): Motiefcontrole {
  const problems: string[] = [];
  const notes: string[] = [];
  const info: Motiefcontrole["info"] = {};
  if (mf.format !== "stab-motif") problems.push('format must be "stab-motif"');
  if (![1, 2, 3].includes((mf.format_version as number) ?? 1)) problems.push("format_version must be 1, 2 or 3");
  for (const f of ["name", "title", "designer", "status", "source", "grid", "motif", "generator"]) if (!(f in mf)) problems.push(`missing field '${f}'`);
  if (problems.length) return { problems, notes, info };
  const m = mf.motif as Obj;
  const gen = mf.generator as Obj;
  const g = Number(mf.grid);
  const H = new Map(Object.entries(m.holes as Obj).map(([k, v]) => [Number(k), pt(v as unknown[])]));
  const leadObj = ((m.lead as Obj | undefined)?.holes ?? {}) as Obj;
  const lead = new Map(Object.entries(leadObj).map(([k, v]) => [Number(k), pt(v as unknown[])]));
  const allh = [...H.values(), ...lead.values()];
  const ks = (mp: Map<number, Punt>) => [...mp.keys()];

  // 1 raster
  const off: (number | string)[] = ks(H).filter((k) => !(opRaster(H.get(k)![0], g) && opRaster(H.get(k)![1], g)));
  off.push(...ks(lead).filter((k) => !(opRaster(lead.get(k)![0], g) && opRaster(lead.get(k)![1], g))).map((k) => `lead ${k}`));
  if (off.length) problems.push(`rule 1: holes off the ${pyG4(g)} mm grid: ${pyRepr(off)}`);
  // 2 diepte
  const diep = ks(H).filter((k) => !(4 - EPS <= H.get(k)![1] && H.get(k)![1] <= 45 + EPS));
  if (diep.length) problems.push(`rule 2: holes outside 4-45 mm from the spine: ${pyRepr(diep)}`);
  // 3 samenhangend
  const adj = new Map<string, Set<string>>();
  for (const k of H.keys()) adj.set(`own|${k}`, new Set());
  for (const k of lead.keys()) adj.set(`prev|${k}`, new Set());
  for (const [a, b] of (m.lines ?? []) as [unknown, unknown][]) {
    const ea = eind(a);
    const eb = eind(b);
    if ((ea[0] === "prev" && !lead.has(ea[1])) || (eb[0] === "prev" && !lead.has(eb[1]))) continue;
    const sa = ea.join("|");
    const sb = eb.join("|");
    if (!adj.has(sa)) adj.set(sa, new Set());
    if (!adj.has(sb)) adj.set(sb, new Set());
    adj.get(sa)!.add(sb);
    adj.get(sb)!.add(sa);
  }
  const start = `own|${Math.trunc(Number(m.entry ?? 1))}`;
  const seen = new Set([start]);
  const todo = [start];
  while (todo.length) for (const n of adj.get(todo.pop()!) ?? []) if (!seen.has(n)) (seen.add(n), todo.push(n));
  const los = [...adj.keys()].filter((s) => s.startsWith("own|") && !seen.has(s)).map((s) => Number(s.slice(4))).sort((a, b) => a - b);
  if (los.length) problems.push(`rule 3: holes not reachable from entry ${start.slice(4)} along the motif's lines: ${pyRepr(los)}`);
  // 4 vasthoudende omslag
  const kinds = [...((m.wraps ?? []) as Obj[]), ...(((m.lead as Obj | undefined)?.wraps ?? []) as Obj[])].map((w) => w.kind as string);
  if (!kinds.some((k) => ["spine", "angled", "bridge"].includes(k))) problems.push("rule 4: no spine, angled or bridge wrap: the motif does not hold the block");
  // 5 entry / exit / stengel
  const en = Math.trunc(Number(m.entry ?? 0));
  const ex = Math.trunc(Number(m.exit ?? 0));
  if (!H.has(en) || !H.has(ex)) problems.push("rule 5: entry and exit must be holes of the motif");
  else {
    const st = gen.stem as Obj | undefined;
    if (st && typeof st === "object" && st.kind === "straight") {
      const d = Number(st.depth ?? H.get(en)![1]);
      if (Math.abs(H.get(en)![1] - d) > EPS || Math.abs(H.get(ex)![1] - d) > EPS) problems.push(`rule 5: entry and exit must lie at stem.depth ${pyG4(d)} mm`);
      if (H.get(en)![0] > H.get(ex)![0] + EPS) problems.push("rule 5: entry must be on the head side of exit");
    }
  }
  if (m.tie_local === "stem" && ex !== 1) problems.push('rule 5: tie_local "stem" needs exit = 1');
  // 6 symmetrie (mirror_x), met de lead-gaten in plaats van de vorige kopie
  const sym = (gen.symmetry as string) ?? "none";
  if (sym === "mirror_x" || sym === "both") {
    const P = new Map<string, Punt>();
    for (const [k, v] of H) P.set(`own|${k}`, v);
    for (const [k, v] of lead) P.set(`prev|${k}`, v);
    const pk = (p: Punt) => `${p[0]}|${p[1]}`;
    const pts = new Set([...P.values()].map(pk));
    const spiegel = (x: number) => pyRound(-x, 4) + 0.0;
    const bad = [...pts].filter((s) => {
      const [x, y] = s.split("|").map(Number) as [number, number];
      return !pts.has(pk([spiegel(x), y]));
    });
    const segs = new Set<string>();
    const segKey = (a: Punt, b: Punt) => [pk(a), pk(b)].sort().join("~");
    for (const [a, b] of (m.lines ?? []) as [unknown, unknown][]) {
      const ea = eind(a).join("|");
      const eb = eind(b).join("|");
      if (P.has(ea) && P.has(eb)) segs.add(segKey(P.get(ea)!, P.get(eb)!));
    }
    const badl = [...segs].filter((s) => {
      const [p, q] = s.split("~").map((t) => t.split("|").map(Number) as Punt);
      return !segs.has(segKey([spiegel(p![0]), p![1]], [spiegel(q![0]), q![1]]));
    });
    if (bad.length || badl.length) problems.push(`rule 6: symmetry mirror_x but ${bad.length} holes and ${badl.length} lines have no mirror image`);
  }
  // 9 (en 1, 2, 7, 8 over de kopieën): het kleine patroon
  const p = tinyPattern(mf, count);
  try {
    const inst = expand(p, 210);
    const steps = write(inst);
    const seqp = checkSequence(inst, steps);
    const geo = checkGeometry(inst, 5, 5, steps);
    info.report = report(inst, steps, geo, seqp);
    if (seqp.length) problems.push(`rule 9: the sequence check fails on ${count} copies: ${seqp[0]}`);
    if (geo.crossings_unspecified.length) problems.push(`rule 7: ${geo.crossings_unspecified.length} crossings without a hole have no weave entry`);
    if (geo.warnings.some((w) => w.includes("no simple fraction"))) problems.push("rule 8: an angled-wrap point is no half, third or quarter between holes");
    if (geo.busiest_passes > 5) {
      if (((mf.notes ?? {}) as Obj).passes) notes.push(`rule 2: hole ${geo.busiest_hole} takes ${geo.busiest_passes} passes (allowed by notes.passes)`);
      else problems.push(`rule 2: hole ${geo.busiest_hole} takes ${geo.busiest_passes} passes (at most 5, or explain it in notes.passes)`);
    }
  } catch (e) {
    // een kapot motief wordt gemeld, niet de controle laten vastlopen
    problems.push(`rule 9: the motif does not expand: ${(e as Error).message}`);
    return { problems, notes, info };
  }
  // 1 afstand bij scale.min (kopieën op pitch × scale)
  const smin = Number(((gen.scale ?? {}) as Obj).min ?? 1.0);
  const instm = expand(tinyPattern(mf, count, 210, smin), 210);
  const [d] = minSpacing(instm);
  if (d < 5.0 - 0.05) {
    const n = (mf.notes ?? {}) as Obj;
    if (n.spacing || n.tight) notes.push(`rule 1: ${pyFixed(d, 1)} mm at scale ${pyFixed(smin, 2)} (allowed by notes)`);
    else problems.push(`rule 1: holes ${pyFixed(d, 1)} mm apart at scale.min ${pyFixed(smin, 2)} (at least 5 mm)`);
  }
  // maat en kenmerken (vult de controle in)
  const xs = allh.map((v) => v[0]);
  const ys = allh.map((v) => v[1]);
  info.size = { width: pyRound(Math.max(...xs) - Math.min(...xs), 3), depth: pyRound(Math.max(...ys), 3) };
  const feats: string[] = [];
  const ang = ((m.wraps ?? []) as Obj[]).filter((w) => w.kind === "angled");
  if (ang.length) feats.push("angled");
  const pts = ang.map((w) => (w.point as number) ?? 0);
  if (pts.some((x) => pts.filter((y) => y === x).length > 1)) feats.push("twist");
  if ((m.weave as unknown[] | undefined)?.length) feats.push("weave");
  if (kinds.some((k) => k === "head" || k === "tail")) feats.push("edge");
  if ((m.rails as unknown[] | undefined)?.length) feats.push("rails");
  if (lead.size || ((m.lines ?? []) as unknown[][]).some((l) => l.some((e) => e && typeof e === "object"))) feats.push("shared");
  if (kinds.some((k) => k === "bridge")) feats.push("bridge");
  info.features = feats;
  return { problems, notes, info };
}

/** Python "%.4g". */
function pyG4(x: number): string {
  const s = Number(x.toPrecision(4));
  return pyG(s);
}

/** Schrijft maat en kenmerken in het generatorblok (de velden van de controle). */
export function fill(mf: Obj, info: Motiefcontrole["info"]): Obj {
  const uit = kloonJson(mf);
  const gen = (uit.generator ??= {}) as Obj;
  gen.size = info.size;
  gen.features = info.features;
  return uit;
}
