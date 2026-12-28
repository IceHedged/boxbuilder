// Bouwplan 0.8.5, D3 en MU11 (AR9): de proef van de handleiding van één ontwerp: `maakBeeldmodel` zonder harde fout
// (N45) en alle beeldcontroles (BC…). Eén bron voor de matrix (tests/helpers/composities.ts) en voor de controle
// tijdens het ontwerpen (de web worker van de Studio, MU11): geen tweede weg naar een oordeel (G6). Geen DOM.
import { handleidingStappen, handleidingVlakken, type HStap, type Tekst as HTekst } from "../handleiding";
import type { Ontwerp } from "../ontwerp";
import type { TemplateResultaat } from "../templates/type";
import { RECEPTEN } from "./bekleden";
import { alleBeelden, BC, BC_EXTRA, bc16, bc8, beeldcontrole, beeldcontroleExtra } from "./controle";
import type { Tekst } from "./handeling";
import { metZichtGeheugen, veelhoekenVan } from "./raster";
import { maakBeeldmodel } from "./stappen";
import { metNummers, type ModelDeel } from "./rompen";
import { losseRompen } from "../modulair/romp-los";
import { padInRomp } from "../modulair/rompen";

/** Wat de proef van de tekenlaag nodig heeft (de kern kent geen SVG): de zin als tekst, de volgorde van de vlakken, en het aantal regels van een zin. */
export interface ProefHulp {
  tekst: (t: Tekst | HTekst) => string;
  volgorde: Parameters<typeof beeldcontrole>[2];
  /** BC22: het aantal regels van een zin in het smalste kader van de pagina. */
  regels: (zin: string) => number;
  /** HS26, BC39 (bouwplan 0.8.8): de labels van elk beeld in zijn kader op de pagina (teken/labelcontrole.ts, `bc39`). */
  labels?: (m: ReturnType<typeof maakBeeldmodel>["model"]) => string[];
  /** HS7, V128 (bouwplan 0.8.7): de tekst in het Engels (BC22 toetst beide talen). */
  tekstEn?: (t: Tekst | HTekst) => string;
  /** BC12, V870 (0.9.7, stap E): de Nederlandse tekst, als `tekst` Engels is (de app in het Engels). */
  tekstNl?: (t: Tekst | HTekst) => string;
  /** SD1 (bouwplan 0.8.8): de rekentijd per deel van de proef, in ms. Alleen meten: de uitkomst hangt er niet van af. */
  meet?: (deel: ProefDeel, ms: number) => void;
  /** SD21 (bouwplan 0.8.8): het beeldmodel van de proef, voor de matrixhash. Alleen lezen. */
  zie?: (model: ReturnType<typeof maakBeeldmodel>["model"]) => void;
  /**
   * O5-1, V390 (ronde 0.9.3, versie 0.9.4): een extra controle op het beeldmodel, ná de beeldproef en in hetzelfde
   * geheugen van het zicht (SD13), zodat het zicht van elk beeld één keer gerekend wordt (BC2c). Alleen lezen.
   */
  ook?: (model: ReturnType<typeof maakBeeldmodel>["model"]) => void;
}

/** SD1: de delen van de proef waarvan `npm run meet` de tijd toont (het template meet de aanroeper). */
export const PROEFDELEN = ["beeldmodel", "beeldcontrole", "BC8", "extra"] as const;
export type ProefDeel = (typeof PROEFDELEN)[number];

/** De controles van de beeldproef, in vaste volgorde. */
export const BEELDPROEF: readonly string[] = ["N45", ...BC, "BC16", "reserve", ...BC_EXTRA];

/** D3: per controle de fouten (tekst, begint met "beeld <id>:" waar de fout bij een beeld hoort). */
export function beeldproef(o: Ontwerp, r: TemplateResultaat, hulp: ProefHulp): Record<string, string[]> {
  const fouten: Record<string, string[]> = Object.fromEntries(BEELDPROEF.map((c) => [c, [] as string[]]));
  // SD1: de klok loopt alleen als de aanroeper meet
  let t = hulp.meet ? performance.now() : 0;
  const klok = (deel: ProefDeel): void => {
    if (!hulp.meet) return;
    const nu = performance.now();
    hulp.meet(deel, nu - t);
    t = nu;
  };
  try {
    const uit = maakBeeldmodel(o, r);
    klok("beeldmodel");
    hulp.zie?.(uit.model);
    // H27.31, RP5 (V585, V587; 0.9.6, stap E): een doos met meer rompen: dezelfde controles op het geheel en op elke
    // losse doos, elk met haar eigen stappen, staat en vlakken; de fouten met de nummers van de samengestelde handleiding
    const s = uit.samengesteld;
    const delen: { deel: ModelDeel; romp?: number }[] = s ? [{ deel: s.geheel }, ...s.rompen.map((x, i) => ({ deel: x.uit, romp: i }))] : [{ deel: { o, r, model: uit.model, staat: uit.staat, stappen: uit.stappen, fouten: uit.fouten } }];
    for (const { deel, romp } of delen) {
      const f = controles(deel, hulp, klok, s ? undefined : hulp.ook);
      for (const [code, lijst] of Object.entries(f)) fouten[code]!.push(...(s ? lijst.map((x) => metNummers(x, s, romp)) : lijst));
    }
    if (s) metZichtGeheugen(() => hulp.ook?.(uit.model));
    if (alleBeelden(uit.model).length === 0) fouten.N45!.push("geen beelden");
  } catch (e) {
    fouten.N45!.push(`gooit: ${(e as Error).message}`);
  }
  return fouten;
}

/** De controles van de beeldproef op één doos (bij meer rompen: het geheel of één losse doos, RP5). */
function controles(deel: ModelDeel, hulp: ProefHulp, klok: (deel: ProefDeel) => void, ook?: (model: ModelDeel["model"]) => void): Record<string, string[]> {
  const { o, r, model, staat, stappen } = deel;
  const fouten: Record<string, string[]> = Object.fromEntries(BEELDPROEF.map((c) => [c, [] as string[]]));
  fouten.N45 = deel.fouten.map(String);
  // SD13, G19 (bouwplan 0.8.8, stap H): het model is af; de controles rekenen het zicht van elk beeld één keer (BC38, BC39)
  metZichtGeheugen(() => {
    const kleuren = [...new Set(alleBeelden(model).flatMap((b) => [...b.papier.map((p) => p.materiaal.kleur), ...b.delen.flatMap((d) => (d.bekleed ?? []).flatMap((x) => (x.materiaal.soort !== "karton" ? [x.materiaal.kleur] : [])))]))];
    const ctx = { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: hulp.tekst as (t: Tekst) => string, ...(hulp.tekstEn ? { tekstEn: hulp.tekstEn as (t: Tekst) => string } : {}), ...(hulp.tekstNl ? { tekstNl: hulp.tekstNl as (t: Tekst) => string } : {}), recepten: RECEPTEN, papierKleuren: kleuren };
    const f = beeldcontrole(model, ctx, hulp.volgorde, BC.filter((x) => x !== "BC8"));
    for (const code of BC) if (code !== "BC8") fouten[code] = f[code]!;
    klok("beeldcontrole");
    // BC8: alleen beelden zonder overlap van karton (waar BC3 de fout al vindt, bestaat geen goede volgorde)
    const overlap = new Set(f.BC3!.filter((x) => x.includes("overlappen")).map((x) => x.split(":")[0]));
    const zonder = { ...model, stappen: model.stappen.map((s) => ({ ...s, beelden: s.beelden.filter((b) => !overlap.has(`beeld ${b.id}`)) })) };
    fouten.BC8 = bc8(zonder, hulp.volgorde, 0.995, 1000);
    klok("BC8");
    fouten.BC16 = bc16(model);
    fouten.reserve = alleBeelden(model).filter((b) => /^h(uitleg|kop)\./.test(b.zin.sleutel)).map((b) => `beeld ${b.id}: ${b.zin.sleutel}`);
    const extra = beeldcontroleExtra(model, ctx, hulp.regels, hulp.labels);
    for (const code of BC_EXTRA) fouten[code] = extra[code]!;
    klok("extra");
    ook?.(model);
  });
  return fouten;
}

// ------------------------------------------------------------------ het oordeel (MU11, MT2)

/**
 * MT2 (D4): BC2b en BC3x in een bekleedstap komen uit de bestaande bekleedrecepten (bak buiten, bak binnen, schot,
 * kast); zij staan op elke kaart in de nullijn en worden in 0.8.5 niet hersteld. Zij tellen apart, als "bekend".
 */
export const BEKEND_IN_BEKLEEDSTAP: readonly string[] = ["BC2b", "BC3x"];

/** MU11: één fout van de handleiding, met de stap, het beeld en de cel (MA6) waar zij bij hoort. */
export interface ProefFout {
  code: string;
  tekst: string;
  stap?: number;
  /** "7a" */
  beeld?: string;
  /** Het pad van de cel; geen cel = de basisdoos. */
  cel?: string;
}

export interface Oordeel {
  /** De fouten die tellen (MT2), in de volgorde van `BEELDPROEF`. */
  fouten: ProefFout[];
  /** Het aantal bekende fouten in bekleedstappen (BC2b, BC3x). */
  bekend: number;
}

/**
 * MU11 ("een klik kiest de cel"): de cel van een stap. Een losse bak: de cel waarin hij staat; steunen: de cel waarvan
 * zij de hoogte dragen (ME1); schotten in een losse bak: de cel van die bak. Een stap van de basisdoos heeft geen cel.
 */
export function celVanStap(r: TemplateResultaat, s: HStap, o?: Ontwerp): string | undefined {
  // RP5 (V585; 0.9.6, stap E): een stap van een romp met eigen inhoud: de cel uit haar losse doos, met het pad van de romp
  if (s.romp !== undefined && o) {
    const los = losseRompen(o, r).find((d) => d.id === s.romp);
    const { romp: _romp, ...rest } = s;
    const cel = los ? celVanStap(los.r, rest) : undefined;
    return cel === undefined ? undefined : padInRomp(o, los!.romp, cel);
  }
  const plan = r.modulair;
  const naam = s.onderdeel ?? s.samenvoeging;
  if (!plan || !naam) return undefined;
  const bak = plan.bakken.find((b) => naam === b.id || naam.endsWith(`.${b.id}`));
  if (bak) return bak.exemplaren[0]?.pad;
  // DR5 (bouwplan 0.8.6): ook richels ("richelsPlaatsen.bak.1")
  const steun = plan.steunen.find((x) => naam === x.id || naam === `steunenPlaatsen.${x.id.replace(/^steunen\./, "")}` || naam === `richelsPlaatsen.${x.id.replace(/^richels\./, "")}`);
  if (steun) return steun.exemplaren[0]?.[0]?.eigenaar;
  const rest = naam.slice(naam.indexOf(".") + 1);
  return /^schotten(Plaatsen)?\./.test(naam) && plan.cellen.some((c) => c.pad === rest) ? rest : undefined;
}

/** MT2, MU11: de fouten van de beeldproef, gesplitst in wat telt en wat bekend is; elke fout met stap, beeld en cel. */
export function splitsBekend(ruw: Record<string, string[]>, stappen: HStap[], r: TemplateResultaat, o?: Ontwerp): Oordeel {
  const perNummer = new Map(stappen.map((s) => [s.nummer, s]));
  const fouten: ProefFout[] = [];
  let bekend = 0;
  for (const [code, lijst] of Object.entries(ruw)) {
    for (const tekst of lijst) {
      const m = /^beeld ((\d+)[a-z]*)/.exec(tekst);
      const stap = m ? perNummer.get(Number(m[2])) : undefined;
      if (stap?.soort === "bekleed" && BEKEND_IN_BEKLEEDSTAP.includes(code)) {
        bekend++;
        continue;
      }
      const cel = stap ? celVanStap(r, stap, o) : undefined;
      fouten.push({ code, tekst, ...(m ? { stap: Number(m[2]), beeld: m[1]! } : {}), ...(cel !== undefined ? { cel } : {}) });
    }
  }
  return { fouten, bekend };
}

/** MU11 (AR9): het oordeel over de handleiding van één ontwerp: de beeldproef van de matrix, met de maat van MT2. */
export function oordeel(o: Ontwerp, r: TemplateResultaat, hulp: ProefHulp): Oordeel {
  const ruw = beeldproef(o, r, hulp);
  let stappen: HStap[] = [];
  try {
    stappen = handleidingStappen(o, r);
  } catch {
    // de fout staat al in N45
  }
  return splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, ruw[c] ?? []])), stappen, r, o);
}
