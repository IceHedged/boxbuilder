// H27.27, SPI1–SPI3 (bouwplan 0.9, ronde 0.9.3, versie 0.9.4; V369–V371, V378, V381, V384, V385): de acrylspiegel aan de
// binnenkant van een klep, een dekseltje of het deksel van de basisdoos (F of K3). Gekocht: een hulpmiddel. Geen DOM.
// De maten in de assen van de plaat (zoals het venster, V189, V380): x vanaf de linkerrand, y vanaf de voorrand.
import type { Acrylspiegel, Dek, Kant, Modulair } from "../boom";
import { dekselPlaat, ietsBoven } from "../basis";
import { BOOG_VV2, omtrekVan, verschuifOmtrek, verschuivingKan, type Punt, type Vorm } from "../../bouwstenen/vorm";
import { rechthoekLangsAssen } from "../../bouwstenen/opening";
import { blokTussen, prismaBlok, type Blok3D } from "../../ruimte";
import type { Hulpmiddel, TemplateResultaat } from "../../templates/type";
import { VENSTER, vensterMinimum, vensterStandaard } from "./venster";

/** SPI1: standaard 1 dik; SPI2: het venster in het binnenvel 3 kleiner rondom. */
export const ACRYLSPIEGEL = { dikte: 1, binnenvel: 3 } as const;

/** SPI3: de groep van de acrylspiegel in 3D (een eigen kleur; geen karton). */
export const GROEP_ACRYL = "acrylspiegel";

/** SPI3: de dikte d van de acrylspiegel (ontbreekt = 1). */
export const spiegelDikte = (a: Acrylspiegel): number => a.dikte ?? ACRYLSPIEGEL.dikte;

/** SPI1, V369: een acrylspiegel alleen op een klep of een dekseltje (niet op een schuifdeksel, een vast dek of een valse bodem). */
export const spiegelSoort = (d: Pick<Dek, "soort">): boolean => d.soort === "klep" || d.soort === "los";

/**
 * SPI3 (a), V370: hoeveel de onderkant van een dek lager ligt door zijn eigen acrylspiegel (DK8: een module eronder
 * rekent met de onderkant van de acrylspiegel). 0 als de acrylspiegel niet gebouwd wordt (zoals in klep.ts): geen
 * acrylspiegel, een soort die haar niet draagt, een venster in de plaat (spiegelVenster), of (met de plaat L × B en de
 * zijden met een deksteun) een acrylspiegel die niet past (spiegelRand, spiegelKnop). De maten volgen alleen een
 * onderdeel dat er is.
 */
export function eigenSpiegelDikte(d: Dek | undefined, plaat?: { lengte: number; breedte: number }, deksteunZijden?: ReadonlySet<string>): number {
  if (!d?.acrylspiegel || !spiegelSoort(d) || d.venster) return 0;
  if (plaat) {
    // KP3, GP2: de vrije rand: een klep tegenover het scharnier, een dekseltje de eerste rand zonder deksteun (vrijeZijde)
    const vrij: Kant = d.soort === "klep" ? TEGENOVER_KANT[d.kant ?? "achter"] : ((["voor", "rechts", "achter", "links"] as const).find((z) => !deksteunZijden?.has(z)) ?? "voor");
    if (!spiegelPlan(d.acrylspiegel, plaat.lengte, plaat.breedte, vensterMinimum(d, vrij))) return 0;
  }
  return spiegelDikte(d.acrylspiegel);
}

const TEGENOVER_KANT: Record<Kant, Kant> = { voor: "achter", achter: "voor", links: "rechts", rechts: "links" };

/**
 * SPI3 (b), V381, V384: de dikte van de acrylspiegel van het deksel van de basisdoos (F of K3): alles wat onder dat deksel
 * ligt, ligt d lager (zoals een knop, KP8). Een basis bak zonder deksel heeft geen deksel: 0. Past de acrylspiegel niet
 * op de plaat (acrylspiegel-rand) of raakt zij iets eronder (acrylspiegel-ruimte), dan rekent bouw.ts de doos opnieuw
 * zonder haar (de maat van F of K3 is hier nog niet bekend).
 */
export const basisSpiegelDikte = (m: Pick<Modulair, "basis" | "deksel" | "acrylspiegel">): number => (m.acrylspiegel && ietsBoven(m) && dekselPlaat(m) !== undefined ? spiegelDikte(m.acrylspiegel) : 0);

/** SPI1: de acrylspiegel op een plaat: haar vorm (VV1), de omtrek (VV2) en de dikte. */
export interface SpiegelPlan {
  vorm: Vorm;
  dikte: number;
  omtrek: Punt[];
}

/** SPI1: rondom ten minste 15 (zoals VN2), zonder scharnier, lipje, knop of magneet (het deksel F of K3). */
export const RONDOM: Record<Kant, number> = { links: VENSTER.minRand, rechts: VENSTER.minRand, voor: VENSTER.minRand, achter: VENSTER.minRand };

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/**
 * SPI1: de acrylspiegel op een plaat L × B, of undefined als zij niet past (`spiegelRand`). De vorm: de gekozen vorm, of
 * standaard de plaat − 20 rondom (zoals het venster; VN5, V188: aan de zijde van het scharnier, het lipje, de knop of
 * de magneet zo ver als nodig). Past niet: minder dan 15 plaat rondom de omvattende rechthoek van de omtrek, minder
 * dan 5 tot het scharnier, het lipje, de knop of de magneet (`minimum`, zoals `vensterMinimum`), of een vorm die het
 * venster van 3 kleiner in het binnenvel niet toelaat (SPI2). `minimum` null (een dekseltje met een knop): geen.
 */
export function spiegelPlan(a: Acrylspiegel, L: number, B: number, minimum: Record<Kant, number> | null): SpiegelPlan | undefined {
  if (minimum === null) return undefined;
  const standaard = a.vorm ? undefined : vensterStandaard(L, B, minimum);
  const vorm: Vorm | undefined = a.vorm ?? (standaard ? { vorm: "rechthoek", x: r6(standaard.x + standaard.l / 2), y: r6(standaard.y + standaard.b / 2), l: standaard.l, b: standaard.b } : undefined);
  if (!vorm) return undefined;
  const omtrek = omtrekVan(vorm, BOOG_VV2);
  const xs = omtrek.map((q) => q[0]);
  const ys = omtrek.map((q) => q[1]);
  const randen: Record<Kant, number> = { links: Math.min(...xs), rechts: L - Math.max(...xs), voor: Math.min(...ys), achter: B - Math.max(...ys) };
  for (const k of Object.keys(randen) as Kant[]) if (randen[k] < Math.max(VENSTER.minRand, minimum[k]) - 1e-9) return undefined;
  // SPI2: het venster in het binnenvel (3 kleiner rondom) moet kunnen
  if (!verschuivingKan(omtrek, -ACRYLSPIEGEL.binnenvel)) return undefined;
  return { vorm, dikte: spiegelDikte(a), omtrek };
}

/**
 * SPI2: het venster in het binnenvel: de vorm van de acrylspiegel, 3 kleiner rondom (vooraf uitgesneden, zoals VN3), in
 * de assen van het binnenvel (`inset` binnen de rand van de plaat: 2 bij de spiegel van DT6). Een rechthoek langs de
 * assen: x, y, l, b (vier sneden); een andere vorm ook de omtrek (verschuifOmtrek −3).
 */
export function spiegelBinnenGat(plan: SpiegelPlan, inset: number): { x: number; y: number; l: number; b: number; omtrek?: [number, number][] } {
  const d = ACRYLSPIEGEL.binnenvel;
  const langs = rechthoekLangsAssen(plan.vorm);
  if (langs) return { x: r6(plan.vorm.x - langs.l / 2 + d - inset), y: r6(plan.vorm.y - langs.b / 2 + d - inset), l: r6(langs.l - 2 * d), b: r6(langs.b - 2 * d) };
  const omtrek = verschuifOmtrek(plan.omtrek, -d).map(([x, y]) => [r6(x - inset), r6(y - inset)] as [number, number]);
  return { ...kaderVan(omtrek), omtrek };
}

/** De omvattende rechthoek van een omtrek. */
export function kaderVan(punten: readonly [number, number][]): { x: number; y: number; l: number; b: number } {
  const xs = punten.map((q) => q[0]);
  const ys = punten.map((q) => q[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x: r6(x), y: r6(y), l: r6(Math.max(...xs) - x), b: r6(Math.max(...ys) - y) };
}

/**
 * SPI3: de acrylspiegel in 3D: van de beklede onderkant van de plaat (`onder`) tot d lager; zij volgt de plaat (`volgt`,
 * zoals de folie, VN6). `links` en `voor`: de wereld-x van de linkerrand en de wereld-z van de voorrand van de plaat. Een
 * rechthoek langs de assen is een blok, een andere vorm een prisma met de omtrek (VV2). Geen karton (materiaal papier,
 * zoals de folie: buiten de controles van het karton).
 */
export function spiegelBlok(id: string, plan: SpiegelPlan, links: number, voor: number, onder: number, volgt: string): Blok3D {
  const langs = rechthoekLangsAssen(plan.vorm);
  const y0 = r6(onder - plan.dikte);
  const blok = langs
    ? blokTussen(id, GROEP_ACRYL, GROEP_ACRYL, [r6(links + plan.vorm.x - langs.l / 2), y0, r6(voor - plan.vorm.y - langs.b / 2)], [r6(links + plan.vorm.x + langs.l / 2), r6(onder), r6(voor - plan.vorm.y + langs.b / 2)])
    : prismaBlok(id, GROEP_ACRYL, GROEP_ACRYL, 1, plan.omtrek.map(([x, y]) => [r6(links + x), r6(voor - y)]), y0, r6(onder));
  return { ...blok, materiaal: "papier", volgt };
}

/** SPI3: de acrylspiegel in de stuklijst onder Hulpmiddelen: "Acrylspiegel (vorm) l × b × d". */
export function spiegelHulpmiddel(plan: SpiegelPlan, aantal: number): Hulpmiddel {
  return { code: "acrylspiegel", lengte: plan.vorm.l, breedte: plan.vorm.b, dikte: plan.dikte, omtrek: plan.vorm.vorm, aantal };
}

/**
 * SPI1, V385: de plaat van het deksel van de basisdoos die een acrylspiegel kan dragen: F (de basis bak met deksel) of
 * K3 (de basis scharnier en de basis magneet; V378: de modulaire doos). Het karton (L × B) en het blok in 3D.
 */
export function basisSpiegelPlaat(r: Pick<TemplateResultaat, "karton" | "blokken">, m: Pick<Modulair, "basis" | "deksel">): { code: "F" | "K3"; L: number; B: number; blok: Blok3D } | undefined {
  const code = dekselPlaat(m);
  if (!code) return undefined;
  const karton = r.karton.find((k) => k.code === code);
  const blok = r.blokken.find((b) => (code === "K3" ? b.id === "K3" : b.code === "F" && b.groep === "deksel"));
  return karton && blok ? { code, L: karton.lengte, B: karton.breedte, blok } : undefined;
}
