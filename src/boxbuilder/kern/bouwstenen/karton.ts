// Gedeelde typen en hulpfuncties van de bouwstenen (H11). Geen DOM, geen bijwerkingen.
import { rondKarton, type Afronding } from "../afronden";
import type { Vorm } from "./vorm";

export interface Rechthoek {
  lengte: number;
  breedte: number;
}

export interface Blok extends Rechthoek {
  hoogte: number;
}

/** Een kartondeel zonder code. Bij wanden en platen is "breedte" de hoogte. */
export interface Karton extends Rechthoek {
  aantal: number;
  /** Maat vóór afronden (H1.1). */
  exact: Rechthoek;
  afronding: Afronding;
  /** H5, A10: maat pas bekend na meten op het werkstuk. */
  meetNa: boolean;
}

/** Een kartondeel van een bouwsteen, met code (A, B, K1, P2 …). */
export interface Plaat extends Karton {
  code: string;
  /** H19.1: polygoon (gedeelde plaat); zonder vorm een rechthoek lengte × breedte. */
  vorm?: Punt2[];
  /** H28, MG5, MG9 (vanaf 0.8.5, MM5): inkepingen in het bord (voor een magneet); de kartonindeling verandert niet. */
  inkepingen?: Inkeping[];
  /**
   * H30, OP1, MD14 (vanaf 0.8.6): gaten door de plaat, binnen de omtrek. De kartonindeling rekent met de omvattende
   * rechthoek (OP4); zonder `gaten` is de plaat zoals vóór 0.8.6 (G1, G2).
   */
  gaten?: Gat[];
  /**
   * H30, OP1, OP5 (vanaf 0.8.6): de omvattende rechthoek van elke uitsparing aan de rand (plaatsmaten en maat). De vorm
   * zelf staat in `vorm` (MD14: een uitsparing staat in Plaat.vorm); dit veld noemt alleen waar zij ligt.
   */
  uitsparingen?: Gat[];
  /**
   * V997 (0.9.7, stap H; STOP 3, vraag 6; O-097-77; H18.4, M6): de halve inkeping van een kruisschot, per exemplaar (KS1 van
   * boven, KS2 van onder): een snijlijn op het kartonvel en in het snijoverzicht. De maat van de plaat en de indeling blijven.
   */
  sleuven?: Record<string, Gat[]>;
  /**
   * HS9, V108 (bouwplan 0.8.7): een eigen naamsleutel voor dit deel (i18n), als de code alleen niet genoeg zegt: LV is
   * "Achterkant lade" als het front met de halve maan een eigen code heeft (LH). Zonder: de naam van de code.
   */
  naam?: string;
  /**
   * H27.23, DI4 (bouwplan 0.9, 0.9.2): de eigen dikte van dit deel (een module of drager met een eigen dikte). Zonder:
   * t van het ontwerp; de stuklijst neemt haar over (`Stukregel.dikte`, E6).
   */
  dikte?: number;
}

/**
 * H30, MD14: een gat (of de omvattende rechthoek van een uitsparing): de hoek linksonder en de maat, op de kant waar
 * gesneden wordt. x langs de lengte vanaf de linkerrand, y langs de breedte (de hoogte van een wand) vanaf de onderrand.
 */
export interface Gat {
  x: number;
  y: number;
  l: number;
  b: number;
  /**
   * DT4, N54 (bouwplan 0.8.6, stap J): het gat van een deurtje: aan de scharnierzijde (x klein = links, zoals van
   * buiten gezien) heeft het papier geen flap; het linnen ligt daar (OP6: "papier insnijden"). H27.25, VL1: ook onder of
   * boven (de valklep; y klein = onder).
   */
  zonderFlap?: "links" | "rechts" | "onder" | "boven";
  /**
   * H27.27, VV1, VV5 (0.9.4, V377): de vorm van een vrij gat; x, y, l en b blijven de omvattende rechthoek (OP5).
   * Ontbreekt = een rechthoek (OP4, G22).
   */
  vorm?: Vorm;
  /** VV2: de echte snijlijn (punten op de plaat, in de coördinaten van x en y); ontbreekt = de rechthoek. */
  omtrek?: [number, number][];
}

/**
 * H28, MG5, MG9: een inkeping die niet door de plaat gaat. x en y = het midden, op de kant waar gesneden wordt:
 * x langs de lengte vanaf de linkerrand, y langs de breedte vanaf de onderrand (voorwand) of de vrije rand (voorklep).
 */
export interface Inkeping {
  x: number;
  y: number;
  l: number;
  b: number;
  diepte: number;
  /** MG4: een schijf: l = b = de doorsnee van de inkeping. */
  rond?: boolean;
  /** Alleen dit exemplaar van de plaat (blok-id, bijv. "B2"); ontbreekt = elk exemplaar. */
  blok?: string;
  /** MG22 (bouwplan 0.8.7): alleen het exemplaar met dit volgnummer (vanaf 0) van de plaat; ontbreekt = elk exemplaar. */
  exemplaar?: number;
}

/** H1.1: intern exact, afronden op één plaats (hier) naar 0,5. */
export function karton(
  lengte: number,
  breedte: number,
  afronding: Afronding,
  aantal: number,
  meetNa = false,
): Karton {
  return {
    aantal,
    lengte: rondKarton(lengte, afronding),
    breedte: rondKarton(breedte, afronding),
    exact: { lengte, breedte },
    afronding,
    meetNa,
  };
}

export function plaat(code: string, lengte: number, breedte: number, afronding: Afronding, aantal = 1, meetNa = false): Plaat {
  return { code, ...karton(lengte, breedte, afronding, aantal, meetNa) };
}

/** H19.1: punt van een polygoonplaat, in de assen van de plaat (x langs de lengte, y langs de breedte). */
export type Punt2 = [number, number];

/** H19.1: naam van een vorm voor de stuklijst. */
export function vormNaam(vorm?: Punt2[]): "rechthoek" | "driehoek" | "vierhoek" | "veelhoek" {
  if (!vorm) return "rechthoek";
  return vorm.length === 3 ? "driehoek" : vorm.length === 4 ? "vierhoek" : "veelhoek";
}

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/**
 * H19.1: een gedeelde plaat als polygoon. Lengte × breedte is de omvattende rechthoek (afgerond, H1.1);
 * de vorm begint in de oorsprong (exact, intern). Een rechthoek blijft een gewone plaat zonder vorm.
 */
export function polygoonPlaat(code: string, punten: Punt2[], afronding: Afronding, aantal = 1): Plaat {
  const xs = punten.map((p) => p[0]);
  const ys = punten.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const vorm = punten.map(([x, y]) => [r6(x - x0), r6(y - y0)] as Punt2);
  return { code, ...karton(r6(Math.max(...xs) - x0), r6(Math.max(...ys) - y0), afronding, aantal), vorm };
}
