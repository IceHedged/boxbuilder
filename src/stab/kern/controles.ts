// Plan 0.7, S2, K2: één controle-motor voor Studio en Export (port van jsb/checks.py; herstelt F1).
// SKILL.md "Checks (always run, always report)":
// - reeks: elke lijn één keer op elke kant, elke omslag één keer, naaldkanten kloppen, haken door bestaande lussen,
//   weefverwijzingen, nummering naar eerste gebruik;
// - meetkunde: gaten, lijnen, omslagen, kleinste afstand (doel ≥ 5 mm), drukste gat (doel ≤ 5 doorsteken), dieptes,
//   afstand tot kop en staart, kruisingen zonder over/onder.
import { crossings, extent, holesOf, itemKey, itemKeyStr, minSpacing, passesPerHole, sleutel, type Instance, type ItemKey, type Lijn } from "./patroon";
import { measuredPoints } from "./punten";
import { pyFixed, pyFmt, pyRepr, pyRound } from "./py";
import type { Step } from "./reeks";

const lk = (l: Lijn) => `${l[0]}|${l[1]}`;

/** Lijst van problemen (leeg = geslaagd). */
export function checkSequence(inst: Instance, steps: Step[]): string[] {
  const problems: string[] = [];
  const lines = new Map(inst.lines.map(([a, b]) => [lk(sleutel(a, b)), sleutel(a, b)]));
  const tie = inst.tie ? sleutel(inst.tie[0], inst.tie[1]) : null;
  const knot = inst.knot;
  // kanten
  let side = "front";
  const hidden = steps.length > 0 && steps[steps.length - 1]!.half === "end";
  steps.forEach((st, i) => {
    if (st.edge) side = side === "front" ? "back" : "front"; // verborgen knoop: de afhechtomslag brengt de naald rond
    const want = side === "front" ? "enter" : "exit";
    if (st.verb !== want) problems.push(`step ${i + 1}: needle is on the ${side} but the step says ${st.verb} ${st.hole}`);
    side = st.verb === "enter" ? "back" : "front";
    if (st.wrap_data.some((w) => w.kind === "bridge")) side = side === "front" ? "back" : "front"; // een brug landt op de andere kant
  });
  if (steps.length && steps[0]!.hole !== knot) problems.push(`the sequence does not start at the knot hole ${knot}`);
  // stukken
  const sewn = new Map<string, number>();
  const tel = (k: string) => sewn.set(k, (sewn.get(k) ?? 0) + 1);
  for (const st of steps)
    if (st.segment) {
      const [a, b, s] = st.segment;
      if (!lines.has(lk(sleutel(a, b)))) problems.push(`segment ${a}–${b} (${s}) is not a line of the pattern`);
      tel(`${lk(sleutel(a, b))}#${s}`);
    }
  const laatste = steps[steps.length - 1];
  if (hidden) {
    // verborgen knoop: beginnen en eindigen bij het knoopgat met halve doorsteken
    if (steps[0]!.half !== "start") problems.push("hidden knot: the first step must be a half pass from inside the block");
    if (laatste!.hole !== knot || laatste!.verb !== "enter") problems.push(`hidden knot: the last step must enter the knot hole ${knot} halfway`);
    if (steps.slice(1, -1).some((s) => s.half)) problems.push("hidden knot: only the first and the last pass are half passes");
    if (tie && (!laatste!.segment || lk(sleutel(laatste!.segment[0], laatste!.segment[1])) !== lk(tie) || laatste!.segment[2] !== "front"))
      problems.push(`hidden knot: the last step must sew the tie line ${tie[0]}–${tie[1]} on the front`);
    if (!tie && inst.tie_wrap && laatste!.edge !== inst.tie_wrap) problems.push(`hidden knot: the last step must finish the ${inst.tie_wrap} edge wrap`);
  } else if (!tie && inst.tie_wrap) {
    if (steps.length && (laatste!.hole !== knot || side !== "back"))
      problems.push(`with a tie-off edge wrap the sequence must end entering the knot hole ${knot}`);
  }
  if (tie && !hidden) {
    if (steps.length && !tie.includes(laatste!.hole)) problems.push(`the sequence ends at ${laatste!.hole}, not at an end of the tie line ${tie[0]}–${tie[1]}`);
    if (side !== "front") problems.push(`the needle ends on the back; the tie must close the front line ${tie[0]}–${tie[1]}`);
    tel(`${lk(tie)}#front`); // het afhechten
  }
  const gesorteerd = [...lines.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const ln of gesorteerd)
    for (const s of ["front", "back"]) {
      const n = sewn.get(`${lk(ln)}#${s}`) ?? 0;
      if (n !== 1) problems.push(`line ${ln[0]}–${ln[1]} sewn ${n} times on the ${s}`);
    }
  // omslagen
  const want = new Map<number, string[]>();
  for (const w of inst.wraps ?? []) {
    if (!want.has(w.hole)) want.set(w.hole, []);
    want.get(w.hole)!.push(w.kind);
  }
  const got = new Map<number, string[]>();
  const atPoint = new Map<number, number[]>();
  steps.forEach((st, i) => {
    for (const w of st.wrap_data) {
      if (!got.has(st.hole)) got.set(st.hole, []);
      got.get(st.hole)!.push(w.kind);
      if (w.kind === "angled" || w.kind === "bridge") {
        const hf = w.hook_from;
        const pt = w.point;
        if (hf !== null && hf !== undefined) {
          if (pt === undefined || pt === null || !(atPoint.get(pt) ?? []).includes(hf))
            problems.push(`step ${i + 1}: hook through the loop from ${hf}, but no wrap from ${hf} at that point yet`);
        }
        if (pt !== undefined && pt !== null) atPoint.set(pt, [...(atPoint.get(pt) ?? []), st.hole]);
      }
    }
  });
  // Python: set(want) | set(got) – de volgorde van een set van gehele getallen is oplopend (kleine getallen)
  const alle = [...new Set([...want.keys(), ...got.keys()])].sort((a, b) => a - b);
  for (const h of alle) {
    const a = want.get(h) ?? [];
    const b = got.get(h) ?? [];
    if (a.join(",") !== b.join(",")) problems.push(`hole ${h}: wraps expected ${pyRepr(a)}, sequence has ${pyRepr(b)}`);
  }
  // weven: elke kruising verwijst naar bestaande items
  const items = new Set<string>();
  for (const [a, b] of inst.lines) items.add(itemKeyStr(["line", ...sleutel(a, b)]));
  for (const w of inst.wraps ?? []) {
    if (w.kind === "angled") items.add(itemKeyStr(["wrap", w.hole, Number(w.point)]));
    if (w.kind === "bridge") items.add(itemKeyStr(["bridge", w.hole, Math.trunc(Number(w.to))]));
    if (w.kind === "spine") items.add(itemKeyStr(["swrap", w.hole]));
  }
  for (const wv of inst.weave ?? [])
    for (const r of [wv.over, wv.under])
      if (!items.has(itemKeyStr(itemKey(r)))) problems.push(`weave refers to ${pyDictRepr(r)}, which is not a line or angled wrap of the pattern`);
  // nummering
  const seen: number[] = [];
  for (const st of steps) if (!seen.includes(st.hole)) seen.push(st.hole);
  const sorted = [...seen].sort((a, b) => a - b);
  if (seen.some((h, i) => h !== sorted[i])) {
    const bad = seen.filter((h, i) => h !== i + 1);
    problems.push(`holes are not numbered in order of first use (first wrong: ${pyRepr(bad.slice(0, 3))})`);
  }
  return problems;
}

/** repr() van een weefverwijzing: [3, 4] of {'wrap': [3, 120.5]}. */
function pyDictRepr(r: unknown): string {
  if (Array.isArray(r)) return pyRepr(r);
  return `{${Object.entries(r as object)
    .map(([k, v]) => `'${k}': ${k === "wrap" ? `[${(v as number[])[0]}, ${pyFloat((v as number[])[1]!)}]` : pyRepr(v)}`)
    .join(", ")}}`;
}

export interface Meetkunde {
  holes: number;
  lines: number;
  wraps: number;
  min_spacing_mm: number;
  min_spacing_pair: Lijn | null;
  busiest_hole: number;
  busiest_passes: number;
  depth_min: number;
  depth_max: number;
  from_head: number;
  from_tail: number;
  crossings_without_hole: number;
  crossings_unspecified: [ItemKey, ItemKey][];
  warnings: string[];
  passes_note: string | null;
}

export function checkGeometry(inst: Instance, minMm = 5.0, maxPasses = 5, steps?: Step[]): Meetkunde {
  const H = holesOf(inst);
  const [d, pair] = minSpacing(inst);
  let passes: Map<number, number>;
  if (steps?.length) {
    const tel = new Map<number, number>();
    for (const st of steps) tel.set(st.hole, (tel.get(st.hole) ?? 0) + 1 + st.wrap_data.length);
    passes = new Map([...H.keys()].map((h) => [h, tel.get(h) ?? 0]));
  } else passes = passesPerHole(inst);
  // max(passes, key=passes.get): de eerste met het hoogste aantal, in de volgorde van de gaten
  let busiest = [...passes.keys()][0]!;
  for (const [h, n] of passes) if (n > passes.get(busiest)!) busiest = h;
  const ext = extent(inst);
  const warnings: string[] = [];
  if (d < minMm) warnings.push(pyFmt("tightest spacing %.1f mm between holes %d and %d (aim for at least %.0f)", d, pair![0], pair![1], minMm));
  const passesNote = (inst.notes ?? {}).passes ?? null;
  if (passes.get(busiest)! > maxPasses && !passesNote)
    warnings.push(`busiest hole ${busiest} has ${passes.get(busiest)} passes (aim for at most ${maxPasses})`);
  for (const [h, [x, y]] of H) {
    if (x < 0 || x > inst.spine) warnings.push(pyFmt("hole %d lies outside the spine (x = %.1f)", h, x));
    if (y <= 0) warnings.push(`hole ${h} lies on or below the spine edge`);
  }
  const nolines = [...H.keys()].filter((h) => !inst.lines.some((l) => l.includes(h)));
  if (nolines.length) warnings.push(`holes with no line: ${pyRepr(nolines)}`);
  for (const [x, t] of measuredPoints(inst))
    warnings.push(
      `angled-wrap point at ${pyFixed(x, 2)} mm is no simple fraction between holes; the sequence says '${t}' (consider moving it to a half, third or quarter)`,
    );
  const xs = crossings(inst);
  const woven = new Set((inst.weave ?? []).map((w) => `${itemKeyStr(itemKey(w.over))}#${itemKeyStr(itemKey(w.under))}`));
  const unspecified = xs.filter(([a, b]) => !woven.has(`${itemKeyStr(a)}#${itemKeyStr(b)}`) && !woven.has(`${itemKeyStr(b)}#${itemKeyStr(a)}`));
  return {
    holes: H.size,
    lines: inst.lines.length,
    wraps: (inst.wraps ?? []).length,
    min_spacing_mm: pyRound(d, 2),
    min_spacing_pair: pair,
    busiest_hole: busiest,
    busiest_passes: passes.get(busiest)!,
    depth_min: ext.y_min,
    depth_max: ext.y_max,
    from_head: pyRound(ext.head, 2),
    from_tail: pyRound(ext.tail, 2),
    crossings_without_hole: xs.length,
    crossings_unspecified: unspecified,
    warnings,
    passes_note: passes.get(busiest)! > maxPasses ? passesNote : null,
  };
}

/** Python repr van een float: een geheel getal krijgt ".0". */
export const pyFloat = (x: number): string => (Number.isInteger(x) ? `${x}.0` : String(x));

/** Een itemsleutel zonder soort, plus "" of "w", zoals Python hem als tupel schrijft: (3, 4, '') of (12, 105.0, 'w'). */
function tupelRepr(x: ItemKey): string {
  const delen = x.slice(1).map((v, i) => (x[0] === "wrap" && i === 1 ? pyFloat(v as number) : String(v)));
  return `(${[...delen, x[0] === "line" ? "''" : "'w'"].join(", ")})`;
}

/** Het controlerapport (tekst), zoals `jsb check` het afdrukt. */
export function report(inst: Instance, steps: Step[], geo?: Meetkunde, problems?: string[]): string {
  geo ??= checkGeometry(inst, 5.0, 5, steps);
  problems ??= checkSequence(inst, steps);
  const lines = [`Checks for ${inst.title ?? inst.name}, ${inst.spine} mm spine:`];
  lines.push(
    `- sequence: ${problems.length === 0 ? "passed (every line once on each cover, every wrap once, needle sides consistent, hooks and weave in order)" : "FAILED"}`,
  );
  for (const p of problems) lines.push("  ! " + p);
  lines.push(
    pyFmt(
      "- geometry: %d holes, %d lines, %d wraps; tightest spacing %.1f mm (holes %d–%d); busiest hole %d with %d passes; holes %.1f–%.1f mm from the spine; %.1f mm from the head, %.1f mm from the tail",
      geo.holes,
      geo.lines,
      geo.wraps,
      geo.min_spacing_mm,
      geo.min_spacing_pair?.[0],
      geo.min_spacing_pair?.[1],
      geo.busiest_hole,
      geo.busiest_passes,
      geo.depth_min,
      geo.depth_max,
      geo.from_head,
      geo.from_tail,
    ),
  );
  if (geo.passes_note) lines.push(`- passes: hole ${geo.busiest_hole} takes ${geo.busiest_passes} passes, allowed by notes.passes: ${geo.passes_note}`);
  if (geo.crossings_without_hole) {
    let staart = "";
    if (geo.crossings_unspecified.length) {
      // Python: [tuple(x[1:]) + ("" if x[0] == "line" else "w",) for c in ...[:4] for x in c]
      const items = geo.crossings_unspecified.slice(0, 4).flatMap((c) => c.map(tupelRepr));
      staart = `; over/under not specified (so lying on top) for e.g. [${items.join(", ")}]`;
    }
    lines.push(`- crossings without a hole: ${geo.crossings_without_hole}${staart}`);
  }
  for (const w of geo.warnings) lines.push("  ! " + w);
  return lines.join("\n");
}
