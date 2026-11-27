// Plan 0.7, S2: draadlengte uit de echte reeks (port van jsb/thread.py, model van update plan 2026-11, stage 3).
//
//   cover   = som over beide kanten van (middenafstand − D_HOLE)        per lijn
//   passes  = n_doorsteken × T                                          T = genaaide dikte (blok + omslagen)
//   wraps   = som van (2 × d + T − D_HOLE)                              rug, kop, staart, schuin, brug
//   hooks   = n_haken × HOOK_CM
//   binding = cover + passes + wraps + hooks
//   cut     = binding × (1 + SLACK) + START_TAIL + END_TAIL              naar boven afgerond op ROUND_CM
//
// Plan 0.7, 2.4: D_HOLE 3,0, SLACK 0,05, staarten 6 + 10 cm, afronden op 5 cm; verborgen knoop 8 + 12 cm.
import { dist, holesOf, type Instance, type Omslag } from "./patroon";
import { pyFmt, pyRound } from "./py";
import type { Step } from "./reeks";

export interface Params {
  D_HOLE: number;
  SLACK: number;
  HOOK_CM: number;
  START_TAIL: number;
  END_TAIL: number;
  ROUND_CM: number;
}

export const PARAMS: Params = { D_HOLE: 3.0, SLACK: 0.05, HOOK_CM: 2.0, START_TAIL: 6.0, END_TAIL: 10.0, ROUND_CM: 5 };
/** Verborgen knoop: knopen in de opening vraagt langere staarten (stage 4). */
export const HIDDEN_TAILS = { START_TAIL: 8.0, END_TAIL: 12.0 };
/** H6: de draadmarges die je in de instellingen kunt wijzigen. */
export const OVERRIDABLE = ["SLACK", "START_TAIL", "END_TAIL"] as const;
/** De draadregel van de template geeft ook de lengte bij deze diktes. */
export const ALT_MM = [3, 5, 8];

export type Marges = Partial<Record<(typeof OVERRIDABLE)[number], number | null | undefined>>;

export function params(over: Partial<Record<keyof Params, number | null | undefined>> = {}): Params {
  const p = { ...PARAMS };
  for (const [k, v] of Object.entries(over)) if (v !== null && v !== undefined) (p as unknown as Record<string, number>)[k] = Number(v);
  return p;
}

function wrapD(inst: Instance, w: Pick<Omslag, "hole" | "kind" | "point">): number {
  const [x, y] = holesOf(inst).get(w.hole)!;
  if (w.kind === "spine") return y;
  if (w.kind === "head") return x;
  if (w.kind === "tail") return inst.spine - x;
  return dist([x, y], [w.point!, 0]);
}

export interface Draad {
  block_mm: number;
  thickness_mm: number;
  assumed: boolean;
  cover_cm: number;
  covers_cm: number;
  passes: number;
  passes_cm: number;
  wraps_cm: number;
  hooks: number;
  hooks_cm: number;
  binding_cm: number;
  raw_cm: number;
  slack_cm: number;
  tails_cm: number;
  rounding_cm: number;
  cut_cm: number;
  x_spine: number;
  params: Params;
  hidden_knot: boolean;
  alts: Record<string, number>;
}

/** Draadlengte voor één instance. block = genaaide dikte T in mm (standaard die van het patroon). */
export function calc(inst: Instance, steps: Step[], block?: number | null, prm?: Marges, assumed?: boolean): Draad {
  const hidden = steps.length > 0 && steps[steps.length - 1]!.half === "end";
  let P: Params;
  if (hidden) {
    // verborgen knoop: langere staarten (een waarde uit de instellingen gaat voor)
    P = params(HIDDEN_TAILS);
    for (const [k, v] of Object.entries(prm ?? {})) if (v !== null && v !== undefined) (P as unknown as Record<string, number>)[k] = Number(v);
  } else P = params(prm ?? {});
  const T = block === null || block === undefined ? inst.block : block;
  const D = P.D_HOLE;
  const H = holesOf(inst);
  let cover = 0;
  for (const [a, b] of inst.lines) cover += dist(H.get(a)!, H.get(b)!) - D;
  cover *= 2; // mm, beide kanten
  const nwraps = (inst.wraps ?? []).length;
  let passes = steps.length + nwraps;
  if (hidden) passes -= 1; // de eerste en de laatste doorsteek gaan maar half door het blok
  let wraps = 0.0;
  let hooks = 0;
  let nw = 0;
  for (const st of steps)
    for (const w of st.wrap_data) {
      wraps += 2 * wrapD(inst, { ...w, hole: w.hole ?? st.hole }) + T - D;
      nw += 1;
      if (w.hook_from !== null && w.hook_from !== undefined) hooks += 1;
    }
  if (inst.tie_wrap) {
    wraps += 2 * wrapD(inst, { hole: inst.knot, kind: inst.tie_wrap }) + T - D;
    nw += 1;
  }
  const binding = (cover + passes * T + wraps) / 10 + hooks * P.HOOK_CM; // cm
  const slack = binding * P.SLACK;
  const tails = P.START_TAIL + P.END_TAIL;
  const r = P.ROUND_CM;
  // de binding is lineair in T: elke doorsteek en elke omslag gaat één keer door de dikte
  const cutAt = (T2: number) => {
    const b2 = binding + ((T2 - T) * (passes + nw)) / 10;
    return Math.trunc(Math.ceil((b2 * (1 + P.SLACK) + tails) / r - 1e-9) * r);
  };
  const cm = cutAt(T);
  return {
    block_mm: T,
    thickness_mm: T,
    assumed: assumed === undefined ? block === null || block === undefined : Boolean(assumed),
    cover_cm: pyRound(cover / 10, 1),
    covers_cm: pyRound(cover / 10, 1),
    passes,
    passes_cm: pyRound((passes * T) / 10, 1),
    wraps_cm: pyRound(wraps / 10, 1),
    hooks,
    hooks_cm: pyRound(hooks * P.HOOK_CM, 1),
    binding_cm: pyRound(binding, 1),
    raw_cm: pyRound(binding, 1),
    slack_cm: pyRound(slack, 1),
    tails_cm: pyRound(tails, 1),
    rounding_cm: pyRound(cm - binding - slack - tails, 1),
    cut_cm: cm,
    x_spine: pyRound(cm / (inst.spine / 10), 1),
    params: P,
    hidden_knot: hidden,
    alts: Object.fromEntries(ALT_MM.map((a) => [String(a), cutAt(a)])),
  };
}

/** Eén regel: hoe de snijlengte is opgebouwd. */
export function breakdown(t: Draad): string {
  return pyFmt(
    "binding %.0f cm (cover %.0f, %g passes %.0f, wraps %.0f, hooks %.0f) + slack %.0f + tails %.0f + rounding %.0f = cut %d cm",
    t.binding_cm,
    t.cover_cm,
    t.passes,
    t.passes_cm,
    t.wraps_cm,
    t.hooks_cm,
    t.slack_cm,
    t.tails_cm,
    t.rounding_cm,
    t.cut_cm,
  );
}

/** De SLACK (met vaste staarten) die de gebruikte draad had voorspeld, en de snijlengte met de huidige PARAMS. */
export function calibrate(inst: Instance, steps: Step[], cutCm: number, leftCm: number, block?: number | null, prm?: Marges) {
  const used = cutCm - leftCm;
  const t = calc(inst, steps, block, prm);
  const slack = (used - t.tails_cm) / t.binding_cm - 1;
  return { used_cm: used, implied_slack: pyRound(slack, 3), predicted_cut_cm: t.cut_cm, thread: t };
}

export function table(inst: Instance, steps: Step[], blocks = [3, 5, 8], prm?: Marges): Record<string, number> {
  return Object.fromEntries(blocks.map((b) => [String(b), calc(inst, steps, b, prm).cut_cm]));
}
