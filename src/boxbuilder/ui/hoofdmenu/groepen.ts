// Bouwplan 0.8.4, BB-B7, HM2: twee groepen templates in het hoofdmenu (sleutel = template, of template-preset).
import { KAARTEN } from "../../kern/templates";

export const sleutelVan = (k: { template: string; preset?: string }): string => (k.preset ? `${k.template}-${k.preset}` : k.template);

export interface Groep {
  id: "dozen" | "kasten";
  naam: "hoofdmenu.groep.dozen" | "hoofdmenu.groep.kasten";
  kaarten: string[];
}

const KASTEN = ["o3", "o4", "o5", "d2", "d6", "bakkentoren", "bakkentoren-d5"];

/** BB-B7: Dozen (12) en Kasten en lades (7), elk in de volgorde van KAARTEN (Kasten: zoals in het plan). */
export const GROEPEN: readonly Groep[] = [
  { id: "dozen", naam: "hoofdmenu.groep.dozen", kaarten: KAARTEN.map(sleutelVan).filter((s) => !KASTEN.includes(s)) },
  { id: "kasten", naam: "hoofdmenu.groep.kasten", kaarten: KASTEN },
];

export const kaartVan = (sleutel: string) => KAARTEN.find((k) => sleutelVan(k) === sleutel);
