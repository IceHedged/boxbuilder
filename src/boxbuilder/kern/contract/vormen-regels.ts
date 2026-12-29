// Onderhoud 0.9.9, H2 en H3: het register van de vormen, de laag van de regels. Het leest de regels van elke vorm; alleen
// bestanden die de regels zelf niet inlezen, mogen dit register gebruiken (geen nieuwe kring, ST6). Geen DOM.
import { LADETOREN_REGELS } from "../../vormen/ladetoren/aansluiting";
import { TOREN_REGELS } from "../../vormen/toren/aansluiting";
import { ZWENK_REGELS } from "../../vormen/zwenk/aansluiting";
import type { Ontwerp } from "../ontwerp";
import type { Blok3D } from "../ruimte";
import type { Stand } from "../stand";
import type { TemplateResultaat } from "../templates/type";
import type { MetPlan, VormRegels } from "./vorm";
import { GEEN_VORM, vormVan, vormVanOntwerp } from "./vormen";

export const VORM_REGELS: readonly VormRegels[] = [TOREN_REGELS, LADETOREN_REGELS, ZWENK_REGELS];

const GEEN: VormRegels = { vorm: GEEN_VORM };
/** De regels van de vorm van een resultaat, of de lege. */
export const regelsVan = (r: MetPlan): VormRegels => VORM_REGELS.find((x) => x.vorm === vormVan(r)) ?? GEEN;
/** De regels van de vorm van een ontwerp, of de lege. */
export const regelsVanOntwerp = (o: Pick<Ontwerp, "modulair">): VormRegels => VORM_REGELS.find((x) => x.vorm === vormVanOntwerp(o)) ?? GEEN;
/** H6, V577, V619: de koppen van de splitpennen van een resultaat (leeg bij een doos zonder). */
export const koppenVan = (r: Pick<TemplateResultaat, "modulair" | "blokken">): Blok3D[] => regelsVan(r).koppen?.(r) ?? [];
/** De groep van die koppen in 3D. */
export { GROEP_SPLITPEN } from "../../vormen/zwenk/regels";
/** H4, V837: de stand van de schuif Alles in 3D, zoals de vorm haar toont; een doos zonder vorm: de stand zelf. */
export const inBeeld = (r: TemplateResultaat, s: Stand, uitElkaar: boolean): Stand => regelsVan(r).inBeeld?.(r, s, uitElkaar) ?? s;
