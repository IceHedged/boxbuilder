// Bouwvolgorde (H5), "meet na" (H5, A10) en stuklijst (H9.2). Zuivere functies; alle maten in mm.
import type { Maten, Rechthoek } from "./maten";
import type { LaagId, PapierResultaat } from "./papier";

export type StapNummer = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** Wat de tekening van een stap laat zien. */
export type Tafereel =
  | "karton-plat" // 1: losse kartondelen van de onderbak
  | "karkas" // 2, 4: gelijmde onderbak
  | "linnen" // 3: onderbak met linnen in de binnenhoeken
  | "bekleed" // 5: beklede onderbak + hoekuitsnede
  | "binnenbodem" // 6
  | "kraag" // 7
  | "deksel" // 8: deksel boven de bak + doorsnede
  | "dicht"; // 9: gesloten doos

/** H5, A10: maat die pas na meten bekend is: verwachte maat + formule in één regel. */
export interface MeetNa {
  deel: "D" | "E" | "F" | "G" | "H";
  /** Sleutel van de formule in de taalbestanden (meetna.D …). */
  formule: string;
  /** Getallen voor de formule. */
  waarden: Record<string, number>;
  verwacht: Rechthoek;
  aantal: number;
}

export interface Stap {
  nummer: StapNummer;
  tafereel: Tafereel;
  /** Sleutels in de taalbestanden: stap.n.kop (max. 5 woorden) en stap.n.uitleg (één regel). */
  kop: string;
  uitleg: string;
  meetNa: MeetNa[];
}

/** Methode van de buitenbekleding van de bak, voor de uitleg van stap 5. */
export function bouwStappen(maten: Maten, methodeBak: "kruis" | "band" | null = "kruis"): Stap[] {
  const { D, E, F, G, H } = maten.delen;
  const { t } = maten.instellingen;
  const p = maten.p;
  const sp = (n: StapNummer, tafereel: Tafereel, uitleg = `stap.${n}.uitleg`, meetNa: MeetNa[] = []): Stap => ({
    nummer: n,
    tafereel,
    kop: `stap.${n}.kop`,
    uitleg,
    meetNa,
  });
  return [
    // H5: 1. karton snijden, alleen onderbak; kraag en deksel pas na meten op het werkstuk.
    sp(1, "karton-plat"),
    sp(2, "karkas"),
    // H5: 3. linnen 15 breed in de binnenhoeken.
    sp(3, "linnen"),
    sp(4, "karkas"),
    // H5: 5. buitenbekleding. Band + 2 stroken: S1 eerst, dan de band, dan S2 (H3: flap onder de naad).
    sp(5, "bekleed", methodeBak === "band" ? "stap.5.uitlegBand" : "stap.5.uitleg"),
    sp(6, "binnenbodem", maten.binnenbodem.soort === "karton" ? "stap.6.uitleg" : "stap.6.uitlegPapier"),
    // H5: 7. kraag meten, snijden, bekleden, inlijmen. H4: D = Lb − 0,5; E = Wb − 2k − sk; hoogte Hi + u − db.
    sp(7, "kraag", "stap.7.uitleg", [
      { deel: "D", formule: "meetna.D", waarden: { hoogte: D.breedte }, verwacht: { lengte: D.lengte, breedte: D.breedte }, aantal: 2 },
      { deel: "E", formule: "meetna.E", waarden: { k: maten.k, sk: maten.instellingen.sk }, verwacht: { lengte: E.lengte, breedte: E.breedte }, aantal: 2 },
    ]),
    // H5: 8. deksel meten op de kraag. H4: F = gemeten kraag + s + 4p.
    sp(8, "deksel", "stap.8.uitleg", [
      { deel: "F", formule: "meetna.F", waarden: { plus: maten.s + 4 * p }, verwacht: { lengte: F.lengte, breedte: F.breedte }, aantal: 1 },
      { deel: "G", formule: "meetna.G", waarden: { tt: 2 * t, hd: maten.hd }, verwacht: { lengte: G.lengte, breedte: G.breedte }, aantal: 2 },
      { deel: "H", formule: "meetna.H", waarden: { hd: maten.hd }, verwacht: { lengte: H.lengte, breedte: H.breedte }, aantal: 2 },
    ]),
    // H5: 9. 24 u drogen onder licht gewicht; pas daarna sluiten.
    sp(9, "dicht"),
  ];
}

export interface StuklijstKarton {
  code: string;
  aantal: number;
  maat: Rechthoek;
  meetNa: boolean;
}

export interface Stuklijst {
  karton: StuklijstKarton[];
  /** Totaal kartonoppervlak in mm² (om te weten hoeveel grijsbord nodig is). */
  kartonOppervlak: number;
  papier: {
    soort: string;
    kleur: string;
    lagen: LaagId[];
    delen: { label: string; naam: string; laag: LaagId; maat: Rechthoek }[];
    /** Vellen van de gebruiker die gebruikt worden, of de minimale velmaat zonder velmaat. */
    vellen: Rechthoek[];
    minimaleVelmaat?: Rechthoek;
  }[];
  /** H5: linnen 15 breed in de vier binnenhoeken van de onderbak. */
  linnen: { breedte: number; lengte: number };
}

// H5: linnen 15 breed.
export const LINNEN_BREEDTE = 15;

/** H9.2: stuklijst: karton per onderdeel, papier per soort, linnen in mm. */
export function maakStuklijst(maten: Maten, papier: PapierResultaat[]): Stuklijst {
  const karton: StuklijstKarton[] = Object.values(maten.delen).map((d) => ({
    code: d.code,
    aantal: d.aantal,
    maat: { lengte: d.lengte, breedte: d.breedte },
    meetNa: d.meetNa,
  }));
  if (maten.binnenbodem.plaat) {
    const pl = maten.binnenbodem.plaat;
    karton.push({ code: "binnenbodem", aantal: 1, maat: { lengte: pl.lengte, breedte: pl.breedte }, meetNa: false });
  }
  const kartonOppervlak = karton.reduce((s, k) => s + k.aantal * k.maat.lengte * k.maat.breedte, 0);
  const hoogte = maten.delen.B.breedte - maten.instellingen.t; // binnenhoogte van de onderbak
  return {
    karton,
    kartonOppervlak,
    papier: papier.map((r) => ({
      soort: r.papier.naam,
      kleur: r.papier.kleur,
      lagen: r.keuzes.map((k) => k.laag),
      delen: r.keuzes.flatMap((k) =>
        k.optie.delen.map((d) => ({ label: d.label ?? d.naam, naam: d.naam, laag: d.laag, maat: { lengte: d.b, breedte: d.h } })),
      ),
      vellen: r.vellen.map((v) => ({ lengte: v.vel.breedte, breedte: v.vel.hoogte })),
      ...(r.minimaleVelmaat ? { minimaleVelmaat: { lengte: r.minimaleVelmaat.breedte, breedte: r.minimaleVelmaat.hoogte } } : {}),
    })),
    linnen: { breedte: LINNEN_BREEDTE, lengte: 4 * hoogte },
  };
}
