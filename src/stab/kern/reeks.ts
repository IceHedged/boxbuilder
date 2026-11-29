// Plan 0.7, S2: de reeksschrijver (port van jsb/sequence.py). De reeks moet letter voor letter gelijk zijn
// aan de referentie (tests/stab/referentie). SKILL.md "Sewing rules the writer applies" en
// references/sequence-rules.md:
// - Doorlopende steek: diepte eerst, dubbel nagelopen vanaf gat 1. Boomlijnen naar buiten en terug; lijnen die
//   een lus sluiten als een directe zijtocht heen en terug. Elke lijn één keer op elke kant.
// - Rails (extra lijnen tussen kopieën) zijn nooit boomlijnen; elk is een zijtocht zodra beide einden bekend zijn.
// - Buren oplopend op nummer, boomlijnen vóór zijtochten.
// - De afhechtlijn is de laatste tak van het knoopgat en wordt niet teruggenaaid.
// - Omslagen bij het laatste bezoek voordat de naald naar de volgende module gaat; het knoopgat en `wrap_first`
//   bij het eerste bezoek. Omslagen houden de volgorde van het bestand.
// - Schuine omslagen naar één punt: de eerste met de duim vasthouden; elke volgende onder de hele twist door,
//   naald terug naar de kant waar de omslag vandaan komt (RIGHT/LEFT, gezien op de voorkant).
// - Weven: moet een lijn onder een draad door die er al ligt, dan zegt de stap dat.
import { holesOf, itemKey, itemKeyStr, modulesRepeat, segments, sleutel, type Instance, type ItemKey, type Lijn, type Omslag, type Punt } from "./patroon";
import { describe } from "./punten";

export const START_NOTE = "(leave a tail on the front, don't knot it)";

export type Kant = "front" | "back";

export class Step {
  wraps: string[] = []; // teksten van de omslagen (zonder "-")
  wrap_data: Omslag[] = []; // de omslagen, met haakgegevens
  note = ""; // bijv. "(under the 3–4 line)"
  header: string | null = null; // modulekop vóór deze stap
  segment: [number, number, Kant] | null = null; // de lijn naar dit gat
  via = "line"; // "bridge": over de rug aangekomen
  half: "start" | "end" | null = null; // verborgen knoop
  edge: "head" | "tail" | null = null; // verborgen knoop met een afhechtomslag
  constructor(
    public hole: number,
    public verb: "enter" | "exit",
  ) {}
  text(): string {
    let s = `${this.verb} ${this.hole}`;
    if (this.note) s += " " + this.note;
    return s;
  }
}

function moduleIndex(inst: Instance): Map<number, number> {
  const idx = new Map<number, number>();
  (inst.modules ?? []).forEach((m, i) => m.holes.forEach((h) => idx.set(h, i)));
  for (const h of holesOf(inst).keys()) if (!idx.has(h)) idx.set(h, (inst.modules ?? []).length);
  return idx;
}

const ks = (a: number, b: number) => itemKeyStr(["line", ...sleutel(a, b)]);

/** De gaten in volgorde van bezoek, te beginnen bij het knoopgat. */
export function walk(inst: Instance): number[] {
  const adj = new Map<number, number[]>();
  const voeg = (a: number, b: number) => {
    if (!adj.has(a)) adj.set(a, []);
    adj.get(a)!.push(b);
  };
  for (const [a, b] of inst.lines) {
    voeg(a, b);
    voeg(b, a);
  }
  for (const [k, v] of adj) adj.set(k, [...new Set(v)].sort((x, y) => x - y));
  const knot = inst.knot;
  const tie = inst.tie ? ([inst.tie[0], inst.tie[1]] as Lijn) : null;
  const tieOther = tie ? (tie[0] === knot ? tie[1] : tie[0]) : null;
  const visited = new Set([knot]);
  const traversed = new Set<string>();
  const order = [knot];
  const tiekey = tie ? ks(knot, tieOther!) : null;
  const railset = new Set((inst.rails ?? []).map(([a, b]) => ks(a, b)));
  const buren = (u: number) => adj.get(u) ?? [];

  const dfs = (u: number, parent: number | null): void => {
    for (const v of buren(u)) {
      if (ks(u, v) === tiekey || railset.has(ks(u, v))) continue;
      if (!visited.has(v)) {
        visited.add(v);
        traversed.add(ks(u, v));
        order.push(v);
        dfs(v, u);
        order.push(u);
      }
    }
    for (const v of buren(u)) {
      if (ks(u, v) === tiekey) continue;
      if (railset.has(ks(u, v)) && !visited.has(v)) continue;
      if (v !== parent && !traversed.has(ks(u, v))) {
        traversed.add(ks(u, v));
        order.push(v, u); // zijtocht
      }
    }
  };
  dfs(knot, null);
  if (tie) {
    if (visited.has(tieOther!)) order.push(tieOther!); // terugweg; het afhechten sluit hem
    else {
      visited.add(tieOther!);
      traversed.add(ks(knot, tieOther!));
      order.push(tieOther!);
      dfs(tieOther!, knot);
    }
    traversed.add(ks(knot, tieOther!));
  }
  const missend = [...adj.keys()].filter((h) => !visited.has(h)).sort((a, b) => a - b);
  if (missend.length) throw new Error(`holes not reachable from the knot hole: [${missend.join(", ")}]`);
  return order;
}

/** Vergelijkt twee itemsleutels zoals Python tupels vergelijkt. */
export function vergelijkSleutels(a: readonly (string | number)[], b: readonly (string | number)[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const x = a[i]!;
    const y = b[i]!;
    if (x === y) continue;
    if (typeof x === "string" && typeof y === "string") return x < y ? -1 : 1;
    return (x as number) - (y as number);
  }
  return a.length - b.length;
}

/** Parameter t langs p→q waar die p2→q2 kruist (alleen binnenin), anders null. */
export function crossT(p: Punt, q: Punt, p2: Punt, q2: Punt): number | null {
  const d1 = [q[0] - p[0], q[1] - p[1]];
  const d2 = [q2[0] - p2[0], q2[1] - p2[1]];
  const den = d1[0]! * d2[1]! - d1[1]! * d2[0]!;
  if (Math.abs(den) < 1e-12) return null;
  const t = ((p2[0] - p[0]) * d2[1]! - (p2[1] - p[1]) * d2[0]!) / den;
  const u = ((p2[0] - p[0]) * d1[1]! - (p2[1] - p[1]) * d1[0]!) / den;
  if (1e-6 < t && t < 1 - 1e-6 && 1e-6 < u && u < 1 - 1e-6) return t;
  return null;
}

const lijst = (items: string[]): string => (items.length > 1 ? items.slice(0, -1).join(", ") + " and " + items[items.length - 1] : items[0]!);

function label(k: ItemKey): string {
  if (k[0] === "swrap") return `spine wrap of ${k[1]}`;
  if (k[0] === "bridge") return `loop from ${k[1]}`;
  return k[0] === "wrap" ? `loop from ${k[1]}` : `${k[1]}–${k[2]} line`;
}

function labels(keys: ItemKey[]): string {
  if (keys.every((k) => k[0] === "swrap")) return `the spine wrap${keys.length > 1 ? "s" : ""} of ${lijst(keys.map((k) => String(k[1])))}`;
  if (keys.every((k) => k[0] === "wrap")) return keys.length === 1 ? `loop from ${keys[0]![1]}` : "loops from " + lijst(keys.map((k) => String(k[1])));
  return lijst(keys.map((k) => "the " + label(k))).replaceAll("the the", "the");
}

/** De volledige stappenlijst met omslagen, koppen en weefnoten. */
export function write(inst: Instance): Step[] {
  const H = holesOf(inst);
  let order: number[];
  let via: string[];
  if (inst.route) {
    // vaste volgorde (nodig voor bruggen): gatnummers, of {"hole": n, "via": "bridge"}
    order = [];
    via = [];
    for (const r of inst.route) {
      if (typeof r === "object") {
        order.push(Math.trunc(Number(r.hole)));
        via.push(r.via ?? "line");
      } else {
        order.push(Math.trunc(Number(r)));
        via.push("line");
      }
    }
  } else {
    order = walk(inst);
    via = order.map(() => "line");
  }
  const knot = inst.knot;
  const modidx = moduleIndex(inst);
  const modules = inst.modules ?? [];
  const steps: Step[] = [];
  let side: Kant = "front";
  order.forEach((h, i) => {
    if (via[i] === "bridge") side = side === "front" ? "back" : "front"; // de brug bracht de draad naar de andere kant
    const verb = side === "front" ? "enter" : "exit";
    const st = new Step(h, verb);
    st.via = via[i]!;
    if (i > 0 && via[i] === "line") st.segment = [order[i - 1]!, h, verb === "exit" ? "back" : "front"];
    steps.push(st);
    side = verb === "enter" ? "back" : "front";
  });
  // --- koppen
  let seenMod = -1;
  let lastNew = -1;
  const gezien = new Set<number>();
  order.forEach((h, i) => {
    if (!gezien.has(h)) lastNew = i;
    gezien.add(h);
  });
  const lastMod = modules.length ? Math.max(...modidx.values()) : 0;
  let retHeaderDone = false;
  steps.forEach((st, i) => {
    const m = modidx.get(st.hole) ?? 0;
    if (modules.length && m > seenMod) {
      seenMod = m;
      st.header = m < modules.length ? modules[m]!.name : null;
    }
    if (!retHeaderDone && i > lastNew && modules.length && modidx.get(order[i - 1]!) === lastMod && modidx.get(st.hole) !== lastMod) {
      st.header = inst.return_name ?? "back along the stem";
      retHeaderDone = true;
    }
  });
  // --- omslagen: kies het bezoek (per omslag; "visit": "first"/"last"/n gaat voor)
  const byHole = new Map<number, Omslag[]>();
  for (const w of inst.wraps ?? []) {
    if (!byHole.has(w.hole)) byHole.set(w.hole, []);
    byHole.get(w.hole)!.push({ ...w });
  }
  const wrapFirst = new Set([...(inst.wrap_first ?? []), knot]);
  const visits = new Map<number, number[]>();
  const maxmod: number[] = [];
  let cur = -1;
  order.forEach((h, i) => {
    cur = Math.max(cur, modidx.get(h) ?? 0);
    maxmod.push(cur);
    if (!visits.has(h)) visits.set(h, []);
    visits.get(h)!.push(i);
  });
  const atStep = new Map<number, Omslag[]>();
  for (const [h, ws] of byHole) {
    const vs = visits.get(h) ?? [];
    const elig = vs.filter((i) => maxmod[i] === (modidx.get(h) ?? 0));
    const standaard = wrapFirst.has(h) ? vs[0]! : (elig.length ? elig : vs)[(elig.length ? elig : vs).length - 1]!;
    for (const w of ws) {
      const vis = w.visit;
      const v = typeof vis === "number" ? vs[vis - 1]! : vis === "first" ? vs[0]! : vis === "last" ? vs[vs.length - 1]! : standaard;
      if (!atStep.has(v)) atStep.set(v, []);
      atStep.get(v)!.push(w);
    }
  }
  // weven: (dit, ander, kant) → "over"/"under"
  const rel = new Map<string, string>();
  const relKey = (a: ItemKey, b: ItemKey, s: Kant) => `${itemKeyStr(a)}#${itemKeyStr(b)}#${s}`;
  const relLijst: [ItemKey, ItemKey, Kant, string][] = [];
  const zetRel = (a: ItemKey, b: ItemKey, s: Kant, r: string) => {
    const k = relKey(a, b, s);
    if (!rel.has(k)) relLijst.push([a, b, s, r]);
    else {
      const e = relLijst.find((x) => relKey(x[0], x[1], x[2]) === k)!;
      e[3] = r;
    }
    rel.set(k, r);
  };
  for (const wv of inst.weave ?? []) {
    const o = itemKey(wv.over);
    const u = itemKey(wv.under);
    zetRel(o, u, "front", "over");
    zetRel(u, o, "front", "under");
    if ((wv.back ?? "same") === "same") {
      zetRel(o, u, "back", "over");
      zetRel(u, o, "back", "under");
    } else {
      zetRel(o, u, "back", "under");
      zetRel(u, o, "back", "over");
    }
  }
  const segs = new Map<string, [ItemKey, Punt, Punt]>();
  for (const [k, p, q] of segments(inst)) {
    const s = itemKeyStr(k);
    segs.set(s, [segs.get(s)?.[0] ?? k, p, q]);
  }
  const atPoint = new Map<number, number[]>();
  const nAtPoint = new Map<number, number>();
  const ptsOfHole = new Map<number, Set<number>>();
  for (const w of inst.wraps ?? [])
    if (w.kind === "angled" || w.kind === "bridge") {
      const pt = Number(w.point);
      nAtPoint.set(pt, (nAtPoint.get(pt) ?? 0) + 1);
      if (!ptsOfHole.has(w.hole)) ptsOfHole.set(w.hole, new Set());
      ptsOfHole.get(w.hole)!.add(pt);
    }
  const described = new Set<number>();
  const sewn = new Set<string>(); // itemsleutel#kant
  const sewnSwraps: [ItemKey, Kant][] = [];
  const zetSewn = (k: ItemKey, s: Kant) => {
    const sk = `${itemKeyStr(k)}#${s}`;
    if (!sewn.has(sk) && k[0] === "swrap") sewnSwraps.push([k, s]);
    sewn.add(sk);
  };
  const isSewn = (k: ItemKey, s: Kant) => sewn.has(`${itemKeyStr(k)}#${s}`);

  const pointDesc = (w: Omslag, hole: number): string => {
    const pt = Number(w.point);
    const name = w.point_name ?? "point";
    if (!described.has(pt) || ptsOfHole.get(hole)!.size > 1) {
      described.add(pt);
      return `${name} ${describe(inst, pt)[0]}`;
    }
    return name;
  };
  const sorteerRun = <T>(run: [number, ItemKey, T][]) => run.sort((a, b) => a[0] - b[0] || vergelijkSleutels(a[1], b[1]));

  /** Kruisingen van omslag k met draden die er al liggen, van het gat naar de rug. */
  const weaveRun = (k: ItemKey): [ItemKey, string, string][] => {
    const [, p, q] = segs.get(itemKeyStr(k))!;
    const run: [number, ItemKey, null][] = [];
    for (const [os, [o, p2, q2]] of segs) {
      if (os === itemKeyStr(k) || !isSewn(o, "front")) continue;
      const t = crossT(p, q, p2, q2);
      if (t !== null) run.push([t, o, null]);
    }
    sorteerRun(run);
    return run.map(([, o]) => [o, rel.get(relKey(k, o, "front")) ?? "over", rel.get(relKey(k, o, "back")) ?? "over"]);
  };

  const bsegs = new Map<string, [ItemKey, Kant, Punt, Punt]>(); // (brugsleutel, kant) → stuk op die kant
  const bridgeRun = (p: Punt, q: Punt, cover: Kant, me: ItemKey): [ItemKey, string][] => {
    const cand: [ItemKey, Punt, Punt][] = [];
    for (const [o, p2, q2] of segs.values()) if (isSewn(o, cover)) cand.push([o, p2, q2]);
    for (const [o, c] of sewnSwraps) if (c === cover) cand.push([o, H.get(o[1] as number)!, [H.get(o[1] as number)![0], 0.0]]);
    for (const [o, c, p2, q2] of bsegs.values()) if (c === cover && itemKeyStr(o) !== itemKeyStr(me)) cand.push([o, p2, q2]);
    const run: [number, ItemKey, null][] = [];
    for (const [o, p2, q2] of cand) {
      const t = crossT(p, q, p2, q2);
      if (t !== null) run.push([t, o, null]);
    }
    sorteerRun(run);
    return run.map(([, o]) => [o, rel.get(relKey(me, o, cover)) ?? "over"]);
  };

  steps.forEach((st, i) => {
    const h = st.hole;
    if (st.segment) zetSewn(["line", ...sleutel(st.segment[0], st.segment[1])], st.segment[2]);
    for (const w of atStep.get(i) ?? []) {
      const k = w.kind;
      const again = `${st.verb} ${h} again`;
      let txt: string;
      if (k === "spine") {
        txt = "wrap around the spine, " + again;
        zetSewn(["swrap", h], "front");
        zetSewn(["swrap", h], "back");
      } else if (k === "head" || k === "tail") {
        txt = `wrap around the ${k} edge, ${again}`;
      } else if (k === "angled") {
        const pt = Number(w.point);
        const ik: ItemKey = ["wrap", h, pt];
        const parts = ["wrap around the spine at an angle to the " + pointDesc(w, h)];
        const run = weaveRun(ik);
        const onder = run.some(([, f, b2]) => f === "under" || b2 === "under");
        if (onder) parts.push(`weaving through ${labels(run.map(([o]) => o))} (${run.map(([, f]) => f).join(", ")})`);
        const prev = atPoint.get(pt) ?? [];
        const hooking = (nAtPoint.get(pt) ?? 0) >= 2 && (w.hook ?? inst.hook_prev ?? true);
        const style = w.hook_style ?? inst.hook_style ?? "twist";
        if (hooking && prev.length && style === "loop") {
          // gekoppelde brug: onder de ene lus door die er al is, en verder
          w.hook_from = prev[prev.length - 1]!;
          w.hook_kind = "loop";
          w.needle = null;
          parts.push(`cross under the loop from ${prev[prev.length - 1]}, pull tight`);
        } else if (hooking && prev.length) {
          // twist: onder elke omslag op het punt door, naald terug naar de kant waar de omslag vandaan komt
          const hx = H.get(h)![0];
          const d = Math.abs(hx - pt) > 1e-6 ? (hx > pt ? "RIGHT" : "LEFT") : prev.length % 2 === 1 ? "RIGHT" : "LEFT";
          w.hook_from = prev[prev.length - 1]!;
          w.hook_kind = "twist";
          w.needle = d;
          parts.push(`thread needle under the twist, point needle ${d}`);
        } else if (hooking) {
          w.hook_from = null;
          parts.push("hold with thumb");
        }
        if (onder) {
          const terug = [...run].reverse();
          parts.push(`on the other cover back through ${labels(terug.map(([o]) => o))} (${terug.map(([, , b2]) => b2).join(", ")})`);
        }
        parts.push(again);
        txt = parts.join(", ");
        atPoint.set(pt, [...prev, h]);
        zetSewn(ik, "front");
        zetSewn(ik, "back");
      } else if (k === "bridge") {
        // om de rug schuin naar een punt, en in een ander gat op de andere kant
        const pt = Number(w.point);
        const to = Math.trunc(Number(w.to));
        const me: ItemKey = ["bridge", h, to];
        const s0: Kant = st.verb === "enter" ? "back" : "front";
        const s1: Kant = s0 === "back" ? "front" : "back";
        const parts = ["wrap around the spine at an angle to the " + pointDesc(w, h)];
        const run = bridgeRun(H.get(h)!, [pt, 0.0], s0, me);
        if (run.some(([, r]) => r === "under")) parts.push(`weaving through ${labels(run.map(([o]) => o))} (${run.map(([, r]) => r).join(", ")})`);
        const prev = atPoint.get(pt) ?? [];
        const style = w.hook_style ?? inst.hook_style ?? "twist";
        const hx = H.get(h)![0];
        if (prev.length && style === "through") {
          w.hook_from = prev[prev.length - 1]!;
          w.hook_kind = "through";
          w.needle = null;
          parts.push("thread needle under the twist and carry on, without wrapping it");
        } else if (prev.length && style === "loop") {
          w.hook_from = prev[prev.length - 1]!;
          w.hook_kind = "loop";
          w.needle = null;
          parts.push(`cross under the loop from ${prev[prev.length - 1]}, pull tight`);
        } else if (prev.length) {
          const d = hx > pt ? "RIGHT" : hx < pt ? "LEFT" : prev.length % 2 === 1 ? "RIGHT" : "LEFT";
          w.hook_from = prev[prev.length - 1]!;
          w.hook_kind = "twist";
          w.needle = d;
          parts.push(`thread needle under the twist, point needle ${d}`);
        } else if ((nAtPoint.get(pt) ?? 0) >= 2) {
          w.hook_from = null;
          parts.push("hold with thumb");
        }
        const run2 = bridgeRun([pt, 0.0], H.get(to)!, s1, me);
        if (run2.some(([, r]) => r === "under"))
          parts.push(`on the other cover weaving through ${labels(run2.map(([o]) => o))} (${run2.map(([, r]) => r).join(", ")}) to ${to}`);
        else parts.push(`on the other cover to ${to}`);
        txt = parts.join(", ");
        atPoint.set(pt, [...prev, h]);
        bsegs.set(`${itemKeyStr(me)}#${s0}`, [me, s0, H.get(h)!, [pt, 0.0]]);
        bsegs.set(`${itemKeyStr(me)}#${s1}`, [me, s1, [pt, 0.0], H.get(to)!]);
      } else throw new Error(`unknown wrap kind '${k}'`);
      st.wraps.push(txt);
      st.wrap_data.push(w);
    }
  });
  // "hold with thumb" alleen waar het helpt: de volgende omslag naar dat punt volgt in dezelfde module,
  // of het is de eerste omslag van de reeks (de staart is nog los)
  const firstAt = new Map<number, [number, number, number][]>();
  steps.forEach((st, i) =>
    st.wrap_data.forEach((w, j) => {
      if (w.kind === "angled" || w.kind === "bridge") {
        const pt = Number(w.point);
        if (!firstAt.has(pt)) firstAt.set(pt, []);
        firstAt.get(pt)!.push([i, j, st.hole]);
      }
    }),
  );
  for (const lst of firstAt.values()) {
    if (lst.length < 2) continue;
    const [[i0, j0, h0], [, , h1]] = [lst[0]!, lst[1]!];
    const same = modidx.get(h0) === modidx.get(h1);
    if (!same && i0 !== 0) steps[i0]!.wraps[j0] = steps[i0]!.wraps[j0]!.replaceAll(", hold with thumb", "");
  }
  // --- verborgen knoop (inst.hidden_knot): begin en eind binnen in het boekblok bij het knoopgat
  if (inst.hidden_knot && steps.length) {
    steps[0]!.half = "start";
    const eind = new Step(knot, "enter");
    eind.half = "end";
    if (inst.tie) {
      const [a, b] = inst.tie;
      const ver = b === knot ? a : b;
      eind.segment = [ver, knot, "front"];
    } else if (inst.tie_wrap) {
      eind.edge = inst.tie_wrap;
      eind.via = "edge";
    }
    steps.push(eind);
  }
  // --- weefnoten op lijnen: "under" waar een lijn onder een draad door moet die er al ligt
  for (const st of steps) {
    if (!st.segment) continue;
    const [a, b, sidec] = st.segment;
    const k: ItemKey = ["line", ...sleutel(a, b)];
    let need = relLijst.filter(([x, , sd, r]) => itemKeyStr(x) === itemKeyStr(k) && sd === sidec && r === "under").map(([, o]) => o);
    const voor = sewnBefore(steps, st);
    need = need.filter((o) => voor.has(`${itemKeyStr(o)}#${sidec}`));
    if (need.length) st.note = `(${sidec === "back" ? "on the back, " : ""}under the ${[...need].sort(vergelijkSleutels).map(label).join(" and the ")})`;
  }
  return steps;
}

/** (item#kant) die er liggen vóór stap st (eerder genaaide lijnen, eerder gemaakte schuine omslagen). */
function sewnBefore(steps: Step[], st: Step): Set<string> {
  const have = new Set<string>();
  for (const s2 of steps) {
    if (s2 === st) break;
    if (s2.segment) have.add(`${itemKeyStr(["line", ...sleutel(s2.segment[0], s2.segment[1])])}#${s2.segment[2]}`);
    for (const w of s2.wrap_data)
      if (w.kind === "angled") {
        const ik = itemKeyStr(["wrap", s2.hole, Number(w.point)]);
        have.add(`${ik}#front`);
        have.add(`${ik}#back`);
      }
  }
  return have;
}

export type Taal = "en" | "nl";

export const STRINGS: Record<Taal, Record<string, string>> = {
  en: {
    modules_note: "Modules: %s. Every module is sewn and numbered the same way.",
    modules_note_plain: "Modules: %s.",
    tie_note: "The knot sits in hole %d; the tie forms the line %d–%d.",
    start_note: START_NOTE,
    tie_off: "on the front, take the thread from %d to %d and tie off with the beginning tail (the knot sits in hole %d; the tie forms the line %d–%d)",
    tie_wrap: "-wrap around the %s edge to the front and tie off with the beginning tail (the knot sits at hole %d; the tie completes the edge wrap)",
    head: "head",
    tail: "tail",
    hidden_note: "Hidden knot: the binding starts and ends inside the block at hole %d; the line %d–%d is sewn.",
    hidden_note_wrap: "Hidden knot: the binding starts and ends inside the block at hole %d; the %s edge wrap is finished before the last step.",
    hidden_start:
      "enter %d%s from inside: open the block halfway at hole %d, push the needle from between the pages out through the %s (leave an 8 cm tail between the pages)",
    hidden_end: "enter %d halfway%s: push the needle into hole %d and bring it out between the pages next to the starting tail",
    hidden_edge: "wrap around the %s edge to the front, then ",
    hidden_tie: "tie the thread and the starting tail inside with a double knot, trim both to 5 mm, let the knot sink into the gap and close the block",
    back_cover: "back cover",
    front_cover: "front cover",
  },
  nl: {
    modules_note: "Modules: %s. Elke module wordt op dezelfde manier genaaid en genummerd.",
    modules_note_plain: "Modules: %s.",
    tie_note: "De knoop zit in gat %d; het afhechten vormt de lijn %d–%d.",
    start_note: "(laat aan de voorkant een begindraad hangen, niet knopen)",
    tie_off: "leg aan de voorkant de draad van %d naar %d en knoop hem vast aan de begindraad (de knoop zit in gat %d; het afhechten vormt de lijn %d–%d)",
    tie_wrap: "-omslag om de %skant naar de voorkant en hecht af met de begindraad (de knoop zit bij gat %d; het afhechten maakt de omslag af)",
    head: "kop",
    tail: "staart",
    hidden_note: "Verborgen knoop: de binding begint en eindigt binnen in het boekblok bij gat %d; de lijn %d–%d wordt genaaid.",
    hidden_note_wrap: "Verborgen knoop: de binding begint en eindigt binnen in het boekblok bij gat %d; de omslag om de %skant wordt voor de laatste stap afgemaakt.",
    hidden_start:
      "in %d%s vanuit het midden: open het boekblok halverwege bij gat %d en steek de naald tussen de bladen door naar buiten door de %s (laat 8 cm staart tussen de bladen)",
    hidden_end: "half in %d%s: steek de naald in gat %d en haal hem tussen de bladen naar buiten, naast de beginstaart",
    hidden_edge: "omslag om de %skant naar de voorkant, dan ",
    hidden_tie: "knoop draad en beginstaart binnenin met een dubbele knoop, knip beide af op 5 mm, laat de knoop in de opening zakken en sluit het boekblok",
    back_cover: "achterkant",
    front_cover: "voorkant",
  },
};

/** Eenvoudige %s/%d-invulling (de reeksteksten gebruiken alleen gehele getallen en tekst). */
const vul = (s: string, ...w: (string | number)[]): string => {
  let i = 0;
  return s.replace(/%[sd]/g, () => String(w[i++]));
};

export function bereik(gaten: number[]): string {
  const h = [...gaten].sort((a, b) => a - b);
  return h[h.length - 1]! - h[0]! === h.length - 1 ? `${h[0]}–${h[h.length - 1]}` : h.join(", ");
}

// Plan 0.7.2, WD5: de korte vorm van de stappen, voor de naaivolgorde binnenin de wikkel (nummer en een korte zin per stap).
// Eigen tabel (niet in STRINGS): de bestaande uitvoer van de reeks verandert niet (SP3).
const KORT: Record<Taal, { in: string; uit: string; bij: string; soorten: Record<string, string>; binnen: string }> = {
  en: { in: "in", uit: "out", bij: "at", soorten: { spine: "spine", head: "head", tail: "tail", angled: "angled", bridge: "bridge" }, binnen: "inside" },
  nl: { in: "in", uit: "uit", bij: "bij", soorten: { spine: "rug", head: "kop", tail: "staart", angled: "schuin", bridge: "brug" }, binnen: "binnen" },
};

/** WD5: "1 in bij 4 (rug, kop)": nummer, in of uit, gat, daarna de omslagen. Eén item per stap, in de volgorde van de reeks. */
export function korteVorm(steps: Step[], lang: Taal = "en"): string[] {
  const K = KORT[lang];
  return steps.map((st, i) => {
    const extra = [...st.wrap_data.map((w) => K.soorten[w.kind] ?? w.kind)];
    if (st.edge) extra.push(K.soorten[st.edge]!);
    if (st.half) extra.push(K.binnen);
    const kop = `${i + 1} ${st.verb === "enter" ? K.in : K.uit} ${K.bij} ${st.hole}`;
    return extra.length ? `${kop} (${extra.join(", ")})` : kop;
  });
}

/** De reeks als tekst (.txt). */
export function formatText(inst: Instance, steps: Step[], numbered = true, lang: Taal = "en"): string {
  const L = STRINGS[lang];
  const tie = inst.tie;
  const nh = Object.keys(inst.holes).length;
  const nw = (inst.wraps ?? []).length;
  const out = [`${(inst.title ?? inst.name).toUpperCase() + " STAB BINDING"} – ${inst.spine} mm spine, ${nh} holes, ${nw} wraps`];
  if (inst.modules?.length) {
    const note = modulesRepeat(inst) ? L.modules_note! : L.modules_note_plain!;
    out.push(vul(note, inst.modules.map((m) => `${m.name} = ${bereik(m.holes)}`).join(", ")));
  }
  const hidden = steps.length > 0 && steps[steps.length - 1]!.half === "end";
  if (hidden) out.push(tie ? vul(L.hidden_note!, inst.knot, tie[0], tie[1]) : vul(L.hidden_note_wrap!, inst.knot, L[inst.tie_wrap!]!));
  else if (tie) out.push(vul(L.tie_note!, inst.knot, tie[0], tie[1]));
  out.push("");
  let n = 0;
  for (const st of steps) {
    if (st.header) out.push("", `— ${st.header} —`);
    n += 1;
    let body = st.text();
    if (lang === "nl") body = body.replaceAll("enter", "in").replaceAll("exit", "uit");
    const note = st.note ? " " + st.note : "";
    if (st.half === "start") body = vul(L.hidden_start!, st.hole, note, st.hole, st.verb === "enter" ? L.back_cover! : L.front_cover!);
    else if (st.half === "end") {
      body = vul(L.hidden_end!, st.hole, note, st.hole);
      if (st.edge) body = vul(L.hidden_edge!, L[st.edge]!) + body;
    } else if (n === 1) body += " " + L.start_note;
    out.push((numbered ? `Step ${n}: ` : "") + body);
    for (const w of st.wraps) out.push("-" + w);
  }
  if (hidden) out.push(L.hidden_tie!);
  else if (tie) out.push(vul(L.tie_off!, steps[steps.length - 1]!.hole, inst.knot, inst.knot, tie[0], tie[1]));
  else if (inst.tie_wrap) out.push(vul(L.tie_wrap!, L[inst.tie_wrap]!, inst.knot));
  return out.join("\n") + "\n";
}

// ---------------------------------------------------------------- lezen van een reeks (verify)

const STEP_RE =
  /^(?:Step\s+\d+:\s*)?(?:wrap around the \w+ edge to the front, then |omslag om de \w+ naar de voorkant, dan )?(?:half\s+)?(enter|exit|in|uit)\s+(\d+)\b(.*)$/;
const WRAP_RE = /^-\s*(.*?)(enter|exit|in|uit)\s+(\d+)\s+again\s*$/;
const BRIDGE_RE = /^-\s*(.*?at an angle.*?)\bto\s+(\d+)\s*$/;
const HOOK_RE = /loop from (\d+)/;

/** Leest een reeks (.txt) in stappen (werkwoorden naar het Engels). */
export function parseText(tekst: string): Step[] {
  const steps: Step[] = [];
  for (const raw of tekst.split(/\r\n|\r|\n/)) {
    const line = raw.trim();
    let m = STEP_RE.exec(line);
    if (m) {
      const verb = ({ in: "enter", uit: "exit" } as Record<string, string>)[m[1]!] ?? m[1]!;
      const st = new Step(Number(m[2]), verb as "enter" | "exit");
      st.note = m[3]!.trim();
      steps.push(st);
      continue;
    }
    const mb = BRIDGE_RE.exec(line);
    if (mb && steps.length && !WRAP_RE.test(line)) {
      const desc = mb[1]!;
      const w: Omslag = { hole: steps[steps.length - 1]!.hole, kind: "bridge", to: Number(mb[2]) };
      const hk = HOOK_RE.exec(desc);
      w.hook_from = hk ? Number(hk[1]) : null;
      w.hook_kind = desc.includes("carry on") ? "through" : desc.includes("under the twist") ? "twist" : hk ? "loop" : null;
      w.needle = desc.includes("RIGHT") ? "RIGHT" : desc.includes("LEFT") ? "LEFT" : null;
      steps[steps.length - 1]!.wraps.push(line.replace(/^-+/, "").trim());
      steps[steps.length - 1]!.wrap_data.push(w);
      continue;
    }
    m = WRAP_RE.exec(line);
    if (m && steps.length) {
      const desc = m[1]!;
      const w: Omslag = { hole: Number(m[3]), kind: "spine" };
      if (desc.includes("angle")) {
        w.kind = "angled";
        const hk = HOOK_RE.exec(desc);
        w.hook_from = hk ? Number(hk[1]) : null;
        w.hook_kind = desc.includes("under the twist") ? "twist" : hk ? "loop" : null;
        w.needle = desc.includes("RIGHT") ? "RIGHT" : desc.includes("LEFT") ? "LEFT" : null;
      } else if (desc.includes("head")) w.kind = "head";
      else if (desc.includes("tail")) w.kind = "tail";
      steps[steps.length - 1]!.wraps.push(desc.trim());
      steps[steps.length - 1]!.wrap_data.push(w);
    }
  }
  steps.forEach((st, i) => {
    if (i > 0 && steps[i - 1]!.wrap_data.some((w) => w.kind === "bridge")) st.via = "bridge";
    else if (i > 0) st.segment = [steps[i - 1]!.hole, st.hole, st.verb === "exit" ? "back" : "front"];
  });
  return steps;
}

/** Vergelijkt twee stappenlijsten op gaten, werkwoorden en soorten omslagen (niet op koppen of woorden). */
export function stepsEqual(a: Step[], b: Step[]): [number, string | null, string | null][] {
  const diffs: [number, string | null, string | null][] = [];
  const wk = (w: Omslag) => {
    // een twist noemt geen lus; vergelijk alleen soort en naald
    const hf = w.hook_kind === "twist" || w.hook_kind === "through" ? null : (w.hook_from ?? null);
    return JSON.stringify([w.kind, w.hook_kind ?? null, hf, w.needle ?? null, w.to ?? null]);
  };
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i >= a.length || i >= b.length) {
      diffs.push([i + 1, a[i]?.text() ?? null, b[i]?.text() ?? null]);
      continue;
    }
    const sa = a[i]!;
    const sb = b[i]!;
    const ka = sa.wrap_data.map(wk).join(",");
    const kb = sb.wrap_data.map(wk).join(",");
    if (sa.hole !== sb.hole || sa.verb !== sb.verb || ka !== kb) diffs.push([i + 1, `${sa.text()} [${ka}]`, `${sb.text()} [${kb}]`]);
  }
  return diffs;
}
