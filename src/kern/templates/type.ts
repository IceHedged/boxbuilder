// Plan 0.2, 2.1: wat elke template teruggeeft en wat het register over een template weet.
import type { Blok, Plaat, Rechthoek } from "../bouwstenen/karton";
import type { VakMaten } from "../bouwstenen/vakindeling";
import type { Ontwerp, TemplateId, Vakindeling } from "../ontwerp";
import type { Blok3D } from "../ruimte";

export interface TemplateMelding {
  /** Sleutel in i18n onder "melding." */
  code: string;
  waarden?: Record<string, number | string>;
}

export interface SegmentResultaat {
  /** H12, V1: netto binnenmaat van het segment (na binnenbekleding). */
  netto: Rechthoek;
  vakindeling: Vakindeling;
  maten: VakMaten;
  hs: number;
  /** Hoogte van de bovenkant van de beklede bodem van het segment in 3D. */
  voet: number;
}

export interface TemplateResultaat {
  template: TemplateId;
  /** Stuklijst karton (H9.2). */
  karton: Plaat[];
  blokken: Blok3D[];
  /** Buitenmaat van de gesloten doos. */
  buitenmaat: Blok;
  /** Afgeleide parameters (status "afgeleid", vast te zetten): hs, uk, g … */
  afgeleid: Record<string, number>;
  segmenten: Record<string, SegmentResultaat>;
  meldingen: TemplateMelding[];
}

export interface Preset {
  id: string;
  parameters: Record<string, number>;
  segmenten?: Record<string, Vakindeling>;
}

export interface TemplateInfo {
  id: TemplateId;
  /** H11.6: invoer (bron "gebruiker") met de standaardwaarde. */
  invoer: Record<string, number>;
  /** Afgeleide parameters die de gebruiker kan vastzetten (plan 0.2, 2.3). */
  afgeleid: string[];
  /** H12.4: segmenten met hun standaard vakindeling. */
  segmenten: Record<string, Vakindeling>;
  presets: Preset[];
  bereken: (o: Ontwerp) => TemplateResultaat;
}
