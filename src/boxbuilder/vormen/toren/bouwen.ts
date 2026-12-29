// H27.31, TO1–TO3: het bouwen van de basis toren (hierheen uit kern/modulair/bouw.ts, onderhoud 0.9.9). Geen DOM.
import type { BouwHulp } from "../../kern/contract/vorm";
import { type Ontwerp, standaardInstellingen } from "../../kern/ontwerp";
import { O1 } from "../../kern/templates/o1-vakkenbak";
import { BAKKENTOREN, berekenBakkentoren, torenMaten } from "../../kern/templates/bakkentoren";
import { alleRompen, laagVan, metTorenInvoer, rompenZonderPlaats, rompSoorten, torenBak } from "../../kern/modulair/rompen";
import { gebouwdeBakken, plaatsTorenBak, torenDekselEerst, torenFouten, torenKaderRemedie, torenMetBakken } from "../../kern/modulair/toren";
import type { TemplateMelding, TemplateResultaat } from "../../kern/templates/type";
import { dikten } from "../../kern/templates/gemeen";
import { SEGMENT_DOOS, STANDAARD_MODULAIR } from "../../kern/modulair/boom";
import { doosMaten } from "../../kern/modulair/cellen";
import { kaderFouten } from "../../kern/modulair/kaders";
import { bouwModules, type ModulairPlan } from "../../kern/modulair/modules";
import type { Vec3 } from "../../kern/ruimte";
import { BASIS } from "../../kern/modulair/basis";

// 27.31, TO1 (0.9.6), RP1: de toren: de template Bakkentoren met de invoer van H17.2; de vakindeling van elke romp is
// de vakindeling van het segment van haar bak (laag1 … laagN, K6), zoals MA7 bij het segment "bak"
export function torenOntwerp(o: Ontwerp): Ontwerp {
  const ot = metTorenInvoer(o);
  const segmenten = Object.fromEntries(alleRompen(ot).map((r) => [r.romp, { ...(o.segmenten?.[r.romp] ?? {}), vakindeling: r.ontwerp.modulair!.ruimte.vakindeling }]));
  return { ...ot, template: BAKKENTOREN.id, segmenten: { ...(o.segmenten ?? {}), ...segmenten } };
}

/**
 * 27.31, TO1, TO3 (0.9.6, V516, V524): de basis toren. De constructie is die van de Bakkentoren, ongewijzigd: zonder
 * modules dezelfde uitvoer (TO3). Elke bak is een romp (RP1). Een lege bak en een bak met alleen vakken bouwt de
 * Bakkentoren (K6: de schotten van zijn segment); zijn cellen staan in het plan, met het pad van de romp ervoor
 * (`laag2~0.0.0`). Een bak met inhoud (niveaus, dekken, losse bakken, plateaus, inzetten, lades, kleppen; stap C deel 3)
 * rekent de motor uit als een doos met één ruimte, zoals een romp van de ladetoren en een zwenkbak; hij komt op zijn
 * plaats in de toren (`plaatsTorenBak`) in plaats van de bak van de Bakkentoren (RP5: een eigen soort, eigen codes). De
 * kaders van MA8 gelden per bak, met de remedie van de toren (TO1); de regels van TO2 komen erbij als melding (een
 * bestand; het gereedschap weigert ze). Met de scharnierhoek voor spiegelt de toren (M9), met de cellen en de modules mee.
 */
export function berekenToren(o: Ontwerp, hulp: BouwHulp): TemplateResultaat {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const ot = metTorenInvoer(o);
  // RP5 (stap C deel 3): de bakken met inhoud bouwt de basis toren zelf; de Bakkentoren laat ze weg
  const gebouwd = gebouwdeBakken(ot);
  const basis = gebouwd.size ? berekenBakkentoren(torenOntwerp(o), gebouwd) : BAKKENTOREN.bereken(torenOntwerp(o));
  const { t, p } = dikten(o);
  const achter = torenMaten(ot).achter;
  const meldingen: TemplateMelding[] = [...basis.meldingen];
  const gezien = new Set(meldingen.map((x) => JSON.stringify(x)));
  const meld = (x: TemplateMelding) => {
    const k = JSON.stringify(x);
    if (!gezien.has(k)) meldingen.push(x);
    gezien.add(k);
  };
  const cellen: ModulairPlan["cellen"] = [];
  const soorten = gebouwd.size ? rompSoorten(ot) : [];
  const geplaatst: ReturnType<typeof plaatsTorenBak>[] = [];
  for (const r of alleRompen(ot)) {
    const k = laagVan(r.romp)!;
    const doos = doosMaten(r.ontwerp);
    // TO1: de kaders per bak; de bak telt als de doos
    const kaders = kaderFouten(r.ontwerp, doos);
    for (const f of kaders) {
      const remedie = torenKaderRemedie(f.code, f.waarden);
      meldingen.push(remedie ? { code: `toren-${remedie === "torenKaderHoogte" ? "kader-hoogte" : "kader-breedte"}`, waarden: { ...f.waarden, bak: k } } : { code: `kader-${f.code}`, waarden: { ...f.waarden, bak: k } });
    }
    const zonderVak = hulp.zonderVak(r.ontwerp.modulair!);
    meldingen.push(...zonderVak);
    if (gebouwd.has(k)) {
      // RP1, RP5: de bak als een doos met één ruimte, in haar eigen assen; het deksel, de klepstop en de acrylspiegel
      // van de basis horen niet bij een bak (de tabel BASIS; hieronder gemeld)
      const { klepstop: _k, acrylspiegel: _a, ...zonder } = r.ontwerp.modulair!;
      void _k;
      void _a;
      const g = plaatsTorenBak(ot, r.romp, hulp.berekenRomp({ ...r.ontwerp, modulair: zonder }, r.romp), soorten);
      geplaatst.push(g);
      cellen.push(...g.cellen);
      // de meldingen van de bak; die van de kaders en van een vak dat verdween staan er hierboven al, met de bak erbij
      const al = new Set([...kaders.map((f) => JSON.stringify({ code: `kader-${f.code}`, waarden: f.waarden })), ...zonderVak.map((x) => JSON.stringify(x))]);
      for (const x of g.r.meldingen) if (!al.has(JSON.stringify(x))) meld(x);
      continue;
    }
    // de cellen van de bak (MK5): de netto ruimte begint p binnen de bodem A van de bak, op de beklede bodem
    const A = basis.blokken.find((b) => b.id === `L${k}A`);
    const seg = basis.segmenten[r.romp];
    if (!A || !seg) continue;
    // M9: de blokken zijn bij de scharnierhoek voor gespiegeld in z; de cellen rekenen in de bak vóór het spiegelen
    const z0 = achter ? A.min[2] : -A.max[2];
    const mod = bouwModules(doos, [A.min[0] + p, seg.voet, z0 + p], t, p, o.instellingen.o ?? standaardInstellingen.o);
    for (const c of mod.plan.cellen) {
      const [min, max]: [Vec3, Vec3] = achter ? [c.min, c.max] : [[c.min[0], c.min[1], -c.max[2] + 0], [c.max[0], c.max[1], -c.min[2] + 0]];
      cellen.push({ ...c, pad: `${r.voor}${c.pad}`, min, max });
    }
  }
  // TO2: wat in een toren niet mag (uit een bestand): een melding met de reden
  // TO2 (c) (0.9.6, stap D; V580): bij een deksel is de remedie van `torenVrijeHoogte` alleen "zet dit in de bovenste bak"
  // ("kies een deksel in plaats van een dak" klopt daar niet): een eigen tekst, zoals de weigering van het gereedschap
  for (const f of torenFouten(ot)) meldingen.push({ code: `toren-${f.code}${f.code === "torenVrijeHoogte" && f.remedie?.endsWith(".deksel") ? "Deksel" : ""}`, waarden: f.waarden });
  // RP1, RP6: een romp zonder plaats (een laag boven n): bewaard, niet gebouwd
  for (const naam of rompenZonderPlaats(ot)) meldingen.push({ code: "romp-zonder-plaats", waarden: { romp: naam } });
  // KT1, SPI1 (V564): de klepstop en de acrylspiegel van de basis horen bij het deksel K3 of F; de toren heeft die
  // plaat niet (de tabel BASIS): uit een bestand een melding, niet gebouwd (het gereedschap weigert ze)
  if (m.klepstop) meldingen.push({ code: "toren-klepstop", waarden: {} });
  if (m.acrylspiegel) meldingen.push({ code: "toren-acrylspiegel", waarden: {} });
  const kaal: TemplateResultaat = { ...basis, template: "modulair", meldingen, modulair: { bakken: [], steunen: [], cellen } };
  return geplaatst.length ? torenMetBakken(ot, kaal, geplaatst, hulp.voegHulpmiddel) : torenDekselEerst(ot, kaal);
}

/**
 * 27.31, TO1 (0.9.6, V516), MR16: één bak van de toren als de basisdoos van de motor: de bouwsteen bak (O1, zonder
 * deksel) met Li, Wi en Hi van `torenBak` en de vakindeling van de romp. `o` is het ontwerp gezien vanuit de romp
 * (`rompOntwerp`); de instellingen van haar segment (laag1 … laagN, H12.2) gelden voor het segment "bak".
 */
export function torenBakBasis(o: Ontwerp, romp: string | undefined): TemplateResultaat {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const par = (w: number) => ({ waarde: w, bron: "template" as const, status: "vastgezet" as const });
  const { Li, Wi, Hi } = torenBak(o);
  const { deksel: _d, ...parameters } = o.parameters;
  void _d;
  return O1.bereken({
    ...o,
    template: O1.id,
    parameters: { ...parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi) },
    segmenten: { ...(o.segmenten ?? {}), [SEGMENT_DOOS]: { ...(o.segmenten?.[romp ?? BASIS[m.basis].segment] ?? {}), vakindeling: m.ruimte.vakindeling } },
  });
}
