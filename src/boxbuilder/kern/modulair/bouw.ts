// H27 (modulaire doos, vanaf 0.8.5), bouwplan 0.8.5 MK1–MK3 (G6: één motor): een modulair ontwerp → `TemplateResultaat`
// en bouwplan. De basisdoos rekent met de bestaande templates O1 (basis bak) en O2 (basis scharnier): de formules
// staan daar, niet hier (MK2). Daarna komen de modules in de cellen (stap G). Geen DOM.
import type { Bouwplan } from "../bouwplan";
import type { Ontwerp } from "../ontwerp";
import { O1 } from "../templates/o1-vakkenbak";
import { O2 } from "../templates/o2-scharnierdoos";
import type { Preset, TemplateInfo, TemplateMelding, TemplateResultaat } from "../templates/type";
import { dikten } from "../templates/gemeen";
import { alleRuimtes, SEGMENT_DOOS, STANDAARD_MODULAIR, zonderVak, type Modulair } from "./boom";
import { doosMaten } from "./cellen";
import { kaderFouten } from "./kaders";
import { bouwModules, modulesBouwplan } from "./modules";
import { VOORBEELDEN } from "./voorbeeld-bomen";

/** H27, MA2: de template die de basisdoos uitrekent. */
const basisTemplate = (m: Modulair): TemplateInfo => (m.basis === "bak" ? O1 : O2);

/**
 * H27, MA2, MA3 (MK2): het ontwerp zoals de template van de basisdoos het leest: de vakindeling van de ruimte van de
 * doos is de vakindeling van het segment "bak" (MA7); de schakelaar Deksel is de parameter `deksel` van O1 (MR15).
 */
export function basisOntwerp(o: Ontwerp): Ontwerp {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const { deksel: _d, ...parameters } = o.parameters;
  void _d;
  return {
    ...o,
    template: basisTemplate(m).id,
    parameters: { ...parameters, ...(m.basis === "bak" && m.deksel ? { deksel: { waarde: 1, bron: "gebruiker", status: "vastgezet" } } : {}) },
    segmenten: { ...(o.segmenten ?? {}), [SEGMENT_DOOS]: { ...(o.segmenten?.[SEGMENT_DOOS] ?? {}), vakindeling: m.ruimte.vakindeling } },
  };
}

/** H27, MA4, MR22: een vak dat verdween met een module erin: de module blijft bewaard en de app meldt het. */
function meldingenZonderVak(m: Modulair): TemplateMelding[] {
  return alleRuimtes(m).flatMap((x) => zonderVak(x.ruimte).map((sleutel) => ({ code: "module-zonder-vak", waarden: { vak: sleutel.split(".").map((n) => Number(n) + 1).join("-") } })));
}

function bereken(o: Ontwerp): TemplateResultaat {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  // MA2, MA3: de basisdoos is O1 of O2, ongewijzigd
  const basis = basisTemplate(m).bereken(basisOntwerp(o));
  const doos = doosMaten(o);
  // MR22, MK11: een maat die een kader breekt, gaat door; de app meldt wat niet past, met de remedie
  const kaders: TemplateMelding[] = kaderFouten(o, doos).map((f) => ({ code: `kader-${f.code}`, waarden: f.waarden }));
  const meldingen = [...basis.meldingen, ...meldingenZonderVak(m), ...kaders];
  // de modules in de cellen (MK5–MK8): de netto ruimte van de doos begint p binnen de bodem A, op de beklede bodem
  const { t, p } = dikten(o);
  const A = basis.blokken.find((b) => b.id === "A");
  const seg = basis.segmenten[SEGMENT_DOOS];
  const mod = A && seg ? bouwModules(doos, [A.min[0] + p, seg.voet, A.min[2] + p], t, p) : undefined;
  // DR7 (bouwplan 0.8.6): de meldingen van de modules (de bak kan kantelen)
  if (mod) meldingen.push(...mod.meldingen);
  // een lege basisdoos: alleen de cellen (MU2, MU3: daar begint het gereedschap)
  if (!mod || (mod.plan.bakken.length === 0 && mod.plan.steunen.length === 0 && !mod.plan.celRuimtes?.length && !mod.plan.dekken?.length)) return { ...basis, template: "modulair", meldingen, ...(mod ? { modulair: mod.plan } : {}) };
  // H12.9, SC1: met schotten in een losse bak heeft elke gastheer zijn eigen vlak; dat van de doos heet "schotten.bak"
  const eigenSchotten = mod.bekleding.some((v) => /^schotten\./.test(v.id));
  return {
    ...basis,
    template: "modulair",
    karton: [...basis.karton, ...mod.karton],
    blokken: [...basis.blokken, ...mod.blokken],
    bekleding: [...basis.bekleding.map((v) => (eigenSchotten && v.id === "schotten" ? { ...v, id: "schotten.bak" } : v)), ...mod.bekleding],
    segmenten: { ...basis.segmenten, ...mod.segmenten },
    ...(mod.band.length ? { band: [...(basis.band ?? []), ...mod.band] } : {}),
    // DR4 (bouwplan 0.8.6): de mallen van de richels bij de hulpmiddelen (GV3)
    ...(mod.hulpmiddelen.length ? { hulpmiddelen: [...(basis.hulpmiddelen ?? []), ...mod.hulpmiddelen] } : {}),
    meldingen,
    modulair: mod.plan,
  };
}

/** OD4, AR2: de onderdelen en samenvoegingen: die van de basisdoos (O1 of O2), en daarna die van de modules (stap G). */
function bouwplan(r: TemplateResultaat, bekleding: Parameters<TemplateInfo["bouwplan"]>[1]): Bouwplan {
  // de basisdoos is te herkennen aan zijn kast (O2) of het ontbreken ervan (O1)
  const basis = r.blokken.some((b) => b.groep === "kast") ? O2 : O1;
  // MR21, MR23, MR24: daarna de steunen en de losse bakken
  return modulesBouwplan(r, basis.bouwplan(r, bekleding));
}

/** MU12: de kaarten van de groep Modulair: Lege basisdoos, Naaidoos en Schrijfdoos. */
const presets: Preset[] = Object.entries(VOORBEELDEN)
  .filter(([, v]) => v.kaart)
  .map(([id, v]) => ({ id, parameters: { ...v.invoer }, modulair: v.modulair }));

export const MODULAIR: TemplateInfo = {
  id: "modulair",
  // H27, MA1: invoer Li, Wi, Hi; standaard de Lege basisdoos
  invoer: { ...VOORBEELDEN.leeg.invoer },
  // MK10: hs (H11.2), hd (MR15), uk en g (H11.3) zijn vrij te geven
  afgeleid: ["hs", "hd", "uk", "g"],
  // MA7: de vakindeling staat in de boom (`modulair.ruimte`), niet in `segmenten`
  segmenten: {},
  presets,
  bereken,
  bouwplan,
};
