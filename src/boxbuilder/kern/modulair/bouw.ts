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
import { bouwModules, modulesBouwplan, type WandOpening } from "./modules";
import type { Kant } from "./boom";
import { plaat } from "../bouwstenen/karton";
import type { Blok3D } from "../ruimte";
import type { Bekledingsvlak, Blokzijde } from "../bekleding/vlakken";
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
  if (!mod || (mod.plan.bakken.length === 0 && mod.plan.steunen.length === 0 && !mod.plan.celRuimtes?.length && !mod.plan.dekken?.length && !mod.plan.lades?.length && !mod.plan.kleppen?.length)) return { ...basis, template: "modulair", meldingen, ...(mod ? { modulair: mod.plan } : {}) };
  // LC4, OP2 (bouwplan 0.8.6): een wand met een volle opening wordt een strook boven (en onder)
  const wanden = metOpeningen(basis, mod.plan.openingen ?? []);
  // H12.9, SC1: met schotten in een losse bak heeft elke gastheer zijn eigen vlak; dat van de doos heet "schotten.bak"
  const eigenSchotten = mod.bekleding.some((v) => /^schotten\./.test(v.id));
  return {
    ...basis,
    template: "modulair",
    karton: [...wanden.karton, ...mod.karton],
    blokken: [...wanden.blokken, ...mod.blokken],
    bekleding: [...wanden.bekleding.map((v) => (eigenSchotten && v.id === "schotten" ? { ...v, id: "schotten.bak" } : v)), ...mod.bekleding],
    // LC7 (bouwplan 0.8.6): de lades in de cellen; KP2: de dekseltjes gaan omhoog
    ...(mod.lades.length ? { lades: [...(basis.lades ?? []), ...mod.lades] } : {}),
    // KP4, KP7 (bouwplan 0.8.6): de kleppen draaien om hun linnen scharnier
    ...(mod.scharnieren.length ? { scharnieren: [...(basis.scharnieren ?? []), ...mod.scharnieren] } : {}),
    ...(mod.linnenScharnieren.length ? { linnenScharnieren: mod.linnenScharnieren } : {}),
    segmenten: { ...basis.segmenten, ...mod.segmenten },
    ...(mod.band.length ? { band: [...(basis.band ?? []), ...mod.band] } : {}),
    // DR4 (bouwplan 0.8.6): de mallen van de richels bij de hulpmiddelen (GV3)
    ...(mod.hulpmiddelen.length ? { hulpmiddelen: [...(basis.hulpmiddelen ?? []), ...mod.hulpmiddelen] } : {}),
    meldingen,
    modulair: mod.plan,
  };
}

/** H1, bakBlokken: de wanden van de basisdoos per kant: B over de kopse kanten van C. */
const WAND: Record<Kant, string> = { achter: "B1", voor: "B2", links: "C1", rechts: "C2" };

/**
 * H27, LC4, OP2, LC9 (bouwplan 0.8.6): de wanden van de basisdoos met een volle opening. De wandplaat (B of C) vervalt;
 * er komt een strook boven (WB) en, als de opening niet op de onderrand begint, een strook onder (WO), met dezelfde
 * lengte en dikte (zoals de voorwand boven van de romp, H11.4). Een strook met hoogte 0 vervalt. De bekleding van de doos
 * krijgt de opening (BK1); het binnenkruis heeft aan die kant geen arm (H2 punt 5).
 */
function metOpeningen(basis: TemplateResultaat, openingen: WandOpening[]): Pick<TemplateResultaat, "karton" | "blokken" | "bekleding"> {
  if (openingen.length === 0) return basis;
  const karton = basis.karton.map((x) => ({ ...x }));
  let blokken = [...basis.blokken];
  const nieuw = new Map<string, string[]>();
  const codes = new Map<string, string>();
  const nr = { WB: 0, WO: 0 };
  for (const op of openingen) {
    const id = WAND[op.kant];
    const wand = blokken.find((b) => b.id === id);
    if (!wand) continue;
    // de plaat B of C: één minder in de stuklijst
    const regel = karton.find((x) => x.code === wand.code);
    if (regel) regel.aantal -= 1;
    const stroken: Blok3D[] = [];
    for (const [soort, h, y0] of [["WO", op.strookOnder, wand.min[1]], ["WB", op.strookBoven, wand.max[1] - op.strookBoven]] as const) {
      if (h <= 0) continue;
      const maat = `${soort}|${op.wand.lengte}|${h}`;
      if (!codes.has(maat)) {
        const code = `${soort}${++nr[soort]}`;
        codes.set(maat, code);
        karton.push({ ...plaat(code, op.wand.lengte, h, "overig"), aantal: 0 });
      }
      const code = codes.get(maat)!;
      karton.find((x) => x.code === code)!.aantal += 1;
      stroken.push({ ...wand, id: `${id}.${soort === "WB" ? "boven" : "onder"}`, code, min: [wand.min[0], y0, wand.min[2]], max: [wand.max[0], y0 + h, wand.max[2]] });
    }
    blokken = blokken.flatMap((b) => (b.id === id ? stroken : [b]));
    nieuw.set(id, stroken.map((b) => b.id));
  }
  const vervang = (ids: Blokzijde[]) => ids.flatMap((b) => (nieuw.has(b.id) ? nieuw.get(b.id)!.map((x) => ({ ...b, id: x })) : [b]));
  const open = [...new Set(openingen.map((o) => o.kant))];
  const openWand = new Set(open.map((k) => WAND[k]));
  const bekleding = basis.bekleding.map((v): Bekledingsvlak => {
    if (v.id === "bak.buiten") {
      const w = v.extra?.wanden;
      return {
        ...v,
        blokken: vervang(v.blokken),
        // BK1: de opening krijgt de omslag naar binnen, zoals een bovenrand
        openingen: [...(v.openingen ?? []), ...openingen.map((o) => ({ wand: o.kant, z0: o.z0, z1: o.z1 }))],
        ...(w ? { extra: { ...v.extra, wanden: Object.fromEntries(Object.entries(w).map(([k, x]) => [k, nieuw.get(x)?.at(-1) ?? x])) as typeof w } } : {}),
      };
    }
    // H2 punt 5: het binnenkruis zonder arm aan de kant van elke opening; de stroken van die wand liggen dan niet onder
    // het vel (BC19)
    if (v.id === "bak.binnen") return { ...v, blokken: v.blokken.filter((b) => !openWand.has(b.id)), extra: { ...v.extra, zonderArm: open.length === 1 ? open[0]! : open } };
    return { ...v, blokken: vervang(v.blokken) };
  });
  return { karton: karton.filter((x) => x.aantal > 0), blokken, bekleding };
}

/** OD4, AR2: de onderdelen en samenvoegingen: die van de basisdoos (O1 of O2), en daarna die van de modules (stap G). */
function bouwplan(r: TemplateResultaat, bekleding: Parameters<TemplateInfo["bouwplan"]>[1]): Bouwplan {
  // de basisdoos is te herkennen aan zijn kast (O2) of het ontbreken ervan (O1)
  const basis = r.blokken.some((b) => b.groep === "kast") ? O2 : O1;
  // MR21, MR23, MR24: daarna de steunen en de losse bakken
  return modulesBouwplan(r, basis.bouwplan(r, bekleding));
}

/** MU12: de kaarten van de groep Modulair: Lege basisdoos, Naaidoos en Schrijfdoos; MU26 (bouwplan 0.8.6): Sieradendoos en Theedoos. */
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
