// H27, 27.35 (0.9.12, hoofdstuk 8 van het plan; FA10, BO3): de voorbeelden met een eigen opbouw. Alleen gegevens: elk
// voorbeeld maakt een ontwerp uit het kale voorbeeld van de vorm. Nieuwe voorbeelden werken met boren (BO3). Zij staan
// buiten de basislijn van de meetlat tot de gebruiker ze goedkeurt (FA11).
import type { Sleutel } from "../../../i18n";
import { voorbeeldRomp } from "../../kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../kern/ontwerp";
import { metOpbouw, STANDAARD_OPBOUW, type Opbouw } from "./opbouw";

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

/** De standaardboom met een vaste middenbak (KL1, ZO3). */
function metMiddenbak(): Opbouw {
  const ob = structuredClone(STANDAARD_OPBOUW) as Opbouw;
  ob.knopen.r1 = { plaats: { op: "midden" }, koppeling: { soort: "vast" } };
  return ob;
}

/** Hoofdstuk 8: doos 6: een doos van 300 × 150 × 60 met een middenbak (56 lang) en twee zwenkbakken van 60 hoog. */
export const doos6 = (): Ontwerp => metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak());

export const VOORBEELDEN_OPBOUW: VoorbeeldOpbouw[] = [{ id: "doos6", naam: "opbouw.voorbeeld.doos6", ontwerp: doos6 }];
