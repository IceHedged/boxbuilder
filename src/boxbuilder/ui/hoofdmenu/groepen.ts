// Bouwplan 0.8.4, BB-B7, HM2: twee groepen templates in het hoofdmenu (sleutel = template, of template-preset).
import { KAARTEN } from "../../kern/templates";

export const sleutelVan = (k: { template: string; preset?: string }): string => (k.preset ? `${k.template}-${k.preset}` : k.template);

export interface Groep {
  id: "dozen" | "kasten" | "modulair";
  naam: "hoofdmenu.groep.dozen" | "hoofdmenu.groep.kasten" | "hoofdmenu.groep.modulair";
  kaarten: string[];
}

const KASTEN = ["o3", "o4", "o5", "d2", "d6", "bakkentoren", "bakkentoren-d5"];

/** Bouwplan 0.8.5, MU12: de derde groep: de kaarten van de modulaire doos (H27). */
const isModulair = (k: { template: string }) => k.template === "modulair";

/**
 * BB-B7: Dozen en Kasten en lades (7), elk in de volgorde van KAARTEN (Kasten: zoals in het plan).
 * MU12 (bouwplan 0.8.5): de derde groep Modulair: Lege basisdoos, Naaidoos en Schrijfdoos.
 */
export const GROEPEN: readonly Groep[] = [
  { id: "dozen", naam: "hoofdmenu.groep.dozen", kaarten: KAARTEN.filter((k) => !isModulair(k)).map(sleutelVan).filter((s) => !KASTEN.includes(s)) },
  { id: "kasten", naam: "hoofdmenu.groep.kasten", kaarten: KASTEN },
  { id: "modulair", naam: "hoofdmenu.groep.modulair", kaarten: KAARTEN.filter(isModulair).map(sleutelVan) },
];

export const kaartVan = (sleutel: string) => KAARTEN.find((k) => sleutelVan(k) === sleutel);
