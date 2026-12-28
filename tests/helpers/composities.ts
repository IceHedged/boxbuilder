// Bouwplan 0.8.5, stap D (D2–D4; plan AR6): de compositiematrix. Een generator van ontwerpen met een vaste seed, en
// de proef per ontwerp. Fase 1: de 19 kaarten × 3 maatvarianten (standaard, alle invoer × 0,8, alle invoer × 1,3).
// In fase 2 en 3 komen de modulaire bomen en de Magneetdoos erbij (MT2).
import { schotflapFouten } from "./schotflap";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { beeldmodelHash } from "../../scripts/referenties";
import { berekenPapier } from "../../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { BC, BC_EXTRA, bc2c, BC2C } from "../../src/boxbuilder/kern/instructie/controle";
import { veelhoekenVan } from "../../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../../src/boxbuilder/kern/instructie/stappen";
import { BEELDPROEF, BEKEND_IN_BEKLEEDSTAP, beeldproef, type ProefHulp } from "../../src/boxbuilder/kern/instructie/proef";
import { INVARIANTEN, INV_CODES } from "../../src/boxbuilder/kern/invarianten";
import { zetOm } from "../../src/boxbuilder/kern/modulair/zet-om";
import type { Ontwerp, Sluiting, Vakindeling } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan, templateInfo } from "../../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates/type";
import { isAantal } from "../../src/boxbuilder/kern/velden";
import { teksten } from "../../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../../src/boxbuilder/teken/bsp";
import { breek } from "../../src/boxbuilder/teken/handleiding";
import { bc39 } from "../../src/boxbuilder/teken/labelcontrole";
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
  // TO1 (0.9.6): een modulaire toren heeft de invoer van de Bakkentoren (H17.2)
  const toren = o.modulair?.basis === "toren";
  if (toren) {
    for (const k of ["Ab", "Db", "H", "hb"]) if (o.parameters[k]) n.parameters[k] = { ...o.parameters[k]!, waarde: Math.round(o.parameters[k]!.waarde * factor * 10) / 10 };
    return vulBekleding(n);
  }
  // LO3 (0.9.6): de vaste niveaus van een ladetoren gaan mee; anders is er in de maat klein geen plaats voor de bovenste lade
  if (o.modulair?.basis === "ladetoren") {
    const m = structuredClone(o.modulair);
    for (const r of [m.ruimte, ...Object.values(m.rompen ?? {}).map((x) => x.ruimte)])
      for (const cel of Object.values(r.inhoud)) for (const nv of cel) if (nv.hoogte) nv.hoogte = { ...nv.hoogte, waarde: Math.round(nv.hoogte.waarde * factor * 10) / 10 };
    n.modulair = m;
  }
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
 * 27.33, OZ1–OZ3 (stap C3): de vijf kaarten die het menu omzet, zoals de gebruiker ze krijgt (zetOm), in de drie maten. Zij
 * horen bij de matrix van de modulaire doos (tests/h27-matrix.zwaar.test.ts), met een eigen id: `omgezet-o1@standaard`.
 * De kaarten van `composities` blijven de oude template: een bestand volgens EK4 houdt haar.
 */
export const OMGEZETTE_TEMPLATES: readonly string[] = ["o1", "o2", "bakkentoren"];
export function omgezetteKaarten(): Compositie[] {
  return KAARTEN.filter((k) => OMGEZETTE_TEMPLATES.includes(k.template)).flatMap((k) => {
    const kaart = `omgezet-${k.template}${k.preset ? `-${k.preset}` : ""}`;
    return MAATVARIANTEN.map((v) => ({
      id: `${kaart}@${v.id}`,
      kaart,
      variant: v.id,
      maak: () => schaal(zetOm(nieuwOntwerpVan(k.template, "nl", k.preset, vertaal("nl", k.naam as Sleutel))), v.factor),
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

/** RS5 (0.9.6): het ontwerp en het resultaat van de laatste `proef`; `proefNieuw` leest het direct daarna. */
let laatste: { o: Ontwerp; r: TemplateResultaat } | undefined;

/**
 * D3: de hele proef: licht, en daarna `maakBeeldmodel` zonder harde fout (N45; ook een recept dat gooit) en alle
 * beeldcontroles, zoals tests/h25-beeldcontrole-08 en -081: BC1–BC15 (BC8 op de beelden zonder overlap van karton),
 * BC16, het reservebeeld en de extra controles.
 */
export function proef(c: Compositie, zie?: ProefHulp["zie"], ook?: ProefHulp["ook"]): Uitkomst {
  const { o, r, fouten } = proefLicht(c);
  if (!o || !r) return fouten;
  laatste = { o, r };
  // één bron met de controle tijdens het ontwerpen (MU11): kern/instructie/proef.ts
  const tk = teksten("nl");
  const tkEn = teksten("en");
  const f = beeldproef(o, r, {
    tekst: (t) => zinTekst(tk, t as Parameters<typeof zinTekst>[1]),
    // HS7, V128 (bouwplan 0.8.7): BC22 ook in het Engels
    tekstEn: (t) => zinTekst(tkEn, t as Parameters<typeof zinTekst>[1]),
    volgorde: (b) => bspStukken(veelhoekenVan(b), b.camera),
    // BC22: het smalste kader van de pagina (3 kolommen met "Nodig") is 73 mm breed
    regels: (z) => breek(z, 73 - 1, BLAD.zin).length,
    // HS26, BC39 (bouwplan 0.8.8): de labels in de kaders van de pagina
    labels: (m) => bc39(m, tk),
    // SD21 (bouwplan 0.8.8): het beeldmodel voor de matrixhash
    ...(zie ? { zie } : {}),
    // O5-1, V390: BC2c in hetzelfde geheugen van het zicht als de beeldproef (SD13)
    ...(ook ? { ook } : {}),
  });
  for (const code of BEELDPROEF) fouten[code] = f[code]!;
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

/** HZ1 (0.9.7, stap C2): alleen de ontwerpen van één template bijwerken (BIJWERKEN=1 GEVAL=<kaart>); een teller mag alleen dalen (G23). */
export function werkNullijnBij(perOntwerp: Nullijn["perOntwerp"], voorbeelden: Nullijn["voorbeelden"]): Nullijn {
  const oud = leesNullijn();
  for (const [id, t] of Object.entries(perOntwerp)) for (const c of CONTROLES) {
    const was = oud.perOntwerp[id]?.[c];
    if (was === undefined || (t[c] ?? 0) > was) throw new Error(`nullijn: ${id} ${c} ${was ?? "onbekend"} -> ${t[c] ?? 0} is geen daling`);
  }
  const alle = { ...oud.perOntwerp, ...perOntwerp };
  const nieuw: Nullijn["voorbeelden"] = {};
  for (const [c, x] of Object.entries(oud.voorbeelden)) for (const [id, f] of Object.entries(x)) if (!(id in perOntwerp)) (nieuw[c] ??= {})[id] = f;
  for (const [c, x] of Object.entries(voorbeelden)) for (const [id, f] of Object.entries(x)) (nieuw[c] ??= {})[id] = f;
  return schrijfNullijn(alle, nieuw);
}

// ------------------------------------------------------------------ MT2: de matrix van de modulaire doos (fase 2)

import { handleidingStappen } from "../../src/boxbuilder/kern/handleiding";
import { gelijkeIndeling } from "../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { DRAGERS, type Drager } from "../../src/boxbuilder/kern/modulair/boom";
import { cellenVan, alleRuimteMaten, doosMaten, gatVoorstel } from "../../src/boxbuilder/kern/modulair/cellen";
import { STANDAARD_VOORWERPEN } from "../../src/boxbuilder/kern/voorwerpen";
import { isWeigering, pasToe, type DikteDoel, type Gereedschap } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { schuifGereedschap } from "../../src/boxbuilder/kern/modulair/bediening";
import { voorbeeld, VOORBEELDEN, type VoorbeeldNaam } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import { FLESJE_LIPPEN, VORMEN } from "./inzet-voorbeelden";
import { leesSvgPad, svgVeelhoek } from "../../src/boxbuilder/kern/svgpad";
import { svgUitsnede } from "../../src/boxbuilder/kern/modulair/uitsnede-bewerking";
import type { Uitsnede } from "../../src/boxbuilder/kern/bouwstenen/uitsnede";
import { celMaat } from "../../src/boxbuilder/kern/modulair/plaats";
import { SVG_VORMEN, type SvgVormNaam } from "./svg-vormen";

/** MT2: de twee maten van de matrix (de binnenmaat van de basisdoos). */
export const MODULAIR_MATEN = [
  { id: "standaard", Li: 240, Wi: 150, Hi: 100 },
  { id: "klein", Li: 192, Wi: 120, Hi: 80 },
] as const;
// bouwplan 0.8.7, stap G (MD23, MG17): ook de basis magneet
export const MODULAIR_BASIS = ["bak", "bak-deksel", "scharnier", "magneet"] as const;
export const MODULAIR_VAKKEN = { "1": [1], "2": [2], "2x2": [2, 2] } as const;
export const MODULAIR_BAKKEN = ["geen", "een", "vakken", "bakInBak", "schuifbak"] as const;

/** Een gereedschap toepassen zoals de app: een weigering (MR22) laat het ontwerp gelijk; daarna de standaardtoewijzing. */
export function metGereedschap(o: Ontwerp, g: Gereedschap, pad: string): { o: Ontwerp; geweigerd: boolean } {
  const n = pasToe(o, g, pad);
  return isWeigering(n) ? { o, geweigerd: true } : { o: vulBekleding(n), geweigerd: false };
}

export function basisdoos(maat: { Li: number; Wi: number; Hi: number }, naam: string): Ontwerp {
  const o = nieuwOntwerpVan("modulair", "nl", undefined, naam);
  const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
  return vulBekleding({ ...o, parameters: { ...o.parameters, Li: par(maat.Li), Wi: par(maat.Wi), Hi: par(maat.Hi) }, bekleding: [] });
}

/**
 * MT2: elke basisdoos (bak, bak met deksel, scharnier) × elke drager × vakindeling (1, 2, 2 × 2) × 2 maten × losse bak
 * (geen, één, met vakken, bak in bak, schuifbak). Elk ontwerp ontstaat met het gereedschap (MK4), zoals in de app:
 * vak 1 krijgt een tweede niveau met de drager; de bak staat op niveau 2.
 */
export function modulaireMatrix(): Compositie[] {
  const uit: Compositie[] = [];
  for (const basis of MODULAIR_BASIS) for (const drager of DRAGERS) for (const [vakken, rijen] of Object.entries(MODULAIR_VAKKEN)) for (const bak of MODULAIR_BAKKEN) for (const maat of MODULAIR_MATEN) {
    const kaart = `modulair-${basis}-${drager}-${vakken}-${bak}`;
    uit.push({
      id: `${kaart}@${maat.id}`,
      kaart,
      variant: maat.id,
      maak: () => {
        let o = basisdoos(maat, kaart);
        const doe = (g: Gereedschap, pad: string) => {
          o = metGereedschap(o, g, pad).o;
        };
        doe({ soort: "basis", basis: basis === "bak-deksel" ? "bak" : basis }, "");
        if (basis === "bak-deksel") doe({ soort: "deksel", aan: true }, "");
        doe({ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [...rijen]) }, "");
        doe({ soort: "niveau" }, "0.0.0");
        doe({ soort: "drager", drager }, "0.0.1");
        if (bak !== "geen") doe({ soort: "bak", ...(bak === "schuifbak" ? { schuif: true } : {}) }, "0.0.1");
        if (bak === "vakken") doe({ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.1");
        if (bak === "bakInBak") {
          doe({ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [1, 1]) }, "0.0.1");
          doe({ soort: "bak" }, "0.0.1/1.0.0");
        }
        return o;
      },
    });
  }
  return uit;
}

/** MT2: de gereedschappen van een willekeurige reeks. */
function willekeurigGereedschap(kans: () => number): Gereedschap {
  const kies = <T>(lijst: readonly T[]): T => lijst[Math.floor(kans() * lijst.length)]!;
  const lijst: (() => Gereedschap)[] = [
    () => ({ soort: "niveau" }),
    () => ({ soort: "niveau" }),
    () => ({ soort: "bak" }),
    () => ({ soort: "bak" }),
    () => ({ soort: "bak", schuif: true }),
    () => ({ soort: "gum" }),
    () => ({ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }),
    () => ({ soort: "vakken", bewerking: { soort: "rij-erbij" } }),
    () => ({ soort: "vakken", bewerking: { soort: "draai" } }),
    () => ({ soort: "vakken", bewerking: { soort: "vak-weg", rij: 0 } }),
    () => ({ soort: "drager", drager: kies(DRAGERS) as Drager }),
    () => ({ soort: "hoogte", waarde: kies([20, 25, 30, 40, null]) }),
    () => ({ soort: "schuif", aan: kans() < 0.5 }),
    () => ({ soort: "lussen", aan: kans() < 0.5 }),
    () => ({ soort: "speling", waarde: kies([1.5, 2, null]) }),
    () => ({ soort: "deksel", aan: kans() < 0.5 }),
    () => ({ soort: "basis", basis: kies(["bak", "scharnier"] as const) }),
  ];
  return kies(lijst)();
}

/**
 * MT2: 200 willekeurige reeksen van 8 gereedschap-stappen met een vaste seed. Na elke stap de standaardtoewijzing
 * (`vulBekleding`, in `metGereedschap`). Een stap op een ruimte (vakken) kiest een ruimte; elke andere stap een cel.
 */
export function gereedschapReeksen(aantal = 200, stappen = 8, seed = SEED): (Compositie & { reeks: () => { g: Gereedschap; pad: string; geweigerd: boolean }[] })[] {
  return Array.from({ length: aantal }, (_, i) => {
    const loop = () => {
      const kans = willekeur(seed * 1000 + i);
      const maat = MODULAIR_MATEN[i % MODULAIR_MATEN.length]!;
      let o = basisdoos(maat, `Reeks ${i + 1}`);
      const reeks: { g: Gereedschap; pad: string; geweigerd: boolean }[] = [];
      for (let k = 0; k < stappen; k++) {
        const g = willekeurigGereedschap(kans);
        const opRuimte = g.soort === "vakken" || g.soort === "indeling";
        const paden = opRuimte ? alleRuimteMaten(doosMaten(o)).map((r) => r.pad) : cellenVan(o).map((c) => c.pad);
        const pad = g.soort === "deksel" || g.soort === "basis" ? "" : paden[Math.floor(kans() * paden.length)]!;
        const na = metGereedschap(o, g, pad);
        o = na.o;
        reeks.push({ g, pad, geweigerd: na.geweigerd });
      }
      return { o, reeks };
    };
    return { id: `modulair-reeks-${String(i + 1).padStart(3, "0")}@${MODULAIR_MATEN[i % MODULAIR_MATEN.length]!.id}`, kaart: "modulair-reeks", variant: MODULAIR_MATEN[i % MODULAIR_MATEN.length]!.id, maak: () => loop().o, reeks: () => loop().reeks };
  });
}

/** MT12: de assen van de matrix 0.8.6 (bouwplan 0.8.6). */
export const MATRIX086_ASSEN = {
  maat: ["standaard", "klein"],
  basis: ["bak", "bak-deksel", "scharnier"],
  // dragersoort: steun (elke zijde), richel, vakken met en zonder steunen aan de wand
  drager: ["steun-kort", "steun-lang", "steun-rondom", "richel", "vakken", "vakken-zonder-steunen"],
  // lade: geen, vol (een eigen vak over de hele hoogte) of gedeeltelijk (niveau 1 onder een niveau), op elke kant
  lade: ["geen", "vol-voor", "vol-achter", "vol-links", "vol-rechts", "deel-voor", "deel-achter", "deel-links", "deel-rechts"],
  // dek op het bovenste niveau: open, vast, los, klep op elke scharnierzijde
  dek: ["open", "vast", "los", "klep-achter", "klep-voor", "klep-links", "klep-rechts"],
  deur: ["geen", "links", "rechts"],
  // GP1: de grepen; elk op de lade, het deurtje en het dek (een greep die niet past, weigert het gereedschap)
  greep: ["standaard", "knop", "halveMaan"],
} as const;
type As = keyof typeof MATRIX086_ASSEN;
export type Combinatie086 = { [K in As]: (typeof MATRIX086_ASSEN)[K][number] };

/**
 * MT12: de combinaties paarsgewijs (elk paar waarden van twee assen komt ten minste één keer voor), met een vaste seed:
 * telkens de beste van 40 willekeurige kandidaten (de meeste nieuwe paren), tot alle paren gedekt zijn.
 */
export function paarsgewijs086(seed = SEED): Combinatie086[] {
  return paarsgewijs(MATRIX086_ASSEN, seed * 1000 + 86) as Combinatie086[];
}

/** RS3 (0.9.7, stap F): een lijst combinaties hangt alleen af van de assen en het zaad: één keer rekenen; elke vraag krijgt een kopie. */
const lijsten = new Map<string, readonly object[]>();
function eenLijst<T extends object>(sleutel: string, reken: () => T[]): T[] {
  let uit = lijsten.get(sleutel) as readonly T[] | undefined;
  if (!uit) lijsten.set(sleutel, (uit = reken()));
  return uit.map((c) => ({ ...c }));
}

/** MT12, MT53: paarsgewijze combinaties van de waarden van de assen, met een vast zaad (zie `paarsgewijs086`). */
export function paarsgewijs<T extends Record<string, readonly string[]>>(ASSEN: T, zaad: number): { [K in keyof T]: T[K][number] }[] {
  return eenLijst(`${zaad}|${JSON.stringify(ASSEN)}`, () => rekenPaarsgewijs(ASSEN, zaad));
}
function rekenPaarsgewijs<T extends Record<string, readonly string[]>>(ASSEN: T, zaad: number): { [K in keyof T]: T[K][number] }[] {
  const assen = Object.keys(ASSEN);
  const waarden = (a: string) => ASSEN[a]!;
  const sleutel = (a: number, x: string, b: number, y: string) => `${a}=${x}|${b}=${y}`;
  const open = new Set<string>();
  for (let i = 0; i < assen.length; i++) for (let j = i + 1; j < assen.length; j++) for (const x of waarden(assen[i]!)) for (const y of waarden(assen[j]!)) open.add(sleutel(i, x, j, y));
  const kans = willekeur(zaad);
  const nieuw = (c: string[]) => {
    let n = 0;
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (open.has(sleutel(i, c[i]!, j, c[j]!))) n++;
    return n;
  };
  const uit: { [K in keyof T]: T[K][number] }[] = [];
  while (open.size) {
    // (de eerste kandidaat begint bij een open paar: zo dekt elke ronde ten minste één paar)
    const [eerste] = open;
    const [p, q] = eerste!.split("|").map((d) => d.split("=") as [string, string]);
    let beste: string[] = [];
    let score = -1;
    for (let k = 0; k < 40; k++) {
      const c = assen.map((a) => waarden(a)[Math.floor(kans() * waarden(a).length)]!);
      if (k === 0) {
        c[Number(p![0])] = p![1];
        c[Number(q![0])] = q![1];
      }
      const s = nieuw(c);
      if (s > score) [beste, score] = [c, s];
    }
    for (let i = 0; i < beste.length; i++) for (let j = i + 1; j < beste.length; j++) open.delete(sleutel(i, beste[i]!, j, beste[j]!));
    uit.push(Object.fromEntries(assen.map((a, i) => [a, beste[i]])) as { [K in keyof T]: T[K][number] });
  }
  return uit;
}

/**
 * MT12: één ontwerp per combinatie, met het gereedschap gemaakt (MK4), in 2 × 2 vakken. Het "niveauvak" krijgt niveau 1
 * (40 hoog) en niveau 2 met de drager en het dek. Een volle lade staat in een vak aan haar kant over de hele hoogte, een
 * gedeeltelijke op niveau 1 van het niveauvak (dat dan aan haar kant ligt). Het deurtje staat voor rechts in een eigen vak.
 * Een combinatie die een regel verbiedt (een volle opening onder het deksel, LC1 d, DT; een lade aan de scharnierzijde),
 * weigert het gereedschap, zoals in de app: dat ontwerp heeft die module dan niet.
 */
export function matrix086(): Compositie[] {
  return paarsgewijs086().map((c, i) => {
    const maat = MODULAIR_MATEN.find((m) => m.id === c.maat)!;
    const kaart = `modulair-mt12-${String(i + 1).padStart(3, "0")}`;
    return {
      id: `${kaart}@${maat.id}`,
      kaart,
      variant: maat.id,
      maak: () => maakCombinatie086(c, maat, kaart),
    };
  });
}

/**
 * Bouwplan 0.8.7, stap G (MD23, MG17–MG21): dezelfde combinaties van MT12 met de basis magneet (een eigen reeks, zodat
 * de nummers van MT12 gelijk blijven). Een stap die de Magneetdoos verbiedt (een lade achter, een knop voor, MG19),
 * weigert het gereedschap, zoals in de app.
 */
export function matrix087Magneet(): Compositie[] {
  return paarsgewijs086().map((c, i) => {
    const maat = MODULAIR_MATEN.find((m) => m.id === c.maat)!;
    const kaart = `modulair-mg-${String(i + 1).padStart(3, "0")}`;
    return { id: `${kaart}@${maat.id}`, kaart, variant: maat.id, maak: () => maakCombinatie086({ ...c, basis: "magneet" as Combinatie086["basis"] }, maat, kaart) };
  });
}

/**
 * Bouwplan 0.8.7, stap H (MG22, MU41): de combinaties van MT12 met een lade, met een ladevanger op die lade (om en om
 * magneet + magneet en magneet + staalplaatje). Een eigen reeks (ids `modulair-lv-NNN@maat`); de nummers van 0.8.6
 * blijven gelijk (zoals V171).
 */
export function matrix087Vanger(): Compositie[] {
  return paarsgewijs086()
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.lade !== "geen")
    .map(({ c, i }) => {
      const maat = MODULAIR_MATEN.find((m) => m.id === c.maat)!;
      const kaart = `modulair-lv-${String(i + 1).padStart(3, "0")}`;
      const maak = () => {
        const stappen = stappenCombinatie086(c);
        const k = stappen.findIndex(([g]) => g.soort === "lade");
        stappen.splice(k + 1, 0, [{ soort: "magneet", ...(i % 2 ? { paar: "staal" as const } : {}) }, stappen[k]![1]]);
        return stappen.reduce((o, [g, pad]) => metGereedschap(o, g, pad).o, basisdoos(maat, kaart));
      };
      return { id: `${kaart}@${maat.id}`, kaart, variant: maat.id, maak };
    })
    // alleen waar de lade er staat (in sommige combinaties weigert het gereedschap haar al, MT12)
    .filter((x) => heeftLade(x.maak()));
}

/**
 * MT31, MG23, MG24 (bouwplan 0.8.7, stap I): de paarsgewijze combinaties van 0.8.6 met een dekseltje, een klep of een
 * deurtje, met een magneet erop (het gereedschap Sluiting op die cel, MU41; om en om magneet + magneet en magneet +
 * staalplaatje). Een eigen reeks (ids `modulair-mm-NNN@maat`); de nummers van 0.8.6 blijven gelijk. Alleen waar het
 * gereedschap ten minste één magneet aannam (een cel korter dan 60 weigert, MG23).
 */
export function matrix087Module(): Compositie[] {
  return paarsgewijs086()
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.dek.startsWith("los") || c.dek.startsWith("klep") || c.deur !== "geen")
    .map(({ c, i }) => {
      const maat = MODULAIR_MATEN.find((m) => m.id === c.maat)!;
      const kaart = `modulair-mm-${String(i + 1).padStart(3, "0")}`;
      const loop = () => {
        const stappen = stappenCombinatie086(c);
        const cellen = [...new Set(stappen.filter(([g]) => g.soort === "deur" || (g.soort === "dek" && /los|klep/.test(JSON.stringify(g)))).map(([, pad]) => pad))];
        let o = basisdoos(maat, kaart);
        for (const [g, pad] of stappen) o = metGereedschap(o, g, pad).o;
        let aangenomen = 0;
        for (const pad of cellen) {
          const na = metGereedschap(o, { soort: "magneet", ...(i % 2 ? { paar: "staal" as const } : {}) }, pad);
          if (!na.geweigerd) aangenomen++;
          o = na.o;
        }
        return { o, aangenomen };
      };
      return { id: `${kaart}@${maat.id}`, kaart, variant: maat.id, maak: () => loop().o, aangenomen: () => loop().aangenomen };
    })
    .filter((x) => x.aangenomen() > 0)
    .map(({ aangenomen: _a, ...x }) => x);
}

/**
 * MT32, VN1–VN6 (bouwplan 0.8.7, stap J): de paarsgewijze combinaties van 0.8.6 met een dek (dicht, dekseltje of klep)
 * op het bovenste niveau, met een venster in dat dek: om en om open en met folie (VN4). "Geen" venster zijn de
 * combinaties van 0.8.6 zelf. Een eigen reeks (ids `modulair-vn-NNN@maat`); alleen waar het gereedschap het venster
 * aannam (een dek kleiner dan 60 weigert, VN2; een greep of magneet te dicht bij, VN5).
 */
export function matrix087Venster(): Compositie[] {
  return paarsgewijs086()
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.dek !== "open")
    .map(({ c, i }) => {
      const maat = MODULAIR_MATEN.find((m) => m.id === c.maat)!;
      const kaart = `modulair-vn-${String(i + 1).padStart(3, "0")}`;
      const loop = () => {
        const stappen = stappenCombinatie086(c);
        const pad = stappen.filter(([g]) => g.soort === "dek").map(([, p]) => p)[0]!;
        let o = basisdoos(maat, kaart);
        for (const [g, p] of stappen) o = metGereedschap(o, g, p).o;
        const na = metGereedschap(o, { soort: "venster", aan: true, ...(i % 2 ? { folie: true } : {}) }, pad);
        return { o: na.o, aangenomen: !na.geweigerd };
      };
      return { id: `${kaart}@${maat.id}`, kaart, variant: maat.id, maak: () => loop().o, aangenomen: () => loop().aangenomen };
    })
    .filter((x) => x.aangenomen())
    .map(({ aangenomen: _a, ...x }) => x);
}

/**
 * MT53 (bouwplan 0.9, ronde 0.9.0, stap F): de nieuwe as van 0.9.0, de sluiting van de Magneetdoos (H28.12 pen en lus;
 * H28.13 magneetfolie onder het papier en op het papier), paarsgewijs met de assen van MT12. De basis is hier altijd
 * de Magneetdoos (alleen die heeft deze sluiting, MG17).
 */
export const MATRIX090_ASSEN = {
  maat: MATRIX086_ASSEN.maat,
  drager: MATRIX086_ASSEN.drager,
  lade: MATRIX086_ASSEN.lade,
  dek: MATRIX086_ASSEN.dek,
  deur: MATRIX086_ASSEN.deur,
  greep: MATRIX086_ASSEN.greep,
  sluiting: ["pen", "folie", "folie-papier"],
} as const;
export type Combinatie090 = { [K in keyof typeof MATRIX090_ASSEN]: (typeof MATRIX090_ASSEN)[K][number] };

/** MT53: de sluiting van een combinatie van 0.9.0 (de standaardwaarden van H28.12 en H28.13). */
export function sluiting090(soort: Combinatie090["sluiting"]): Sluiting {
  if (soort === "pen") return { aantal: "auto", penLengte: 30, soort: "pen" };
  return { aantal: "auto", penLengte: 30, soort: "magneet", magneet: { vorm: "blok", l: 10, b: 10, d: 0.5, paar: "folie", symmetrisch: true, ...(soort === "folie-papier" ? { opPapier: true } : {}) } };
}

export function paarsgewijs090(seed = SEED): Combinatie090[] {
  return paarsgewijs(MATRIX090_ASSEN, seed * 1000 + 90);
}

/**
 * MT53: één ontwerp per combinatie van 0.9.0: de combinatie van MT12 met de basis magneet (zoals `matrix087Magneet`),
 * daarna de sluiting (in de app: het paneel Sluiting, MU43). Een eigen reeks (ids `modulair-sl-NNN@maat`); de nummers
 * van de oudere reeksen blijven gelijk.
 */
export function matrix090Sluiting(): (Compositie & { combinatie: Combinatie090 })[] {
  return paarsgewijs090().map((c, i) => {
    const maat = MODULAIR_MATEN.find((m) => m.id === c.maat)!;
    const kaart = `modulair-sl-${String(i + 1).padStart(3, "0")}`;
    const { sluiting, ...rest } = c;
    return { id: `${kaart}@${maat.id}`, kaart, variant: maat.id, combinatie: c, maak: () => vulBekleding({ ...maakCombinatie086({ ...rest, basis: "magneet" as Combinatie086["basis"] }, maat, kaart), sluiting: sluiting090(sluiting) }) };
  });
}

/** MT53: de template Magneetdoos (H28) met elke sluiting van 0.9.0, in de drie maatvarianten (ids `magneetdoos-sl-<sluiting>@maat`). */
export function matrix090Magneetdoos(): Compositie[] {
  return MATRIX090_ASSEN.sluiting.flatMap((s) =>
    MAATVARIANTEN.map((v): Compositie => {
      const kaart = `magneetdoos-sl-${s}`;
      return { id: `${kaart}@${v.id}`, kaart, variant: v.id, maak: () => vulBekleding({ ...schaal(nieuwOntwerpVan("magneetdoos", "nl", undefined, kaart), v.factor), sluiting: sluiting090(s) }) };
    }),
  );
}

/**
 * SV11 h, MT53 (hotfix 0.9.1): de as "uitsnede uit SVG", paarsgewijs met de basis, de vakken, de plaats van de inzet,
 * de maat van de doos, de maat van de vorm en de draai. Een eigen reeks (ids `modulair-svg-NNN@maat`); de nummers van
 * de oudere reeksen blijven gelijk. De vorm komt zoals met "Plaatsen" (SV6): gelezen, op de maat, in het midden van het
 * plateau van de cel; daarna het gereedschap "uitsnedes" (de editor bewaart zo). Alleen waar het gereedschap de vorm
 * aannam (een vorm die niet past, weigert het; MR22).
 */
export const MATRIX091_ASSEN = {
  maat: ["standaard", "klein"],
  basis: ["bak", "bak-deksel", "scharnier", "magneet"],
  vakken: ["1", "2", "2x2"],
  plaats: ["bodem", "niveau", "bak"],
  vorm: Object.keys(SVG_VORMEN) as SvgVormNaam[],
  // de langste zijde van de vorm ten opzichte van de ruimte in het plateau (zonder de rand van 7 aan elke kant, IZ15)
  grootte: ["klein", "midden", "groot"],
  draai: ["0", "30"],
} as const;
export type Combinatie091 = { [K in keyof typeof MATRIX091_ASSEN]: (typeof MATRIX091_ASSEN)[K][number] };

export function paarsgewijs091(seed = SEED): Combinatie091[] {
  return paarsgewijs(MATRIX091_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 91) as Combinatie091[];
}

const GROOTTE091 = { klein: 0.35, midden: 0.6, groot: 0.9 } as const;

/** SV6: de vorm gelezen en op de maat, in het midden van het plateau van de inzet op `pad` (zoals de editor). */
export function svgInCel(o: Ontwerp, pad: string, vorm: SvgVormNaam, grootte: Combinatie091["grootte"], draai: number): Uitsnede | null {
  const inzet = celMaat(o, pad)?.inzet;
  if (!inzet) return null;
  const vlak = inzet.maten.tussenRil;
  const r = leesSvgPad(SVG_VORMEN[vorm]);
  if (!r.ok) throw new Error(`${vorm}: ${r.weigering.reden}`);
  const f = GROOTTE091[grootte] * Math.min((vlak.lengte - 14) / r.waarde.breedte, (vlak.breedte - 14) / r.waarde.hoogte);
  const v = svgVeelhoek(r.waarde, r.waarde.breedte * f);
  if (!v.ok) throw new Error(`${vorm}: ${v.weigering.reden}`);
  const u = svgUitsnede(v.waarde, vlak, vorm);
  return draai ? { ...u, draai } : u;
}

export function matrix091Svg(): (Compositie & { combinatie: Combinatie091 })[] {
  return paarsgewijs091()
    .map((c, i) => {
      const maat = MODULAIR_MATEN.find((m) => m.id === c.maat)!;
      const kaart = `modulair-svg-${String(i + 1).padStart(3, "0")}`;
      const loop = () => {
        let o = basisdoos(maat, kaart);
        const doe = (g: Gereedschap, pad: string) => (o = metGereedschap(o, g, pad).o);
        doe({ soort: "basis", basis: c.basis === "bak-deksel" ? "bak" : c.basis }, "");
        if (c.basis === "bak-deksel") doe({ soort: "deksel", aan: true }, "");
        doe({ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [...MODULAIR_VAKKEN[c.vakken]]) }, "");
        if (c.plaats === "niveau") doe({ soort: "niveau" }, "0.0.0");
        if (c.plaats === "bak") doe({ soort: "bak" }, "0.0.0");
        const pad = c.plaats === "bak" ? "0.0.0/0.0.0" : "0.0.0";
        doe({ soort: "inzet" } as Gereedschap, pad);
        const u = svgInCel(o, pad, c.vorm, c.grootte, Number(c.draai));
        if (!u) return { o, aangenomen: false };
        const na = metGereedschap(o, { soort: "uitsnedes", uitsnedes: [u] } as Gereedschap, pad);
        return { o: na.o, aangenomen: !na.geweigerd };
      };
      return { id: `${kaart}@${maat.id}`, kaart, variant: maat.id, combinatie: c, maak: () => loop().o, aangenomen: () => loop().aangenomen };
    })
    .filter((x) => x.aangenomen())
    .map(({ aangenomen: _a, ...x }) => x);
}

/**
 * MT53 (bouwplan 0.9, ronde 0.9.2; H27.23): de nieuwe velden en het nieuwe gereedschap van de ronde materiaal,
 * paarsgewijs met de assen van MT12 (en de basis magneet). Een eigen reeks (ids `modulair-mat-NNN@maat`); de nummers
 * van de oudere reeksen blijven gelijk.
 * - dikte (DI1–DI5): het gereedschap Dikte op de module (de lade, anders een losse bak in een vrij vak), de drager van
 *   niveau 2, het dek, zijn deksteunen of het deurtje. Een doel dat er niet is, weigert het gereedschap (zoals in de
 *   app): dat ontwerp heeft dan geen eigen dikte.
 * - looprichting (LP1): elk kartondeel of elk papierdeel op x, y of vrij (het veld `looprichting`).
 * - tegenkasjeren (TG1, TG2): elke vrije plaat met papier aan één kant (de kant onder of binnen wordt kaal); "kaal"
 *   zonder de keuze (de melding TG1), "aan" met de keuze (de stap Tegenkasjeren, V308).
 * In 2 × 2 vakken is elke vrije plaat van de twee maten van MT2 kleiner dan 100 cm² (TG1 telt dan niet) en korter dan
 * 150 mm (LP3); daarom een derde maat "groot" en een tweede reeks met één vak (`matrix092Plaat`).
 */
export const MATRIX092_MATEN = [...MODULAIR_MATEN, { id: "groot", Li: 320, Wi: 220, Hi: 120 }] as const;
type Maat092 = (typeof MATRIX092_MATEN)[number];

export const MATRIX092_ASSEN = {
  maat: ["standaard", "klein", "groot"],
  basis: [...MATRIX086_ASSEN.basis, "magneet"],
  drager: MATRIX086_ASSEN.drager,
  lade: MATRIX086_ASSEN.lade,
  dek: MATRIX086_ASSEN.dek,
  deur: MATRIX086_ASSEN.deur,
  greep: MATRIX086_ASSEN.greep,
  dikte: ["geen", "module-1", "module-4", "drager-1.5", "drager-3", "dek-2.5", "dekDrager-3.5", "deur-2"],
  looprichting: ["geen", "karton-x", "karton-y", "papier-x", "papier-vrij"],
  tegenkasjeren: ["geen", "kaal", "aan"],
} as const;
export type Combinatie092 = { [K in keyof typeof MATRIX092_ASSEN]: (typeof MATRIX092_ASSEN)[K][number] };

export function paarsgewijs092(seed = SEED): Combinatie092[] {
  return paarsgewijs(MATRIX092_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 92) as Combinatie092[];
}

/**
 * MT53: de tweede reeks van 0.9.2 (ids `modulair-mat-plaat-NNN@maat`): één vak met een tweede niveau en een dek dat
 * over de hele doos ligt (een vrije plaat groter dan 100 cm², TG1; een klep langer dan 150 mm, LP3).
 */
export const MATRIX092_PLAAT_ASSEN = {
  maat: ["standaard", "klein", "groot"],
  basis: [...MATRIX086_ASSEN.basis, "magneet"],
  dek: ["vast", "los", "klep-achter", "klep-voor", "klep-links", "klep-rechts"],
  greep: ["standaard", "knop"],
  dikte: ["geen", "dek-1", "dek-3", "dekDrager-2", "drager-4"],
  looprichting: ["geen", "karton-x", "karton-y", "papier-x", "papier-vrij"],
  tegenkasjeren: ["geen", "kaal", "aan"],
} as const;
export type Combinatie092Plaat = { [K in keyof typeof MATRIX092_PLAAT_ASSEN]: (typeof MATRIX092_PLAAT_ASSEN)[K][number] };

export function paarsgewijs092Plaat(seed = SEED): Combinatie092Plaat[] {
  return paarsgewijs(MATRIX092_PLAAT_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 921) as Combinatie092Plaat[];
}

type Materiaal092 = Pick<Combinatie092, "looprichting" | "tegenkasjeren">;

/** LP1, TG1, TG2: de velden `looprichting` en `tegenkasjeren`, zoals de panelen en de melding ze schrijven. */
function materiaal092(o: Ontwerp, c: Materiaal092): Ontwerp {
  const r = berekenTemplate(o);
  // looprichting (LP1): de sleutels zoals de panelen ze schrijven (Grijsbord: karton:<code>; Papier: het id van het deel)
  if (c.looprichting !== "geen") {
    const [wat, w] = c.looprichting.split("-") as ["karton" | "papier", "x" | "y" | "vrij"];
    const sleutels = wat === "karton" ? [...new Set(r.karton.map((k) => `karton:${k.code}`))] : berekenPapier(o, r).flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen.map((d) => d.id)));
    o = { ...o, looprichting: Object.fromEntries(sleutels.map((s) => [s, w])) };
  }
  // tegenkasjeren (TG1, TG2): de vrije platen met een vlak aan beide kanten; de kant onder of binnen wordt kaal
  if (c.tegenkasjeren !== "geen") {
    const paren = new Map<string, string[]>();
    for (const v of r.bekleding.filter((x) => x.type === "vrij-plaat" && x.blokken.length)) {
      const sleutel = [...new Set(v.blokken.map((b) => b.id))].sort().join("|");
      paren.set(sleutel, [...(paren.get(sleutel) ?? []), v.id]);
    }
    const kaal = [...paren.values()].filter((p) => p.length === 2).map((p) => p.find((id) => /\.(onder|binnen)/.test(id)) ?? p[1]!);
    if (kaal.length) {
      o = { ...o, bekleding: [...(o.bekleding ?? []).filter((b) => !kaal.includes(b.vlakken)), ...kaal.map((v) => ({ papier: null, vlakken: v, methode: "automatisch" as const }))] };
      // TG2: de knop "Tegenkasjeren" in de melding (Materiaalmelding.svelte)
      if (c.tegenkasjeren === "aan") o = { ...o, tegenkasjeren: kaal };
    }
  }
  return o;
}

/** DI5: het gereedschap Dikte; of het de dikte aannam. */
function dikte092(o: Ontwerp, dikte: string, pad: string): { o: Ontwerp; aangenomen: boolean } {
  const [doel, w] = dikte.split("-") as [DikteDoel, string];
  const na = metGereedschap(o, { soort: "dikte", doel, waarde: Number(w) }, pad);
  return { o: na.o, aangenomen: !na.geweigerd };
}

/** MT53: één ontwerp van de reeks `modulair-mat`, en of het gereedschap Dikte de dikte aannam. */
export function maakCombinatie092(c: Combinatie092, maat: Maat092, naam: string): { o: Ontwerp; dikte: boolean } {
  const { dikte, looprichting, tegenkasjeren, ...rest } = c;
  const stappen = stappenCombinatie086(rest as Combinatie086);
  let o = stappen.reduce((x, [g, pad]) => metGereedschap(x, g, pad).o, basisdoos(maat, naam));
  // dikte (DI5): het doel zoals stappenCombinatie086 het plaatst (het niveauvak is het pad van het gereedschap niveau)
  let aangenomen = false;
  if (dikte !== "geen") {
    const doel = dikte.split("-")[0];
    const nv = stappen.find(([g]) => g.soort === "niveau")![1].slice(0, 3);
    let pad = doel === "deur" ? "1.1.0" : doel === "module" ? stappen.find(([g]) => g.soort === "lade")?.[1] : `${nv}.1`;
    if (!pad) {
      // geen lade: een losse bak op de bodem van een vak dat leeg is (niet het niveauvak, niet het deurtje)
      const vrij = ["1.0", "0.1", "0.0", "1.1"].find((v) => v !== nv && !(v === "1.1" && rest.deur !== "geen"))!;
      pad = `${vrij}.0`;
      o = metGereedschap(o, { soort: "bak" }, pad).o;
    }
    ({ o, aangenomen } = dikte092(o, dikte, pad));
  }
  return { o: materiaal092(o, { looprichting, tegenkasjeren }), dikte: aangenomen };
}

/** MT53: één ontwerp van de reeks `modulair-mat-plaat`, en of het gereedschap Dikte de dikte aannam. */
export function maakCombinatie092Plaat(c: Combinatie092Plaat, maat: Maat092, naam: string): { o: Ontwerp; dikte: boolean } {
  let o = basisdoos(maat, naam);
  const doe = (g: Gereedschap, pad: string) => (o = metGereedschap(o, g, pad).o);
  if (c.basis === "scharnier" || c.basis === "magneet") doe({ soort: "basis", basis: c.basis }, "");
  if (c.basis === "bak-deksel") doe({ soort: "deksel", aan: true }, "");
  doe({ soort: "niveau" }, "0.0.0");
  const [soort, kant] = c.dek.split("-") as ["vast" | "los" | "klep", string | undefined];
  doe({ soort: "dek", dek: { soort, ...(kant ? { kant } : {}) } } as unknown as Gereedschap, "0.0.1");
  if (c.greep === "knop" && soort !== "vast") doe({ soort: "greep", greep: "knop" } as Gereedschap, "0.0.1");
  let aangenomen = false;
  if (c.dikte !== "geen") ({ o, aangenomen } = dikte092(o, c.dikte, "0.0.1"));
  return { o: materiaal092(o, c), dikte: aangenomen };
}

export function matrix092Materiaal(): (Compositie & { combinatie: Combinatie092 | Combinatie092Plaat })[] {
  const maatVan = (id: string) => MATRIX092_MATEN.find((m) => m.id === id)!;
  return [
    ...paarsgewijs092().map((c, i) => {
      const kaart = `modulair-mat-${String(i + 1).padStart(3, "0")}`;
      return { id: `${kaart}@${c.maat}`, kaart, variant: c.maat, combinatie: c, maak: () => maakCombinatie092(c, maatVan(c.maat), kaart).o };
    }),
    ...paarsgewijs092Plaat().map((c, i) => {
      const kaart = `modulair-mat-plaat-${String(i + 1).padStart(3, "0")}`;
      return { id: `${kaart}@${c.maat}`, kaart, variant: c.maat, combinatie: c, maak: () => maakCombinatie092Plaat(c, maatVan(c.maat), kaart).o };
    }),
  ];
}

/**
 * MT53 (bouwplan 0.9, ronde 0.9.2, versie 0.9.3; H27.25): de nieuwe modules, velden en gereedschappen van de ronde dek,
 * deur en wand, paarsgewijs, met het gereedschap (MK4) zoals in de app. Twee eigen reeksen; de oudere blijven gelijk.
 * - `modulair-ddw-NNN` (2 × 2 vakken): het dek van vak 0.0 (open, vast, klep, schuifdeksel, valse bodem op niveau 1),
 *   de klepstop van die klep en van een valklep onder (KT1, VL2), het deurtje in vak 1.1 (links, valklep onder of boven,
 *   in het schot naar vak 1.0: DH1), de klepstop van de basis (pad "") en de greep.
 * - `modulair-wand-NNN`: de losse wand (LW1) in de doos of in een losse bak, in 2 of 3 rijen, met een dek erop.
 * Een keuze die niet kan, weigert het gereedschap (zoals in de app): het ontwerp heeft haar dan niet.
 */
export const MATRIX093_ASSEN = {
  maat: ["standaard", "klein", "groot"],
  basis: ["bak", "bak-deksel", "scharnier", "magneet"],
  basisKlepstop: ["geen", "aan", "2-90"],
  dek: ["open", "vast", "klep-achter", "klep-links", "schuif", "vals"],
  klepstop: ["geen", "standaard", "1-90", "2-95"],
  deur: ["geen", "links", "onder", "boven", "schot"],
  greep: ["standaard", "knop"],
} as const;
export type Combinatie093 = { [K in keyof typeof MATRIX093_ASSEN]: (typeof MATRIX093_ASSEN)[K][number] };

export function paarsgewijs093(seed = SEED): Combinatie093[] {
  return paarsgewijs(MATRIX093_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 93) as Combinatie093[];
}

export const MATRIX093_WAND_ASSEN = {
  maat: ["standaard", "klein", "groot"],
  basis: ["bak", "bak-deksel", "scharnier", "magneet"],
  indeling: ["2-lengte", "2-breedte", "3-lengte", "bak"],
  wand: ["0", "1", "beide"],
  dek: ["open", "vast", "los", "klep-achter", "schuif"],
} as const;
export type Combinatie093Wand = { [K in keyof typeof MATRIX093_WAND_ASSEN]: (typeof MATRIX093_WAND_ASSEN)[K][number] };

export function paarsgewijs093Wand(seed = SEED): Combinatie093Wand[] {
  return paarsgewijs(MATRIX093_WAND_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 931) as Combinatie093Wand[];
}

/** KT1, KT2: de keuze van een klepstop ("standaard" of "aan" = de standaard; "2-95" = 2 linten, 95°). */
const klepstop093 = (w: string): { hoek?: number; linten?: 1 | 2 } | null => (w === "geen" ? null : w === "standaard" || w === "aan" ? {} : { linten: Number(w.split("-")[0]) as 1 | 2, hoek: Number(w.split("-")[1]) });

/** MT53: de gereedschappen van één ontwerp van `modulair-ddw`, met hun pad. */
/** Een gereedschap, of een keuze die (zoals een knop van het paneel) het gereedschap uit het ontwerp afleidt. */
export type Stap093 = [Gereedschap | ((o: Ontwerp) => Gereedschap), string];

export function stappenCombinatie093(c: Combinatie093): Stap093[] {
  const stappen: Stap093[] = [];
  if (c.basis === "scharnier" || c.basis === "magneet") stappen.push([{ soort: "basis", basis: c.basis }, ""]);
  if (c.basis === "bak-deksel") stappen.push([{ soort: "deksel", aan: true }, ""]);
  if (c.basisKlepstop !== "geen") stappen.push([{ soort: "klepstop", klepstop: klepstop093(c.basisKlepstop) }, ""]);
  stappen.push([{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2, 2]) }, ""]);
  // VZ1: de valse bodem is het dek van niveau 1 (laag: 20, het minimum van de niveauhoogte); de rest ligt op niveau 2
  const vals = c.dek === "vals";
  stappen.push([{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: vals ? 20 : 40 }, "0.0.0"]);
  const dekCel = vals ? "0.0.0" : "0.0.1";
  // SF1, V334: het schuifdeksel met zijn eigen gereedschap (dat kiest de kant)
  if (c.dek === "schuif") stappen.push([(o) => schuifGereedschap(o, dekCel), dekCel]);
  else if (c.dek !== "open") {
    const [soort, kant] = c.dek.split("-") as [string, string | undefined];
    stappen.push([{ soort: "dek", dek: { soort, ...(kant ? { kant } : {}) } } as unknown as Gereedschap, dekCel]);
  }
  const deurCel = "1.1.0";
  if (c.deur === "schot") stappen.push([{ soort: "deur", kant: "links", schot: true } as Gereedschap, deurCel]);
  else if (c.deur !== "geen") {
    stappen.push([{ soort: "deur", kant: "voor" } as Gereedschap, deurCel]);
    if (c.deur !== "links") stappen.push([{ soort: "deur", scharnier: c.deur } as unknown as Gereedschap, deurCel]);
  }
  // KT1, VL2: de klepstop op de klep, en op de valklep onder (die standaard al een heeft: "geen" zet hem uit)
  if (c.dek.startsWith("klep") && c.klepstop !== "geen") stappen.push([{ soort: "klepstop", klepstop: klepstop093(c.klepstop) }, dekCel]);
  if (c.deur === "onder" && c.klepstop !== "standaard") stappen.push([{ soort: "klepstop", klepstop: klepstop093(c.klepstop) }, deurCel]);
  if (c.greep === "knop") for (const cel of [dekCel, deurCel]) stappen.push([{ soort: "greep", greep: "knop" } as Gereedschap, cel]);
  return stappen;
}

/** MT53: de gereedschappen van één ontwerp van `modulair-wand`, met hun pad. */
export function stappenCombinatie093Wand(c: Combinatie093Wand): Stap093[] {
  const stappen: Stap093[] = [];
  if (c.basis === "scharnier" || c.basis === "magneet") stappen.push([{ soort: "basis", basis: c.basis }, ""]);
  if (c.basis === "bak-deksel") stappen.push([{ soort: "deksel", aan: true }, ""]);
  const rijen = c.indeling === "3-lengte" ? [1, 1, 1] : [1, 1];
  const richting = c.indeling === "2-breedte" ? "breedte" : "lengte";
  // LW1: in een losse bak (in het eerste vak van twee) of in de doos
  let ruimte = "";
  if (c.indeling === "bak") {
    stappen.push([{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, ""], [{ soort: "bak" }, "0.0.0"]);
    ruimte = "0.0.0";
  }
  stappen.push([{ soort: "indeling", vakindeling: gelijkeIndeling(richting, rijen) }, ruimte]);
  const wanden = c.wand === "beide" ? [0, 1] : [Number(c.wand)];
  for (const wand of wanden) stappen.push([{ soort: "losseWand", wand, aan: true }, ruimte]);
  // het dek op het laatste vak van de doos (niet in de losse bak)
  if (c.dek !== "open") {
    const [soort, kant] = c.dek.split("-") as [string, string | undefined];
    const cel = c.indeling === "bak" ? "0.1.0" : `${rijen.length - 1}.0.0`;
    stappen.push(soort === "schuif" ? [(o) => schuifGereedschap(o, cel), cel] : [{ soort: "dek", dek: { soort, ...(kant ? { kant } : {}) } } as unknown as Gereedschap, cel]);
  }
  return stappen;
}

/** MT53: één ontwerp, en de gereedschappen die het weigerde (soort@pad). */
export function maakCombinatie093(stappen: Stap093[], maat: Maat092, naam: string): { o: Ontwerp; geweigerd: string[] } {
  const geweigerd: string[] = [];
  const o = stappen.reduce((x, [kies, pad]) => {
    const g = typeof kies === "function" ? kies(x) : kies;
    const na = metGereedschap(x, g, pad);
    if (na.geweigerd) geweigerd.push(`${g.soort}@${pad}`);
    return na.o;
  }, basisdoos(maat, naam));
  return { o, geweigerd };
}

export function matrix093DekDeurWand(): (Compositie & { combinatie: Combinatie093 | Combinatie093Wand })[] {
  const maatVan = (id: string) => MATRIX092_MATEN.find((m) => m.id === id)!;
  return [
    ...paarsgewijs093().map((c, i) => {
      const kaart = `modulair-ddw-${String(i + 1).padStart(3, "0")}`;
      return { id: `${kaart}@${c.maat}`, kaart, variant: c.maat, combinatie: c, maak: () => maakCombinatie093(stappenCombinatie093(c), maatVan(c.maat), kaart).o };
    }),
    ...paarsgewijs093Wand().map((c, i) => {
      const kaart = `modulair-wand-${String(i + 1).padStart(3, "0")}`;
      return { id: `${kaart}@${c.maat}`, kaart, variant: c.maat, combinatie: c, maak: () => maakCombinatie093(stappenCombinatie093Wand(c), maatVan(c.maat), kaart).o };
    }),
  ];
}

/**
 * O-093-4, V360 (herstel na stap I van ronde 0.9.2): vaste ontwerpen met de duimuitsparing van een schuifdeksel, achter
 * de matrix van 0.9.3 (niet in MATRIX093_ASSEN: dan blijven de andere hashes gelijk). De Lege basisdoos met een
 * schuifdeksel naar elke kant; één met de straal 14.
 */
export function matrix093Duim(): Compositie[] {
  const maat = MATRIX092_MATEN.find((m) => m.id === "standaard")!;
  return [
    { kaart: "modulair-ddw-duim-rechts", kant: undefined, straal: undefined },
    { kaart: "modulair-ddw-duim-links", kant: "links", straal: 14 },
    { kaart: "modulair-ddw-duim-voor", kant: "voor", straal: undefined },
    { kaart: "modulair-ddw-duim-achter", kant: "achter", straal: undefined },
  ].map(({ kaart, kant, straal }) => ({
    id: `${kaart}@standaard`,
    kaart,
    variant: "standaard" as Variant,
    // MK4: met het gereedschap, zoals in de app (het papier van de nieuwe vlakken komt erbij)
    maak: () => {
      const stappen: Gereedschap[] = [{ soort: "dek", dek: { soort: "schuif", ...(kant ? { kant } : {}) } } as unknown as Gereedschap, { soort: "greep", greep: "duim" } as Gereedschap, ...(straal ? [{ soort: "straal", waarde: straal } as Gereedschap] : [])];
      return stappen.reduce((o, g) => {
        const n = metGereedschap(o, g, "0.0.0");
        if (n.geweigerd) throw new Error(`${kaart}: ${g.soort} geweigerd`);
        return n.o;
      }, basisdoos(maat, kaart));
    },
  }));
}

/**
 * MT53 (bouwplan 0.9, ronde 0.9.3, versie 0.9.4; H27.27): vrije vorm paarsgewijs, met het gereedschap (MK4) zoals in de
 * app. Eén eigen reeks `modulair-vv-NNN` (2 × 2 vakken); de oudere blijven gelijk (G22).
 * - gat: een vrij gat (VV5) in vak 0.0, aan de voorzijde (het beginvoorstel van de bediening, V414, met een andere vorm)
 *   of in het schot naar het buurvak;
 * - dek: in vak 1.0 een klep, met een venster met een vorm (VV6) of een acrylspiegel (SPI1);
 * - acrylspiegel van de basis (pad "", alleen met een deksel);
 * - plateau (BE1–BE5) in vak 1.1 met het flesje; voorwerp met "maat van het voorwerp" (VM1) in vak 0.1.
 * Een keuze die niet kan, weigert het gereedschap (zoals in de app): het ontwerp heeft haar dan niet.
 */
export const MATRIX094_ASSEN = {
  maat: ["standaard", "klein", "groot"],
  basis: ["bak", "bak-deksel", "scharnier", "magneet"],
  gat: ["geen", "cirkel", "ovaal", "afgerond", "schot"],
  dek: ["open", "klep", "venster-ovaal", "venster-cirkel", "acrylspiegel"],
  basisAcryl: ["geen", "aan"],
  plateau: ["geen", "bed-2", "bed-3", "door-1", "door-3"],
  voorwerp: ["geen", "maat"],
} as const;
export type Combinatie094 = { [K in keyof typeof MATRIX094_ASSEN]: (typeof MATRIX094_ASSEN)[K][number] };

export function paarsgewijs094(seed = SEED): Combinatie094[] {
  return paarsgewijs(MATRIX094_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 94) as Combinatie094[];
}

/** Een klein voorwerp (een ovaal doosje): het past in een vak van alle drie de maten (het flesje van 120 niet in klein). */
const doosje094 = { id: "doosje", naam: "Doosje", vorm: "ovaal" as const, l: 36, b: 24, h: 15 };
void STANDAARD_VOORWERPEN;

/**
 * VV5, V414: het beginvoorstel van een vrij gat in vak 0.0, met een andere vorm (en maat) op hetzelfde midden. De eerste
 * zijde (voor, links, achter, rechts) waar het gereedschap het gat aanneemt; bij "schot" alleen in een schot.
 */
function gat094(o: Ontwerp, c: Combinatie094): Gereedschap {
  const schot = c.gat === "schot";
  for (const kant of ["voor", "links", "achter", "rechts"] as const) {
    const v = gatVoorstel(o, "0.0.0", kant, schot ? true : undefined);
    if (!v || (schot && !v.schot)) continue;
    const vorm = c.gat === "ovaal" ? { ...v.vorm, vorm: "ovaal" as const, l: 30, b: 20 } : c.gat === "afgerond" ? { ...v.vorm, vorm: "afgerond" as const, l: 32, b: 20, straal: 5, draai: 30 } : v.vorm;
    const g: Gereedschap = { soort: "gat", gat: { ...v, vorm } };
    if (!isWeigering(pasToe(o, g, "0.0.0"))) return g;
  }
  return { soort: "gat", gat: null };
}

/** VV6: het venster van de klep in vak 1.0 krijgt een vorm (de omvattende rechthoek blijft, V189). */
function venster094(o: Ontwerp, vorm: "ovaal" | "cirkel"): Gereedschap {
  const v = o.modulair?.ruimte.inhoud["1.0"]?.[0]?.dek?.venster;
  if (!v) return { soort: "venster", aan: false };
  const z = Math.min(v.l, v.b);
  return { soort: "venster", maat: vorm === "cirkel" ? { x: v.x + (v.l - z) / 2, y: v.y + (v.b - z) / 2, l: z, b: z, vorm } : { x: v.x, y: v.y, l: v.l, b: v.b, vorm } };
}

export function stappenCombinatie094(c: Combinatie094): Stap093[] {
  const stappen: Stap093[] = [];
  if (c.basis === "scharnier" || c.basis === "magneet") stappen.push([{ soort: "basis", basis: c.basis }, ""]);
  if (c.basis === "bak-deksel") stappen.push([{ soort: "deksel", aan: true }, ""]);
  stappen.push([{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2, 2]) }, ""]);
  if (c.gat !== "geen") stappen.push([(o) => gat094(o, c), "0.0.0"]);
  const dekCel = "1.0.0";
  if (c.dek !== "open") stappen.push([{ soort: "dek", dek: { soort: "klep" } } as unknown as Gereedschap, dekCel]);
  if (c.dek.startsWith("venster")) {
    stappen.push([{ soort: "venster", aan: true }, dekCel]);
    stappen.push([(o) => venster094(o, c.dek === "venster-cirkel" ? "cirkel" : "ovaal"), dekCel]);
  }
  if (c.dek === "acrylspiegel") stappen.push([{ soort: "acrylspiegel", aan: true }, dekCel]);
  if (c.basisAcryl === "aan") stappen.push([{ soort: "acrylspiegel", aan: true }, ""]);
  if (c.plateau !== "geen") {
    const [type, lagen] = c.plateau.split("-") as ["bed" | "door", string];
    stappen.push([{ soort: "plateau", type, lagen: Number(lagen) as 1 | 2 | 3, voorwerp: doosje094 }, "1.1.0"]);
  }
  if (c.voorwerp === "maat") stappen.push([{ soort: "voorwerp", voorwerp: doosje094, maat: true }, "0.1.0"]);
  return stappen;
}

export function matrix094VrijeVorm(): (Compositie & { combinatie: Combinatie094 })[] {
  const maatVan = (id: string) => MATRIX092_MATEN.find((m) => m.id === id)!;
  return paarsgewijs094().map((c, i) => {
    const kaart = `modulair-vv-${String(i + 1).padStart(3, "0")}`;
    return { id: `${kaart}@${c.maat}`, kaart, variant: c.maat, combinatie: c, maak: () => maakCombinatie093(stappenCombinatie094(c), maatVan(c.maat), kaart).o };
  });
}

/**
 * Stap G (V428, V429; O-094-10): de voorbeeldkaart vrijeVorm met het plateau in het smalle vak 0.2 als bed en als door,
 * met een rechthoekige, ovale en ronde uitsnede (de kaart zelf: bed, rechthoek); V430 (O-094-9): de kaart in 220 × 120.
 * Nieuwe ids: de oude hashes blijven (G22).
 */
export function matrix094Kaart(): Compositie[] {
  const uit: Compositie[] = [];
  for (const type of ["bed", "door"] as const)
    for (const vorm of ["rechthoek", "ovaal", "cirkel"] as const) {
      if (type === "bed" && vorm === "rechthoek") continue;
      const kaart = `modulair-vv-kaart-${type}-${vorm}`;
      uit.push({
        id: kaart,
        kaart,
        variant: "standaard",
        maak: () => {
          const o = structuredClone(voorbeeld("vrijeVorm"));
          const m = o.modulair!.ruimte.inhoud["0.2"]![0]!.module as unknown as { type: string; uitsnede?: { vorm: string; voorwerp?: { vorm: string } } };
          m.type = type;
          if (m.uitsnede) {
            m.uitsnede.vorm = vorm;
            if (m.uitsnede.voorwerp) m.uitsnede.voorwerp.vorm = vorm;
          }
          return o;
        },
      });
    }
  // V430 (O-094-9): de kaart in 220 × 120 × 60, maat klein, met en zonder acrylspiegel ("deksel binnen bekleden")
  for (const acryl of [true, false]) {
    const kaart = `modulair-vv-kaart-220x120${acryl ? "" : "-zonder-acryl"}`;
    uit.push({
      id: `${kaart}@klein`,
      kaart,
      variant: "klein",
      maak: () => {
        const o = structuredClone(voorbeeld("vrijeVorm"));
        o.parameters.Li!.waarde = 220;
        o.parameters.Wi!.waarde = 120;
        if (!acryl) delete o.modulair!.acrylspiegel;
        return schaal(o, 0.8);
      },
    });
  }
  return uit;
}

/**
 * MT53, V456 (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5; H27.29): de matrixgroep `lade-*`, paarsgewijs, met het
 * gereedschap (MK4) zoals in de app. Eén eigen reeks `modulair-lade-NNN`; de oudere blijven gelijk (G22, V455).
 * - plek: een lade in een vak (één vak, niveau 1 van 50, de lade op niveau 1), een lade in een losse bak (LN1: de bak
 *   op de bodem van het vak aan haar kant; een niveau van 48 in de bak, de lade eronder), of een LK-groep van 2 of 3
 *   lades boven elkaar (LK1: één vak, de lades op de onderste niveaus; 2 lades met een deksel nog een niveau erboven,
 *   B10); of twee lades naast elkaar in dezelfde wand (FP2: elk in een eigen vak, niveau 1 van 50);
 * - kant: de wand van de lade (in de bak: de wand van de bak; links en rechts in een vak van twee, zodat het een lange
 *   wand van de bak is, LN3);
 * - ruimte (LR1–LR3) in de (onderste) lade: een bakje, twee niveaus met een bakje op niveau 2, of twee vakken met elk
 *   een bakje;
 * - frontplaat (FP1–FP3) op elke lade: met het lusje (de standaard), met een knop, met een eigen dikte (1,5 met het
 *   lusje, 4 met een knop);
 * - dikte (27.23): de eigen dikte 1,5 van de module (de lade, of de bak met de lade);
 * - materiaal (LP1): de looprichting van elk kartondeel op x, of van elk papierdeel vrij.
 * Een keuze die een regel verbiedt (een lade aan de scharnierzijde, een frontplaat op een lade in een bak, …) staat niet
 * in de reeks (`verbodenLade095`, herstel na de controle van stap F): het gereedschap weigert geen stap, en elk paar dat
 * kan, staat in een echt ontwerp.
 */
export const MATRIX095_ASSEN = {
  maat: ["standaard", "klein", "groot"],
  basis: ["bak", "bak-deksel", "scharnier", "magneet"],
  plek: ["vak", "bak", "lk-2", "lk-3", "naast"],
  kant: ["voor", "links", "rechts", "achter"],
  ruimte: ["geen", "bakje", "niveau", "vakken"],
  frontplaat: ["geen", "lusje", "knop", "dikte-1.5", "dikte-4"],
  dikte: ["standaard", "module-1.5"],
  materiaal: ["geen", "karton-x", "papier-vrij"],
} as const;
export type Combinatie095 = { [K in keyof typeof MATRIX095_ASSEN]: (typeof MATRIX095_ASSEN)[K][number] };

/**
 * MT53 (herstel na de controle van stap F): een combinatie die een regel verbiedt; het gereedschap weigert haar, zoals
 * in de app. Met de regel (en de weigering). De reeks heeft zulke combinaties niet: elk ontwerp heeft dan echt wat het
 * vraagt, en elk paar dat in een geldige combinatie kan, komt in een echt ontwerp voor.
 */
export function verbodenLade095(c: Combinatie095): string | undefined {
  // FP1, V449 (frontplaatBak, ladeBakKnop): geen frontplaat op een lade in een losse bak
  if (c.plek === "bak" && c.frontplaat !== "geen") return "FP1: frontplaatBak";
  // LC1 (b) (ladeKast): geen lade aan de scharnierzijde
  if (c.basis === "scharnier" && c.kant === "achter") return "LC1 b: ladeKast";
  // MG19 (ladeMagneetRug): geen lade aan de rug van de Magneetdoos
  if (c.basis === "magneet" && c.kant === "achter") return "MG19: ladeMagneetRug";
  // FP1, V449 (frontplaatVoorklep): geen frontplaat aan de voorkant van de Magneetdoos
  if (c.basis === "magneet" && c.kant === "voor" && c.frontplaat !== "geen") return "FP1: frontplaatVoorklep";
  // MR28 (ladeDeksel): drie lades boven elkaar vullen het vak tot de rand (ten hoogste 3 niveaus); de bovenste opening
  // reikt dan onder het deksel
  if (c.basis === "bak-deksel" && c.plek === "lk-3") return "MR28: ladeDeksel";
  return undefined;
}

/** MT53: de paren van twee assen die in geen enkele geldige combinatie voorkomen (`as=x × as=y`). */
export function onmogelijkeParen095(): string[] {
  const assen = Object.keys(MATRIX095_ASSEN) as (keyof typeof MATRIX095_ASSEN)[];
  const geldig = alleCombinaties(MATRIX095_ASSEN as unknown as Record<string, readonly string[]>).filter((c) => !verbodenLade095(c as Combinatie095));
  const kan = new Set<string>();
  for (const c of geldig) for (let i = 0; i < assen.length; i++) for (let j = i + 1; j < assen.length; j++) kan.add(`${assen[i]}=${c[assen[i]!]} × ${assen[j]}=${c[assen[j]!]}`);
  const uit: string[] = [];
  for (let i = 0; i < assen.length; i++)
    for (let j = i + 1; j < assen.length; j++)
      for (const x of MATRIX095_ASSEN[assen[i]!]) for (const y of MATRIX095_ASSEN[assen[j]!]) if (!kan.has(`${assen[i]}=${x} × ${assen[j]}=${y}`)) uit.push(`${assen[i]}=${x} × ${assen[j]}=${y}`);
  return uit;
}

/** Alle combinaties van de assen (het product), in de volgorde van de assen. */
function alleCombinaties(ASSEN: Record<string, readonly string[]>): Record<string, string>[] {
  let uit: Record<string, string>[] = [{}];
  for (const [a, w] of Object.entries(ASSEN)) uit = uit.flatMap((c) => w.map((x) => ({ ...c, [a]: x })));
  return uit;
}

export function paarsgewijs095(seed = SEED): Combinatie095[] {
  // herstel na de controle van stap F: alleen geldige combinaties (het gereedschap weigert geen stap)
  return paarsgewijsGeldig(MATRIX095_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 95, (c) => !verbodenLade095(c as Combinatie095)) as Combinatie095[];
}

/**
 * MT12, MT53: paarsgewijs zoals `paarsgewijs`, maar alleen met combinaties die `geldig` aanneemt: elk paar dat in een
 * geldige combinatie kan, komt ten minste één keer voor. Gulzig: per ronde het eerste open paar, en van 40 geldige
 * combinaties met dat paar (willekeurig, met een vaste seed) die met de meeste open paren.
 */
export function paarsgewijsGeldig(ASSEN: Record<string, readonly string[]>, zaad: number, geldig: (c: Record<string, string>) => boolean): Record<string, string>[] {
  return eenLijst(`${zaad}|${geldig}|${JSON.stringify(ASSEN)}`, () => rekenPaarsgewijsGeldig(ASSEN, zaad, geldig));
}
function rekenPaarsgewijsGeldig(ASSEN: Record<string, readonly string[]>, zaad: number, geldig: (c: Record<string, string>) => boolean): Record<string, string>[] {
  const assen = Object.keys(ASSEN);
  const alle = alleCombinaties(ASSEN).filter(geldig);
  const paren = (c: Record<string, string>) => assen.flatMap((a, i) => assen.slice(i + 1).map((b) => `${a}=${c[a]}|${b}=${c[b]}`));
  const open = new Set(alle.flatMap(paren));
  const kans = willekeur(zaad);
  const uit: Record<string, string>[] = [];
  while (open.size) {
    const [eerste] = open;
    const [[a, x], [b, y]] = eerste!.split("|").map((d) => d.split("=")) as [[string, string], [string, string]];
    const met = alle.filter((c) => c[a] === x && c[b] === y);
    let beste = met[0]!;
    let score = -1;
    for (let k = 0; k < 40; k++) {
      const c = met[Math.floor(kans() * met.length)]!;
      const n = paren(c).filter((p) => open.has(p)).length;
      if (n > score) [beste, score] = [c, n];
    }
    for (const p of paren(beste)) open.delete(p);
    uit.push(beste);
  }
  return uit;
}

/** MT53, V456: de gereedschappen van één ontwerp van `modulair-lade`, met hun pad. */
export function stappenCombinatie095(c: Combinatie095, maat: Maat092): Stap093[] {
  const g = (x: Record<string, unknown>) => x as unknown as Gereedschap;
  const stappen: Stap093[] = [];
  if (c.basis === "scharnier" || c.basis === "magneet") stappen.push([{ soort: "basis", basis: c.basis }, ""]);
  if (c.basis === "bak-deksel") stappen.push([{ soort: "deksel", aan: true }, ""]);
  // de lades (hun pad) en de module met de eigen dikte
  let lades: string[];
  let module: string;
  if (c.plek === "vak") {
    // de lade op niveau 1 van 50 (LR2: twee niveaus in de lade vanaf H = 40,5)
    stappen.push([{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: 50 }, "0.0.0"], [g({ soort: "lade", kant: c.kant }), "0.0.0"]);
    lades = ["0.0.0"];
    module = "0.0.0";
  } else if (c.plek === "bak") {
    // LN1, LN3: de lade in een lange wand van de bak; links en rechts: de bak in het vak aan die kant (twee vakken)
    const zij = c.kant === "links" || c.kant === "rechts";
    if (zij) stappen.push([{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, ""]);
    const bak = c.kant === "rechts" ? "0.1.0" : "0.0.0";
    const lade = `${bak}/0.0.0`;
    stappen.push([{ soort: "bak" }, bak], [{ soort: "niveau" }, lade], [{ soort: "hoogte", waarde: 48 }, lade], [g({ soort: "lade", kant: c.kant }), lade]);
    lades = [lade];
    module = bak;
  } else if (c.plek === "naast") {
    // FP2 (herstel na de controle van stap F): twee lades naast elkaar in dezelfde wand, elk in een eigen vak op niveau 1
    // van 50 (voor en achter: twee vakken in de lengte; links en rechts: twee in de breedte)
    const zij = c.kant === "links" || c.kant === "rechts";
    stappen.push([{ soort: "indeling", vakindeling: gelijkeIndeling(zij ? "breedte" : "lengte", [2]) }, ""]);
    lades = ["0.0.0", "0.1.0"];
    for (const l of lades) stappen.push([{ soort: "niveau" }, l], [{ soort: "hoogte", waarde: 50 }, l], [g({ soort: "lade", kant: c.kant }), l]);
    module = "0.0.0";
  } else {
    // LK1, B9, B10: n lades op de onderste niveaus van één vak; 2 lades met een deksel nog een niveau erboven (B10: het
    // dek erboven blijft); 3 lades altijd tot de rand (ten hoogste 3 niveaus per vak; B10: de bovenplaat gelijk met de rand)
    const n = Number(c.plek.slice(3));
    const niveaus = n + (n === 2 && c.basis !== "bak" ? 1 : 0);
    const h = Math.floor(maat.Hi / niveaus);
    for (let i = 0; i < niveaus - 1; i++) stappen.push([{ soort: "niveau" }, `0.0.${i}`]);
    for (let i = 0; i < niveaus - 1; i++) stappen.push([{ soort: "hoogte", waarde: h }, `0.0.${i}`]);
    lades = Array.from({ length: n }, (_, i) => `0.0.${i}`);
    for (const l of lades) stappen.push([g({ soort: "lade", kant: c.kant }), l]);
    module = "0.0.0";
  }
  // LR1: de ruimte in de (onderste) lade
  const l0 = lades[0]!;
  if (c.ruimte === "bakje") stappen.push([{ soort: "bak" }, `${l0}/0.0.0`]);
  if (c.ruimte === "niveau") stappen.push([{ soort: "niveau" }, `${l0}/0.0.0`], [{ soort: "bak" }, `${l0}/0.0.1`]);
  if (c.ruimte === "vakken") stappen.push([{ soort: "bak" }, `${l0}/0.0.0`], [{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, l0], [{ soort: "bak" }, `${l0}/0.1.0`]);
  // FP1: de frontplaat op elke lade (de knop eerst, GP4)
  if (c.frontplaat !== "geen") {
    const dikte = c.frontplaat.startsWith("dikte-") ? Number(c.frontplaat.slice(6)) : undefined;
    const knop = c.frontplaat === "knop" || c.frontplaat === "dikte-4";
    for (const l of lades) {
      if (knop) stappen.push([g({ soort: "greep", greep: "knop" }), l]);
      stappen.push([g({ soort: "frontplaat", ...(dikte ? { dikte } : {}) }), l]);
    }
  }
  // 27.23: de eigen dikte van de module
  if (c.dikte !== "standaard") stappen.push([{ soort: "dikte", doel: "module", waarde: Number(c.dikte.split("-")[1]) }, module]);
  return stappen;
}

export function matrix095Lades(): (Compositie & { combinatie: Combinatie095; maakMet: () => { o: Ontwerp; geweigerd: string[] } })[] {
  const maatVan = (id: string) => MATRIX092_MATEN.find((m) => m.id === id)!;
  return paarsgewijs095().map((c, i) => {
    const kaart = `modulair-lade-${String(i + 1).padStart(3, "0")}`;
    const maat = maatVan(c.maat);
    // LP1: het materiaal (de looprichting) zoals de panelen het schrijven, na het gereedschap
    const maakMet = () => {
      const m = maakCombinatie093(stappenCombinatie095(c, maat), maat, kaart);
      return { o: materiaal092(m.o, { looprichting: c.materiaal, tegenkasjeren: "geen" }), geweigerd: m.geweigerd };
    };
    return { id: `${kaart}@${c.maat}`, kaart, variant: c.maat, combinatie: c, maak: () => maakMet().o, maakMet };
  });
}

/**
 * V490 (O-095-5; stap G van ronde 0.9.4): een LK-groep in een doos met een vierkante bodem. Het binnenvel van de bak past
 * daar een kwart gedraaid even goed (BC19 in stap 4). Enkele ontwerpen naast de reeks, zoals `matrix094Kaart`: elke kant,
 * 2 en 3 lades, een kale bak, een niveau erboven, een scharnierdeksel, een kap en een Magneetdoos. Nieuwe ids; de ids
 * modulair-lade-001 … 035 blijven (G22).
 */
export function matrix095Vierkant(): (Compositie & { maakMet: () => { o: Ontwerp; geweigerd: string[] } })[] {
  const geen = { maat: "standaard", ruimte: "geen", frontplaat: "geen", dikte: "standaard", materiaal: "geen" } as const;
  const lijst: [string, Pick<Combinatie095, "basis" | "plek" | "kant"> & Partial<Combinatie095>, [number, number, number]][] = [
    ["2-voor", { basis: "bak", plek: "lk-2", kant: "voor" }, [160, 160, 100]],
    ["2-achter", { basis: "bak", plek: "lk-2", kant: "achter" }, [200, 200, 80]],
    ["3-links", { basis: "bak", plek: "lk-3", kant: "links" }, [160, 160, 132]],
    ["3-rechts-frontplaat", { basis: "bak", plek: "lk-3", kant: "rechts", frontplaat: "knop" }, [200, 200, 132]],
    ["2-voor-deksel", { basis: "bak-deksel", plek: "lk-2", kant: "voor" }, [160, 160, 130]],
    ["3-voor-scharnier", { basis: "scharnier", plek: "lk-3", kant: "voor" }, [160, 160, 132]],
    ["2-links-magneet", { basis: "magneet", plek: "lk-2", kant: "links", frontplaat: "lusje" }, [200, 200, 130]],
  ];
  return lijst.map(([naam, c, [Li, Wi, Hi]]) => {
    const kaart = `modulair-lade-vierkant-${naam}`;
    const maat = { id: "standaard", Li, Wi, Hi } as Maat092;
    const maakMet = () => maakCombinatie093(stappenCombinatie095({ ...geen, ...c }, maat), maat, kaart);
    return { id: kaart, kaart, variant: "standaard", maak: () => maakMet().o, maakMet };
  });
}

/** Staat er een lade in het ontwerp (in de boom, op elke diepte)? */
function heeftLade(o: Ontwerp): boolean {
  const zoek = (r: { inhoud: Record<string, { module?: { soort: string }; ruimte?: unknown }[]> } | undefined): boolean =>
    !!r && Object.values(r.inhoud).some((l) => l.some((n) => n.module?.soort === "lade" || zoek(n.ruimte as never)));
  return zoek(o.modulair?.ruimte as never);
}

export function maakCombinatie086(c: Combinatie086, maat: (typeof MODULAIR_MATEN)[number], naam: string): Ontwerp {
  return stappenCombinatie086(c).reduce((o, [g, pad]) => metGereedschap(o, g, pad).o, basisdoos(maat, naam));
}

/** MT12: de stappen van het gereedschap voor één combinatie. */
export function stappenCombinatie086(c: Combinatie086): [Gereedschap, string][] {
  const [ladeSoort, ladeKant] = c.lade === "geen" ? ["geen", undefined] : (c.lade.split("-") as ["vol" | "deel", "voor" | "achter" | "links" | "rechts"]);
  // 2 × 2 vakken: 0.0 achter-links, 0.1 achter-rechts, 1.0 voor-links, 1.1 voor-rechts. Het deurtje (voor) in 1.1; de
  // lade in een vak aan haar kant; het niveauvak is het vak van een gedeeltelijke lade, anders 0.0 (of 0.1)
  const LADE_VAK = { voor: "1.0", achter: "0.1", links: "0.0", rechts: "0.1" } as const;
  const ladeVak = ladeKant ? LADE_VAK[ladeKant] : undefined;
  const nv = ladeSoort === "deel" ? ladeVak! : ladeVak === "0.0" ? "0.1" : "0.0";
  const stappen: [Gereedschap, string][] = [];
  if (c.basis === "scharnier") stappen.push([{ soort: "basis", basis: "scharnier" }, ""]);
  if ((c.basis as string) === "magneet") stappen.push([{ soort: "basis", basis: "magneet" }, ""]);
  if (c.basis === "bak-deksel") stappen.push([{ soort: "deksel", aan: true }, ""]);
  stappen.push([{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2, 2]) }, ""]);
  stappen.push([{ soort: "niveau" }, `${nv}.0`], [{ soort: "hoogte", waarde: 40 }, `${nv}.0`]);
  // de lade (vóór de drager: in een cel met vakken staat geen lade, LC1)
  const ladeCel = ladeVak ? `${ladeVak}.0` : undefined;
  if (ladeCel) stappen.push([{ soort: "lade", kant: ladeKant }, ladeCel]);
  // de drager van niveau 2
  const rij: [Gereedschap, string] = [{ soort: "vakken", bewerking: { soort: "rij-erbij" } }, `${nv}.0`];
  if (c.drager.startsWith("steun-")) stappen.push([{ soort: "drager", drager: c.drager.slice(6) as Drager }, `${nv}.1`]);
  if (c.drager === "richel") stappen.push([{ soort: "dragerSoort", dragerSoort: "richel" }, `${nv}.1`]);
  if (c.drager === "vakken") stappen.push(rij);
  if (c.drager === "vakken-zonder-steunen") stappen.push(rij, rij, [{ soort: "drager", drager: "geen" }, `${nv}.1`]);
  // het dek op niveau 2
  if (c.dek !== "open") {
    const [soort, kant] = c.dek.split("-") as ["vast" | "los" | "klep", string | undefined];
    stappen.push([{ soort: "dek", dek: { soort, ...(kant ? { kant } : {}) } } as unknown as Gereedschap, `${nv}.1`]);
  }
  // het deurtje (voor), in zijn eigen vak
  const deurCel = c.deur === "geen" ? undefined : "1.1.0";
  if (deurCel) stappen.push([{ soort: "deur", kant: "voor" } as Gereedschap, deurCel], ...(c.deur === "rechts" ? [[{ soort: "deur", scharnier: "rechts" } as unknown as Gereedschap, deurCel] as [Gereedschap, string]] : []));
  // de greep (GP1): de knop op de lade, het deurtje en een dekseltje of klep; de halve maan alleen op de lade
  const dekCel = c.dek.startsWith("los") || c.dek.startsWith("klep") ? `${nv}.1` : undefined;
  const cellen = c.greep === "knop" ? [ladeCel, deurCel, dekCel] : c.greep === "halveMaan" ? [ladeCel] : [];
  for (const cel of cellen) if (cel) stappen.push([{ soort: "greep", greep: c.greep } as Gereedschap, cel]);
  return stappen;
}

/** MT12: de gereedschappen van een willekeurige reeks, met de nieuwe gereedschappen van 0.8.6. */
function willekeurigGereedschap086(kans: () => number): Gereedschap {
  const kies = <T>(lijst: readonly T[]): T => lijst[Math.floor(kans() * lijst.length)]!;
  const kant = () => kies(["voor", "achter", "links", "rechts", undefined] as const);
  const lijst: (() => Gereedschap)[] = [
    () => willekeurigGereedschap(kans),
    () => willekeurigGereedschap(kans),
    () => ({ soort: "lade", ...(kant() ? { kant: kant() } : {}) }) as Gereedschap,
    () => ({ soort: "lade" }),
    () => ({ soort: "deur", ...(kant() ? { kant: kant() } : {}) }) as Gereedschap,
    () => ({ soort: "deur", scharnier: kies(["links", "rechts"] as const) }),
    () => ({ soort: "greep", ...(kans() < 0.5 ? { greep: kies(["lusje", "halveMaan", "knop", "lipje", "lussen", "duim", "geen"]) } : {}) }) as Gereedschap,
    () => ({ soort: "dek", dek: kies([null, { soort: "vast" }, { soort: "los" }, { soort: "klep" }, { soort: "klep", kant: kies(["voor", "links", "rechts"]) }]) }) as unknown as Gereedschap,
    () => ({ soort: "dek", dek: { soort: "vast" } }) as unknown as Gereedschap,
    () => ({ soort: "dragerSoort", dragerSoort: kies(["steun", "richel", "vakken"] as const) }),
    () => ({ soort: "knop", doorsnee: kies([8, 12, null]), hoogte: kies([8, 12, null]) }) as unknown as Gereedschap,
    () => ({ soort: "dekSpeling", waarde: kies([0.5, 1, null]) }),
    () => ({ soort: "straal", waarde: kies([8, 14, null]) }),
  ];
  return kies(lijst)();
}

/**
 * MT12: 200 willekeurige reeksen van 8 gereedschap-stappen met de nieuwe gereedschappen (lade, deurtje, greep, dek,
 * dragersoort, knop, speling van het dek, straal) en die van 0.8.5, met een vaste seed. Andere id's dan de reeksen van
 * 0.8.5 (`modulair-reeks086-…`): die blijven gelijk.
 */
export function gereedschapReeksen086(aantal = 200, stappen = 8, seed = SEED): (Compositie & { reeks: () => { g: Gereedschap; pad: string; geweigerd: boolean }[] })[] {
  return Array.from({ length: aantal }, (_, i) => {
    const maat = MODULAIR_MATEN[i % MODULAIR_MATEN.length]!;
    const loop = () => {
      const kans = willekeur(seed * 1000 + 860 + i * 7);
      let o = basisdoos(maat, `Reeks 0.8.6 ${i + 1}`);
      const reeks: { g: Gereedschap; pad: string; geweigerd: boolean }[] = [];
      for (let k = 0; k < stappen; k++) {
        const g = willekeurigGereedschap086(kans);
        const opRuimte = g.soort === "vakken" || g.soort === "indeling";
        const paden = opRuimte ? alleRuimteMaten(doosMaten(o)).map((r) => r.pad) : cellenVan(o).map((c) => c.pad);
        const pad = g.soort === "deksel" || g.soort === "basis" ? "" : paden[Math.floor(kans() * paden.length)]!;
        const na = metGereedschap(o, g, pad);
        o = na.o;
        reeks.push({ g, pad, geweigerd: na.geweigerd });
      }
      return { o, reeks };
    };
    return { id: `modulair-reeks086-${String(i + 1).padStart(3, "0")}@${maat.id}`, kaart: "modulair-reeks086", variant: maat.id, maak: () => loop().o, reeks: () => loop().reeks };
  });
}

/** Bouwplan 0.8.6, stap D: de ontwerpen van de drager (DR1–DR12) en het dek (DK1–DK10) voor de matrix. */
function d086(met: (naam: string, stappen: [Gereedschap, string][]) => Compositie, twee: Vakindeling): Compositie[] {
  const naai: [Gereedschap, string][] = [[{ soort: "indeling", vakindeling: twee }, ""], [{ soort: "niveau" }, "0.0.0"], [{ soort: "bak" }, "0.0.1"]];
  const rij: [Gereedschap, string] = [{ soort: "vakken", bewerking: { soort: "rij-erbij" } }, "0.0.0"];
  return [
    met("richel", [...naai, [{ soort: "dragerSoort", dragerSoort: "richel" }, "0.0.1"]]),
    met("vakken-als-steun", [...naai, rij]),
    met("vakken-zonder-steunen", [...naai, rij, rij, [{ soort: "drager", drager: "geen" }, "0.0.1"]]),
    met("tussenbodem", [...naai, [{ soort: "dek", dek: { soort: "vast" } }, "0.0.0"], [{ soort: "bak" }, "0.0.0"]]),
    met("dichte-bovenkant", [...naai, [{ soort: "dek", dek: { soort: "vast" } }, "0.1.0"]]),
    met("richel-onder-dek", [[{ soort: "indeling", vakindeling: twee }, ""], [{ soort: "dek", dek: { soort: "vast", dragerSoort: "richel" } }, "0.1.0"], [{ soort: "bak" }, "0.1.0"]]),
  ];
}

/** Bouwplan 0.8.6, stap E: de lade in een cel (LC1–LC9) voor de matrix: elke kant, twee gelijke lades, richels, vakken. */
function e086(met: (naam: string, stappen: [Gereedschap, string][]) => Compositie, twee: Vakindeling): Compositie[] {
  const lade = (kant: "voor" | "achter" | "links" | "rechts") => ({ soort: "lade", kant }) as Gereedschap;
  const niveau42: [Gereedschap, string][] = [[{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: 42 }, "0.0.0"]];
  return [
    met("lade-voor", [[lade("voor"), "0.0.0"]]),
    met("lade-achter", [[lade("achter"), "0.0.0"]]),
    met("lade-rechts-niveau", [...niveau42, [lade("rechts"), "0.0.0"], [{ soort: "bak" }, "0.0.1"]]),
    met("twee-lades", [[{ soort: "indeling", vakindeling: twee }, ""], [lade("links"), "0.0.0"], [lade("rechts"), "0.1.0"]]),
    met("lade-richels", [...niveau42, [lade("voor"), "0.0.0"], [{ soort: "dragerSoort", dragerSoort: "richel" }, "0.0.1"]]),
    met("lade-vakken", [...niveau42, [lade("voor"), "0.0.0"], [{ soort: "indeling", vakindeling: twee }, "0.0.0"]]),
    met("lade-deksel", [[{ soort: "deksel", aan: true }, ""], ...niveau42, [lade("voor"), "0.0.0"]]),
  ];
}

/**
 * Bouwplan 0.8.6, stap F: dekseltje en klep (KP1–KP9) en de grepen lipje en knop (GP1, GP2, GP4) voor de matrix: de
 * klep aan elke kant (ook tegen een schot), drager rondom en richel, knop onder een deksel (KP8), in een losse bak, in
 * een scharnierdoos, en de knop van een lade.
 */
function f086(met: (naam: string, stappen: [Gereedschap, string][]) => Compositie, twee: Vakindeling): Compositie[] {
  const dek = (d: Record<string, unknown>) => ({ soort: "dek", dek: d }) as unknown as Gereedschap;
  const greep = (naam: string) => ({ soort: "greep", greep: naam }) as Gereedschap;
  const vakken: [Gereedschap, string] = [{ soort: "indeling", vakindeling: twee }, ""];
  const deksel: [Gereedschap, string] = [{ soort: "deksel", aan: true }, ""];
  const naai: [Gereedschap, string][] = [vakken, [{ soort: "niveau" }, "0.0.0"], [{ soort: "bak" }, "0.0.1"]];
  return [
    met("dekseltjes", [deksel, vakken, [dek({ soort: "los" }), "0.0.0"], [dek({ soort: "los" }), "0.1.0"]]),
    met("dekseltje-knop", [deksel, vakken, [dek({ soort: "los" }), "0.0.0"], [greep("knop"), "0.0.0"]]),
    ...(["achter", "voor", "links", "rechts"] as const).map((kant) => met(`klep-${kant}`, [vakken, [dek({ soort: "klep", kant }), "0.0.0"]])),
    met("klep-rondom", [vakken, [dek({ soort: "klep", drager: "rondom" }), "0.1.0"]]),
    met("klep-richel", [vakken, [dek({ soort: "klep", dragerSoort: "richel" }), "0.1.0"]]),
    met("klep-knop-deksel", [deksel, vakken, [dek({ soort: "klep" }), "0.0.0"], [greep("knop"), "0.0.0"]]),
    met("dekseltje-in-bak", [...naai, [dek({ soort: "los" }), "0.0.1/0.0.0"]]),
    met("klep-scharnierdoos", [[{ soort: "basis", basis: "scharnier" }, ""], ...naai, [dek({ soort: "klep" }), "0.1.0"]]),
    met("lade-knop", [[{ soort: "lade", kant: "voor" } as Gereedschap, "0.0.0"], [greep("knop"), "0.0.0"]]),
  ];
}

/**
 * Bouwplan 0.8.6, stap I: de lade met een gedeeltelijke opening (LC1–LC4, OP2–OP9) voor de matrix: een uitsparing, een
 * gat, twee openingen in één wand, de lades links en achter in 2 × 2 vakken, een lade rechts en een lade op niveau 2
 * met een volle opening (V53), ook onder een deksel. De lades aan de zijkant staan in een bredere doos: een smalle, hoge
 * lade (62 × 90) heeft een bekend probleem in het beeld "lusje vastzetten" (BC2b), ook met een volle opening (stap E);
 * zie de status van stap I.
 */
function i086(met: (naam: string, stappen: [Gereedschap, string][]) => Compositie): Compositie[] {
  const metMaat = (naam: string, maat: { Li: number; Wi: number; Hi: number }, stappen: [Gereedschap, string][]): Compositie => ({
    id: `modulair-${naam}@groot`,
    kaart: `modulair-${naam}`,
    variant: "groot",
    maak: () => stappen.reduce((o, [g, pad]) => metGereedschap(o, g, pad).o, basisdoos(maat, naam)),
  });
  const lade = (kant: "voor" | "achter" | "links" | "rechts") => ({ soort: "lade", kant }) as Gereedschap;
  const drie: [Gereedschap, string] = [{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [3]) }, ""];
  const niveau = (pad: string): [Gereedschap, string][] => [[{ soort: "niveau" }, pad], [{ soort: "hoogte", waarde: 30 }, pad]];
  return [
    met("lade-uitsparing", [drie, ...niveau("0.1.0"), [lade("voor"), "0.1.0"]]),
    met("lade-gat", [drie, ...niveau("0.1.0"), [lade("voor"), "0.1.1"]]),
    met("twee-openingen", [drie, ...niveau("0.1.0"), ...niveau("0.2.0"), [lade("voor"), "0.1.0"], [lade("voor"), "0.2.0"]]),
    metMaat("lades-links-achter", { Li: 240, Wi: 240, Hi: 80 }, [[{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2, 2]) }, ""], [lade("links"), "1.0.0"], [lade("achter"), "0.1.0"]]),
    metMaat("lade-rechts-deel", { Li: 240, Wi: 200, Hi: 60 }, [[{ soort: "indeling", vakindeling: gelijkeIndeling("breedte", [2]) }, ""], [lade("rechts"), "0.0.0"]]),
    met("lade-niveau-2", [...niveau("0.0.0"), [lade("voor"), "0.0.1"]]),
    // onder een deksel: een uitsparing op niveau 1 (een gat op niveau 2 komt onder de rand van het deksel: weigering LC6)
    met("lade-uitsparing-deksel", [[{ soort: "deksel", aan: true }, ""], drie, ...niveau("0.1.0"), [lade("voor"), "0.1.0"]]),
  ];
}

/**
 * Bouwplan 0.8.6, stap J: het deurtje (DT1–DT8, MU18, GP1) voor de matrix: elke buitenwand, het scharnier rechts, de
 * knop, op niveau 2, onder een dichte bovenkant (drager lang, V35), onder het deksel, in een scharnierdoos en twee
 * deurtjes naast elkaar (de aanslag van het eerste stuit op het schot en is korter, DT5: twee soorten).
 */
function j086(met: (naam: string, stappen: [Gereedschap, string][]) => Compositie, twee: Vakindeling): Compositie[] {
  const deur = (x: Record<string, unknown> = {}) => ({ soort: "deur", ...x }) as unknown as Gereedschap;
  const drie: [Gereedschap, string] = [{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [3]) }, ""];
  const dicht = (pad: string): [Gereedschap, string] => [{ soort: "dek", dek: { soort: "vast", drager: "lang" } } as unknown as Gereedschap, pad];
  return [
    ...(["voor", "achter", "links", "rechts"] as const).map((kant) => met(`deur-${kant}`, [[deur({ kant }), "0.0.0"]])),
    met("deur-scharnier-rechts", [[deur(), "0.0.0"], [deur({ scharnier: "rechts" }), "0.0.0"]]),
    met("deur-knop", [[deur(), "0.0.0"], [{ soort: "greep", greep: "knop" } as Gereedschap, "0.0.0"]]),
    met("deur-niveau-2", [[{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: 30 }, "0.0.0"], [deur(), "0.0.1"]]),
    met("deur-dicht", [drie, dicht("0.2.0"), [deur(), "0.2.0"]]),
    met("deur-deksel", [[{ soort: "deksel", aan: true }, ""], [{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: 30 }, "0.0.0"], [deur(), "0.0.0"]]),
    met("deur-scharnierdoos", [[{ soort: "basis", basis: "scharnier" }, ""], [deur(), "0.0.0"]]),
    met("twee-deuren", [[{ soort: "indeling", vakindeling: twee }, ""], [deur(), "0.0.0"], [deur(), "0.1.0"]]),
  ];
}

/**
 * Bouwplan 0.8.6, stap K: de halve maan in het front van een lade en de duimuitsparing in de korte wanden van een losse
 * bak (GP1, GP3, GP5, V25, V85, V86) voor de matrix: elke kant van de lade, op niveau 2, onder een deksel, met een
 * grotere straal; de losse bak op de bodem en op niveau 2, met een grotere straal, twee gelijke bakken (één soort) en een
 * bak waarvan de korte wanden links en rechts staan (C).
 */
function k086(met: (naam: string, stappen: [Gereedschap, string][]) => Compositie, twee: Vakindeling): Compositie[] {
  const greep = (naam: string) => ({ soort: "greep", greep: naam }) as Gereedschap;
  const straal = (waarde: number) => ({ soort: "straal", waarde }) as unknown as Gereedschap;
  const lade = (kant: "voor" | "achter" | "links" | "rechts") => ({ soort: "lade", kant }) as Gereedschap;
  const niveau = (pad: string): [Gereedschap, string][] => [[{ soort: "niveau" }, pad], [{ soort: "hoogte", waarde: 30 }, pad]];
  const vakken: [Gereedschap, string] = [{ soort: "indeling", vakindeling: twee }, ""];
  const breed: [Gereedschap, string] = [{ soort: "indeling", vakindeling: gelijkeIndeling("breedte", [2]) }, ""];
  return [
    met("lade-halve-maan", [[lade("voor"), "0.0.0"], [greep("halveMaan"), "0.0.0"]]),
    met("lade-halve-maan-straal", [[lade("voor"), "0.0.0"], [greep("halveMaan"), "0.0.0"], [straal(14), "0.0.0"]]),
    met("lade-halve-maan-achter", [vakken, [lade("achter"), "0.1.0"], [greep("halveMaan"), "0.1.0"]]),
    met("lade-halve-maan-rechts", [breed, [lade("rechts"), "0.0.0"], [greep("halveMaan"), "0.0.0"]]),
    met("lade-halve-maan-niveau-2", [...niveau("0.0.0"), [lade("voor"), "0.0.1"], [greep("halveMaan"), "0.0.1"]]),
    // onder een deksel: de lade op niveau 1 van 30 hoog (LC1 (d), MR28: de opening onder de rand van het deksel)
    met("lade-halve-maan-deksel", [[{ soort: "deksel", aan: true }, ""], ...niveau("0.0.0"), [lade("voor"), "0.0.0"], [greep("halveMaan"), "0.0.0"]]),
    met("bak-duim", [[{ soort: "bak" }, "0.0.0"], [greep("duim"), "0.0.0"]]),
    met("bak-duim-niveau-2", [vakken, [{ soort: "niveau" }, "0.0.0"], [{ soort: "bak" }, "0.0.1"], [greep("duim"), "0.0.1"]]),
    met("bak-duim-straal", [[{ soort: "bak" }, "0.0.0"], [greep("duim"), "0.0.0"], [straal(14), "0.0.0"]]),
    met("twee-bakken-duim", [vakken, [{ soort: "bak" }, "0.0.0"], [{ soort: "bak" }, "0.1.0"], [greep("duim"), "0.0.0"], [greep("duim"), "0.1.0"]]),
    met("bak-duim-breed", [breed, [{ soort: "bak" }, "0.0.0"], [greep("duim"), "0.0.0"]]),
  ];
}

/**
 * Bouwplan 0.8.6, stap L (K5, MR27, DR6, LC1–LC4, DK4, DK7): vaste vakken op een tussenbodem, met een lade of een dek in
 * haar vakken: de Ladedoos met het gereedschap gemaakt (twee maten), een lade links of voor in een vak van de eigen
 * ruimte, twee lades in één eigen ruimte, een losse bak en een dek zonder lade (DK7) op de tussenbodem.
 */
function l086(met: (naam: string, stappen: [Gereedschap, string][], maat?: (typeof MODULAIR_MATEN)[number]) => Compositie): Compositie[] {
  const lade = (kant: "voor" | "achter" | "links" | "rechts") => ({ soort: "lade", kant }) as Gereedschap;
  const dek = (pad: string): [Gereedschap, string] => [{ soort: "dek", dek: { soort: "vast" } } as unknown as Gereedschap, pad];
  const vakken = (richting: "lengte" | "breedte", n: number[]): [Gereedschap, string] => [{ soort: "indeling", vakindeling: gelijkeIndeling(richting, n) }, "0.0.1"];
  // niveau 1 van 30 hoog met een tussenbodem (DK1) en een lade voor; niveau 2 krijgt de vakken
  const onder: [Gereedschap, string][] = [[{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: 30 }, "0.0.0"], dek("0.0.0"), [lade("voor"), "0.0.0"]];
  const ladedoos: [Gereedschap, string][] = [...onder, vakken("lengte", [3]), dek("0.0.1/0.2.0"), [lade("rechts"), "0.0.1/0.2.0"]];
  return [
    met("ladedoos-gereedschap", ladedoos),
    met("ladedoos-gereedschap", ladedoos, MODULAIR_MATEN[1]),
    met("vakken-op-tussenbodem-lade-links", [...onder, vakken("lengte", [3]), dek("0.0.1/0.0.0"), [lade("links"), "0.0.1/0.0.0"]]),
    // (de lade onder de tussenbodem achter: twee volle openingen boven elkaar in één wand zijn nog geen regel, voorstel V115)
    met("vakken-op-tussenbodem-lade-voor", [...onder.slice(0, 3), [lade("achter"), "0.0.0"], vakken("breedte", [2]), dek("0.0.1/0.1.0"), [lade("voor"), "0.0.1/0.1.0"]]),
    met("vakken-op-tussenbodem-twee-lades", [...onder, vakken("lengte", [3]), dek("0.0.1/0.0.0"), [lade("links"), "0.0.1/0.0.0"], dek("0.0.1/0.2.0"), [lade("rechts"), "0.0.1/0.2.0"]]),
    met("vakken-op-tussenbodem-bak", [...onder, vakken("lengte", [2]), [{ soort: "bak" }, "0.0.1/0.1.0"]]),
    met("vakken-op-tussenbodem-dek", [...onder, vakken("lengte", [2]), dek("0.0.1/0.0.0")]),
  ];
}

/**
 * Bouwplan 0.8.7, stap D (MT27, MT33, het deel van de inzet): de inzet zonder uitsnede en met één open rechthoek, in de
 * doos, in vakken (IZ16), in een losse bak, op een niveau, onder een deksel en in een scharnierdoos, elk met de
 * gereedschappen gemaakt. De hele paarsgewijze matrix van 0.8.7 volgt in stap K.
 */
function d087(met: (naam: string, stappen: [Gereedschap, string][], maat?: (typeof MODULAIR_MATEN)[number]) => Compositie, twee: Vakindeling): Compositie[] {
  const inzet = (pad: string): [Gereedschap, string] => [{ soort: "inzet" } as Gereedschap, pad];
  const open = (pad: string, l: number, b: number): [Gereedschap, string] => [{ soort: "uitsnedes", uitsnedes: [{ vorm: "rechthoek", x: 60, y: 40, l, b, soort: "open" }] } as Gereedschap, pad];
  const drie: [Gereedschap, string][] = [[{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, ""], [{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, ""]];
  return [
    met("inzet", [inzet("0.0.0")]),
    met("inzet", [inzet("0.0.0")], MODULAIR_MATEN[1]),
    met("inzet-open", [inzet("0.0.0"), open("0.0.0", 80, 40)]),
    met("inzet-open", [inzet("0.0.0"), open("0.0.0", 60, 30)], MODULAIR_MATEN[1]),
    met("inzet-drie-vakken", [...drie, inzet("0.0.0"), inzet("0.1.0"), inzet("0.2.0")]),
    met("inzet-twee-soorten", [[{ soort: "indeling", vakindeling: twee }, ""], inzet("0.0.0"), inzet("0.1.0"), open("0.1.0", 50, 30)]),
    met("inzet-naast-bak", [[{ soort: "indeling", vakindeling: twee }, ""], inzet("0.0.0"), [{ soort: "bak" }, "0.1.0"]]),
    met("inzet-in-bak", [[{ soort: "bak" }, "0.0.0"], inzet("0.0.0/0.0.0")]),
    met("inzet-onder-niveau", [[{ soort: "niveau" }, "0.0.0"], inzet("0.0.0")]),
    met("inzet-deksel", [[{ soort: "deksel", aan: true }, ""], inzet("0.0.0")]),
    met("inzet-scharnier", [[{ soort: "basis", basis: "scharnier" }, ""], inzet("0.0.0"), open("0.0.0", 80, 40)]),
    // stap E (MT28, MT33): elke vorm van K6, open en met lippen (K10), de vingeruitsparing en het voorwerp
    ...VORMEN.map(([naam, uitsnedes]) => met(`inzet-${naam}`, [inzet("0.0.0"), [{ soort: "uitsnedes", uitsnedes } as Gereedschap, "0.0.0"]])),
    met("inzet-lippen-deksel", [[{ soort: "deksel", aan: true }, ""], inzet("0.0.0"), [{ soort: "uitsnedes", uitsnedes: [FLESJE_LIPPEN] } as Gereedschap, "0.0.0"]]),
  ];
}

/** MT2: de voorbeelden van H27.13 en een paar gevallen die de matrix niet raakt (bak op de bodem, gelijke bakken, drie niveaus). */
export function modulaireVoorbeelden(): Compositie[] {
  const met = (naam: string, stappen: [Gereedschap, string][], maat: (typeof MODULAIR_MATEN)[number] = MODULAIR_MATEN[0]): Compositie => ({
    id: `modulair-${naam}@${maat.id}`,
    kaart: `modulair-${naam}`,
    variant: maat.id,
    maak: () => stappen.reduce((o, [g, pad]) => metGereedschap(o, g, pad).o, basisdoos(maat, naam)),
  });
  const twee = gelijkeIndeling("lengte", [2]);
  return [
    ...(Object.keys(VOORBEELDEN) as VoorbeeldNaam[]).map((naam): Compositie => ({ id: `modulair-vb-${naam}@standaard`, kaart: `modulair-vb-${naam}`, variant: "standaard", maak: () => voorbeeld(naam) })),
    // een losse bak op de bodem (niveau 1): geen steunen
    met("bak-op-bodem", [[{ soort: "bak" }, "0.0.0"]]),
    // MR21: twee gelijke bakken in twee vakken: één soort, × 2
    met("twee-gelijke-bakken", [[{ soort: "indeling", vakindeling: twee }, ""], [{ soort: "bak" }, "0.0.0"], [{ soort: "bak" }, "0.1.0"]]),
    // MR12: drie niveaus, de steunen van niveau 3 tegen de wand en die van niveau 2 ertegenaan; MR24: het laagste niveau eerst
    met("drie-niveaus", [[{ soort: "indeling", vakindeling: twee }, ""], [{ soort: "niveau" }, "0.0.0"], [{ soort: "niveau" }, "0.0.0"], [{ soort: "hoogte", waarde: 30 }, "0.0.0"], [{ soort: "hoogte", waarde: 30 }, "0.0.1"], [{ soort: "bak" }, "0.0.0"], [{ soort: "bak" }, "0.0.1"], [{ soort: "bak" }, "0.0.2"]]),
    // MR16, MA8: drie bakken in elkaar (het kader), met het deksel van de basis bak
    met("drie-bakken-in-elkaar", [[{ soort: "deksel", aan: true }, ""], [{ soort: "bak" }, "0.0.0"], [{ soort: "bak" }, "0.0.0/0.0.0"], [{ soort: "bak" }, "0.0.0/0.0.0/0.0.0"]]),
    // MR2, MR16: steunen in een losse bak (een niveau in de bak, met een bak erop)
    met("steunen-in-bak", [[{ soort: "bak" }, "0.0.0"], [{ soort: "niveau" }, "0.0.0/0.0.0"], [{ soort: "bak" }, "0.0.0/0.0.1"]]),
    // MR13: drager rondom met een schuifbak ernaast in een tweede vak
    met("rondom-en-schuifbak", [[{ soort: "indeling", vakindeling: twee }, ""], [{ soort: "niveau" }, "0.0.0"], [{ soort: "drager", drager: "rondom" }, "0.0.1"], [{ soort: "bak" }, "0.0.1"], [{ soort: "niveau" }, "0.1.0"], [{ soort: "bak", schuif: true }, "0.1.1"]]),
    // bouwplan 0.8.6, stap D (MT21, MT22, DK1–DK10): richel, vakken als steun (met en zonder steunen), tussenbodem en
    // dichte bovenkant, elk met de gereedschappen gemaakt
    ...d086(met, twee),
    // bouwplan 0.8.6, stap E (LC1–LC9): de lade in een cel
    ...e086(met, twee),
    // bouwplan 0.8.6, stap F (KP1–KP9, GP1, GP2, GP4): dekseltje, klep, lipje en knop
    ...f086(met, twee),
    // bouwplan 0.8.6, stap I (LC1–LC4, OP2–OP9, V53, V55, V93): de lade met een gedeeltelijke opening
    ...i086(met),
    // bouwplan 0.8.6, stap J (DT1–DT8, MU18, GP1): het deurtje
    ...j086(met, twee),
    // bouwplan 0.8.6, stap K (GP1, GP3, GP5, V85, V86): halve maan en duimuitsparing
    ...k086(met, twee),
    // bouwplan 0.8.6, stap L (K5, MR27, LC1–LC4, DK4, DK7): vaste vakken op een tussenbodem
    ...l086(met),
    // bouwplan 0.8.7, stap D (H29): de inzet
    ...d087(met, twee),
  ];
}

/** De controles waarvan de fouten in een bekleedstap bekend zijn uit de nullijn (plan 0.8.1: op elke kaart, niet op 0). */
// één bron met de controle tijdens het ontwerpen (MU11)
export { BEKEND_IN_BEKLEEDSTAP };

/**
 * MT2: de proef voor een ontwerp van 0.8.5 (niet in de nullijn): elke fout telt (0). De fouten van BC2b en BC3x in een
 * bekleedstap komen uit de bestaande bekleedrecepten (bak buiten, bak binnen, schot, kast): die staan op elke kaart in
 * de nullijn en worden in 0.8.5 niet hersteld (D4). Zij staan apart, als `bekend`, en mogen alleen dalen
 * (tests/fixtures/0.8.5/nullijn-modulair.json). In een nieuwe stap (steunen plaatsen, lussen, bak passen) telt elke
 * fout, ook van BC2b en BC3x.
 */
/**
 * MT53 (bouwplan 0.9, ronde 0.9.0; V276): bekende fouten van 0.8.8 die een nieuwe controle van 0.9.0 zichtbaar maakt.
 * BC41 (VT2: een paneel vouwt zonder vouwlijn) in de stap "bak buiten bekleden" van een bak met één vak en een lade
 * over een hele korte wand (die wand ontbreekt): het vel om de bak is daar in 0.8.8 al scheef getekend (hetzelfde beeld
 * op main; 0.8.8 had geen controle die het zag). Niet hersteld in 0.9.0 (G20); zie de tabel "Open" van het statusbestand.
 * Per ontwerp het aantal bevindingen dat bekend is: zij tellen apart (zoals BEKEND_IN_BEKLEEDSTAP) en mogen alleen
 * dalen. Meer bevindingen, een andere code of een ander ontwerp is rood.
 * Hersteld in 0.9.7 (stap C1; V670): het vel is de strook om de drie andere wanden; de lijst is leeg (waren negen ontwerpen
 * van de reeks van 0.8.6: 018@klein, 025, 075, 119, 139, 155, 161, 181 en 189@standaard, elk BC41 1).
 */
export const BEKEND_090: Readonly<Record<string, Readonly<Record<string, number>>>> = {};

/**
 * V474 (0.9.5, stap E; akkoord "ja voorstel A", 21 december 2026): de uitzondering op V455. Een oude matrixreeks met een
 * stap die 0.9.4 weigerde (`openingBoven`) en die LK1 nu toelaat, mag veranderen: de lade op 0.0.0 schuift door naar
 * rechts, onder een lade rechts (een LK-groep, lades boven elkaar). Haar vel van "bak buiten bekleden" (V276) en het
 * lusje achter (BC2b) zijn voor een LK-groep hersteld; haar hash in tests/referenties/matrix-088.json is opnieuw
 * geschreven (MATRIXHASH=schrijf GEVAL=modulair-reeks086-029). Elke andere hash blijft (G22).
 */
export const HERSCHREVEN_095: Readonly<Record<string, { reden: string; hash: MatrixHash }>> = {
  "modulair-reeks086-029@standaard": {
    reden: "V474: een LK-groep sinds LK1 (0.9.4 weigerde de stap, openingBoven); het vel van bak buiten bekleden (V276, BC41) en het lusje achter (BC2b) hersteld; herstel na de controle van stap D/E (V443): de plank heet ladeplank en bovenplaat (alleen de naam-sleutels, de lijst fouten gelijk; model was d3955eefca7d272c); herstel na de controle van stap F: een LK-groep krijgt in bak buiten bekleden en bij het lusje de camera met zicht (kiesZicht, snijTotZicht): 2 bekende BC2b minder (was 721b396117481b34, bab0093da7bf6a20, BC2b 17); herstel na de metingen van stap F (V276 binnen V474): het buitenvel van de bak vouwt langs een spookwand op de plaats van de ontbrekende wand en als strook (niet als kruis), het eind van de strook niet vóór zijn rand: 1 bekende BC2b en 2 bekende BC3x minder (was 85e69d798e9ba953, dabc08dad627b4d2, BC2b 15, BC3x 5); stap G, blinde lezer: de ladeplank om de voorrand en het lusje van buiten door de gleuf (docs/0.9.5/blinde-lezer.md, G-2 en G-6); stap G, tweede lezing (G-6, G-19, G-20): de plank komt op de lijm van het vel, het vel vouwt om de zichtbare rand, en de zin noemt de omslagen onder de bodem en om de opening (was model ce6285d5e36df947, BC2b 14); stap G, herstel na de controle (V499, V500, V502): het buitenvel is een strook om drie wanden, elke wand een eigen beeld, de mal onder de ladeplank (was e3066ff4e6da4d47, 1155d84fee64053a, BC2b 13, BC3x 3; één beeld meer met hetzelfde papier); slot van stap G: de strook om drie wanden lag ondersteboven, het bodemvel volgt de ontbrekende wand, een hele contour (was ebc9eb4100adcf3f, f72bac86ce12e2eb; BC3x 4 -> 0); stap H (paginacontrole): de zinnen van de ladeplank noemen ook de bovenplaat, en het front van de lade zonder frontplaat is bekleed getekend (O-095-20): twee percentages van BC2b 51 -> 49, evenveel fouten (was 60cab02e94cf4f5f, cf53ca408e99a3ab); 0.9.7, stap C1: gelijk aan de matrix na groep M en T1, T2, T4 en T8 (commit e3386da8; was 3751fcba065c01e3, dbc4b87f1e09fea2; BC2b blijft 15); 0.9.7, stap F: gelijk aan de matrix na stap C2, C3, D en E (commit 8b118242; was 3042ca61d2562286, b54afcd06e0f9799; BC2b 15 -> 13); 0.9.7, stap H: gelijk aan de matrix na de paginacontrole (V950 tot en met V987: zinnen en beelden; was 1eb4b0d846666af7, evenveel fouten); 0.9.7, na STOP 3: gelijk aan de matrix met de antwoorden (V988 tot en met V1007; was e668a05aed36d196, 33d2a9ba9fd36395; BC2b 13 -> 12)",
    hash: { model: "6d04613c4b985b91", fouten: "0580abb49e211e94", telling: { BC2b: 12 } },
  },
};

/**
 * V294 (hotfix 0.9.1, SV11 h; besluit van de gebruiker bij de STOP na stap E, 15 december 2026: "leg vast als bekend"):
 * twee ontwerpen van de as "uitsnede uit SVG" waar BC39 een gebrek van het bestaande recept "uitsnede snijden" (IZ9,
 * V148, HS23/BC37) zichtbaar maakt: twee maten in het snijbeeld van de inzet botsen. Per ontwerp het beeld en het
 * aantal; alleen die bevindingen tellen apart als "bekend" en mogen alleen dalen. Meer bevindingen, een ander beeld,
 * een andere code of een ander ontwerp is rood. Herstel: een latere ronde (tabel "Open", O-091-1).
 * Hersteld in 0.9.7, stap C1 (O-091-1; V687): de lijst is leeg. modulair-svg-009@standaard (4 × BC39 in beeld 10b) had
 * bij het begin van stap C1 al geen bevinding meer; modulair-svg-010@standaard (3 × BC39 in beeld 8b) heeft er 0 doordat
 * een maat zonder vrije plek aan haar eigen kant naar de andere kant van het deel gaat.
 */
export const BEKEND_091: Readonly<Record<string, { code: string; beeld: string; aantal: number }>> = {};

/**
 * V313 (ronde 0.9.1, versie 0.9.2; besluit van de gebruiker bij STOP 2, 18 december 2026: "ja zo doen": de ontwerpen met
 * dik karton herstellen, de andere vastleggen als bekend): twee ontwerpen van de matrixgroep "materiaal" met een gebrek
 * dat al in 0.8.8 bestond en dat geen bestaand ontwerp raakte. Per ontwerp de code, de beelden en het aantal; alleen die
 * bevindingen tellen apart als "bekend" en mogen alleen dalen. Herstel: een latere ronde (tabel "Open", O-092-4).
 * - mat-034 (de maat groot; 1 × BC3 in beeld 31b): in "klaar, open" schoof de lade (60 % uit) in de wand van het deksel
 *   naast de doos. Hersteld in 0.9.7, stap C1 (O-092-4 (b) met O-095-7; V664 draait V486 om): het deksel ligt 10 voorbij
 *   elke open lade naar rechts. De rij is uit de lijst.
 * - mat-007 (een lade van 4 met een halve maan in de maat klein; 12 × BC3) is hersteld in 0.9.7, stap C1 (O-092-4 (a), met
 *   O-096-53; V680): het buitenvel van een lade met een halve maan vouwt nu in elke modulaire doos als strook met een los
 *   bodemvel. De rij is uit de lijst.
 * De lijst is leeg (HZ5n) en mag niet meer groeien.
 */
export const BEKEND_092: Readonly<Record<string, { code: string; beelden: readonly string[]; aantal: number }>> = {};

/**
 * V376, V390 (ronde 0.9.3, versie 0.9.4; O5-1): wat BC2c ("BC2b per beeld") vindt in de ontwerpen van vóór 0.9.4 (de
 * matrix en de oude kaarten), met de beelden en het aantal per ontwerp. Geteld in stap C (deel C7) op de beeldmodellen
 * van 0.9.3 (G22: de beelden veranderen niet); per ontwerp, stap en beeld in docs/0.9.4/o51-telling.md. Alleen die
 * bevindingen tellen apart als "bekend" en mogen alleen dalen. Meer bevindingen, een ander beeld of een ander ontwerp is
 * rood. De nullijnen en de matrixhashes worden niet herschreven: BC2c staat buiten `CONTROLES`.
 * O-097-1 (0.9.7, stap C1; V693): de camera met zicht waar BC2c afgaat. De lijst is korter: 12 ontwerpen met 19 bevindingen
 * (was 14 met 38). Wat blijft, is uit geen camera te zien (HZ5n: de lijst moet leeg; de vraag staat bij V693).
 */
export const BEKEND_094_PAD = "tests/fixtures/0.9.4/bekend-094.json";
export const BEKEND_094: Readonly<Record<string, { code: string; beelden: readonly string[]; aantal: number }>> = existsSync(BEKEND_094_PAD) ? (JSON.parse(readFileSync(BEKEND_094_PAD, "utf8")) as Record<string, { code: string; beelden: string[]; aantal: number }>) : {};

/** V390: de bevindingen van BC2c van één ontwerp, gesplitst in wat telt (`rest`) en wat bekend is (BEKEND_094). */
export function splitsBc2c(id: string, lijst: readonly string[]): { rest: string[]; bekend: number } {
  const b = BEKEND_094[id];
  if (!b || lijst.length === 0) return { rest: [...lijst], bekend: 0 };
  const binnen = lijst.every((f) => b.beelden.some((x) => f.startsWith(`beeld ${x}: `)));
  return binnen && lijst.length <= b.aantal ? { rest: [], bekend: lijst.length } : { rest: [...lijst], bekend: 0 };
}

/** V376: de nummers van de bekleedstappen van een ontwerp (leeg als het ontwerp niet te maken is). */
export function bekleedStappen(c: Compositie): Set<number> {
  try {
    const o = c.maak();
    return new Set(handleidingStappen(o, berekenTemplate(o)).filter((s) => s.soort === "bekleed").map((s) => s.nummer));
  } catch {
    return new Set();
  }
}

export function proefNieuw(c: Compositie, hash?: (h: MatrixHash) => void): { fouten: Uitkomst; bekend: Record<string, number>; bc2c: string[]; schotflap: string[] } {
  let model = "geen";
  let schotflap: string[] = []; // (V983: naast de gehashte lijst)
  // O5-1, V390: BC2c naast de gehashte lijst, in het geheugen van het zicht van de beeldproef (SD13)
  let ruwBc2c: string[] = [];
  laatste = undefined;
  const fouten = proef(
    c,
    (m) => {
      if (hash) model = beeldmodelHash(m);
    },
    (m) => {
      ruwBc2c = bc2c(m);
      schotflap = schotflapFouten(m);
    },
  );
  const al = laatste as { o: Ontwerp; r: TemplateResultaat } | undefined;
  laatste = undefined;
  // SD21: de hele lijst fouten van de proef, vóór de splitsing in "telt" en "bekend"
  hash?.(matrixHash(model, fouten));
  const bekend: Record<string, number> = Object.fromEntries(BEKEND_IN_BEKLEEDSTAP.map((k) => [k, 0]));
  // de bekende bevindingen van BC2c van vóór 0.9.4 tellen apart (BEKEND_094)
  const b094 = splitsBc2c(c.id, ruwBc2c);
  if (b094.bekend) bekend[BC2C] = b094.bekend;
  let bekleed = new Set<number>();
  try {
    // (RS5, 0.9.6: het ontwerp en het resultaat van de proef zelf, niet nog een keer gerekend)
    const o = al?.o ?? c.maak();
    bekleed = new Set(handleidingStappen(o, al?.r ?? berekenTemplate(o)).filter((s) => s.soort === "bekleed").map((s) => s.nummer));
  } catch {
    return { fouten, bekend, bc2c: b094.rest, schotflap };
  }
  for (const code of BEKEND_IN_BEKLEEDSTAP) {
    const [in_, buiten] = [[] as string[], [] as string[]];
    for (const f of fouten[code] ?? []) (bekleed.has(Number(/^beeld (\d+)/.exec(f)?.[1])) ? in_ : buiten).push(f);
    fouten[code] = buiten;
    bekend[code] = in_.length;
  }
  // MT53 (V276): de bekende fouten van 0.8.8 die BC41 zichtbaar maakt (alleen in een bekleedstap, ten hoogste het bekende aantal)
  for (const [code, n] of Object.entries(BEKEND_090[c.id] ?? {})) {
    const in_ = (fouten[code] ?? []).filter((f) => bekleed.has(Number(/^beeld (\d+)/.exec(f)?.[1])));
    if (!in_.length || in_.length > n) continue;
    fouten[code] = (fouten[code] ?? []).filter((f) => !in_.includes(f));
    bekend[code] = in_.length;
  }
  // V294: de bekende bevindingen van BC39 in het snijbeeld van de inzet (alleen in dat beeld, ten hoogste het aantal)
  const b091 = BEKEND_091[c.id];
  if (b091) {
    const in_ = (fouten[b091.code] ?? []).filter((f) => f.startsWith(`beeld ${b091.beeld}: `));
    if (in_.length && in_.length <= b091.aantal) {
      fouten[b091.code] = (fouten[b091.code] ?? []).filter((f) => !in_.includes(f));
      bekend[b091.code] = in_.length;
    }
  }
  // V313: de bekende bevindingen van de matrixgroep "materiaal" (alleen in die beelden, ten hoogste het aantal)
  const b092 = BEKEND_092[c.id];
  if (b092) {
    const in_ = (fouten[b092.code] ?? []).filter((f) => b092.beelden.some((x) => f.startsWith(`beeld ${x}: `)));
    if (in_.length && in_.length <= b092.aantal) {
      fouten[b092.code] = (fouten[b092.code] ?? []).filter((f) => !in_.includes(f));
      bekend[b092.code] = (bekend[b092.code] ?? 0) + in_.length;
    }
  }
  // V376: de telling van BC2c (stap C, deel C7): elke bevinding, met het id (BC2C_TELLING=<pad>, één JSON-regel per ontwerp)
  if (process.env.BC2C_TELLING && ruwBc2c.length) appendFileSync(process.env.BC2C_TELLING, JSON.stringify({ id: c.id, bekleed: [...bekleed], bc2c: ruwBc2c }) + "\n");
  return { fouten, bekend, bc2c: b094.rest, schotflap };
}

export const NULLIJN_MODULAIR = "tests/fixtures/0.8.5/nullijn-modulair.json";
export interface NullijnModulair {
  ontwerpen: number;
  totaal: Record<string, number>;
  perOntwerp: Record<string, Record<string, number>>;
}
export function leesNullijnModulair(): NullijnModulair | undefined {
  return existsSync(NULLIJN_MODULAIR) ? (JSON.parse(readFileSync(NULLIJN_MODULAIR, "utf8")) as NullijnModulair) : undefined;
}
export function schrijfNullijnModulair(perOntwerp: NullijnModulair["perOntwerp"]): void {
  const ids = Object.keys(perOntwerp).sort();
  const totaal = Object.fromEntries(BEKEND_IN_BEKLEEDSTAP.map((c) => [c, ids.reduce((s, id) => s + (perOntwerp[id]![c] ?? 0), 0)]));
  writeFileSync(NULLIJN_MODULAIR, JSON.stringify({ ontwerpen: ids.length, totaal, perOntwerp: Object.fromEntries(ids.map((id) => [id, perOntwerp[id]])) }, null, 1) + "\n");
}

// ------------------------------------------------------------------ de matrixhash (bouwplan 0.8.8, SD21, SD22)

/** SD21: de hash van elk ontwerp van de matrix: het bewijs dat werk aan de snelheid geen uitvoer verandert (G15). */
export const MATRIXHASH = "tests/referenties/matrix-088.json";
export interface MatrixHash {
  /** De hash van het beeldmodel (zoals de referenties, A3); "geen" als het beeldmodel niet is gemaakt. */
  model: string;
  /** De hash van de hele lijst fouten van de proef (elke controle, elke tekst, in de volgorde van `CONTROLES`). */
  fouten: string;
  /** Het aantal fouten per controle (alleen wat niet 0 is): zo is in een verschil te zien welke controle veranderde. */
  telling: Record<string, number>;
}
export function matrixHash(model: string, fouten: Uitkomst): MatrixHash {
  const lijst = CONTROLES.map((code) => [code, fouten[code] ?? []] as const);
  return { model, fouten: createHash("sha256").update(JSON.stringify(lijst)).digest("hex").slice(0, 16), telling: Object.fromEntries(lijst.filter(([, f]) => f.length > 0).map(([code, f]) => [code, f.length])) };
}
export function leesMatrixHash(pad = MATRIXHASH): Record<string, MatrixHash> | undefined {
  return existsSync(pad) ? (JSON.parse(readFileSync(pad, "utf8")) as Record<string, MatrixHash>) : undefined;
}
/** Schrijft de hashes, gesorteerd op id, één ontwerp per regel (een leesbare diff). `houd`: de ontwerpen die niet opnieuw zijn gerekend. */
export function schrijfMatrixHash(nieuw: Record<string, MatrixHash>, pad = MATRIXHASH, houd: Record<string, MatrixHash> = {}): void {
  const alle = { ...houd, ...nieuw };
  const ids = Object.keys(alle).sort();
  mkdirSync(pad.replace(/[\\/][^\\/]*$/, ""), { recursive: true });
  writeFileSync(pad, `{\n${ids.map((id) => ` ${JSON.stringify(id)}: ${JSON.stringify(alle[id])}`).join(",\n")}\n}\n`);
}
