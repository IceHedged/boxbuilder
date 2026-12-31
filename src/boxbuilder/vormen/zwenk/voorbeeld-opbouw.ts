// H27, 27.35 (0.9.12, hoofdstuk 8 van het plan; FA10, BO3): de voorbeelden met een eigen opbouw. Alleen gegevens: elk
// voorbeeld maakt een ontwerp uit het kale voorbeeld van de vorm. Nieuwe voorbeelden werken met boren (BO3). Zij staan
// buiten de basislijn van de meetlat tot de gebruiker ze goedkeurt (FA11).
import type { Sleutel } from "../../../i18n";
import { voorbeeldRomp } from "../../kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../kern/ontwerp";
import { metOpbouw, ROMP_RECHTS, STANDAARD_OPBOUW, type Opbouw } from "./opbouw";

/** FA10: een voorbeeld in de keuzelijst "Voorbeeld" van het venster Opbouw. */
export interface VoorbeeldOpbouw {
  id: string;
  naam: Sleutel;
  ontwerp: () => Ontwerp;
}

/** Het kale voorbeeld van de vorm met andere binnenmaten van de doos, een andere hoogte van de bakken en een opbouw; BO3: boren. */
export function metMaten(maten: { Li: number; Wi: number; Hi: number; hb: number }, opbouw: Opbouw): Ontwerp {
  const kaal = voorbeeldRomp("zwenk");
  const p = kaal.parameters;
  const o: Ontwerp = {
    ...kaal,
    parameters: { ...p, Li: { ...p.Li!, waarde: maten.Li }, Wi: { ...p.Wi!, waarde: maten.Wi }, Hi: { ...p.Hi!, waarde: maten.Hi } },
    modulair: { ...kaal.modulair!, zwenk: { hb: maten.hb, gaten: "boren" } },
  };
  return metOpbouw(o, opbouw);
}

/** De standaardboom met een vaste middenbak (KL1, ZO3); `Li`: haar lengte vastgezet (ZO4; zonder: 56). */
function metMiddenbak(Li?: number): Opbouw {
  const ob = structuredClone(STANDAARD_OPBOUW) as Opbouw;
  ob.knopen.r1 = { plaats: { op: "midden" }, koppeling: { soort: "vast" }, ...(Li !== undefined ? { maten: { Li } } : {}) };
  return ob;
}

/** Hoofdstuk 8: doos 6: een doos van 300 × 150 × 60 met een middenbak (56 lang) en twee zwenkbakken van 60 hoog. */
export const doos6 = (): Ontwerp => metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak());

/** Hoofdstuk 8: doos 2: een doos van 320 × 140 × 70 met een middenbak van 76 lang en twee zwenkbakken van 45 hoog. */
export const doos2 = (): Ontwerp => metMaten({ Li: 320, Wi: 140, Hi: 70, hb: 45 }, metMiddenbak(76));

/**
 * Hoofdstuk 8, KL1–KL3: de doos met uitneembare bak: een doos van 240 × 150 × 60 met een vaste middenbak, links een
 * losse romp op de rand (zonder armen, KL2) en rechts een zwenkbak aan een armstel ketting.
 */
export const uitneembaar = (): Ontwerp =>
  metMaten({ Li: 240, Wi: 150, Hi: 60, hb: 40 }, {
    knopen: {
      r1: { plaats: { op: "midden" }, koppeling: { soort: "vast" } },
      r2: { plaats: { op: "links" }, koppeling: { soort: "los" } },
      [ROMP_RECHTS]: { plaats: { op: "rechts" }, koppeling: { soort: "zwenk", armstel: "a2" } },
    },
    armstellen: { a2: { soort: "ketting" } },
  });

export const VOORBEELDEN_OPBOUW: VoorbeeldOpbouw[] = [
  { id: "doos6", naam: "opbouw.voorbeeld.doos6", ontwerp: doos6 },
  { id: "doos2", naam: "opbouw.voorbeeld.doos2", ontwerp: doos2 },
  { id: "uitneembaar", naam: "opbouw.voorbeeld.uitneembaar", ontwerp: uitneembaar },
];
