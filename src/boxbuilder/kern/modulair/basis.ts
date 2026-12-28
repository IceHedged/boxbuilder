// 27.31, RP2 (V517; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): elke keuze op de basis is volledig. Eén tabel met
// per basis wat de code van de basis afleidt: de template, het deksel en zijn plaat, of er iets boven de doos ligt, de
// regel van de klepstop, de rug van de kast, de voorklep, de dichte wanden en (RP1, TO1) de rompen, het segment van de
// eerste romp en de invoer. De tabel is een Record over
// Modulair["basis"]: TypeScript meldt elke basis die ontbreekt. Nergens anders in src/boxbuilder staat een vergelijking
// van de basis met een naam (de test in tests/h27-096-kern.test.ts bewaakt dat): geen stille terugval op de
// Scharnierdoos. Deze wijziging heeft geen nieuwe functie (G22: alle referenties en matrixhashes blijven gelijk).
// Geen DOM, geen invoer van andere modules dan de typen (zo kan elke module van de kern de tabel lezen).
import { LUSJE_TERUG } from "../bouwstenen/lade";
import type { Kant, Modulair } from "./boom";

/** MA2: de basis van een modulaire doos. */
export type Basis = Modulair["basis"];

/** RP2: wat de code per basis afleidt. */
export interface BasisRegel {
  /** MA2, MA3; MG17 (bouwplan 0.8.7): de template die de basisdoos uitrekent. */
  template: "o1" | "o2" | "magneetdoos" | "bakkentoren";
  /**
   * MR15: het deksel van de basisdoos. "keuze": de schakelaar Deksel (`Modulair.deksel`), een los deksel (de basis
   * bak); "vast": het deksel hoort bij de kast (K3), het veld `deksel` bestaat niet. TO1 (0.9.6): "toren": het dak of
   * het deksel van de toren (de parameter `bovenkant`, H17.2); het veld `deksel` bestaat niet, er ligt altijd iets boven.
   * LO1 (0.9.6): "geen": de romp van de ladetoren heeft geen deksel; het veld `deksel` bestaat niet, er ligt niets boven.
   * ZN1 (0.9.6): "bakken": de doos heeft geen deksel, maar de twee zwenkbakken liggen op haar rand: boven de doos ligt
   * iets, boven een zwenkbak niets (`rompOntwerp` zegt welke van de twee het is, met `deksel: false` voor een zwenkbak).
   */
  deksel: "keuze" | "vast" | "toren" | "geen" | "bakken";
  /**
   * SPI1, V385: de plaat van het deksel (zij draagt de acrylspiegel): F (het losse deksel) of K3 (de kast); null: de
   * basis heeft geen plaat voor een acrylspiegel (de toren: boven een bak staat een bak, het dak of het deksel).
   */
  dekselPlaat: "F" | "K3" | null;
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
  /**
   * RP2: de dichte wanden van de romp: een wand waar geen lade, deurtje of vrij gat in mag. Bij bak, scharnier en magneet
   * leeg. TO2 (b), BT1: bij de toren de twee wanden van een bak in helft A die tegen de wanden van de toren staan (bij
   * de scharnierhoek achter); een bak in helft B staat in de hoek ertegenover: daar de wanden tegenover (`dichteWandenVan`).
   */
  dichteWanden: readonly Kant[];
  /**
   * 27.31, RP1 (V515): het segment van de eerste romp (`modulair.ruimte`): "bak" (MA7, ongewijzigd) of, bij de toren,
   * "laag1" (zoals de Bakkentoren, H17.2).
   */
  segment: "bak" | "laag1";
  /**
   * 27.31, RP1: de rompen van de basis. "een": precies één romp, de doos (geen veld `rompen`); "lagen" (TO1): elke bak
   * van de toren is een romp: laag 1 is `modulair.ruimte`, de andere heten laag2 … laagN (N = de parameter n, 2 … 12).
   * "twee" (LO1): de twee rompen van de ladetoren: de linker is `modulair.ruimte`, de rechter heet `rompRechts`.
   * "zwenk" (ZN1): de doos (`modulair.ruimte`) en de twee zwenkbakken `zwenkLinks` en `zwenkRechts`.
   */
  rompen: "een" | "lagen" | "twee" | "zwenk";
  /**
   * TO1, RP6: de invoer van de basis: "doos": Li, Wi en Hi (H11.1); "toren": de invoer van H17.2 (Ab, Db, n, H of hb …);
   * de ruimte van een romp volgt daar dan uit.
   */
  invoer: "doos" | "toren";
  /** SI2 (V537): voetjes kunnen onder deze basis; false: de helften of rompen draaien over de tafel (`voetjesBasis`). */
  voetjes: boolean;
  /**
   * SI3 (V538): de wanden van de romp waar een ander deel voor ligt (de rug van de kast, de voorklep, de armen, de wanden
   * van de toren, het middendeel of de andere romp van de ladetoren): een etiketvak op zo'n wand wordt geweigerd (`etiketBedekt`).
   */
  etiketBedekt: readonly Kant[];
  /**
   * SI3 (V538; herstel na de controle): per romp de wanden waar bovendien een ander deel voor ligt; ontbreekt = geen.
   * Zwenk: de binnenwand van een zwenkbak: de andere bak staat er dicht 1,6 voor (ZN1: c + het afronden), minder dan
   * twee borden van 1,4.
   */
  etiketBedektRomp?: Readonly<Record<string, readonly Kant[]>>;
  /**
   * RP2, ZN1 (V567, voorlopig): per romp de wanden aan de naad: een ander deel staat er dicht vlak voor (de andere
   * zwenkbak, 1,6). Zo'n wand is dicht voor wat uitsteekt, opendraait of erdoor schuift: een lade, een deurtje en een
   * schuifdeksel (`zwenkNaadWand`). Een vrij gat mag (er beweegt niets). Ontbreekt = geen.
   */
  naadWanden?: Readonly<Record<string, readonly Kant[]>>;
  /**
   * LO1 (0.9.6, stap F; V623): zo ver ligt het front van een lade met een lusje (zonder frontplaat) terug van de voorrand
   * van de romp: de rompen van de ladetoren sluiten dicht tegen elkaar en het lusje past in die ruimte. Ontbreekt = 0:
   * het front ligt gelijk met de wand (LC3), zoals bij elke andere basis (G22).
   */
  lusjeTerug?: number;
  /**
   * LO1 (0.9.6, stap F; V623): is de voorwand van een romp (een volle) opening voor lades, dan lopen de wanden C door tot de
   * voorrand van de romp (t langer) in plaats van tot de wand die er niet is. Bij de ladetoren staan zij dicht tegen de wanden
   * van de andere romp: anders bleef daar 2t open. Ontbreekt = nee: zoals bij elke andere basis (LC4, G22).
   */
  wandenDoor?: true;
  /**
   * LO1, V628 (antwoord 3a bij STOP 2, 25 december 2026; O-096-40): wat een romp van boven sluit (de bovenplaat LG van lades
   * boven elkaar, of een dek op het bovenste niveau: vast, klep, los dekseltje, schuifdeksel) ligt van buiten in zicht: het
   * vel op de bovenkant hoort bij de groep buiten (het buitenpapier). Ontbreekt = nee: het vel hoort bij de groep binnen,
   * zoals bij elke andere basis (daar ligt het onder een deksel, een dak of in de doos; G22).
   */
  bovenBuiten?: true;
}

/** 27.31, RP2 (V517): de tabel van de basissen, in de volgorde van de keuze (MA2, MU40). */
// SI3 (0.9.6, V538), `etiketBedekt`: bak: geen; scharnier: achter (de rug K2); magneet: achter (de rug) en voor (de voorklep
// K4); toren: alle wanden (de bakken staan in de helften); ladetoren: alle wanden van een romp (het scharnier, het
// middendeel, de andere romp; het etiketvak hoort daar op een frontplaat); zwenk: voor en achter (de armen), en per
// zwenkbak haar binnenwand (`etiketBedektRomp`: de andere bak staat ervoor)
export const BASIS: Record<Basis, BasisRegel> = {
  // MA2: de vakkenbak O1, met of zonder los deksel (MR15)
  bak: { template: "o1", deksel: "keuze", dekselPlaat: "F", klepstop: null, rug: null, voorklep: false, kast: false, dichteWanden: [], segment: "bak", rompen: "een", invoer: "doos", voetjes: true, etiketBedekt: [] },
  // MA2: de Scharnierdoos O2; KT1, V330: K3 draait 105° vrij; LC1 (b): de rug van de kast
  scharnier: { template: "o2", deksel: "vast", dekselPlaat: "K3", klepstop: { id: "K3", vrij: 105 }, rug: "Kast", voorklep: false, kast: true, dichteWanden: [], segment: "bak", rompen: "een", invoer: "doos", voetjes: true, etiketBedekt: ["achter"] },
  // MG17: de Magneetdoos; V356: de klepstop op K3 (105°, MG16); MG19: de rug van de kast en de voorklep K4
  magneet: { template: "magneetdoos", deksel: "vast", dekselPlaat: "K3", klepstop: { id: "K3", vrij: 105 }, rug: "MagneetRug", voorklep: true, kast: true, dichteWanden: [], segment: "bak", rompen: "een", invoer: "doos", voetjes: true, etiketBedekt: ["achter", "voor"] },
  // 27.31, TO1 (0.9.6): de toren: de Bakkentoren (H17), elke bak een romp; geen kast, geen klepstop, geen acrylspiegel
  // van de basis; TO2 (b), BT1: een bak in helft A staat tegen de achterwand en de rechterwand van de toren; SI2: geen voetjes
  toren: { template: "bakkentoren", deksel: "toren", dekselPlaat: null, klepstop: null, rug: null, voorklep: false, kast: false, dichteWanden: ["achter", "rechts"], segment: "laag1", rompen: "lagen", invoer: "toren", voetjes: false, etiketBedekt: ["voor", "achter", "links", "rechts"] },
  // 27.31, LO1, LO2 (0.9.6, V531, V532): de ladetoren: twee rompen (elk een bak O1 met lades voor) als deuren aan een vast
  // middendeel; geen deksel, geen kast, geen klepstop, geen acrylspiegel van de basis; LO2: de drie andere wanden van een
  // romp zijn dicht (de wand met het scharnier is achter; links en rechts: de wand tegen het middendeel en de wand die
  // dicht de voorkant van de toren is); SI2: geen voetjes (de rompen draaien over de tafel)
  ladetoren: { template: "o1", deksel: "geen", dekselPlaat: null, klepstop: null, rug: null, voorklep: false, kast: false, dichteWanden: ["achter", "links", "rechts"], segment: "bak", rompen: "twee", invoer: "doos", voetjes: false, etiketBedekt: ["voor", "achter", "links", "rechts"], lusjeTerug: LUSJE_TERUG, wandenDoor: true, bovenBuiten: true },
  // 27.31, ZN1 (0.9.6, V525): de zwenkniveaus: een doos (de bak O1, H11.1) met twee bakken erop die op armen uitzwenken;
  // geen deksel (de bakken liggen op de rand: "bakken"), geen kast, geen klepstop, geen acrylspiegel van de basis; ZN1:
  // op de voorwand en de achterwand van de doos en van de bakken draaien de armen: dichte wanden; SI2: voetjes mogen;
  // V567: de wand van een zwenkbak aan de naad (`naadWanden`): dicht voor een lade, een deurtje en een schuifdeksel
  zwenk: { template: "o1", deksel: "bakken", dekselPlaat: null, klepstop: null, rug: null, voorklep: false, kast: false, dichteWanden: ["voor", "achter"], segment: "bak", rompen: "zwenk", invoer: "doos", voetjes: true, etiketBedekt: ["voor", "achter"], etiketBedektRomp: { zwenkLinks: ["rechts"], zwenkRechts: ["links"] }, naadWanden: { zwenkLinks: ["rechts"], zwenkRechts: ["links"] } },
};

/** 27.31, TO1 (0.9.7, stap C3; V844): heeft deze modulaire doos de invoer van de toren: ook de omgezette Bakkentoren, zonder inhoud. */
export const isTorenBasis = (m: { basis: Basis } | undefined): boolean => !!m && BASIS[m.basis].invoer === "toren";

/**
 * V828, V844 (0.9.7, stap C3): hs (H11.2) is bij een modulaire doos vast te zetten bij de basis bak en scharnier, zoals bij de
 * Vakkenbak en de Scharnierdoos. Bij de andere basissen deed het slot nooit iets; bij de zwenkniveaus zou één waarde ook
 * voor de zwenkbakken gelden, die lager zijn (schot-te-hoog).
 */
export const hsVrij = (basis: Basis): boolean => basis === "bak" || basis === "scharnier";

/** RP2: de basissen, in de volgorde van de tabel (de keuzes van MU40, het schema van het bestand). */
export const BASISSEN = Object.keys(BASIS) as [Basis, ...Basis[]];

type MetDeksel = Pick<Modulair, "basis" | "deksel">;

/** MR15, MR28: de basis heeft een los deksel dat aan staat (de basis bak met deksel): zijn rand hangt over de wanden. */
export const losDeksel = (m: MetDeksel): boolean => BASIS[m.basis].deksel === "keuze" && !!m.deksel;

/** KP8, SPI3 (bouwplan 0.8.6): boven de doos ligt iets: het losse deksel (aan) of het deksel van de kast (K3). */
// TO1 (0.9.6): bij de toren ligt er altijd iets boven een bak: de volgende bak, het dak of het deksel
// LO1 (0.9.6): boven een romp van de ladetoren ligt niets ("geen")
// ZN1 (0.9.6): boven de doos van de zwenkniveaus liggen de bakken; boven een zwenkbak (`deksel: false`) ligt niets
export const ietsBoven = (m: MetDeksel): boolean => {
  const deksel = BASIS[m.basis].deksel;
  return deksel === "keuze" ? !!m.deksel : deksel === "bakken" ? m.deksel !== false : deksel !== "geen";
};

/** SPI1, V385: de plaat van het deksel dat er ligt (F of K3); een basis zonder deksel (of zonder plaat, de toren): undefined. */
export const dekselPlaat = (m: MetDeksel): "F" | "K3" | undefined => (ietsBoven(m) ? (BASIS[m.basis].dekselPlaat ?? undefined) : undefined);
