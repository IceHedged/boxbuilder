// Onderhoud 0.9.9, H2 en H3: het register van de vormen, de laag van de regels. Het leest de regels van elke vorm; alleen
// bestanden die de regels zelf niet inlezen, mogen dit register gebruiken (geen nieuwe kring, ST6). Geen DOM.
import { ZWENK_REGELS } from "../../vormen/zwenk/aansluiting";
import type { Ontwerp } from "../ontwerp";
import type { MetPlan, VormRegels } from "./vorm";
import { GEEN_VORM, vormVan, vormVanOntwerp } from "./vormen";

export const VORM_REGELS: readonly VormRegels[] = [ZWENK_REGELS];

const GEEN: VormRegels = { vorm: GEEN_VORM };
/** De regels van de vorm van een resultaat, of de lege. */
export const regelsVan = (r: MetPlan): VormRegels => VORM_REGELS.find((x) => x.vorm === vormVan(r)) ?? GEEN;
/** De regels van de vorm van een ontwerp, of de lege. */
export const regelsVanOntwerp = (o: Pick<Ontwerp, "modulair">): VormRegels => VORM_REGELS.find((x) => x.vorm === vormVanOntwerp(o)) ?? GEEN;
