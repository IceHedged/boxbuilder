// H9.1: opgeslagen gegevens van een ontwerp (deel dat de rekenkern nodig heeft).
// Alle maten in mm.

export type Binnenbodem = "karton" | "papier";
export type ParameterStatus = "afgeleid" | "vastgezet";
export type ParameterBron = "template" | "gebruiker" | "nagemeten";

// H9.1: Parameter = naam, waarde, bron, status.
export interface Parameter {
  waarde: number;
  bron: ParameterBron;
  status: ParameterStatus;
}

export type ParameterNaam = "Li" | "Wi" | "Hi" | "u" | "s" | "hd";

// H9.1: Instellingen, overschrijfbaar per ontwerp. p staat niet hierin: p is vast 0,2 (H7).
export interface Instellingen {
  t: number;
  l: number;
  sk: number;
  o: number;
  f: number;
  binnenbodem: Binnenbodem;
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

// H9.1: Papiersoort = id, naam, kleur in app, vellen (lijst, mag leeg zijn).
export interface Papiersoort {
  id: string;
  naam: string;
  kleur: string;
  vellen: Vel[];
}

// H9.1: Bekledingslaag = papiersoort-id, vlakken, methode, o, f.
export interface Bekledingslaag {
  papier: string;
  vlakken: string;
  methode: "automatisch" | "kruis" | "band" | "strook" | "stuk";
  o?: number;
  f?: number;
}

export interface Ontwerp {
  schema: number;
  naam: string;
  template: "kraagdoos";
  modus: "parametrisch" | "vrij";
  taal: "nl" | "en";
  instellingen: Partial<Instellingen>;
  parameters: Partial<Record<ParameterNaam, Parameter>> &
    Record<"Li" | "Wi" | "Hi", Parameter>;
  papiersoorten?: Papiersoort[];
  bekleding?: Bekledingslaag[];
  nagemeten?: Nagemeten;
}

// H9: huidige schemaversie van een .boxbuilder-bestand.
export const SCHEMAVERSIE = 1;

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
    // H9.4: twee papiersoorten, nog zonder velmaat (H9.3: "geen maat").
    papiersoorten: [
      { id: "p1", naam: taal === "nl" ? "Sierpapier" : "Decorative paper", kleur: "#7fb3d5", vellen: [] },
      { id: "p2", naam: taal === "nl" ? "Binnenpapier" : "Lining paper", kleur: "#e8dcc8", vellen: [] },
    ],
    bekleding: [
      { papier: "p1", vlakken: "buiten-bak", methode: "automatisch" },
      { papier: "p1", vlakken: "buiten-deksel", methode: "automatisch" },
      { papier: "p2", vlakken: "kraag", methode: "automatisch" },
      { papier: "p2", vlakken: "binnenbodem", methode: "automatisch" },
      { papier: "p2", vlakken: "binnen-deksel", methode: "automatisch" },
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
};

// H1: standaard u = 15, s = 0,5 (template "doosje met kraag").
export const standaardParameters = { u: 15, s: 0.5 } as const;
