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

/** H27, MS4: de pasregels van een ontwerp (uit het materiaalprofiel); een bestand zonder deze waarden: de standaard. */
export function pasregels(o: Pick<Ontwerp, "instellingen">): Pasregels {
  const eigen = (o.instellingen as { pas?: Partial<Pasregels> }).pas ?? {};
  return { ...STANDAARD_PASREGELS, ...Object.fromEntries(Object.entries(eigen).filter(([, w]) => typeof w === "number")) };
}
