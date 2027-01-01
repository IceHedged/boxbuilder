// H27, 27.35 GG1–GG4, OB1–OB3, OB6 (0.9.12): de opbouw van de zwenkdoos: een boom van rompen. Elke romp behalve de eerste
// heeft een knoop: haar ouder, haar plaats en haar koppeling. Dit bestand heeft de typen, de standaard (de zwenkdoos van
// 27.31: twee bakken op links en rechts, elk aan een armstel ketting), en de boom lezen, tellen en wijzigen. Het hoort bij
// de lichte laag: geen import van de regels. Zuivere functies, geen DOM. Alle maten in mm.
import { ZWENK } from "../../kern/modulair/boom";
import type { Ontwerp } from "../../kern/ontwerp";

/** ZO1: een zone op de rand van de ouder. */
export type Zone = "links" | "midden" | "rechts" | "heleRand";
/** 27.35: waar een romp op haar ouder zit: een zone op de rand, een lange rand (alleen een schaal) of een cel. */
export type Plaats = { op: Zone } | { rand: "voor" | "achter" } | { cel: string };
/** KL1–KL4: de koppeling van een romp met haar ouder. `speling` (KL2): per zijde langs Li; ontbreekt: de pasregel van de losse bak (MS1). */
export type Koppeling = { soort: "vast" } | { soort: "los"; speling?: number } | { soort: "zwenk"; armstel: string } | { soort: "scharnier"; hoek?: number };

/** OB2: de gegevens van één romp in de boom. */
export interface Knoop {
  /** De naam van de ouder; ontbreekt: de doos (`modulair.ruimte`). */
  ouder?: string;
  /** Ontbreekt: bak. */
  soort?: "bak" | "schaal";
  plaats: Plaats;
  koppeling: Koppeling;
  /** GG2: de naam voor de gebruiker; ontbreekt: een afgeleide naam. */
  titel?: string;
  /** OB5, ET6: een maat die er staat, is vastgezet; een maat die ontbreekt, is afgeleid. */
  maten?: { Li?: number; Wi?: number; Hi?: number };
  /** ZO7: zoveel korter dan haar ouder, aan de buitenkant; ontbreekt: 0. */
  korter?: number;
  /** BD5: deze romp volgt die romp, gespiegeld. */
  gelijkAan?: string;
}

/** AK7, AT1: de 4 armen van één zwenkkoppeling. Een veld dat ontbreekt, is de standaard. */
export interface Armstel {
  soort: "ketting" | "trap";
  /** Lagen grijsbord; standaard 3. */
  lagen?: number;
  /** Standaard 15. */
  breedte?: number;
  /** De doorsnee van de splitpen; standaard die van het ontwerp (4). */
  splitpen?: number;
  /** Alleen de trap: de open hoek in graden; standaard 100. */
  openHoek?: number;
  /** FA24: alleen de trap: false = geen stopnok; ontbreekt: aan (het bestand heeft het veld alleen als zij uit staat). */
  nok?: boolean;
}

/** SA4, SA5: de sluiting over de naad en het handvat van de kap. Een veld dat ontbreekt, is de standaard: pen en lus, 2 sluitingen, geen handvat. Een magneet is geweigerd (FA6, `kapMagneet`). */
export interface KapVelden {
  sluiting?: "penLus" | "lint" | "magneet";
  aantal?: 1 | 2;
  handvat?: true;
}

/** 27.35: de opbouw in het bestand (`modulair.zwenk.opbouw`). */
export interface Opbouw {
  /** De knopen, onder de naam van hun romp. De doos heeft alleen een knoop als er een romp onder staat (OB8). */
  knopen: Record<string, Knoop>;
  /** De armstellen, onder hun naam (a1, a2, …). */
  armstellen?: Record<string, Armstel>;
  /** OB8, FA2: de naam van de romp onder de doos (een ladevak of een ladekast): zij is dan laag 0. */
  onder?: string;
  /** SA4, SA5: de sluiting en het handvat van de kap (de twee schalen staan in `knopen`). */
  kap?: KapVelden;
}

/** 27.35, GG1, BO1, BO5 (0.9.12): de velden van `modulair.zwenk` naast hb en de splitpen. */
export interface ZwenkVelden {
  /** GG1: de opbouw (de boom van rompen); ontbreekt: twee bakken, links en rechts. */
  opbouw?: Opbouw;
  /** BO1: de werkwijze voor de gaten van de splitpennen; ontbreekt: aftekenen en prikken (27.31). */
  gaten?: "boren";
  /** BO5: het been van de splitpen bij boren; ontbreekt: 12. */
  been?: number;
}

/** BO2, BO5: de standaarden bij de werkwijze boren: 2 lagen, splitpen 3, het gat zonder speling, het been 12 (8–25), spreiden ten minste 5 (voorlopig). */
export const BOREN = { lagen: 2, splitpen: 3, gatSpel: 0, been: 12, beenMin: 8, beenMax: 25, spreiden: 5 } as const;

/** BO1, BO2: de standaarden van de werkwijze van een ontwerp. `been`: alleen bij boren een gegeven; anders een uitkomst (27.31). */
export interface Werkwijze {
  boren: boolean;
  lagen: number;
  splitpen: number;
  gatSpel: number;
  spreiden: number;
  been?: number;
}

/** BO1, BO2: de werkwijze van dit ontwerp: zonder het veld `gaten` de standaarden van 27.31 (3 lagen, splitpen 4, gat + 0,5, spreiden 6). */
export function werkwijze(o: Pick<Ontwerp, "modulair">): Werkwijze {
  const z = o.modulair?.zwenk;
  if (z?.gaten !== "boren") return { boren: false, lagen: ZWENK.armLagen, splitpen: z?.splitpen ?? ZWENK.splitpen, gatSpel: ZWENK.gatSpel, spreiden: ZWENK.spreiden };
  return { boren: true, lagen: BOREN.lagen, splitpen: z.splitpen ?? BOREN.splitpen, gatSpel: BOREN.gatSpel, spreiden: BOREN.spreiden, been: z.been ?? BOREN.been };
}

/** GG2: de namen van de twee bakken van de standaard. */
export const ROMP_LINKS = "zwenkLinks";
export const ROMP_RECHTS = "zwenkRechts";
/** OB3: de diepste romp staat op laag 4. */
export const MAX_LAAG = 4;

/** GG1: de standaard: de zwenkdoos van 27.31. Zij staat niet in het bestand. */
export const STANDAARD_OPBOUW: Opbouw = {
  knopen: {
    [ROMP_LINKS]: { plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" }, gelijkAan: ROMP_RECHTS },
    [ROMP_RECHTS]: { plaats: { op: "rechts" }, koppeling: { soort: "zwenk", armstel: "a2" }, gelijkAan: ROMP_LINKS },
  },
  armstellen: { a1: { soort: "ketting" }, a2: { soort: "ketting" } },
};

/** GG1: de opbouw van een ontwerp: het veld, of de standaard. */
export const opbouwVan = (o: Pick<Ontwerp, "modulair">): Opbouw => o.modulair?.zwenk?.opbouw ?? STANDAARD_OPBOUW;

/** Dezelfde gegevens geven dezelfde tekst, in welke volgorde de velden ook gezet zijn; een veld zonder waarde telt niet. */
function vasteTekst(x: unknown): string {
  return JSON.stringify(x, (_k, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, w]) => w !== undefined).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : v));
}

/** GG4: is deze opbouw gelijk aan de standaard? */
// (eerst de namen: deze vraag komt honderden keren per berekening, en een eigen boom heeft bijna altijd andere rompen)
export const isStandaard = (ob: Opbouw): boolean => Object.keys(ob.knopen).length === 2 && ROMP_LINKS in ob.knopen && ROMP_RECHTS in ob.knopen && vasteTekst(ob) === vasteTekst(STANDAARD_OPBOUW);

/** GG1: heeft dit ontwerp een eigen opbouw? Een uitgeschreven standaardboom telt als de standaard. */
export const heeftOpbouw = (o: Pick<Ontwerp, "modulair">): boolean => o.modulair?.zwenk?.opbouw !== undefined && !isStandaard(o.modulair.zwenk.opbouw);

/**
 * OB1–OB3: de laag van elke romp: het aantal koppelingen tot de eerste romp. Zonder `onder` is de doos laag 0; met
 * `onder` is die romp laag 0 en de doos laag 1 (OB8). `doos`: de naam van de doos (het segment van de basis). Een romp
 * in een kring of met een ouder die er niet is, krijgt geen laag.
 */
export function lagenVan(ob: Opbouw, doos: string): Map<string, number> {
  const uit = new Map<string, number>();
  if (ob.onder !== undefined) uit.set(ob.onder, 0);
  uit.set(doos, ob.onder !== undefined ? 1 : 0);
  let nieuw = true;
  while (nieuw) {
    nieuw = false;
    for (const [naam, k] of Object.entries(ob.knopen)) {
      if (uit.has(naam) || naam === ob.onder) continue;
      const laag = uit.get(k.ouder ?? doos);
      if (laag === undefined) continue;
      uit.set(naam, laag + 1);
      nieuw = true;
    }
  }
  return uit;
}

/** OB2: de kinderen van een romp, in de volgorde van het veld. */
export const kinderenVan = (ob: Opbouw, ouder: string, doos: string): string[] =>
  Object.entries(ob.knopen)
    .filter(([naam, k]) => naam !== ob.onder && naam !== doos && (k.ouder ?? doos) === ouder)
    .map(([naam]) => naam);

/**
 * GG2, RP1: de namen van de andere rompen (niet de doos), in de volgorde van de boom: per laag, binnen een laag in de
 * volgorde van het veld. De romp onder de doos (OB8) staat vooraan. Een romp zonder laag (OB2) doet niet mee.
 */
export function rompVolgorde(ob: Opbouw, doos: string): string[] {
  const lagen = lagenVan(ob, doos);
  const namen = Object.keys(ob.knopen).filter((n) => n !== doos && n !== ob.onder && lagen.has(n));
  const perLaag = namen.map((n, i) => ({ n, i, laag: lagen.get(n)! })).sort((a, b) => a.laag - b.laag || a.i - b.i);
  return [...(ob.onder !== undefined ? [ob.onder] : []), ...perLaag.map((x) => x.n)];
}

/** OB8: staat de romp van `onder` zoals "Zet eronder" haar zet: een knoop zonder ouder, vast op de hele rand? Uit een bestand kan zij naar een zwenkbak of een bakje wijzen. */
export function onderGoed(ob: Opbouw): boolean {
  const k = ob.onder !== undefined ? ob.knopen[ob.onder] : undefined;
  return !!k && k.ouder === undefined && k.koppeling.soort === "vast" && "op" in k.plaats && k.plaats.op === "heleRand";
}

/** OB2, OB3: een fout in de boom zelf: de code (i18n `weiger.<code>`), de romp en de waarden. */
export interface Boomfout {
  code: "opbouwLaag" | "opbouwOuder" | "opbouwArmstel" | "opbouwPlaats";
  romp: string;
  waarden: Record<string, number | string>;
}

/**
 * OB2: elke romp heeft een ouder die bestaat (`opbouwOuder`: ook een kring); OB3: geen romp dieper dan laag 4
 * (`opbouwLaag`); KL3: een koppeling zwenk noemt een armstel dat bestaat (`opbouwArmstel`); OB8: `onder` noemt een romp die vast
 * op de hele rand staat en zelf geen ouder heeft (`opbouwPlaats`).
 */
export function boomFouten(ob: Opbouw, doos: string): Boomfout[] {
  const lagen = lagenVan(ob, doos);
  const uit: Boomfout[] = [];
  if (ob.onder !== undefined && !onderGoed(ob)) uit.push({ code: "opbouwPlaats", romp: ob.onder, waarden: {} });
  for (const [naam, k] of Object.entries(ob.knopen)) {
    if (naam === ob.onder) continue;
    const laag = lagen.get(naam);
    if (laag === undefined) uit.push({ code: "opbouwOuder", romp: naam, waarden: { ouder: k.ouder ?? doos } });
    else if (laag > MAX_LAAG) uit.push({ code: "opbouwLaag", romp: naam, waarden: { laag, max: MAX_LAAG } });
    if (k.koppeling.soort === "zwenk" && !ob.armstellen?.[k.koppeling.armstel]) uit.push({ code: "opbouwArmstel", romp: naam, waarden: { armstel: k.koppeling.armstel } });
  }
  return uit;
}

/** GG2: de eerste vrije naam `r1`, `r2`, … voor een romp, of `a1`, `a2`, … voor een armstel. Een naam verandert niet meer. */
export function vrijeNaam(bezet: Iterable<string>, letter: "r" | "a"): string {
  const al = new Set(bezet);
  for (let i = 1; ; i++) if (!al.has(`${letter}${i}`)) return `${letter}${i}`;
}

/** AT1: het armstel van de soort trap waar deze romp aan hangt; geen bakje van een trap: undefined. */
export function trapVan(ob: Opbouw, romp: string): string | undefined {
  const k = ob.knopen[romp]?.koppeling;
  return k?.soort === "zwenk" && ob.armstellen?.[k.armstel]?.soort === "trap" ? k.armstel : undefined;
}

/** AT1: alle bakjes van de trap van deze romp, van onder naar boven; een andere romp: alleen zijzelf. */
export function trapLeden(ob: Opbouw, romp: string): string[] {
  const armstel = trapVan(ob, romp);
  return armstel === undefined ? [romp] : Object.keys(ob.knopen).filter((n) => trapVan(ob, n) === armstel);
}

/** SA1: de schalen op de rand van een romp. */
export const schalenOp = (ob: Opbouw, ouder: string, doos: string): string[] => kinderenVan(ob, ouder, doos).filter((n) => ob.knopen[n]!.soort === "schaal");

/** FA27, FA32: de bakken op de rand van een romp die geen trap zijn (vast, los of aan een ketting): onder een kap kunnen zij daar niet staan. */
export const geenTrapOp = (ob: Opbouw, ouder: string, doos: string): string[] =>
  kinderenVan(ob, ouder, doos).filter((n) => { const k = ob.knopen[n]!; return k.soort !== "schaal" && "op" in k.plaats && k.koppeling.soort !== "scharnier" && trapVan(ob, n) === undefined; });

/** SA2, 7.9: staat deze romp onder een kap (er staan schalen op de rand van een van haar voorouders)? */
export function onderKap(ob: Opbouw, romp: string, doos: string): boolean {
  let nu = romp;
  for (let i = 0; nu !== doos && nu !== ob.onder && ob.knopen[nu] && i < 16; i++) {
    nu = ob.knopen[nu]!.ouder ?? doos;
    if (schalenOp(ob, nu, doos).length) return true;
  }
  return false;
}

/** OB6: een romp met alles wat aan haar hangt: zijzelf, haar kinderen en hun kinderen. */
export function takVan(ob: Opbouw, romp: string, doos: string): string[] {
  const uit = [romp];
  for (let i = 0; i < uit.length; i++) for (const k of kinderenVan(ob, uit[i]!, doos)) if (!uit.includes(k)) uit.push(k);
  return uit;
}

/** OB6: de opbouw zonder een romp: haar kinderen vervallen mee, en elk armstel dat geen romp meer draagt. */
export function zonderRomp(ob: Opbouw, romp: string, doos: string): Opbouw {
  const weg = new Set(takVan(ob, romp, doos));
  const knopen = Object.fromEntries(Object.entries(ob.knopen).filter(([n]) => !weg.has(n)));
  const gebruikt = new Set(Object.values(knopen).flatMap((k) => (k.koppeling.soort === "zwenk" ? [k.koppeling.armstel] : [])));
  const armstellen = Object.fromEntries(Object.entries(ob.armstellen ?? {}).filter(([n]) => gebruikt.has(n)));
  const { armstellen: _a, kap, ...rest } = ob;
  void _a;
  // (SA4: zonder schalen vervallen ook de sluiting en het handvat)
  return { ...rest, ...(kap && Object.values(knopen).some((k) => k.soort === "schaal") ? { kap } : {}), knopen, ...(Object.keys(armstellen).length ? { armstellen } : {}) };
}

/**
 * GG4: het ontwerp met deze opbouw. Is zij gelijk aan de standaard, dan verdwijnt het veld (en een leeg veld `zwenk`
 * ook); anders staat de hele boom in het veld, ook de twee standaardbakken.
 */
export function metOpbouw(o: Ontwerp, ob: Opbouw): Ontwerp {
  if (!o.modulair) return o;
  const { zwenk, ...rest } = o.modulair;
  const { opbouw: _o, ...zonder } = zwenk ?? {};
  void _o;
  const nieuw = isStandaard(ob) ? zonder : { ...zonder, opbouw: ob };
  return { ...o, modulair: Object.keys(nieuw).length ? { ...rest, zwenk: nieuw } : rest };
}
