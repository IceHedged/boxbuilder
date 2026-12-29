// Onderhoud 0.9.9, stap F2 en F3: het register van de vormen, de lichte laag. Het leest de index van elke vorm. Geen DOM.
import { BASIS } from "../modulair/basis";
import { STANDAARD_MODULAIR } from "../modulair/boom";
import type { Ontwerp } from "../ontwerp";
import { LADETOREN_VORM } from "../../vormen/ladetoren";
import { TOREN_VORM } from "../../vormen/toren";
import { ZWENKDOOS } from "../../vormen/zwenk";
import type { MetPlan, Vorm } from "./vorm";

/** ZN2: de groep van de blokken van een arm (3D tekent haar schuin; het papier gaat er rondom). */
export { GROEP_ARM } from "../../vormen/zwenk";

/** De vormen, in de volgorde van de kaarten. */
export const VORMEN: readonly Vorm[] = [TOREN_VORM, LADETOREN_VORM, ZWENKDOOS];

/** Een doos zonder vorm: geen enkele aansluiting. */
export const GEEN_VORM: Vorm = {};

/** F3: de vorm van een resultaat, of de lege vorm. */
export const vormVan = (r: MetPlan): Vorm => VORMEN.find((v) => v.inResultaat?.(r)) ?? GEEN_VORM;

/** De vorm van een ontwerp (uit de tabel BASIS), of de lege vorm. */
export const vormVanOntwerp = (o: Pick<Ontwerp, "modulair">): Vorm => {
  const { rompen } = BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis];
  return VORMEN.find((v) => v.rompen === rompen) ?? GEEN_VORM;
};
