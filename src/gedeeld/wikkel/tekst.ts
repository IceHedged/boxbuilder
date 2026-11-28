// Plan 0.7.1, WP3: tekst passend maken met de maten van het lettertype (breedte per teken), zonder DOM.
// Zelfde uitkomst in het voorbeeld en de PDF. Maten: scripts/goudy_maten.py (geen tekenpaarcorrectie).
import maten from "../fonts/goudy-maten.json" with { type: "json" };
import type { WikkelFormaat } from "./formaat";
import { paneelBreedte } from "./formaat";

export type Snit = "regulier" | "cursief";
const tabellen = maten as Record<Snit, { ascent: number; descent: number; standaard: number; breedtes: Record<string, number> }>;
const MM_PER_PT = 25.4 / 72;
const cache = new Map<Snit, Map<number, number>>();
function tabel(s: Snit): Map<number, number> {
  let t = cache.get(s);
  if (!t) cache.set(s, (t = new Map(Object.entries(tabellen[s].breedtes).map(([k, v]) => [Number(k), v]))));
  return t;
}

/** Breedte in mm van een tekst op `pt` punten. */
export function breedteMm(tekst: string, snit: Snit, pt: number): number {
  const t = tabel(snit);
  let som = 0;
  for (const c of tekst) som += t.get(c.codePointAt(0)!) ?? tabellen[snit].standaard;
  return 0.001 * pt * som * MM_PER_PT;
}

/** Hoe ver de basislijn onder de bovenkant van een regel ligt (mm), voor een regel van `regelhoogte` × grootte. */
export function basislijn(snit: Snit, pt: number, regelhoogte: number): number {
  const { ascent, descent } = tabellen[snit];
  const inhoud = 0.001 * (ascent + descent) * pt;
  return ((regelhoogte * pt - inhoud) / 2 + 0.001 * ascent * pt) * MM_PER_PT;
}

/** Breekt op spaties, zoals de browser (een te lang woord blijft heel en loopt dan over). */
function breek(tekst: string, snit: Snit, pt: number, breedte: number): { regels: string[]; overloop: boolean } {
  const woorden = tekst.split(/\s+/).filter(Boolean);
  const regels: string[] = [];
  let overloop = false;
  let nu = "";
  for (const w of woorden) {
    if (breedteMm(w, snit, pt) > breedte) overloop = true;
    const probeer = nu ? `${nu} ${w}` : w;
    if (nu && breedteMm(probeer, snit, pt) > breedte) {
      regels.push(nu);
      nu = w;
    } else nu = probeer;
  }
  if (nu) regels.push(nu);
  return { regels, overloop };
}

export interface PasResultaat {
  pt: number;
  regels: string[];
}

/** M10: de naam van de binding zo groot als past: begin 15 pt, stappen van 0,5, niet kleiner dan 9 pt, over zoveel regels als nodig. */
export function pasBinding(naam: string, f: WikkelFormaat): PasResultaat {
  const b = f.teksten.binding;
  const breedte = paneelBreedte(f) - 2 * b.marge;
  let pt = b.maxPt;
  for (;;) {
    const { regels, overloop } = breek(naam, "cursief", pt, breedte);
    const hoogte = regels.length * b.regelhoogte * pt * MM_PER_PT;
    if ((!overloop && hoogte <= b.hoogte) || pt - b.stapPt < b.minPt) return { pt, regels };
    pt -= b.stapPt;
  }
}
