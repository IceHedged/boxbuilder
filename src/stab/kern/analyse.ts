// Plan 0.7, S4 (G2, K2) en 3.4: de analyse van een ontwerp na elke bewerking: één controlemotor voor Studio en Export.
// Hier los van het scherm, zodat de snelheid (< 50 ms) een test is.
import { checkGeometry, checkSequence, report } from "./controles";
import { calc } from "./draad";
import { expand, renumberMet, type Instance, type Patroon } from "./patroon";
import { formatText, walk, write, type Step, type Taal } from "./reeks";
import type { DraadSleutel, Ontwerp } from "./ontwerp";

export interface Analyse {
  /** N2: de uitgevouwen instance van de stappen, in de nummers van de schrijver (null als het ontwerp niet naaibaar is). */
  inst: Instance | null;
  naaibaar: boolean;
  problemen: string[];
  waarschuwingen: string[];
  rapport: string;
  /** Interne gatnummer (het canvas) → nummer van de schrijver (reeks, controles, bestand). */
  nummers: Map<number, number>;
  /** Omgekeerd: nummer van de schrijver → intern gatnummer. */
  intern: Map<number, number>;
  reeks: string;
  steps: Step[];
  rood: Set<number>;
  oker: Set<number>;
  draadCm: number | null;
  motiefRegels: string[] | null;
}

export const leegeAnalyse = (): Analyse => ({ inst: null, naaibaar: false, problemen: [], waarschuwingen: [], rapport: "", nummers: new Map(), intern: new Map(), reeks: "", steps: [], rood: new Set(), oker: new Set(), draadCm: null, motiefRegels: null });

/** Gaten die een controleregel noemt (rood of oker op het canvas; G2: aanklikken selecteert ze). */
export function genoemdeGaten(tekst: string): number[] {
  const uit = new Set<number>();
  for (const m of tekst.matchAll(/holes? (\d+)(?:\s*(?:and|–|-)\s*(\d+))?/g)) {
    uit.add(Number(m[1]));
    if (m[2]) uit.add(Number(m[2]));
  }
  for (const m of tekst.matchAll(/line (\d+)–(\d+)/g)) (uit.add(Number(m[1])), uit.add(Number(m[2])));
  for (const m of tekst.matchAll(/\[([\d, ]+)\]/g)) for (const n of m[1]!.split(",")) if (n.trim()) uit.add(Number(n));
  return [...uit];
}

/** Intern gatnummer → nummer in de reeks en de controles (identiteit als er niet is hernummerd). */
export const naarNieuw = (a: Analyse, h: number): number => (a.intern.size ? a.nummers.get(h) : h) ?? h;

/** Een draadsleutel met interne gatnummers → dezelfde draad in de nummers van de schrijver. */
export function nieuweSleutel(a: Analyse, s: DraadSleutel): DraadSleutel {
  const N = (h: number) => naarNieuw(a, h);
  if (s[0] === "line") {
    const [x, y] = [N(s[1]), N(s[2])];
    return ["line", Math.min(x, y), Math.max(x, y)];
  }
  if (s[0] === "wrap") return ["wrap", N(s[1]), s[2]];
  return ["swrap", N(s[1])];
}

/** De controles, de reeks (in `taal`), de draad en de nummers van de schrijver. */
export function analyseer(d: Ontwerp, taal: Taal): Analyse {
  const naaibaar = d.editable ? d.naaibaar() : true;
  const p = d.naarPatroon() as Patroon;
  const uit = { ...leegeAnalyse(), naaibaar };
  if (!d.editable || naaibaar) {
    try {
      // G2: dezelfde nummers als het canvas en het opgeslagen bestand: eerst hernummeren (als bewaarPatroon())
      let inst = expand(p);
      let naar: Map<number, number> | null = null;
      if (d.editable && naaibaar && !p.route) {
        try {
          ({ inst, naar } = renumberMet(inst));
        } catch {
          // zoals bewaarPatroon(): dan zonder hernummering
        }
      }
      const steps = write(inst);
      uit.steps = steps;
      uit.inst = inst;
      if (naar) {
        uit.nummers = naar;
        for (const [o, n] of naar) uit.intern.set(n, o);
      } else {
        // geen hernummering (vaste route): de nummers van de schrijver = volgorde van eerste gebruik
        let n = 0;
        for (const h of walk(inst)) if (!uit.nummers.has(h)) uit.nummers.set(h, ++n);
      }
      uit.problemen = checkSequence(inst, steps);
      const g = checkGeometry(inst, 5, 5, steps);
      uit.waarschuwingen = g.warnings;
      uit.rapport = report(inst, steps, g, uit.problemen);
      uit.reeks = formatText(inst, steps, true, taal);
      uit.draadCm = calc(inst, steps).cut_cm;
    } catch (e) {
      uit.problemen = [String((e as Error).message)];
    }
  } else {
    // niet naaibaar: wat ontbreekt
    if (d.knot === null) uit.problemen.push("no knot hole yet (Knot tool, K)");
    if (!d.tie) uit.problemen.push("no tie line yet (Tie tool, T)");
    const los = [...d.holes.keys()].filter((h) => !d.bereikbaar().has(h));
    if (d.knot !== null && los.length) uit.problemen.push(`holes not reachable from the knot: [${los.join(", ")}]`);
  }
  // de teksten staan in de nieuwe nummers; het canvas kleurt met de interne nummers
  const I = (h: number) => uit.intern.get(h) ?? h;
  for (const t of uit.problemen) for (const h of genoemdeGaten(t)) uit.rood.add(I(h));
  for (const t of uit.waarschuwingen) for (const h of genoemdeGaten(t)) if (!uit.rood.has(I(h))) uit.oker.add(I(h));
  return uit;
}
