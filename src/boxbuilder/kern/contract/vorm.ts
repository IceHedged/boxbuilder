// Onderhoud 0.9.9, stap F2: het contract van een vorm (een basis met een eigen opbouw: src/boxbuilder/vormen/<naam>/). De
// gedeelde code roept een vorm alleen via het register aan (vormen.ts, vormen-regels.ts, vormen-handleiding.ts). Elke
// aansluiting is optioneel: ontbreekt zij, dan doet de gedeelde code wat zij voor een doos zonder vorm doet. Alleen typen.
// De lagen en de reden ervan: docs/0.9.9/aansluitingen.md.
import type { Sleutel } from "../../../i18n";
import type { BasisRegel } from "../modulair/basis";
import type { RompNaam } from "../modulair/romp-bediening";
import type { Ontwerp } from "../ontwerp";
import type { Mat } from "../ruimte";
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
  /** H7: de naam van een romp voor de gebruiker; undefined: de naam van altijd ("Doos"). */
  rompNaam?(o: Pick<Ontwerp, "modulair">, romp: string): RompNaam | undefined;
  /** H7: de sleutel van de naam van meer gelijke rompen samen. */
  gelijkeRompen?: string;
  /** H7: de letters achter de code van een deel in een romp, met de sleutel van de naam ({n} = het tweede deel van het patroon). */
  letters?: readonly (readonly [RegExp, Sleutel])[];
  /** H4, ZN4 (V567): de bakken die ook dicht gebruikt worden: het voorvoegsel van hun blokken en hun lades aan de naad. */
  zwenkendeBakken?(r: MetPlan): readonly { voor: string; naadLades?: string[] }[];
  /** H1, RP1: de namen van de rompen, de eerste eerst (`segment`); ontbreekt: één romp. */
  rompNamen?(o: Ontwerp, segment: string): string[];
  /** H1, ZN1: de eigen Li, Wi en Hi van een romp met andere maten dan de invoer van de doos (een zwenkbak). */
  eigenMaat?(o: Ontwerp, romp: string): { Li: number; Wi: number; Hi: number } | undefined;
  /** H1, V833: per romp haar plaats in het geheel: de matrix van haar eigen assen naar de dichte stand. */
  rompPlaatsen?(r: MetPlan): readonly { romp: string; matrix: Mat }[];
  /** H8: de open stand in "Klaar" en op het voorblad, uit de stand van altijd (`standBij(r, 1)`). */
  openStand?(r: Pick<TemplateResultaat, "lades">, stand: Stand): Stand;
}
