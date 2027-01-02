// H9.1: opgeslagen gegevens van een ontwerp (deel dat de rekenkern nodig heeft).
// Alle maten in mm.
import type { Modulair } from "./modulair/boom";
import type { Voorwerp } from "./bouwstenen/uitsnede";
import type { ReliefVorm } from "./bouwstenen/relief";

export type Binnenbodem = "karton" | "papier";
export type ParameterStatus = "afgeleid" | "vastgezet";
export type ParameterBron = "template" | "gebruiker" | "nagemeten";

// H9.1: Parameter = naam, waarde, bron, status.
/** Plan 0.7, N6: het boek waar de doos voor is (patroonnaam in de Bibliotheek van de steekbinding, maten in mm). */
export interface Boekbron {
  soort: "steekbinding";
  patroon: string;
  titel: string;
  /** De rugmaat: de hoogte van het boek van kop tot staart. */
  maat: number;
  breedte: number;
  /** De genaaide dikte bij het maken van de doos. */
  dikte: number;
}

/** KC:RL12, KC:BS5 (0.9.17): het reliëf op één zijvlak van een plaat, in de assen van `papierAssen` (PR3). Boxbuilder bewaart het alleen. */
export interface Platenrelief {
  plaat: string;
  zijvlak: number;
  laag: number;
  vormen: (ReliefVorm & { groep?: number })[];
}

export interface Parameter {
  waarde: number;
  bron: ParameterBron;
  status: ParameterStatus;
}

/** Parameters van de kraagdoos (H1, H4). Andere templates gebruiken andere namen (plan 0.2, 2.3). */
export type ParameterNaam = "Li" | "Wi" | "Hi" | "u" | "s" | "hd";

// Plan 0.2, 2.2: templates in 0.2.
// Plan 0.4: bakkentoren (H17).
// Plan 0.5: O3a clamshell (N2).
// Bouwplan 0.8.5, MD1: modulaire doos (H27); magneetdoos (H28, MG14).
export const TEMPLATES = ["kraagdoos", "o1", "o2", "o3a", "o3", "o4", "o5", "chitsu", "bakkentoren", "d2", "d3", "d4", "d6", "d7", "veelhoek", "modulair", "magneetdoos"] as const;
export type TemplateId = (typeof TEMPLATES)[number];

// H11.6, H11.7: invoer (bron "gebruiker") per template; die parameters zijn verplicht in het bestand.
export const INVOER: Record<TemplateId, readonly string[]> = {
  kraagdoos: ["Li", "Wi", "Hi"],
  o1: ["Li", "Wi", "Hi"],
  o2: ["Li", "Wi", "Hi"],
  // H11.6 (O3a): inhoud L × W × T
  o3a: ["L", "W", "T"],
  o3: ["Li", "Wi", "Hb", "Hk"],
  o4: ["Li", "Wi", "Hb", "Hk"],
  o5: ["Bi", "D", "n", "Hk"],
  // N6 (plan 0.5): chitsu A, B, C zijn één familie met presets
  chitsu: ["W", "H", "T"],
  // H17.2: H of hb volgt uit de schakelaar (K2); keuzes (bovenkant, scharnierhoek, helft per laag) zijn 0/1
  bakkentoren: ["Ab", "Db", "n"],
  // H18.2: karton buitenmaat; a, b, hk en de scharnierkant komen uit het paneel "Deellijn" (H19.2)
  d3: ["L", "W", "H"],
  // H18.1, H18.3–H18.5
  d2: ["Bi", "D", "n", "Hk"],
  d4: ["Mx", "Mz", "Mh"],
  d6: ["S", "H"],
  // 8.6 (N7): doos binnen Li × Wi × Hi, kaplengte e, overlap ov, straal ru
  d7: ["Li", "Wi", "Hi", "e", "ov", "ru"],
  // 8.7 (N8): veelhoekbak: aantal zijden, W over de vlakken, Hi
  veelhoek: ["n", "W", "Hi"],
  // H27, MA1: de binnenmaat van de basisdoos
  modulair: ["Li", "Wi", "Hi"],
  // H28, MG14 (0.8.5): de bak van O2 in een kast met een scharnierende voorklep
  magneetdoos: ["Li", "Wi", "Hi"],
};

// H12, plan 0.2 2.2: vakindeling van één segment.
export interface Vak {
  aandeel: number;
  /** H12.3 punt 6: vastgezette netto vakmaat. */
  vastMm?: number;
  /** H27.27, VM1 (0.9.4, V377): een voorwerp uit de voorwerpenlijst (een kopie van de maten, IZ5); ontbreekt = geen. */
  voorwerp?: Voorwerp;
  /** VM1, VM2, V389: de cel neemt de maat van het voorwerp (aan of uit); ontbreekt = uit. */
  voorwerpMaat?: boolean;
}
export interface Rij {
  aandeel: number;
  vastMm?: number;
  /**
   * 27.35, MO3 (0.9.12): het doorlopende schot ná deze rij is zoveel dikker dan een gewoon schot (het handvatschot: t).
   * Afgeleid bij het rekenen (`metHandvatDikte`); het staat niet in het bestand. Ontbreekt = een gewoon schot.
   */
  schotDikker?: number;
  vakken: Vak[];
}
export interface Vakindeling {
  /** Richting van de doorlopende schotten. */
  richting: "lengte" | "breedte";
  /** H12.1, H12.6 */
  methode: "doorlopend" | "kruis";
  rijen: Rij[];
}
export interface Segment {
  vakindeling?: Vakindeling;
  /** H11.2: hs, afgeleid of vastgezet. */
  schotHoogte?: Parameter;
}

// H13: sluiting met pen en lus.
export interface Sluiting {
  /** S3: "auto" of een vast aantal. SP1 (plan 0.8.2): 0 = geen sluitpennen. */
  aantal: "auto" | number;
  /** S1: standaard 30. */
  penLengte: number;
  /** S7: lusplaats, bron "nagemeten" na proefvouw. */
  lusPositie?: Parameter;
  /** SG6: versleepte plaatsen langs de rand (vastgezet); ontbreekt = automatisch (S3). */
  posities?: number[];
  /**
   * H28, MG1 (vanaf 0.8.5, MM1): pen en lus (H13), magneet of geen; ontbreekt = het gedrag van 0.8.4. H28.12, PN1
   * (0.9.0): "pen" is ook te kiezen op de Magneetdoos (de template en de basis "magneet"); ontbreekt daar = "magneet".
   */
  soort?: "pen" | "magneet" | "geen";
  /** H28, MG3, MG4, MG12 (MM2): de magneet; ontbreekt = de standaard (blok 10 × 10 × 1,5, magneet + magneet). */
  magneet?: Magneet;
}

/** H28, MG3, MG4 (bouwplan 0.8.5, MM2): de magneet van een magneetsluiting. Alle maten in mm. */
export interface Magneet {
  /** MG4: een schijf heeft l = b = de doorsnee. */
  vorm: "blok" | "schijf";
  l: number;
  b: number;
  /** MG4: de dikte. */
  d: number;
  /**
   * MG3: magneet + magneet (standaard) of magneet + staalplaatje. H28.13, MF1 (bouwplan 0.9, ronde 0.9.0; V257):
   * "folie" = twee stroken magneetfolie; dan is `b` de breedte van de strook (10) en `d` de dikte (0,5); `l` telt niet
   * (de lengte volgt uit de vrije rand van de voorklep). Alleen bij de sluiting van de Magneetdoos (V256).
   */
  paar: "magneet" | "staal" | "folie";
  /** MG12: de paren spiegelen om het midden van de voorwand (SG4). */
  symmetrisch: boolean;
  /** MG12: vastgezette plaats per paar op de voorwand (x van links, y van de onderkant); ontbreekt = automatisch (MG13). */
  plaatsen?: { x: number; y: number }[];
  /** H28.13, MF2 (0.9.0; V257): de folie ligt op het papier (zelfklevend, na het bekleden); ontbreekt = onder het papier. */
  opPapier?: boolean;
}

// H8.1, H9.1: wijzigingslog.
export interface Wijziging {
  onderdeel: string;
  /** H9.1 zijde: links, rechts, onder, boven, achter, voor (leeg bij verplaatsen, toevoegen …). */
  vlak: string;
  as: "x" | "y" | "z";
  /** Verschuiving langs de as, in mm (positief = in de richting van de as). */
  verschuiving: number;
  tijdstip: string;
  /**
   * H8.1: soort handeling. "vlak" (standaard): één vlak verschoven; "verplaatst": deel verplaatst zonder
   * maatwijziging; "toegevoegd", "verwijderd", "gelijmd"; "dikte": diktegreep (B3).
   */
  soort?: "vlak" | "verplaatst" | "toegevoegd" | "verwijderd" | "gelijmd" | "dikte";
  /** Bij "dikte": de nieuwe dikte. */
  dikte?: number;
  /** Bij "toegevoegd": het nieuwe deel. */
  nieuw?: Onderdeel;
}

export interface Punt3 {
  x: number;
  y: number;
  z: number;
}

// H9.1, B5: onderdeel, alleen opgeslagen bij status uitzondering, vrij of verwijderd (H14, E8).
export interface Onderdeel {
  code: string;
  lengte: number;
  breedte: number;
  dikte: number;
  positie: Punt3;
  rotatie: Punt3;
  status: "uitzondering" | "vrij" | "verwijderd";
}

// H9.1: Instellingen, overschrijfbaar per ontwerp. p staat niet hierin: p is vast 0,2 (H7).
export interface Instellingen {
  t: number;
  l: number;
  sk: number;
  o: number;
  f: number;
  binnenbodem: Binnenbodem;
  /** C3, H12: kleinste vakzijde (standaard 20) en grootste verhouding (standaard 4). */
  vmin: number;
  vmax: number;
  /** H27, MS4 (bouwplan 0.8.5 MK9): de pasregels van de modulaire doos (MS1–MS3); ontbreekt = de standaard. */
  pas?: { losseBak?: number; schuifbak?: number; bovenrand?: number };
  /** H27, 27.35, KA4 (0.9.12): het kantelen: de marge (mm), het gewicht van het karton (g per m² bij 2 mm) en de lading (kg per liter); ontbreekt: de standaard. */
  kantel?: { marge?: number; karton?: number; lading?: number };
}

/**
 * Nagemeten maten uit het atelier (H1, H4, A10).
 * Een nagemeten uitsteek staat niet hier: dat is parameter u met bron "nagemeten".
 */
export interface Nagemeten {
  /** H4: binnenmaat van de beklede bak, gemeten bij de bovenrand (Lb, Wb). */
  binnenmaatBak?: { lengte?: number; breedte?: number };
  /** H4: buitenmaat van de beklede kraag, gemeten op het werkstuk (basis voor F). */
  kraagBuiten?: { lengte?: number; breedte?: number };
}

// H9.1: Vel = breedte, hoogte, aantal, looprichting (optioneel).
// Looprichting: evenwijdig aan de breedte of aan de hoogte van het vel.
export interface Vel {
  breedte: number;
  hoogte: number;
  aantal: number;
  looprichting?: "breedte" | "hoogte";
}

/** H16.6, PS1: de vaste rollen van het palet. */
export type PaletRol = "sier1" | "sier2" | "sier3" | "binnen" | "linnen";

// H9.1: Papiersoort = id, naam, kleur in app, vellen (lijst, mag leeg zijn), soort (H16.1, F3).
export interface Papiersoort {
  id: string;
  naam: string;
  kleur: string;
  vellen: Vel[];
  /**
   * F3: linnen is een papiersoort (dikte l, vel = baan). Ontbreekt = papier (H16.3). H29, MD21 (bouwplan 0.8.7):
   * vouwkarton is een eigen categorie (de inzet; niet in het palet van de bekleding).
   */
  soort?: "papier" | "linnen" | "vouwkarton";
  /** MD21 (bouwplan 0.8.7): het gewicht in g/m² (vouwkarton). */
  gewicht?: number;
  /** MD21 (bouwplan 0.8.7): de dikte in mm (vouwkarton). */
  dikte?: number;
  /** K15: linnen op rol: de breedte in mm (standaard 1000); de app geeft de lengte. Ontbreekt = vel. */
  rol?: number;
  /** H16.6, PS1: vaste rol in het palet; ontbreekt = extra rol (Sierpapier 4 …) of een bestand van 0.4. */
  palet?: PaletRol;
  /** PB15 (H26, vanaf 0.8.2): id van het papier in de papierbibliotheek (B4: een verwijzing, niet de scan zelf). */
  bibliotheek?: string;
  /** SM21 (H5.1, vanaf 0.8.3): schuine delen samen plaatsen; ontbreekt = aan, false = de indeling van 0.8.2. */
  samenPlaatsen?: boolean;
  /** PL10 (H26.9, vanaf 0.9.10): de vellen zijn de stukken uit de papierlade ("Reken met wat er ligt"), niet één heel vel. */
  uitVoorraad?: true;
}

// H9.1: Bekledingslaag = papiersoort-id, vlakken, methode, o, f. H16.1: één vlak-id; papier null = niet bekleden.
export interface Bekledingslaag {
  papier: string | null;
  /** Vlak-id (H15.2); oude laag-ids en "buitenkant" / "binnenkant" blijven aliassen (H16.3). */
  vlakken: string;
  methode: "automatisch" | "kruis" | "band" | "strook" | "stuk";
  o?: number;
  f?: number;
  /** PO1 (H26, vanaf 0.8.2): draai van het bibliotheekpapier in 3D: 0, 90, 180 of 270; ontbreekt = 0 (rechtop). */
  draai?: 0 | 90 | 180 | 270;
}

export interface Ontwerp {
  schema: number;
  naam: string;
  template: TemplateId;
  modus: "parametrisch" | "vrij";
  taal: "nl" | "en";
  instellingen: Partial<Instellingen>;
  /** Bouwplan 0.8.4, MP3 (G2, optioneel): de naam van het gekozen materiaalprofiel; de waarden staan in instellingen. */
  materiaalprofiel?: string;
  /** Per template andere namen (plan 0.2, 2.3); de invoer staat in INVOER. */
  parameters: Partial<Record<string, Parameter>>;
  papiersoorten?: Papiersoort[];
  bekleding?: Bekledingslaag[];
  nagemeten?: Nagemeten;
  /** H12: sleutel = segment-id van de template. */
  segmenten?: Record<string, Segment>;
  /** H13: O4 en chitsu. */
  sluiting?: Sluiting;
  /** H27, MA1 (bouwplan 0.8.5, MD1; G2: optioneel): de boom van de modulaire doos: basisdoos en de ruimte van de doos. */
  modulair?: Modulair;
  /** H8.1, B4 */
  wijzigingslog?: Wijziging[];
  /** Plan 0.7, N6 (BD4): de doos is gemaakt voor een boek van de steekbinding. */
  bron?: Boekbron;
  /** KC:BS5 (0.9.17): het reliëf van een doos uit KaftCraft; Boxbuilder leest, bewaart en schrijft het, en toont het nog niet. */
  relief?: Platenrelief[];
  /** B5: alleen uitzonderingen en vrije delen. */
  onderdelen?: Record<string, Onderdeel>;
  /** SG2, SG5: versleepte plaats van het lusje per lade (midden van de band, vanaf de linkerrand van het front). */
  lusjes?: Record<string, number>;
  /** K14: elke lade een eigen toewijzing ("Per lade"); ontbreekt = "Alle lades". */
  ladesApart?: boolean;
  /** N35 (plan 0.6.1): bakkentoren: "Bekleed alle bakken" uit = elke bak eigen vlakken (bak1.buiten …). */
  bakkenApart?: boolean;
  /**
   * H27.23, LP1 (bouwplan 0.9, 0.9.2): de looprichting die de gebruiker per deel vastzette: de sleutel is `karton:<code>`
   * of het id van het papierdeel (`<laag>:<naam>`); ontbreekt = de keuze van de app (V304: karton vrij).
   */
  looprichting?: Record<string, "x" | "y" | "vrij">;
  /** H27.23, TG2, V308 (bouwplan 0.9, 0.9.2): de kale kanten (vlak-id, H15.2) waar de gebruiker "Tegenkasjeren" koos. */
  tegenkasjeren?: string[];
  /** H24, GB2 (vanaf 0.6): de gekozen formaten grijsbord; ontbreekt = A5 en A4. */
  grijsbord?: {
    formaten?: { naam: string; breedte: number; hoogte: number; looprichting?: "lang" | "kort"; voorraad?: number }[];
    /** GB13 (plan 0.6.1): "standaard" (A5, A4 als nodig), "A4" of de naam van een eigen formaat. */
    formaat?: string;
    /** GB8 (plan 0.6.1): velrand die eerst recht gesneden wordt (0, 2 of 5). */
    velrand?: number;
    /** SM21 (H5.1, vanaf 0.8.3): schuine delen samen plaatsen; ontbreekt = aan, false = de indeling van 0.8.2. */
    samenPlaatsen?: boolean;
  };
}

/** Waarde van een parameter; de standaard als hij ontbreekt. */
export function waarde(ontwerp: Ontwerp, naam: string, standaard?: number): number {
  const w = ontwerp.parameters[naam]?.waarde ?? standaard;
  if (w === undefined) throw new Error(`parameter ${naam} ontbreekt`);
  return w;
}

// H9: huidige schemaversie van een .boxbuilder-bestand.
export const SCHEMAVERSIE = 2;

/** Nieuw ontwerp "doosje met kraag" met de maten uit het voorbeeld van het bouwplan. */
export function nieuwOntwerp(taal: "nl" | "en" = "nl"): Ontwerp {
  return {
    schema: SCHEMAVERSIE,
    naam: taal === "nl" ? "Doosje met kraag" : "Box with collar",
    template: "kraagdoos",
    modus: "parametrisch",
    taal,
    instellingen: { ...standaardInstellingen },
    parameters: {
      Li: { waarde: 112, bron: "gebruiker", status: "vastgezet" },
      Wi: { waarde: 72, bron: "gebruiker", status: "vastgezet" },
      Hi: { waarde: 66, bron: "gebruiker", status: "vastgezet" },
      u: { waarde: standaardParameters.u, bron: "template", status: "vastgezet" },
      s: { waarde: standaardParameters.s, bron: "template", status: "vastgezet" },
      hd: { waarde: 18, bron: "template", status: "afgeleid" },
    },
    // H9.4: papiersoorten nog zonder velmaat (H9.3: "geen maat"). H16.6, PS1: het vaste palet.
    papiersoorten: [
      { id: "p1", naam: taal === "nl" ? "Sierpapier 1" : "Decorative paper 1", kleur: "#7fb3d5", vellen: [], soort: "papier", palet: "sier1" },
      { id: "p3", naam: taal === "nl" ? "Sierpapier 2" : "Decorative paper 2", kleur: "#c98b6b", vellen: [], soort: "papier", palet: "sier2" },
      { id: "p4", naam: taal === "nl" ? "Sierpapier 3" : "Decorative paper 3", kleur: "#9fbf8f", vellen: [], soort: "papier", palet: "sier3" },
      { id: "p2", naam: taal === "nl" ? "Binnenpapier" : "Lining paper", kleur: "#e8dcc8", vellen: [], soort: "papier", palet: "binnen" },
      { id: "linnen", naam: taal === "nl" ? "Linnen" : "Cloth", kleur: "#9c8f7a", vellen: [], soort: "linnen", rol: 1000, palet: "linnen" },
    ],
    // H16.2: één laag per bekledingsvlak (H15.2)
    bekleding: [
      { papier: "p1", vlakken: "bak.buiten", methode: "automatisch" },
      { papier: "p1", vlakken: "deksel.buiten", methode: "automatisch" },
      { papier: "p2", vlakken: "kraag", methode: "automatisch" },
      { papier: "p2", vlakken: "bak.binnenbodem", methode: "automatisch" },
      { papier: "p2", vlakken: "deksel.binnen", methode: "automatisch" },
    ],
  };
}

// H7: één papierdikte, p = 0,2 (papier + lijm per laag).
export const P = 0.2;

// H1: standaardwaarden.
export const standaardInstellingen: Instellingen = {
  t: 2,
  l: 0.3,
  sk: 0.2,
  o: 15,
  f: 12,
  binnenbodem: "karton",
  vmin: 20,
  vmax: 4,
};

// H1: standaard u = 15, s = 0,5 (template "doosje met kraag").
export const standaardParameters = { u: 15, s: 0.5 } as const;
