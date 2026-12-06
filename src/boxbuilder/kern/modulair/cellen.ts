// H27.3 (MR1, MR2, MR12, MR13, MR17, MR18), bouwplan 0.8.5 MK1: de netto ruimte per cel. Een ruimte (de doos of een
// losse bak) → per vak de niveaus met hun vloer, hun netto maat, de steunen en de losse bak die erin past (MR4, MR16).
// Zuivere functies, geen DOM; intern exact, afronden alleen waar H27 het zegt (H1.1).
import { bouwBak } from "../bouwstenen/bak";
import type { Rechthoek } from "../bouwstenen/karton";
import { schotDikte, schotHoogte } from "../bouwstenen/schotten";
import { vakMaten, vakRechthoeken, type VakMaten } from "../bouwstenen/vakindeling";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../ontwerp";
import { rondKarton } from "../afronden";
import { maakPad, niveausVan, SEGMENT_DOOS, STANDAARD_MODULAIR, type DragerSoort, type DragerZijden, type LosseBak, type Modulair, type Niveau, type Ruimte, type Stap } from "./boom";
import { losseBakMaten, type CelNetto, type LosseBakMaten } from "./losse-bak";
import { DEK_PAS, pasregels, STANDAARD_PASREGELS, type Pasregels } from "./pasregels";
import { steunenVan, type DragerInvoer, type Steun } from "./steun";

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
  drager?: DragerZijden;
  /** DR1 (bouwplan 0.8.6): de soort van de drager van dit niveau (niveau 1: geen). */
  dragerSoort?: DragerSoort;
  /**
   * DR3: hangt boven deze cel een richel (de drager van het niveau erboven), dan blijft een module onder de richel: de
   * hoogte van de cel voor een module is de onderkant van de richel − de vloer. Zonder richel: de netto hoogte.
   */
  moduleHoogte?: number;
  /**
   * DR3, DK8, V38 (bouwplan 0.8.6): hangen boven deze cel richels, dan staat een losse bak tussen de richels (hij gaat
   * recht omhoog uit zijn cel): de cel voor de bak is aan elke richelzijde ts smaller, zoals onder steunen. De volle maat
   * (`netto`) blijft voor wat horizontaal schuift (een lade, LC3). Zonder richels: geen.
   */
  bakRuimte?: { lengte: number; breedte: number; x: number; y: number };
  /**
   * DR6, DK3, DK5 (bouwplan 0.8.6): de bovenkant (karton) van de drager boven deze cel, vanaf haar vloer: van het niveau
   * erboven of de deksteunen van het bovenste niveau. Zo hoog wordt een dragend schot. Zonder drager erboven: geen.
   */
  draagTop?: number;
  /** DK1, DK3 (bouwplan 0.8.6): op deze cel ligt een dek: een tussenbodem, of een dek op het bovenste niveau. */
  dek?: { tussen: boolean; basis: number; top: number };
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
export const dragerVan = (n: Niveau): DragerZijden => (n.module?.schuif ? "lang" : (n.drager ?? "kort"));

/** H27, DR1 (MD17): de soort van de drager van een niveau; ontbreekt = "steun" (G11). */
export const dragerSoortVan = (n: Niveau): DragerSoort => n.dragerSoort ?? "steun";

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
    const N = niveaus.length;
    // DK1: een dek op een niveau onder het bovenste is een tussenbodem; op het bovenste niveau een dek met deksteunen
    const tussen = (k: number) => k < N - 1 && !!niveaus[k]!.dek;
    // MR17, DR1, DK3, DK4: van onder naar boven. De drager van niveau j staat op de hoogste vloerplaat onder hem (de
    // bodem, of de tussenbodem op niveau f − 1); zijn bovenkant (karton) = de hoogten van de niveaus f … j − 1 − p, en
    // − (t + 2p) als er een tussenbodem op ligt (DK3); naar beneden op 0,5. De vloer = de bovenkant + p (+ de beklede
    // tussenbodem). Zonder tussenbodem is dit MR2: de niveaus eronder − p.
    const vloer: number[] = [0];
    const dragers: (DragerInvoer | undefined)[] = [undefined];
    const vanaf = (j: number) => {
      let f = 0;
      for (let k = 0; k <= j - 2; k++) if (tussen(k)) f = k + 1;
      return f;
    };
    for (let j = 1; j <= N; j++) {
      const f = vanaf(j);
      const basis = vloer[f]!;
      if (j < N) {
        const som = hoogten.slice(f, j).reduce((s, x) => s + (x.hoogte ?? 0), 0);
        const top = rondKarton(som - p - (tussen(j - 1) ? ts : 0), "in");
        dragers.push({ zijden: dragerVan(niveaus[j]!), soort: dragerSoortVan(niveaus[j]!), top, basis, vanaf: f });
        vloer.push(basis + top + p + (tussen(j - 1) ? ts : 0));
      } else {
        // DK2, DK5, MS6: de deksteunen van het bovenste niveau; de bovenkant van het beklede dek 0,5 onder de wandrand
        const dek = niveaus[N - 1]!.dek;
        if (!dek) break;
        const top = rondKarton(Hr - basis - DEK_PAS.onderRand - ts - p, "in");
        dragers.push({ zijden: dek.drager ?? "kort", soort: dek.dragerSoort ?? "steun", top, basis, vanaf: f });
      }
    }
    const steunen = steunenVan(v.b, v.h, dragers, t, p);
    const uit = niveaus.map((bron, i): NiveauMaat => {
      // MR1: de vakmaat min de steunen van de niveaus erboven; DR3: een richel maakt geen cel smaller; DK4: een steun op
      // een tussenbodem boven deze cel ook niet
      const n = (zijde: Steun["zijde"]) => steunen.filter((s) => s.zijde === zijde && s.niveau > i && s.vanaf <= i && !s.richel).length;
      // DR3, DK8: de richels van het niveau (of het dek) erboven: een module in deze cel blijft eronder
      const richel = steunen.find((s) => s.niveau === i + 1 && s.richel);
      const boven = dragers[i + 1];
      // DK3, DK8: onder een dek eindigt de cel aan de onderkant van het beklede dek (de bovenkant van de drager + p)
      const dekOp = !!bron.dek && (i < N - 1 || !!boven);
      const plafond = i < N - 1 ? vloer[i + 1]! - (tussen(i) ? ts : 0) : Hr;
      const onderDek = boven ? boven.basis + boven.top + p : plafond;
      const moduleTop = richel ? richel.basis + richel.voet : i === N - 1 && dekOp ? onderDek : undefined;
      // DR3, DK8, V38: de richels direct boven deze cel (een richel hangt alleen in de cel eronder, DR2)
      const r = (zijde: Steun["zijde"]) => steunen.filter((s) => s.zijde === zijde && s.niveau === i + 1 && s.richel).length;
      const lengte = v.b - (n("links") + n("rechts")) * ts;
      const breedte = v.h - (n("achter") + n("voor")) * ts;
      const x = v.x + n("links") * ts;
      const y = v.y + n("achter") * ts;
      const bakRuimte = richel ? { lengte: lengte - (r("links") + r("rechts")) * ts, breedte: breedte - (r("achter") + r("voor")) * ts, x: x + r("links") * ts, y: y + r("achter") * ts } : undefined;
      return {
        niveau: i,
        ...(hoogten[i]!.hoogte !== undefined ? { hoogte: hoogten[i]!.hoogte! } : {}),
        vastgezet: hoogten[i]!.vastgezet,
        vloer: vloer[i]!,
        netto: { lengte, breedte, hoogte: plafond - vloer[i]! },
        x,
        y,
        ...(i > 0 ? { drager: dragerVan(bron), ...(bron.dragerSoort ? { dragerSoort: bron.dragerSoort } : {}) } : {}),
        ...(moduleTop !== undefined ? { moduleHoogte: moduleTop - vloer[i]! } : {}),
        ...(bakRuimte ? { bakRuimte } : {}),
        ...(boven ? { draagTop: boven.basis + boven.top - vloer[i]! } : {}),
        ...(dekOp && boven ? { dek: { tussen: i < N - 1, basis: boven.basis, top: boven.top } } : {}),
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
  /**
   * MR27, DR6, MD13 (bouwplan 0.8.6): de eigen ruimte van de cel: de vakindeling op haar vloer, met de netto maat en de
   * hoogte van de cel. `dragend`: de schotten dragen het niveau (of het dek) erboven (DR6); hun hoogte `hs` is dan de
   * hoogte van de steun (DR1), anders de gewone schothoogte van H11.2.
   */
  eigen?: { ruimte: RuimteMaten; dragend: boolean; hs: number };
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
        // MR27, DR6 (MD13, DR10): een cel met een eigen ruimte heeft zelf geen module
        if (n.bron.ruimte) {
          const boven = v.niveaus[n.niveau + 1];
          // DR6: de schotten dragen het niveau erboven, of het dek op deze cel (bovenste niveau, deksteunen van de soort vakken)
          const dragend = boven ? boven.bron.dragerSoort === "vakken" : n.bron.dek?.dragerSoort === "vakken" && n.draagTop !== undefined;
          // DR1, DR6: de bovenkant van een dragend schot = de bovenkant van de steun (al op 0,5; "overig" haalt alleen de
          // rekenruis weg); MR27, H11.2: anders de netto hoogte van de cel − 1, naar beneden (hs = Hi − p − 1)
          const hs = dragend ? rondKarton(n.draagTop!, "overig") : schotHoogte(n.netto.hoogte + p, p);
          return { ...cel, eigen: { ruimte: ruimteMaten(n.bron.ruimte, { lengte: n.netto.lengte, breedte: n.netto.breedte }, n.netto.hoogte, t, p, pas, stappen), dragend, hs } };
        }
        const bron = n.bron.module;
        if (!bron) return cel;
        // MR19: een schuifbak schuift langs de lange zijden van zijn vak, over de steunen (MR13)
        // DR3: onder een richel is de cel voor de bak zo hoog als de onderkant van de richel
        // DR3, DK8, V38: onder richels staat de bak tussen de richels
        const vlak = n.bakRuimte ?? { lengte: n.netto.lengte, breedte: n.netto.breedte, x: n.x, y: n.y };
        const m = losseBakMaten({ lengte: vlak.lengte, breedte: vlak.breedte, hoogte: n.moduleHoogte ?? n.netto.hoogte }, bron, t, p, pas, v.b < v.h - 1e-9 ? "breedte" : "lengte");
        // MR16: de ruimte van een bak: netto Li − 2p × Wi − 2p, Hr = Hi − p
        return { ...cel, bak: { bron, maten: m, x: vlak.x + m.speling.lengte, y: vlak.y + m.speling.breedte, ruimte: ruimteMaten(bron.ruimte, m.bak.netto, m.Hi - p, t, p, pas, stappen) } };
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
  return [r, ...r.vakken.flatMap((v) => v.niveaus.flatMap((n) => (n.bak ? alleRuimteMaten(n.bak.ruimte) : n.eigen ? alleRuimteMaten(n.eigen.ruimte) : [])))];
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
