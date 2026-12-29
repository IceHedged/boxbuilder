// Onderhoud 0.9.9, stap F2: het contract van een vorm (een basis met een eigen opbouw: src/boxbuilder/vormen/<naam>/). De
// gedeelde code roept een vorm alleen via het register aan (vormen.ts, vormen-regels.ts, vormen-handleiding.ts). Elke
// aansluiting is optioneel: ontbreekt zij, dan doet de gedeelde code wat zij voor een doos zonder vorm doet. Alleen typen.
// De lagen en de reden ervan: docs/0.9.9/aansluitingen.md.
import type { BasisRegel } from "../modulair/basis";
import type { Stand } from "../stand";
import type { TemplateResultaat } from "../templates/type";

/** Wat een vorm in een resultaat zet: een veld van het plan (`TemplateResultaat.modulair`). */
export type MetPlan = Pick<TemplateResultaat, "modulair">;

/** De lichte laag (`vormen/<naam>/index.ts`): geen import van de regels, zodat elk bestand van de kern haar mag lezen. */
export interface Vorm {
  /** De waarde van `rompen` in de tabel BASIS die bij deze vorm hoort. */
  rompen?: BasisRegel["rompen"];
  /** Heeft dit resultaat deze vorm? */
  inResultaat?(r: MetPlan): boolean;
  /** H8: de open stand in "Klaar" en op het voorblad, uit de stand van altijd (`standBij(r, 1)`). */
  openStand?(r: Pick<TemplateResultaat, "lades">, stand: Stand): Stand;
}
