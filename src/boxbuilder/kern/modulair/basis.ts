// 27.31, RP2 (V517; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): elke keuze op de basis is volledig. Eén tabel met
// per basis wat de code van de basis afleidt: de template, het deksel en zijn plaat, of er iets boven de doos ligt, de
// regel van de klepstop, de rug van de kast, de voorklep en de dichte wanden. De tabel is een Record over
// Modulair["basis"]: TypeScript meldt elke basis die ontbreekt. Nergens anders in src/boxbuilder staat een vergelijking
// van de basis met een naam (de test in tests/h27-096-kern.test.ts bewaakt dat): geen stille terugval op de
// Scharnierdoos. Deze wijziging heeft geen nieuwe functie (G22: alle referenties en matrixhashes blijven gelijk).
// Geen DOM, geen invoer van andere modules dan de typen (zo kan elke module van de kern de tabel lezen).
import type { Kant, Modulair } from "./boom";

/** MA2: de basis van een modulaire doos. */
export type Basis = Modulair["basis"];

/** RP2: wat de code per basis afleidt. */
export interface BasisRegel {
  /** MA2, MA3; MG17 (bouwplan 0.8.7): de template die de basisdoos uitrekent. */
  template: "o1" | "o2" | "magneetdoos";
  /**
   * MR15: het deksel van de basisdoos. "keuze": de schakelaar Deksel (`Modulair.deksel`), een los deksel (de basis
   * bak); "vast": het deksel hoort bij de kast (K3), het veld `deksel` bestaat niet.
   */
  deksel: "keuze" | "vast";
  /** SPI1, V385: de plaat van het deksel (zij draagt de acrylspiegel): F (het losse deksel) of K3 (de kast). */
  dekselPlaat: "F" | "K3";
  /** H27.25, KT1, V330, V356: de klepstop van de basis: het scharnier en de vrije hoek (graden); null: geen klepstop. */
  klepstop: { id: string; vrij: number } | null;
  /**
   * LC1 (b), DT1, MG19, V344: de rug van de kast (K2) ligt voor de achterwand: geen lade, deurtje of schuifdeksel naar
   * achter. De waarde is het eind van de code van de weigering (`ladeKast`, `deurMagneetRug`); null: geen rug.
   */
  rug: "Kast" | "MagneetRug" | null;
  /**
   * MG17, MG19, MG20, PN2: de voorklep K4 ligt voor de voorwand en de sluiting (magneten, folie of lus) zit in die
   * wand: een knop of een frontplaat voor wordt geweigerd.
   */
  voorklep: boolean;
  /** OD4, AR2: de basisdoos heeft een kast (groep "kast"); daaraan herkent het bouwplan de basis in het resultaat. */
  kast: boolean;
  /** RP2: de dichte wanden van de romp: een wand waar geen lade, deurtje of vrij gat in mag. Nu bij elke basis leeg. */
  dichteWanden: readonly Kant[];
}

/** 27.31, RP2 (V517): de tabel van de basissen, in de volgorde van de keuze (MA2, MU40). */
export const BASIS: Record<Basis, BasisRegel> = {
  // MA2: de vakkenbak O1, met of zonder los deksel (MR15)
  bak: { template: "o1", deksel: "keuze", dekselPlaat: "F", klepstop: null, rug: null, voorklep: false, kast: false, dichteWanden: [] },
  // MA2: de Scharnierdoos O2; KT1, V330: K3 draait 105° vrij; LC1 (b): de rug van de kast
  scharnier: { template: "o2", deksel: "vast", dekselPlaat: "K3", klepstop: { id: "K3", vrij: 105 }, rug: "Kast", voorklep: false, kast: true, dichteWanden: [] },
  // MG17: de Magneetdoos; V356: de klepstop op K3 (105°, MG16); MG19: de rug van de kast en de voorklep K4
  magneet: { template: "magneetdoos", deksel: "vast", dekselPlaat: "K3", klepstop: { id: "K3", vrij: 105 }, rug: "MagneetRug", voorklep: true, kast: true, dichteWanden: [] },
};

/** RP2: de basissen, in de volgorde van de tabel (de keuzes van MU40, het schema van het bestand). */
export const BASISSEN = Object.keys(BASIS) as [Basis, ...Basis[]];

type MetDeksel = Pick<Modulair, "basis" | "deksel">;

/** MR15, MR28: de basis heeft een los deksel dat aan staat (de basis bak met deksel): zijn rand hangt over de wanden. */
export const losDeksel = (m: MetDeksel): boolean => BASIS[m.basis].deksel === "keuze" && !!m.deksel;

/** KP8, SPI3 (bouwplan 0.8.6): boven de doos ligt iets: het losse deksel (aan) of het deksel van de kast (K3). */
export const ietsBoven = (m: MetDeksel): boolean => BASIS[m.basis].deksel === "vast" || !!m.deksel;

/** SPI1, V385: de plaat van het deksel dat er ligt (F of K3); een basis zonder deksel: undefined. */
export const dekselPlaat = (m: MetDeksel): BasisRegel["dekselPlaat"] | undefined => (ietsBoven(m) ? BASIS[m.basis].dekselPlaat : undefined);
