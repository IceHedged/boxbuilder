// Plan UI-vernieuwing, 2.4: welke stap het venster Reeks en het venster Stap tonen, en de draad van een stap op het canvas.
import { expand, type Patroon } from "../../kern/patroon";
import { nieuweSleutel } from "../../kern/analyse";
import { maakVakje, stapVan } from "../../teken/stappenblad";
import type { Analyse, Studio } from "./toestand.svelte";

/** De getoonde stap: de simulatie, anders de gekozen stap, anders de stap van een gekozen punt of kruising (G6). */
export function getoondeStap(studio: Studio, analyse: Analyse): number | null {
  if (studio.sim) return studio.sim.k;
  if (studio.stap !== null) return studio.stap;
  if (!analyse.naaibaar || !analyse.steps.length) return null;
  const sel = studio.selectie;
  let nr: string | null = null;
  if (sel.punten.length === 1) nr = stapVan(analyse.steps, "punt", [sel.punten[0]!]);
  else if (sel.kruising) {
    const a = stapVan(analyse.steps, "draad", nieuweSleutel(analyse, sel.kruising[0]));
    const b = stapVan(analyse.steps, "draad", nieuweSleutel(analyse, sel.kruising[1]));
    nr = a && b ? String(Math.max(Number(a), Number(b))) : (a ?? b);
  }
  return nr ? Number(nr) : null;
}

/** Het vakje van het stappenblad voor stap `k` (null als het ontwerp niet naaibaar is). */
export function vakjeVan(studio: Studio, analyse: Analyse, k: number | null): { svg: string; label: string } | null {
  const d = studio.ontwerp;
  if (k === null || !d || !analyse.naaibaar || !analyse.steps.length) return null;
  try {
    return maakVakje(analyse.inst ?? expand(d.naarPatroon() as Patroon), analyse.steps, String(k));
  } catch {
    return null;
  }
}

/** Een klik op een stap kiest de draad van die stap op het canvas (de lijn naar het gat van de stap). */
export function kiesStap(studio: Studio, analyse: Analyse, k: number) {
  studio.stap = k;
  const st = analyse.steps[k - 1];
  if (!st?.segment || !studio.ontwerp) return;
  const intern = (h: number) => (analyse.intern.size ? (analyse.intern.get(h) ?? h) : h);
  const a = intern(st.segment[0]);
  const b = intern(st.segment[1]);
  if (studio.ontwerp.lines.some(([x, y]) => (x === a && y === b) || (x === b && y === a)))
    studio.selectie = { gaten: [], lijnen: [[a, b]], omslagen: [], punten: [], kruising: null };
}
