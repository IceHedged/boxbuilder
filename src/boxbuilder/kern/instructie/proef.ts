// Bouwplan 0.8.5, D3 en MU11 (AR9): de proef van de handleiding van één ontwerp: `maakBeeldmodel` zonder harde fout
// (N45) en alle beeldcontroles (BC…). Eén bron voor de matrix (tests/helpers/composities.ts) en voor de controle
// tijdens het ontwerpen (de web worker van de Studio, MU11): geen tweede weg naar een oordeel (G6). Geen DOM.
import { handleidingVlakken, type Tekst as HTekst } from "../handleiding";
import type { Ontwerp } from "../ontwerp";
import type { TemplateResultaat } from "../templates/type";
import { RECEPTEN } from "./bekleden";
import { alleBeelden, BC, BC_EXTRA, bc16, bc8, beeldcontrole, beeldcontroleExtra } from "./controle";
import type { Tekst } from "./handeling";
import { veelhoekenVan } from "./raster";
import { maakBeeldmodel } from "./stappen";

/** Wat de proef van de tekenlaag nodig heeft (de kern kent geen SVG): de zin als tekst, de volgorde van de vlakken, en het aantal regels van een zin. */
export interface ProefHulp {
  tekst: (t: Tekst | HTekst) => string;
  volgorde: Parameters<typeof beeldcontrole>[2];
  /** BC22: het aantal regels van een zin in het smalste kader van de pagina. */
  regels: (zin: string) => number;
}

/** De controles van de beeldproef, in vaste volgorde. */
export const BEELDPROEF: readonly string[] = ["N45", ...BC, "BC16", "reserve", ...BC_EXTRA];

/** D3: per controle de fouten (tekst, begint met "beeld <id>:" waar de fout bij een beeld hoort). */
export function beeldproef(o: Ontwerp, r: TemplateResultaat, hulp: ProefHulp): Record<string, string[]> {
  const fouten: Record<string, string[]> = Object.fromEntries(BEELDPROEF.map((c) => [c, [] as string[]]));
  try {
    const { model, staat, stappen, fouten: hard } = maakBeeldmodel(o, r);
    fouten.N45 = hard.map(String);
    const kleuren = [...new Set(alleBeelden(model).flatMap((b) => [...b.papier.map((p) => p.materiaal.kleur), ...b.delen.flatMap((d) => (d.bekleed ?? []).flatMap((x) => (x.materiaal.soort !== "karton" ? [x.materiaal.kleur] : [])))]))];
    const ctx = { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: hulp.tekst as (t: Tekst) => string, recepten: RECEPTEN, papierKleuren: kleuren };
    const f = beeldcontrole(model, ctx, hulp.volgorde, BC.filter((x) => x !== "BC8"));
    for (const code of BC) if (code !== "BC8") fouten[code] = f[code];
    // BC8: alleen beelden zonder overlap van karton (waar BC3 de fout al vindt, bestaat geen goede volgorde)
    const overlap = new Set(f.BC3.filter((x) => x.includes("overlappen")).map((x) => x.split(":")[0]));
    const zonder = { ...model, stappen: model.stappen.map((s) => ({ ...s, beelden: s.beelden.filter((b) => !overlap.has(`beeld ${b.id}`)) })) };
    fouten.BC8 = bc8(zonder, hulp.volgorde, 0.995, 1000);
    fouten.BC16 = bc16(model);
    fouten.reserve = alleBeelden(model).filter((b) => /^h(uitleg|kop)\./.test(b.zin.sleutel)).map((b) => `beeld ${b.id}: ${b.zin.sleutel}`);
    const extra = beeldcontroleExtra(model, ctx, hulp.regels);
    for (const code of BC_EXTRA) fouten[code] = extra[code];
    if (alleBeelden(model).length === 0) fouten.N45!.push("geen beelden");
  } catch (e) {
    fouten.N45!.push(`gooit: ${(e as Error).message}`);
  }
  return fouten;
}
