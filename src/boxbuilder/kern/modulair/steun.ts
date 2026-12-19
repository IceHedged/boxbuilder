// H27.3 (MR2, MR12, MR13), bouwplan 0.8.5 MK5: de module steun: een beklede strook van grijsbord tegen een binnenwand.
// De bovenkant draagt een bak. Geen DOM.
import { rondKarton } from "../afronden";
import type { Drager, DragerSoort, DragerZijden } from "./boom";

/** De vier zijden van een vak: links en rechts (langs de breedte), achter en voor (langs de lengte). −z = achter. */
export type Zijde = "links" | "rechts" | "achter" | "voor";
export const ZIJDEN: readonly Zijde[] = ["links", "rechts", "achter", "voor"];

/** De code van een steun in de kartonstuklijst. */
export const CODE_STEUN = "ST";
/** H27, DR2 (bouwplan 0.8.6): de code van een richel in de kartonstuklijst. */
export const CODE_RICHEL = "RI";
/** H27, MS9, DR2 (besluit B4): de hoogte (karton) van een richel. */
export const RICHEL_HOOGTE = 12;

export interface Steun {
  zijde: Zijde;
  /** Het niveau (vanaf 0) dat op deze steun rust. */
  niveau: number;
  /** MR2: karton, naar beneden op 0,5. */
  lengte: number;
  hoogte: number;
  /** MR2: de vrije lengte vóór het afronden (exact). */
  vrij: number;
  /** MR12: de afstand van de wand tot de steun: de beklede dikte van de hogere steunen aan dezelfde zijde. */
  afstand: number;
  /** MR2: de afstand van het begin van de zijde tot de steun (steunen die al aan zijn uiteinden staan). */
  begin: number;
  /** MR2: papier zoals schotpapier (H11.2): (lengte + 2 × 8) × (2 × hoogte + t). */
  papier: { lengte: number; breedte: number };
  /** DR2: een richel (12 hoog, hoog tegen de wand) in plaats van een steun; ontbreekt = een steun (G11). */
  richel?: true;
  /** DR2, DR4: de onderkant (karton) boven de vloerplaat; een steun staat op de vloerplaat (0). Ook de maat van de mal. */
  voet: number;
  /** DK4: de vloerplaat (boven de beklede bodem van de ruimte): 0, of de bovenkant van een beklede tussenbodem. */
  basis: number;
  /** DK4: het laagste niveau waar de steun langs loopt. */
  vanaf: number;
  /** KP4, KP5 (bouwplan 0.8.6): de scharniersteun van een klep: hij hoort bij de klep (op het linnen), niet bij de steunen. */
  scharnier?: true;
  /** H27.23, DI1, DI2 (bouwplan 0.9, 0.9.2): de eigen dikte (karton) van deze steun of richel; ontbreekt = t. */
  dikte?: number;
}

/** H27.23, DI2: de beklede dikte van een steun: zijn eigen dikte (of t) + 2p (MR2: ts = t + 2p). */
export const steunTs = (s: Pick<Steun, "dikte">, t: number, p: number): number => (s.dikte ?? t) + 2 * p;

/**
 * H27.23, DI2: de beklede dikte van een rij steunen samen. Per dikte het aantal × ts (zoals vóór 0.9.2: n × ts), zodat
 * een rij zonder eigen dikte exact dezelfde som geeft (DI6, H1.1).
 */
export function somTs(xs: readonly Pick<Steun, "dikte">[], t: number, p: number): number {
  const per = new Map<number, number>();
  for (const x of xs) per.set(x.dikte ?? t, (per.get(x.dikte ?? t) ?? 0) + 1);
  let som = 0;
  for (const [d, n] of per) som += n * (d + 2 * p);
  return som;
}

/**
 * H27, MR13: de zijden van een drager in een vak van b (langs de lengte) × h (langs de breedte), in de volgorde waarin
 * de steunen komen: eerst de korte zijden (bij rondom lopen zij door, V7), dan de lange. Een korte zijde is een zijde
 * met de kleinste vakmaat; zijn beide maten gelijk, dan zijn het de zijden links en rechts.
 */
export function dragerZijden(drager: Drager, b: number, h: number): Zijde[] {
  // achter en voor zijn b lang; links en rechts zijn h lang
  const kort: Zijde[] = b < h - 1e-9 ? ["achter", "voor"] : ["links", "rechts"];
  const lang: Zijde[] = kort[0] === "achter" ? ["links", "rechts"] : ["achter", "voor"];
  return drager === "kort" ? kort : drager === "lang" ? lang : [...kort, ...lang];
}

const dwars = (z: Zijde): Zijde[] => (z === "links" || z === "rechts" ? ["achter", "voor"] : ["links", "rechts"]);

/**
 * De drager van één niveau (of van het dek op het bovenste niveau), zoals cellen.ts hem berekent: zijn zijden, zijn soort,
 * de hoogte van zijn bovenkant (karton) boven zijn vloerplaat (MR2, DK3, DK5) en die vloerplaat (DK4).
 */
export interface DragerInvoer {
  zijden: DragerZijden;
  soort: DragerSoort;
  /** MR2, DK3, DK5: de bovenkant (karton) boven de vloerplaat, al op 0,5. */
  top: number;
  /** DK4: de vloer waarop de drager staat (de beklede bodem 0, of de bovenkant van een beklede tussenbodem). */
  basis: number;
  /** DK4: het laagste niveau waar de drager langs loopt (het niveau op zijn vloerplaat). */
  vanaf: number;
  /**
   * KP5 (bouwplan 0.8.6): de zijden in deze volgorde, in plaats van `zijden` (bij een klep: de twee zijden haaks op het
   * scharnier, de scharniersteun ertussen, en bij rondom de vrije rand). `scharnier`: de zijde van de scharniersteun.
   */
  lijst?: Zijde[];
  scharnier?: Zijde;
  /** KP8 (bouwplan 0.8.6): zoveel ligt het dek lager voor zijn knop (knophoogte + 1); ontbreekt = 0. */
  verlaagd?: number;
  /** H27.23, DI1 (bouwplan 0.9, 0.9.2): de eigen dikte van deze drager; ontbreekt = t. */
  dikte?: number;
}

/**
 * H27, MR2, MR12, MR13: de steunen van één vak. `dragers[j]` = de drager van niveau j (j ≥ 1); `dragers[n]` (n = het
 * aantal niveaus) = de deksteunen van het bovenste niveau (DK2, DK5). De hoge steun komt eerst en staat tegen de wand;
 * een lagere steun staat daarbinnen (MR12) en tussen de steunen die al aan zijn uiteinden staan (MR2).
 * DR1, DR2 (bouwplan 0.8.6): een richel heeft dezelfde bovenkant als de steun, is 12 hoog en hangt alleen in de cel
 * direct onder wat hij draagt: hij staat tegen de wand of tegen de hogere steunen, en een lagere steun of richel telt hem
 * niet mee. Zijden "geen" (DR7, alleen bij vakken) en de soort vakken (DR6: de schotten dragen): geen steun aan die zijden
 * als de zijden "geen" zijn. DK4: een steun boven een tussenbodem staat op de tussenbodem; hij duwt geen steun eronder op.
 */
export function steunenVan(b: number, h: number, dragers: (DragerInvoer | undefined)[], t: number, p: number): Steun[] {
  const uit: Steun[] = [];
  // H27.23, DI2: elke steun telt met zijn eigen beklede dikte (ts = de eigen dikte + 2p; zonder: t + 2p)
  const som = (xs: Steun[]) => somTs(xs, t, p);
  // MR12: alleen een steun staat van de vloer tot zijn bovenkant; een richel (DR2) hangt hoger en schuift niets op.
  // DK4: een steun op een tussenbodem hoger dan niveau j − 1 staat niet naast de steun van niveau j.
  const aantal = (z: Zijde, j: number) => som(uit.filter((s) => s.zijde === z && !s.richel && s.vanaf <= j - 1));
  // MR13, KP5 (bouwplan 0.8.6): richels van één niveau op twee dwarse zijden (rondom, of de scharniersteun van een klep
  // als richel) liggen op dezelfde hoogte: de latere ligt tussen de eerdere, zoals steunen
  const dwarsRichels = (z: Zijde, j: number) => som(uit.filter((s) => s.zijde === z && s.richel && s.niveau === j));
  for (let j = dragers.length - 1; j >= 1; j--) {
    const d = dragers[j];
    if (!d || d.zijden === "geen") continue;
    const richel = d.soort === "richel";
    for (const zijde of d.lijst ?? dragerZijden(d.zijden, b, h)) {
      // HS2 (bouwplan 0.8.7, V123): een richel aan de scharnierzijde van een klep vervalt; de scharniersteun staat daar
      // van de vloer tot het dek en is daar de drager (KP4)
      if (richel && uit.some((s) => s.scharnier && s.zijde === zijde && s.vanaf <= j - 1)) continue;
      const [a, c] = dwars(zijde) as [Zijde, Zijde];
      const begin = aantal(a, j) + (richel ? dwarsRichels(a, j) : 0);
      const vrij = (zijde === "links" || zijde === "rechts" ? h : b) - begin - (aantal(c, j) + (richel ? dwarsRichels(c, j) : 0));
      // MR2: lengte = de vrije lengte, naar beneden op 0,5 (H1.1); de hoogte (top) komt al afgerond uit cellen.ts
      const lengte = rondKarton(vrij, "in");
      // DR1, DR2: de richel heeft de bovenkant van de steun en is MS9 = 12 hoog; de mal (DR4) = top − 12
      const hoogte = richel ? RICHEL_HOOGTE : d.top;
      const voet = richel ? d.top - RICHEL_HOOGTE : 0;
      // H27.23, DI2: het papier met de eigen dikte: (lengte + 2 × 8) × (2 × hoogte + t_d)
      const td = d.dikte ?? t;
      uit.push({ zijde, niveau: j, lengte, hoogte, vrij, afstand: aantal(zijde, j), begin, papier: { lengte: lengte + 2 * 8, breedte: 2 * hoogte + td }, voet, basis: d.basis, vanaf: d.vanaf, ...(richel ? { richel: true as const } : {}), ...(d.scharnier === zijde ? { scharnier: true as const } : {}), ...(d.dikte !== undefined ? { dikte: d.dikte } : {}) });
    }
  }
  return uit;
}
