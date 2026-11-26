// Plan 0.2, 2.1: register van de templates: id → invoer, afgeleide parameters, segmenten, presets, bereken.
import { nieuwOntwerp, type Ontwerp, type Parameter, type TemplateId } from "../ontwerp";
import { berekenMaten } from "./kraagdoos";
import { bouwBlokken } from "./kraagdoos3d";
import { O1 } from "./o1-vakkenbak";
import { O2 } from "./o2-scharnierdoos";
import { O3 } from "./o3-clamshell";
import { O4 } from "./o4-kabinet";
import { O5 } from "./o5-ladekast";
import { CHITSU_A, CHITSU_B, CHITSU_C } from "./chitsu";
import type { TemplateInfo, TemplateResultaat } from "./type";

export type { Preset, SegmentResultaat, TemplateInfo, TemplateMelding, TemplateResultaat } from "./type";

/** De kraagdoos rekent met zijn eigen kern (H1, H4); hier in de vorm van een template. */
const KRAAGDOOS: TemplateInfo = {
  id: "kraagdoos",
  invoer: { Li: 112, Wi: 72, Hi: 66 },
  afgeleid: ["hd"],
  segmenten: {},
  presets: [],
  bereken: (o) => {
    const m = berekenMaten(o);
    return {
      template: "kraagdoos",
      karton: Object.values(m.delen),
      blokken: bouwBlokken(m),
      // H4: het deksel rust op de buitenwand; dicht = bak + hd
      buitenmaat: {
        lengte: Math.max(m.buitenmaatBak.lengte, m.buitenmaatDeksel.lengte),
        breedte: Math.max(m.buitenmaatBak.breedte, m.buitenmaatDeksel.breedte),
        hoogte: m.buitenmaatBak.hoogte + m.hd,
      },
      afgeleid: { hd: m.hd },
      segmenten: {},
      meldingen: m.meldingen.map((x) => ({ code: x.code, waarden: { hd: x.hd, minimum: x.minimum } })),
    };
  },
};

/** Templates die in deze versie gebouwd zijn, in de volgorde van de templatekeuze. */
export const TEMPLATE_INFO: Record<TemplateId, TemplateInfo> = {
  kraagdoos: KRAAGDOOS,
  o1: O1,
  o2: O2,
  o3: O3,
  o4: O4,
  o5: O5,
  chitsuA: CHITSU_A,
  chitsuB: CHITSU_B,
  chitsuC: CHITSU_C,
};

export function templateInfo(id: TemplateId): TemplateInfo {
  const info = TEMPLATE_INFO[id];
  if (!info) throw new Error(`template ${id} bestaat nog niet`);
  return info;
}

export function berekenTemplate(o: Ontwerp): TemplateResultaat {
  return templateInfo(o.template).bereken(o);
}

const gebruiker = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });

/** Plan 0.2, 2.4: nieuw ontwerp met de standaardmaten van een template (of een preset). */
export function nieuwOntwerpVan(template: TemplateId, taal: "nl" | "en", presetId?: string, naam?: string): Ontwerp {
  const basis = nieuwOntwerp(taal);
  if (template === "kraagdoos") return naam ? { ...basis, naam } : basis;
  const info = templateInfo(template);
  const preset = info.presets.find((p) => p.id === presetId);
  const invoer = { ...info.invoer, ...(preset?.parameters ?? {}) };
  const segmentIndeling = { ...info.segmenten, ...(preset?.segmenten ?? {}) };
  const ontwerp: Ontwerp = {
    ...basis,
    naam: naam ?? template,
    template,
    parameters: Object.fromEntries(Object.entries(invoer).map(([k, w]) => [k, gebruiker(w)])),
    // Plan 0.2 T8: de bekleding van de nieuwe templates volgt in T8.
    bekleding: [],
  };
  if (Object.keys(segmentIndeling).length > 0) {
    ontwerp.segmenten = Object.fromEntries(
      Object.entries(segmentIndeling).map(([id, vakindeling]) => [id, { vakindeling: structuredClone(vakindeling) }]),
    );
  }
  return ontwerp;
}
