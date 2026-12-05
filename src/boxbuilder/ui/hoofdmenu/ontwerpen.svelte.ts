// Bouwplan 0.8.4, HM3: de tab Ontwerpen. Er is geen opslag van eigen ontwerpen (bibliotheekopslag is de
// papierbibliotheek; inventaris, open punt 2). Keuze (SP6, eenvoudigste uitleg): een lijst van de ontwerpen die in
// Boxbuilder zijn gemaakt, geopend of bewaard, met hun tekst (`.boxbuilder`), in de opslag van de app (localStorage).
import { leesOntwerp, schrijfOntwerp } from "../../kern/bestand";
import type { Ontwerp } from "../../kern/ontwerp";

export interface OntwerpRegel {
  id: string;
  naam: string;
  tekst: string;
  /** pad van het bestand (alleen in de app; in de browser leeg) */
  pad?: string;
  /** ISO-tijd van de laatste keer bewaard of geopend */
  bewerkt: string;
}

const SLEUTEL = "bound.boxbuilder.ontwerpen";
const MAX = 60;

function lees(): OntwerpRegel[] {
  try {
    const ruw = globalThis.localStorage?.getItem(SLEUTEL);
    const lijst = ruw ? (JSON.parse(ruw) as OntwerpRegel[]) : [];
    return Array.isArray(lijst) ? lijst.filter((r) => typeof r?.tekst === "string" && typeof r?.id === "string") : [];
  } catch {
    return [];
  }
}

export const ontwerpen = $state({ regels: lees() });

function bewaar() {
  try {
    globalThis.localStorage?.setItem(SLEUTEL, JSON.stringify(ontwerpen.regels));
  } catch {
    // vol of niet beschikbaar: de lijst blijft in het geheugen
  }
}

const nieuwId = () => `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/**
 * Onthoud een ontwerp (bovenaan). Een regel met hetzelfde pad, of anders dezelfde id, wordt bijgewerkt.
 * Geeft de id van de regel terug.
 */
export function onthoud(ontwerp: Ontwerp, opties: { id?: string | null; pad?: string | null } = {}): string {
  const tekst = schrijfOntwerp(ontwerp);
  const nu = new Date().toISOString();
  const bestaand = ontwerpen.regels.find((r) => (opties.pad && r.pad === opties.pad) || (opties.id && r.id === opties.id));
  const regel: OntwerpRegel = { id: bestaand?.id ?? nieuwId(), naam: ontwerp.naam, tekst, bewerkt: nu, ...(opties.pad || bestaand?.pad ? { pad: opties.pad || bestaand?.pad } : {}) };
  ontwerpen.regels = [regel, ...ontwerpen.regels.filter((r) => r.id !== regel.id)].slice(0, MAX);
  bewaar();
  return regel.id;
}

export function ontwerpVan(r: OntwerpRegel): Ontwerp | null {
  const g = leesOntwerp(r.tekst);
  return g.ok ? g.ontwerp : null;
}

export function verwijder(id: string) {
  ontwerpen.regels = ontwerpen.regels.filter((r) => r.id !== id);
  bewaar();
}

export function hernoem(id: string, naam: string) {
  const r = ontwerpen.regels.find((x) => x.id === id);
  const o = r && ontwerpVan(r);
  if (!r || !o || !naam.trim()) return;
  o.naam = naam.trim();
  ontwerpen.regels = ontwerpen.regels.map((x) => (x.id === id ? { ...x, naam: o.naam, tekst: schrijfOntwerp(o) } : x));
  bewaar();
}

export function dupliceer(id: string, achtervoegsel: string): string | null {
  const r = ontwerpen.regels.find((x) => x.id === id);
  const o = r && ontwerpVan(r);
  if (!r || !o) return null;
  o.naam = `${o.naam} ${achtervoegsel}`;
  return onthoud(o);
}
