// H27, 27.35 OB8, MO5, FA2 (0.9.12, fase E): de romp onder de doos in het geheel: een ladevak of een ladekast op negatieve
// y, met haar bovenkant tegen de bodem van de doos. Zij staat vast en heeft geen armen; de doos is erop gelijmd
// (koppeling vast op de hele rand, bouwplan.ts). Dit bestand hoort bij de laag van de regels. Zuivere functies, geen DOM.
import { plaatsRomp, type GeplaatsteRomp, type LadetorenRomp, type PlaatsOpties } from "../../../kern/modulair/romp-plaats";
import type { Ontwerp } from "../../../kern/ontwerp";
import type { TemplateResultaat } from "../../../kern/templates/type";
import { opbouwVan } from "../opbouw";
import type { RompMaat } from "../zones";

/** OB8: de romp onder de doos in het plan: haar naam, haar voorvoegsel, haar plaats en haar beklede hoogte. */
export interface OnderPlan extends LadetorenRomp {
  hoogte: number;
}

/**
 * OB8, VG1: de romp onder de doos op haar plaats, of undefined (geen). `rompen`: alle rompen van het ontwerp; `letter`:
 * de letter achter haar codes (FA3: ZO of ZP); `opties`: de fase van de inhoud (haar lades openen met die van de doos, na de
 * laatste klep).
 */
export function bouwOnder(o: Ontwerp, rompen: readonly { romp: string; voor: string; ontwerp: Ontwerp }[], maten: ReadonlyMap<string, RompMaat>, soort: number, letter: string, opties: PlaatsOpties, bereken: (o: Ontwerp, romp?: string) => TemplateResultaat): { info: OnderPlan; g: GeplaatsteRomp } | undefined {
  const naam = opbouwVan(o).onder;
  const x = rompen.find((y) => y.romp === naam);
  const maat = naam !== undefined ? maten.get(naam) : undefined;
  if (!x || !maat) return undefined;
  const info: OnderPlan = { romp: x.romp, voor: x.voor, scharnier: x.romp, matrix: [1, 0, 0, maat.x, 0, 1, 0, maat.y, 0, 0, 1, 0], soort, hoogte: maat.bak.bekleed.hoogte };
  return { info, g: plaatsRomp(bereken(x.ontwerp, x.romp), info, { punt: [0, 0, 0], as: [0, 0, 1], hoek: 0, volgorde: 1 }, letter, { ...opties, vast: true }) };
}
