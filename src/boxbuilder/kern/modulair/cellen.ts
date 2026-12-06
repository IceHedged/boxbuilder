// H27.3 (MR1, MR2, MR12, MR13, MR17, MR18), bouwplan 0.8.5 MK1: de netto ruimte per cel. Een ruimte (de doos of een
// losse bak) → per vak de niveaus met hun vloer, hun netto maat, de steunen en de losse bak die erin past (MR4, MR16).
// Zuivere functies, geen DOM; intern exact, afronden alleen waar H27 het zegt (H1.1).
import { bouwBak } from "../bouwstenen/bak";
import type { Rechthoek } from "../bouwstenen/karton";
import { schotDikte } from "../bouwstenen/schotten";
import { vakMaten, vakRechthoeken, type VakMaten } from "../bouwstenen/vakindeling";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../ontwerp";
import { maakPad, niveausVan, SEGMENT_DOOS, STANDAARD_MODULAIR, type Drager, type LosseBak, type Modulair, type Niveau, type Ruimte, type Stap } from "./boom";
import { losseBakMaten, type CelNetto, type LosseBakMaten } from "./losse-bak";
import { pasregels, STANDAARD_PASREGELS, type Pasregels } from "./pasregels";
import { steunenVan, type Steun } from "./steun";

export interface NiveauMaat {
  /** Vanaf 0. */
  niveau: number;
  /** MR18: de hoogte van het niveau (parameter); het bovenste niveau heeft geen hoogte. */
  hoogte?: number;
  /** MR18: de hoogte is vastgezet (anders afgeleid). */
  vastgezet: boolean;
  /** MR17: de vloer boven de beklede bodem van de ruimte. */
  vloer: number;
  /** MR1: de netto maat van de cel. */
  netto: CelNetto;
  /** De hoek van de cel in de ruimte: x langs de lengte (vanaf links), y langs de breedte (vanaf achter). */
  x: number;
  y: number;
  /** MR13, MR19: de drager van dit niveau (niveau 1: geen). */
  drager?: Drager;
  bron: Niveau;
}

export interface VakCellen {
  rij: number;
  vak: number;
  /** De rechthoek van het vak in de ruimte (H12, V3). */
  x: number;
  y: number;
  b: number;
  h: number;
  niveaus: NiveauMaat[];
  /** MR2, MR12: de steunen van dit vak, de hoge eerst. */
  steunen: Steun[];
}

/** H27, MR18: de hoogte van elk niveau van een vak (het bovenste: undefined) en of zij vastgezet is. */
export function niveauHoogten(niveaus: Niveau[], Hr: number): { hoogte?: number; vastgezet: boolean }[] {
  const vast = (n: Niveau, i: number) => i < niveaus.length - 1 && n.hoogte?.status === "vastgezet";
  const somVast = niveaus.reduce((s, n, i) => s + (vast(n, i) ? n.hoogte!.waarde : 0), 0);
  // MR18: de niveaus zonder vastgezette hoogte; het bovenste telt mee
  const vrij = niveaus.filter((n, i) => !vast(n, i)).length;
  // de vrije hoogte gelijk verdeeld, naar beneden op 1
  const afgeleid = Math.floor((Hr - somVast) / vrij + 1e-9);
  return niveaus.map((n, i) => (i === niveaus.length - 1 ? { vastgezet: false } : vast(n, i) ? { hoogte: n.hoogte!.waarde, vastgezet: true } : { hoogte: afgeleid, vastgezet: false }));
}

/** H27, MR13, MR19: de drager van een niveau; een schuifbak rust altijd op steunen aan de lange zijden. */
export const dragerVan = (n: Niveau): Drager => (n.module?.schuif ? "lang" : (n.drager ?? "kort"));

/**
 * H27, MR1, MR2, MR17: de cellen van één ruimte met netto maat `netto` en ruimtehoogte `Hr` (van de beklede bodem tot
 * de bovenrand van de wand).
 */
export function ruimteCellen(ruimte: Ruimte, netto: Rechthoek, Hr: number, t: number, p: number): { maten: VakMaten; vakken: VakCellen[] } {
  const ts = schotDikte(t, p);
  const maten = vakMaten(ruimte.vakindeling, netto, ts);
  const vakken = vakRechthoeken(maten).map((v): VakCellen => {
    const niveaus = niveausVan(ruimte, v.rij, v.vak);
    const hoogten = niveauHoogten(niveaus, Hr);
    // de som van de hoogten van alle niveaus onder niveau j
    const onder = hoogten.map((_h, j) => hoogten.slice(0, j).reduce((s, x) => s + (x.hoogte ?? 0), 0));
    const steunen = steunenVan(v.b, v.h, niveaus.map((n, j) => (j === 0 ? undefined : dragerVan(n))), onder, t, p);
    // MR17: de vloer van een hoger niveau = de hoogte van zijn steunen (karton) + p
    const vloer = niveaus.map((_n, j) => (j === 0 ? 0 : (steunen.find((s) => s.niveau === j)?.hoogte ?? 0) + p));
    const uit = niveaus.map((bron, i): NiveauMaat => {
      // MR1: de vakmaat min de steunen van de niveaus erboven
      const n = (zijde: Steun["zijde"]) => steunen.filter((s) => s.zijde === zijde && s.niveau > i).length;
      return {
        niveau: i,
        ...(hoogten[i]!.hoogte !== undefined ? { hoogte: hoogten[i]!.hoogte! } : {}),
        vastgezet: hoogten[i]!.vastgezet,
        vloer: vloer[i]!,
        netto: { lengte: v.b - (n("links") + n("rechts")) * ts, breedte: v.h - (n("achter") + n("voor")) * ts, hoogte: (i < niveaus.length - 1 ? vloer[i + 1]! : Hr) - vloer[i]! },
        x: v.x + n("links") * ts,
        y: v.y + n("achter") * ts,
        ...(i > 0 ? { drager: dragerVan(bron) } : {}),
        bron,
      };
    });
    return { rij: v.rij, vak: v.vak, x: v.x, y: v.y, b: v.b, h: v.h, niveaus: uit, steunen };
  });
  return { maten, vakken };
}

// ------------------------------------------------------------------ de hele boom (MR16)

export interface BakInCel {
  bron: LosseBak;
  maten: LosseBakMaten;
  /** De hoek van de beklede bak in de ruimte van zijn cel (x langs de lengte, y langs de breedte). */
  x: number;
  y: number;
  /** MR16: de ruimte van de bak. */
  ruimte: RuimteMaten;
}

export interface CelMaten extends NiveauMaat {
  /** MA6 */
  pad: string;
  /** MA7: het segment van de ruimte waarin de cel ligt. */
  segment: string;
  rij: number;
  vak: number;
  bak?: BakInCel;
}

export interface RuimteMaten {
  /** "" = de doos; anders het pad van de cel met de bak. */
  pad: string;
  /** MA7 */
  segment: string;
  /** MA8 (a): het aantal bakken om deze ruimte, de eigen bak meegeteld (0 = de doos). */
  diepte: number;
  bron: Ruimte;
  netto: Rechthoek;
  /** MR1: van de beklede bodem tot de bovenrand van de wand. */
  Hr: number;
  maten: VakMaten;
  vakken: (Omit<VakCellen, "niveaus"> & { niveaus: CelMaten[] })[];
}

/** H27, MR1, MR16: een ruimte met al haar cellen en de bakken daarin (met hun eigen ruimte). */
export function ruimteMaten(ruimte: Ruimte, netto: Rechthoek, Hr: number, t: number, p: number, pas: Pasregels = STANDAARD_PASREGELS, voor: Stap[] = []): RuimteMaten {
  const { maten, vakken } = ruimteCellen(ruimte, netto, Hr, t, p);
  const pad = maakPad(voor);
  return {
    pad,
    segment: voor.length === 0 ? SEGMENT_DOOS : pad,
    diepte: voor.length,
    bron: ruimte,
    netto,
    Hr,
    maten,
    vakken: vakken.map((v) => ({
      ...v,
      niveaus: v.niveaus.map((n): CelMaten => {
        const stappen = [...voor, { rij: v.rij, vak: v.vak, niveau: n.niveau }];
        const cel: CelMaten = { ...n, pad: maakPad(stappen), segment: voor.length === 0 ? SEGMENT_DOOS : pad, rij: v.rij, vak: v.vak };
        const bron = n.bron.module;
        if (!bron) return cel;
        // MR19: een schuifbak schuift langs de lange zijden van zijn vak, over de steunen (MR13)
        const m = losseBakMaten(n.netto, bron, t, p, pas, v.b < v.h - 1e-9 ? "breedte" : "lengte");
        // MR16: de ruimte van een bak: netto Li − 2p × Wi − 2p, Hr = Hi − p
        return { ...cel, bak: { bron, maten: m, x: n.x + m.speling.lengte, y: n.y + m.speling.breedte, ruimte: ruimteMaten(bron.ruimte, m.bak.netto, m.Hi - p, t, p, pas, stappen) } };
      }),
    })),
  };
}

/** De maten van de doos van een modulair ontwerp: de ruimte van de doos met alles erin. */
export function doosMaten(o: Ontwerp): RuimteMaten {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const m: Modulair = o.modulair ?? STANDAARD_MODULAIR;
  const Hi = waarde(o, "Hi");
  // MR1: netto Li − 2p × Wi − 2p (H11.1), Hr = Hi − p
  const bak = bouwBak(waarde(o, "Li"), waarde(o, "Wi"), Hi, t, P);
  return ruimteMaten(m.ruimte, bak.netto, Hi - P, t, P, pasregels(o));
}

/** Alle ruimtes van een boom met maten, de doos eerst. */
export function alleRuimteMaten(r: RuimteMaten): RuimteMaten[] {
  return [r, ...r.vakken.flatMap((v) => v.niveaus.flatMap((n) => (n.bak ? alleRuimteMaten(n.bak.ruimte) : [])))];
}

/** H27, MR1: alle cellen van een ontwerp, per ruimte (de doos eerst), per vak en per niveau. */
export function cellenVan(o: Ontwerp): CelMaten[] {
  return alleRuimteMaten(doosMaten(o)).flatMap((r) => r.vakken.flatMap((v) => v.niveaus));
}

/**
 * H27.12, besluit V2; bouwplan 0.8.6, B3 (MU22): het draagvlak per steun: hoe ver de bak van een cel op elke steun van
 * die cel rust. Draagvlak = ts − de speling aan die zijde (links en rechts: de speling langs de lengte; achter en voor:
 * langs de breedte). Voorbeeld Naaidoos: 2,4 − 1,1 = 1,3. Exact; afronden doet de weergave (H1.1). Zonder bak op
 * steunen (of niveau 1, op de bodem): een lege lijst.
 */
export function draagvlakVan(o: Ontwerp, pad: string): { zijde: Steun["zijde"]; mm: number }[] {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const ts = schotDikte(t, P);
  for (const r of alleRuimteMaten(doosMaten(o)))
    for (const v of r.vakken)
      for (const n of v.niveaus) {
        if (n.pad !== pad) continue;
        if (!n.bak || n.niveau === 0) return [];
        const sp = n.bak.maten.speling;
        return v.steunen.filter((s) => s.niveau === n.niveau).map((s) => ({ zijde: s.zijde, mm: ts - (s.zijde === "links" || s.zijde === "rechts" ? sp.lengte : sp.breedte) }));
      }
  return [];
}
