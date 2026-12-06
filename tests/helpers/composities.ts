// Bouwplan 0.8.5, stap D (D2–D4; plan AR6): de compositiematrix. Een generator van ontwerpen met een vaste seed, en
// de proef per ontwerp. Fase 1: de 19 kaarten × 3 maatvarianten (standaard, alle invoer × 0,8, alle invoer × 1,3).
// In fase 2 en 3 komen de modulaire bomen en de Magneetdoos erbij (MT2).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingVlakken } from "../../src/boxbuilder/kern/handleiding";
import { RECEPTEN } from "../../src/boxbuilder/kern/instructie/bekleden";
import { alleBeelden, BC, BC_EXTRA, bc16, bc3, bc8, beeldcontrole, beeldcontroleExtra } from "../../src/boxbuilder/kern/instructie/controle";
import { veelhoekenVan } from "../../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../../src/boxbuilder/kern/instructie/stappen";
import { INVARIANTEN, INV_CODES } from "../../src/boxbuilder/kern/invarianten";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan, templateInfo } from "../../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates/type";
import { isAantal } from "../../src/boxbuilder/kern/velden";
import { teksten } from "../../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../../src/boxbuilder/teken/bsp";
import { breek } from "../../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../../src/boxbuilder/teken/stapblad";
import { vertaal, type Sleutel } from "../../src/i18n";

/** D2: de vaste seed van de matrix. */
export const SEED = 85;

/** D2: een kleine generator van willekeurige getallen 0 … 1 met een vaste seed (mulberry32). */
export function willekeur(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** D2: de maatvarianten: alle invoer × de factor. */
export const MAATVARIANTEN = [
  { id: "standaard", factor: 1 },
  { id: "klein", factor: 0.8 },
  { id: "groot", factor: 1.3 },
] as const;
export type Variant = (typeof MAATVARIANTEN)[number]["id"];

export interface Compositie {
  /** "<kaart>@<variant>", bijv. "o1-pennenbak@klein". */
  id: string;
  kaart: string;
  variant: Variant;
  maak: () => Ontwerp;
}

/**
 * D2: alle invoer × de factor. "Invoer" is de invoer van de template (H11.6, `TemplateInfo.invoer`); een aantal (lades,
 * bakken, zijden) blijft. De maat gaat op 0,1 (geen ruis van de machine). Daarna de standaardtoewijzing van het papier
 * voor vlakken die erbij komen, zoals de app doet na een wijziging van een maat.
 */
export function schaal(o: Ontwerp, factor: number): Ontwerp {
  if (factor === 1) return o;
  const n: Ontwerp = { ...o, parameters: { ...o.parameters } };
  for (const k of Object.keys(templateInfo(o.template).invoer)) {
    const p = o.parameters[k];
    if (!p || isAantal(o.template, k)) continue;
    n.parameters[k] = { ...p, waarde: Math.round(p.waarde * factor * 10) / 10 };
  }
  return vulBekleding(n);
}

/** D2: de ontwerpen van de matrix, altijd in dezelfde volgorde. */
export function composities(): Compositie[] {
  return KAARTEN.flatMap((k) => {
    const kaart = k.preset ? `${k.template}-${k.preset}` : k.template;
    return MAATVARIANTEN.map((v) => ({
      id: `${kaart}@${v.id}`,
      kaart,
      variant: v.id,
      maak: () => schaal(nieuwOntwerpVan(k.template, "nl", k.preset, vertaal("nl", k.naam as Sleutel)), v.factor),
    }));
  });
}

/**
 * D3: het kleine deel voor `npm test`: `n` ontwerpen, gekozen met de vaste seed, elk met een andere maatvariant
 * (zolang n ≤ 3) en een andere kaart.
 */
export function steekproef(alle: Compositie[], n: number, seed = SEED): Compositie[] {
  const kans = willekeur(seed);
  const uit: Compositie[] = [];
  const rest = [...alle];
  while (uit.length < n && rest.length > 0) {
    const c = rest.splice(Math.floor(kans() * rest.length), 1)[0]!;
    const variant = MAATVARIANTEN[uit.length % MAATVARIANTEN.length]!.id;
    if (c.variant === variant && !uit.some((x) => x.kaart === c.kaart)) uit.push(c);
  }
  return uit;
}

// ------------------------------------------------------------------ de proef per ontwerp (D3)

/** D3: de controles van de proef, in vaste volgorde. */
export const CONTROLES: readonly string[] = ["bereken", ...INV_CODES, "N45", ...BC, "BC16", "reserve", ...BC_EXTRA];
/** Per controle de fouten (tekst). */
export type Uitkomst = Record<string, string[]>;

const leeg = (): Uitkomst => Object.fromEntries(CONTROLES.map((c) => [c, [] as string[]]));

export function telling(u: Uitkomst): Record<string, number> {
  return Object.fromEntries(CONTROLES.map((c) => [c, u[c]?.length ?? 0]));
}

/** D3, licht: `berekenTemplate` zonder fout en de invarianten van stap C. */
export function proefLicht(c: Compositie): { o?: Ontwerp; r?: TemplateResultaat; fouten: Uitkomst } {
  const fouten = leeg();
  let o: Ontwerp;
  let r: TemplateResultaat;
  try {
    o = c.maak();
    r = berekenTemplate(o);
  } catch (e) {
    fouten.bereken!.push(`gooit: ${(e as Error).message}`);
    return { fouten };
  }
  for (const code of INV_CODES) {
    try {
      fouten[code] = INVARIANTEN[code](r);
    } catch (e) {
      fouten[code] = [`gooit: ${(e as Error).message}`];
    }
  }
  return { o, r, fouten };
}

/**
 * D3: de hele proef: licht, en daarna `maakBeeldmodel` zonder harde fout (N45; ook een recept dat gooit) en alle
 * beeldcontroles, zoals tests/h25-beeldcontrole-08 en -081: BC1–BC15 (BC8 op de beelden zonder overlap van karton),
 * BC16, het reservebeeld en de extra controles.
 */
export function proef(c: Compositie): Uitkomst {
  const { o, r, fouten } = proefLicht(c);
  if (!o || !r) return fouten;
  try {
    const tk = teksten("nl");
    const { model, staat, stappen, fouten: hard } = maakBeeldmodel(o, r);
    fouten.N45 = hard.map(String);
    const kleuren = [...new Set(alleBeelden(model).flatMap((b) => [...b.papier.map((p) => p.materiaal.kleur), ...b.delen.flatMap((d) => (d.bekleed ?? []).flatMap((x) => (x.materiaal.soort !== "karton" ? [x.materiaal.kleur] : [])))]))];
    const ctx = { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: (t: Parameters<typeof zinTekst>[1]) => zinTekst(tk, t), recepten: RECEPTEN, papierKleuren: kleuren };
    const volgorde: Parameters<typeof beeldcontrole>[2] = (b) => bspStukken(veelhoekenVan(b), b.camera);
    const f = beeldcontrole(model, ctx, volgorde, BC.filter((x) => x !== "BC8"));
    for (const code of BC) if (code !== "BC8") fouten[code] = f[code];
    // BC8: alleen beelden zonder overlap van karton (waar BC3 de fout al vindt, bestaat geen goede volgorde)
    const overlap = new Set(f.BC3.filter((x) => x.includes("overlappen")).map((x) => x.split(":")[0]));
    const zonder = { ...model, stappen: model.stappen.map((s) => ({ ...s, beelden: s.beelden.filter((b) => !overlap.has(`beeld ${b.id}`)) })) };
    fouten.BC8 = bc8(zonder, volgorde, 0.995, 1000);
    fouten.BC16 = bc16(model);
    fouten.reserve = alleBeelden(model).filter((b) => /^h(uitleg|kop)\./.test(b.zin.sleutel)).map((b) => `beeld ${b.id}: ${b.zin.sleutel}`);
    // BC22: het smalste kader van de pagina (3 kolommen met "Nodig") is 73 mm breed
    const extra = beeldcontroleExtra(model, ctx, (z) => breek(z, 73 - 1, BLAD.zin).length);
    for (const code of BC_EXTRA) fouten[code] = extra[code];
    if (alleBeelden(model).length === 0) fouten.N45!.push("geen beelden");
  } catch (e) {
    fouten.N45!.push(`gooit: ${(e as Error).message}`);
  }
  return fouten;
}

// ------------------------------------------------------------------ de nullijn (D4)

export const NULLIJN = "tests/fixtures/0.8.5/nullijn.json";

export interface Nullijn {
  ontwerpen: number;
  /** Per controle het aantal fouten over alle ontwerpen. */
  totaal: Record<string, number>;
  /** Per kaart (3 maatvarianten samen) en per controle; alleen wat niet 0 is. */
  perKaart: Record<string, Record<string, number>>;
  perOntwerp: Record<string, Record<string, number>>;
  /** Per controle en per ontwerp de eerste fout, om te lezen. */
  voorbeelden: Record<string, Record<string, string>>;
}

export function leesNullijn(): Nullijn {
  return JSON.parse(readFileSync(NULLIJN, "utf8")) as Nullijn;
}

export function schrijfNullijn(perOntwerp: Nullijn["perOntwerp"], voorbeelden: Nullijn["voorbeelden"]): Nullijn {
  const ids = Object.keys(perOntwerp);
  const totaal = Object.fromEntries(CONTROLES.map((c) => [c, ids.reduce((s, id) => s + (perOntwerp[id]![c] ?? 0), 0)]));
  const perKaart: Nullijn["perKaart"] = {};
  for (const id of ids) {
    const kaart = id.split("@")[0]!;
    for (const c of CONTROLES) {
      const n = perOntwerp[id]![c] ?? 0;
      if (n > 0) (perKaart[kaart] ??= {})[c] = (perKaart[kaart]![c] ?? 0) + n;
    }
  }
  const uit: Nullijn = { ontwerpen: ids.length, totaal, perKaart, perOntwerp, voorbeelden };
  if (!existsSync("tests/fixtures/0.8.5")) mkdirSync("tests/fixtures/0.8.5", { recursive: true });
  writeFileSync(NULLIJN, JSON.stringify(uit, null, 1) + "\n");
  return uit;
}
