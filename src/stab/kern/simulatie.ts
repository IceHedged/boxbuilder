// Plan 0.7, S7, N2 (4.3): de naaisimulatie. Uit de stappen van de kern (K1): per stap het draadstuk (met de kant
// waar het ligt), de omslagen, waar de naald is en de zin van de stap. NS6: bij kruisingen ligt de draad volgens de
// weefregels boven (anders de later genaaide), zoals op het stappenblad.
import { crossings, holesOf, itemKey, itemKeyStr, sleutel, type Instance, type ItemKey, type Omslag, type Punt } from "./patroon";
import type { Kant, Step } from "./reeks";

export interface SimDeel {
  /** 1-gebaseerd: de stap die dit stuk naait. */
  stap: number;
  soort: "lijn" | "omslag";
  van: Punt;
  naar: Punt;
  /** Een lijn ligt op één kant; een omslag gaat om de rand (beide kanten). */
  kant: Kant | "beide";
  /** Voor kruisingen: de sleutel van het weefitem (lijn of schuine omslag). */
  sleutel: string | null;
}

export interface SimStap {
  nr: number;
  gat: number;
  werkw: "enter" | "exit";
  naald: Punt;
}

export interface Simulatie {
  stappen: SimStap[];
  delen: SimDeel[];
}

function randPunt(inst: Instance, h: Punt, w: Pick<Omslag, "kind" | "point">): Punt {
  if (w.kind === "head") return [0, h[1]];
  if (w.kind === "tail") return [inst.spine, h[1]];
  if (w.kind === "angled" || w.kind === "bridge") return [Number(w.point ?? h[0]), 0];
  return [h[0], 0];
}

export function simulatie(inst: Instance, steps: Step[]): Simulatie {
  const H = holesOf(inst);
  const delen: SimDeel[] = [];
  const stappen: SimStap[] = [];
  steps.forEach((st, i) => {
    const nr = i + 1;
    const p = H.get(st.hole)!;
    stappen.push({ nr, gat: st.hole, werkw: st.verb, naald: p });
    if (i > 0) {
      const [a, b, kant] = st.segment ?? [steps[i - 1]!.hole, st.hole, st.verb === "enter" ? "front" : "back"];
      if (a !== b) delen.push({ stap: nr, soort: "lijn", van: H.get(a)!, naar: H.get(b)!, kant, sleutel: itemKeyStr(["line", ...sleutel(a, b)]) });
    }
    for (const w of st.wrap_data) {
      const g = H.get(w.hole ?? st.hole)!;
      const k = w.kind === "angled" ? itemKeyStr(["wrap", w.hole ?? st.hole, Number(w.point)]) : null;
      delen.push({ stap: nr, soort: "omslag", van: g, naar: randPunt(inst, g, w), kant: "beide", sleutel: k });
    }
  });
  // het afhechten vormt de laatste lijn op de voorkant (het knopen, geen stap), tenzij een stap hem al naait
  if (inst.tie && steps.length) {
    const [a, b] = inst.tie;
    const k = itemKeyStr(["line", ...sleutel(a, b)]);
    if (!delen.some((d) => d.sleutel === k && d.kant === "front")) {
      const laatste = steps[steps.length - 1]!.hole;
      const [van, naar] = laatste === b ? [b, a] : [a, b];
      delen.push({ stap: steps.length, soort: "lijn", van: H.get(van)!, naar: H.get(naar)!, kant: "front", sleutel: k });
    }
  }
  return { stappen, delen };
}

/** NS4: de zin van stap k in de taal van de app. */
export function stapZin(s: SimStap, taal: "nl" | "en"): string {
  return taal === "nl" ? `Stap ${s.nr}: ${s.werkw === "enter" ? "in" : "uit"} bij ${s.gat}` : `Step ${s.nr}: ${s.werkw === "enter" ? "in" : "out"} at ${s.gat}`;
}

export interface Bovenstuk {
  punt: Punt;
  /** Het stuk dat boven ligt (van, naar). */
  van: Punt;
  naar: Punt;
}

function snijpunt(p1: Punt, p2: Punt, p3: Punt, p4: Punt): Punt {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d;
  return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
}

/** NS6: na stap k, op kant `kant`: bij elke kruising van twee genaaide stukken het stuk dat boven ligt (weefregel,
 * met `back: "swap"` omgekeerd op de achterkant; zonder regel het later genaaide). */
export function bovenstukken(inst: Instance, sim: Simulatie, k: number, kant: Kant): Bovenstuk[] {
  const gedaan = new Map<string, SimDeel>();
  for (const d of sim.delen) if (d.stap <= k && d.sleutel && (d.kant === kant || d.kant === "beide")) gedaan.set(d.sleutel, d);
  const regels = new Map<string, string>();
  for (const w of inst.weave ?? []) {
    const o = itemKeyStr(itemKey(w.over));
    const u = itemKeyStr(itemKey(w.under));
    const om = kant === "back" && w.back === "swap";
    regels.set(`${o}#${u}`, om ? u : o);
    regels.set(`${u}#${o}`, om ? u : o);
  }
  const uit: Bovenstuk[] = [];
  for (const [ka, kb] of crossings(inst) as [ItemKey, ItemKey][]) {
    const a = gedaan.get(itemKeyStr(ka));
    const b = gedaan.get(itemKeyStr(kb));
    if (!a || !b) continue;
    const regel = regels.get(`${itemKeyStr(ka)}#${itemKeyStr(kb)}`);
    const boven = regel ? (regel === a.sleutel ? a : b) : a.stap >= b.stap ? a : b;
    uit.push({ punt: snijpunt(a.van, a.naar, b.van, b.naar), van: boven.van, naar: boven.naar });
  }
  return uit;
}
