// H27.6 (MS1–MS4), bouwplan 0.8.5 MK9: de pasregels van de modulaire doos. Alle pasregels gelden na het bekleden.
import type { Ontwerp } from "../ontwerp";

export interface Pasregels {
  /** MS1: losse bak in zijn cel, per zijde. */
  losseBak: number;
  /** MS2: schuifbak, per zijde dwars op de schuifrichting. */
  schuifbak: number;
  /** MS3: de bovenrand van een bak onder de bovenkant van zijn cel. */
  bovenrand: number;
}

/** H27, MS1–MS3 (besluit B4): de standaard. */
export const STANDAARD_PASREGELS: Pasregels = { losseBak: 1.0, schuifbak: 1.0, bovenrand: 1.0 };

/**
 * H27, MS5–MS7 (bouwplan 0.8.6, besluit B4 en de voorstellen V14, V15): de pasregels van een dek. MS5: dekseltje, klep
 * en deurtje per zijde 1,0; MS6: de bovenkant van een dek 0,5 onder de bovenrand van de wand; MS7: vast dek per zijde 0,5.
 */
export const DEK_PAS = { dekseltje: 1.0, onderRand: 0.5, vast: 0.5 } as const;

/** H27, MS4: de pasregels van een ontwerp (uit het materiaalprofiel); een bestand zonder deze waarden: de standaard. */
export function pasregels(o: Pick<Ontwerp, "instellingen">): Pasregels {
  const eigen = o.instellingen.pas ?? {};
  return { ...STANDAARD_PASREGELS, ...Object.fromEntries(Object.entries(eigen).filter(([, w]) => typeof w === "number")) };
}

/** MS4: gelijk aan de standaard? Dan staat er niets in het bestand. */
export const isStandaardPas = (x: Pasregels): boolean => PASVELDEN.every((k) => x[k] === STANDAARD_PASREGELS[k]);

/** MS4: de velden van de groep Pasregels in het materiaalprofiel, in deze volgorde. */
export const PASVELDEN = ["losseBak", "schuifbak", "bovenrand"] as const;
