// H27, 27.35 BD3–BD6, KL5, OB5, ZO7, AK3, AK4, AK7, AT1, MO3 (0.9.12, fase D en E): de bediening van één romp op een rand: haar
// koppeling en haar plaats wijzigen, een maat vastzetten of weer laten afleiden, de velden van haar armstel, links en
// rechts gelijk houden, de snelle keuzes en wat het venster van de gekozen romp toont. Elke bewerking geeft een nieuwe
// opbouw; het gereedschap van de vorm (`pasOpbouw`) weigert wat niet kan. Zuivere functies, geen DOM. Alle maten in mm.
import { HANDVAT } from "../../kern/modulair/module/handvat";
import { rompRuimte } from "../../kern/modulair/rompen";
import type { Ontwerp } from "../../kern/ontwerp";
import { ietsOpRand } from "./afleiding";
import { bakOpDoos, kapSchalen, kettingOpDoos, zetKap } from "./opbouw-kap";
import { zwenkStellen } from "./controles";
import { TRAP } from "./koppeling/trap";
import { BOREN, heeftOpbouw, lagenVan, MAX_LAAG, metOpbouw, opbouwVan, trapLeden, trapVan, vrijeNaam, werkwijze, type Armstel, type Knoop, type Opbouw, type Zone } from "./opbouw";
import { ARMSTEL_KADER, doorlopendeSchotten, koppelingKan, linksEerst, voegRomp, zoneKeuzes, type KoppelSoort, type ZoneKeuze } from "./opbouw-bediening";
import { onderStand, ouderInfo, spiegelVan, takPast, TRAP_BAKJES, type OuderInfo } from "./opbouw-lagen";
import { trapSplitpenKort } from "./trap-regels";
import { ARMSTEL, armstelKeuze, bakNamen, DOOS, rompMaten } from "./zones";

type Model = Pick<Ontwerp, "modulair">;
export type Maat = "Li" | "Wi" | "Hi";
export type ArmVeld = "lagen" | "breedte" | "splitpen" | "openHoek";

const zoneVan = (k: Knoop | undefined): Zone | undefined => (k && "op" in k.plaats ? k.plaats.op : undefined);

/** Een knoop zonder een veld. */
function zonder<K extends keyof Knoop>(k: Knoop, veld: K): Knoop {
  const { [veld]: _v, ...rest } = k;
  void _v;
  return rest as Knoop;
}

/** BD5: de romp waarmee deze romp gelijk blijft: haar `gelijkAan`, als die romp er is. */
export function paarVan(ob: Opbouw, romp: string): string | undefined {
  const g = ob.knopen[romp]?.gelijkAan;
  return g !== undefined && g !== romp && g in ob.knopen ? g : undefined;
}

/** BD5: de romp waarmee deze romp een paar kan zijn: aan de overkant, ook per laag, met dezelfde koppeling. */
export const paarKan = (ob: Opbouw, romp: string): string | undefined => spiegelVan(ob, romp);

/** De armstellen die nog een romp dragen, in de volgorde a1, a2, …; geen armstel: het veld ontbreekt. */
function metArmstellen(ob: Opbouw, knopen: Record<string, Knoop>, armstellen: Record<string, Armstel>): Opbouw {
  const gebruikt = new Set(Object.values(knopen).flatMap((k) => (k.koppeling.soort === "zwenk" ? [k.koppeling.armstel] : [])));
  const over = Object.entries(armstellen).filter(([n]) => gebruikt.has(n)).sort(([a], [b]) => Number(a.slice(1)) - Number(b.slice(1)));
  const { armstellen: _a, ...rest } = ob;
  void _a;
  return { ...rest, knopen, ...(over.length ? { armstellen: Object.fromEntries(over) } : {}) };
}

/** BD5: de romp en (als zij gelijk blijven) haar paar, in de volgorde van de boom (links krijgt het eerste armstel, zoals de standaard). AT1: alle bakjes van een trap. */
const samen = (ob: Opbouw, romp: string): string[] => (trapVan(ob, romp) !== undefined ? trapLeden(ob, romp) : Object.keys(ob.knopen).filter((n) => n === romp || n === paarVan(ob, romp)));

/**
 * BD5: links en rechts gelijk houden, of dat uitzetten. Aan: de romp aan de overkant (`paarKan`) neemt de vastgezette
 * maten en de velden van het armstel van deze romp over; daarna geldt elke wijziging voor allebei. Uit: elk haar eigen
 * waarden. Is er geen romp aan de overkant met dezelfde koppeling, dan verandert er niets.
 */
export function metPaar(o: Model, romp: string, aan: boolean): Opbouw {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  if (!k) return ob;
  if (!aan) {
    const paar = paarVan(ob, romp);
    const knopen = { ...ob.knopen, [romp]: zonder(k, "gelijkAan") };
    if (paar !== undefined && ob.knopen[paar]!.gelijkAan === romp) knopen[paar] = zonder(ob.knopen[paar]!, "gelijkAan");
    return { ...ob, knopen };
  }
  const paar = paarKan(ob, romp);
  if (paar === undefined) return ob;
  const ander: Knoop = { ...zonder(zonder(ob.knopen[paar]!, "maten"), "korter"), ...(k.korter !== undefined ? { korter: k.korter } : {}), ...(k.maten ? { maten: { ...k.maten } } : {}), gelijkAan: romp };
  const armstellen = { ...(ob.armstellen ?? {}) };
  if (k.koppeling.soort === "zwenk" && ander.koppeling.soort === "zwenk" && armstellen[k.koppeling.armstel]) armstellen[ander.koppeling.armstel] = { ...armstellen[k.koppeling.armstel]! };
  return metArmstellen(ob, { ...ob.knopen, [romp]: { ...k, gelijkAan: paar }, [paar]: ander }, armstellen);
}

/**
 * BD4, KL5, BD5: de opbouw met een andere koppeling voor een romp (en voor haar paar): vast, los of zwenk. Naar zwenk:
 * een nieuw armstel ketting met de standaarden (AK7); van zwenk af: haar armstel vervalt.
 */
export function metKoppeling(o: Model, romp: string, soort: KoppelSoort): Opbouw {
  const ob = opbouwVan(o);
  if (!ob.knopen[romp]) return ob;
  const knopen = { ...ob.knopen };
  const armstellen = { ...(ob.armstellen ?? {}) };
  for (const n of samen(ob, romp)) {
    const k = knopen[n]!;
    if (k.koppeling.soort === soort) continue;
    if (soort === "zwenk") {
      const armstel = vrijeNaam(Object.keys(armstellen), "a");
      armstellen[armstel] = { soort: "ketting" };
      knopen[n] = { ...k, koppeling: { soort: "zwenk", armstel } };
    } else knopen[n] = { ...k, koppeling: { soort } };
  }
  return metArmstellen(ob, knopen, armstellen);
}

/**
 * BD3, BD4, BD5: de opbouw met een romp op een andere zone van dezelfde ouder, of (met `ouder`) op een andere romp; wat
 * aan haar hangt, gaat mee (de ouder van haar kinderen blijft zij). De romp gaat alleen: wie daarna niet meer elkaars
 * overkant is, is niet meer gekoppeld. De naam van een romp verandert niet (GG2: haar inhoud en haar papier staan bij die
 * naam); in de boom staat links vóór rechts (FA3: de letters van de codes). Een bezette zone weigert het gereedschap (ZO1,
 * `opbouwZone`), te diep ook (OB3, `opbouwLaag`). ZO7: `korter` hoort bij de hele rand van een bak en vervalt daarbuiten.
 */
export function metPlaats(o: Model, romp: string, zone: Zone, ouder?: string): Opbouw {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  const nu = zoneVan(k);
  const vanOuder = k?.ouder ?? DOOS;
  const naar = ouder ?? vanOuder;
  if (!k || nu === undefined || (nu === zone && naar === vanOuder)) return ob;
  const paar = paarVan(ob, romp);
  const { ouder: _o, ...rest } = zonder(k, "gelijkAan");
  void _o;
  const knopen: Record<string, Knoop> = { ...ob.knopen, [romp]: { ...(naar !== DOOS ? { ouder: naar } : {}), ...(zone === "heleRand" && naar !== DOOS ? rest : zonder(rest, "korter")), plaats: { op: zone } } };
  if (paar !== undefined && ob.knopen[paar]!.gelijkAan === romp) knopen[paar] = zonder(ob.knopen[paar]!, "gelijkAan");
  const uit = { ...ob, knopen };
  for (const [n, x] of Object.entries(knopen)) if (x.gelijkAan !== undefined && spiegelVan(uit, n) !== x.gelijkAan) knopen[n] = zonder(x, "gelijkAan");
  return { ...ob, knopen: linksEerst(knopen) };
}

/** BD3: een plaats waar een gesleepte romp heen kan. `reden`: waarom niet (ZO1: bezet; OB3: te diep; PA1: zij past er niet, met de weigering als `tekst`). */
export interface SleepDoel {
  ouder: string;
  zone: Zone;
  reden?: "bezet" | "laag" | "past";
  tekst?: string;
}

/**
 * BD3, BD1: de plaatsen voor een gesleepte romp: de andere zones van haar eigen ouder (ook de bezette, met de reden), dan de
 * vrije plaatsen op elke andere romp die haar koppeling aanneemt. Niet op zichzelf of op wat aan haar hangt. `weigert`: het
 * gereedschap vooraf (PA1): de tekst van de weigering van deze opbouw.
 */
export function sleepDoelen(o: Model, romp: string, weigert?: (opbouw: Opbouw) => string | undefined): SleepDoel[] {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  const eigen = k?.ouder ?? DOOS;
  const zone = zoneVan(k);
  if (!k || zone === undefined || romp === ob.onder || romp === DOOS || trapVan(ob, romp) !== undefined || (k.koppeling.soort === "scharnier")) return [];
  const soort = k.koppeling.soort;
  const tak = new Set([romp]);
  for (const n of bakNamen(ob)) if (tak.has(ob.knopen[n]!.ouder ?? DOOS)) tak.add(n);
  const ouders = [eigen, ...[DOOS, ...bakNamen(ob)].filter((n) => n !== eigen && n !== ob.onder && !tak.has(n))];
  return ouders.flatMap((ouder) => {
    const info = ouderInfo(ob, ouder);
    const diep = !takPast(ob, romp, ouder);
    return zoneKeuzes(o, ouder)
      .filter((z) => !z.niet && (ouder === eigen ? z.zone !== zone : z.vrij && koppelingKan(z.zone, soort, info)))
      .map((z): SleepDoel => {
        if (!z.vrij || diep) return { ouder, zone: z.zone, reden: z.vrij ? "laag" : "bezet" };
        const tekst = weigert?.(metPlaats(o, romp, z.zone, ouder));
        return { ouder, zone: z.zone, ...(tekst !== undefined ? { reden: "past" as const, tekst } : {}) };
      });
  });
}

/** BD4, OB5, BD5: de opbouw met een vastgezette maat voor een romp (en haar paar); null: de maat is weer afgeleid. */
export function metMaat(o: Model, romp: string, maat: Maat, waarde: number | null): Opbouw {
  const ob = opbouwVan(o);
  if (!ob.knopen[romp]) return ob;
  const knopen = { ...ob.knopen };
  for (const n of samen(ob, romp)) {
    const k = knopen[n]!;
    const maten = Object.fromEntries(Object.entries({ ...(k.maten ?? {}), [maat]: waarde ?? undefined }).filter(([, v]) => v !== undefined));
    knopen[n] = Object.keys(maten).length ? { ...k, maten } : zonder(k, "maten");
  }
  return { ...ob, knopen };
}

/** BD4, ZO7, BD5: de opbouw met een bak (en haar paar) die zoveel korter is dan haar ouder; null of 0: even lang. */
export function metKorter(o: Model, romp: string, korter: number | null): Opbouw {
  const ob = opbouwVan(o);
  if (!ob.knopen[romp]) return ob;
  const knopen = { ...ob.knopen };
  for (const n of samen(ob, romp)) knopen[n] = { ...zonder(knopen[n]!, "korter"), ...(korter !== null && korter !== 0 ? { korter } : {}) };
  return { ...ob, knopen };
}

/** BD4, AK7, BD5: de opbouw met een ander veld van het armstel van een romp (en van haar paar); null: de standaard. */
export function metArmstel(o: Model, romp: string, veld: ArmVeld, waarde: number | null): Opbouw {
  const ob = opbouwVan(o);
  const armstellen = { ...(ob.armstellen ?? {}) };
  for (const n of samen(ob, romp)) {
    const kp = ob.knopen[n]?.koppeling;
    if (kp?.soort !== "zwenk" || !armstellen[kp.armstel]) continue;
    const { [veld]: _v, ...rest } = armstellen[kp.armstel]!;
    void _v;
    armstellen[kp.armstel] = waarde === null ? rest : { ...rest, [veld]: waarde };
  }
  return metArmstellen(ob, ob.knopen, armstellen);
}

/** BD6: de snelle keuzes: de middenbak, een laag erbij (links en rechts samen), een trap van 3 bakjes, een kap (fase F), een ladevak of een ladekast eronder. */
export type SnelleKeuze = "middenbak" | "laagErbij" | "trap" | "kap" | "ladevak" | "ladekast";
/** BD6, FA9: waarom een snelle keuze niet kan: het midden of de hele rand is bezet, er is geen zwenkbak, de opbouw wordt te diep (OB3), er hangt een zwenkbak (FA27) of staat een vaste of losse bak (FA32) direct op de doos waar een kap op moet, er staat al een kap waar een bak op moet, of iets past er niet (`tekst`: de weigering). */
export type SnelReden = "midden" | "heleRand" | "geenZwenk" | "laag" | "ketting" | "bak" | "kap" | "past";
/** `aan`: de romp (of de kap) staat er al: nog een keer kiezen haalt haar weg. */
export interface SnelStand {
  id: SnelleKeuze;
  kan: boolean;
  reden?: SnelReden;
  tekst?: string;
  aan?: true;
}

/** BD6, ZO6: de bovenste zwenkbak aan elke kant van de doos: daar komt de volgende laag op. */
function bovensteZwenkbakken(ob: Opbouw): string[] {
  return (["links", "rechts"] as const).flatMap((kant) => {
    const ketting = (ouder: string, zone: Zone) => bakNamen(ob).find((n) => n !== ob.onder && (ob.knopen[n]!.ouder ?? DOOS) === ouder && zoneVan(ob.knopen[n]) === zone && ob.knopen[n]!.koppeling.soort === "zwenk");
    let nu = ketting(DOOS, kant);
    for (let boven = nu; boven !== undefined; boven = ketting(boven, "heleRand")) nu = boven;
    return nu !== undefined ? [nu] : [];
  });
}

/** BD6, BD8, SA1: kan er een kap op? Staat zij er, dan gaat zij weg. `weigert`: het gereedschap vooraf (een vastgezette maat die er niet onder past, een lade in een wand onder de kap). */
function kapKeuze(o: Ontwerp, weigert?: (opbouw: Opbouw) => string | undefined): SnelStand {
  if (kapSchalen(o).length) return { id: "kap", kan: true, aan: true };
  if (kettingOpDoos(o)) return { id: "kap", kan: false, reden: "ketting" };
  if (bakOpDoos(o)) return { id: "kap", kan: false, reden: "bak" };
  const tekst = weigert?.(zetKap(o).opbouw);
  return tekst !== undefined ? { id: "kap", kan: false, reden: "past", tekst } : { id: "kap", kan: true };
}

/** BD6, BD8: de snelle keuzes met of zij nu kunnen, en zo niet de reden (ZO1, OB3, FA27, FA32); `weigert`: het gereedschap vooraf, zodat een keuze die niet past grijs is met haar reden. */
export function snelleKeuzes(o: Ontwerp, weigert?: (opbouw: Opbouw) => string | undefined): SnelStand[] {
  const ob = opbouwVan(o);
  const lagen = lagenVan(ob, DOOS);
  const vrij = (zone: Zone) => zoneKeuzes(o).some((z) => z.zone === zone && z.vrij);
  const boven = bovensteZwenkbakken(ob);
  const als = (id: SnelleKeuze, reden: SnelReden | undefined): SnelStand => ({ id, kan: reden === undefined, ...(reden ? { reden } : {}) });
  const proef = (id: "middenbak" | "laagErbij", reden: SnelReden | undefined): SnelStand => {
    const tekst = reden === undefined ? weigert?.(snel(o, id).opbouw) : undefined;
    return tekst !== undefined ? { id, kan: false, reden: "past", tekst } : als(id, reden);
  };
  const onder = onderStand(o)?.soort;
  const teDiep = onder === undefined && Math.max(...lagen.values()) >= MAX_LAAG ? ("laag" as const) : undefined;
  return [
    proef("middenbak", kapSchalen(o).length ? "kap" : vrij("midden") ? undefined : "midden"),
    proef("laagErbij", !boven.length ? "geenZwenk" : boven.some((n) => lagen.get(n)! >= MAX_LAAG) ? "laag" : undefined),
    als("trap", vrij("heleRand") ? undefined : "heleRand"),
    kapKeuze(o, weigert),
    ...(["ladevak", "ladekast"] as const).map((soort) => ({ ...als(soort, teDiep), ...(onder === soort ? { aan: true as const } : {}) })),
  ];
}

/** AK4 (voorlopig): passen de armen van twee lagen met de standaard van 15 niet in één vlak, dan worden zij 14 breed (zoals doos 4); past dat niet, 13 of 12 (zoals doos 5). */
const ARM_SMAL = [14, 13, 12] as const;

/**
 * AK4, BO5, BO6 (voorlopig): de opbouw na een laag erbij, met smallere armen als de armen van deze romp anders niet in één vlak
 * met die van de laag eronder liggen (dan zijn vulringen en langere splitpennen nodig). De armen van alle lagen worden even
 * breed. Koos de gebruiker bredere armen dan 15, of helpt geen breedte, dan verandert er niets.
 */
export function inEenVlak(o: Ontwerp, opbouw: Opbouw, romp: string): Opbouw {
  const stellen = (ob: Opbouw) => zwenkStellen(metOpbouw(o, ob));
  if (!stellen(opbouw).some((s) => s.romp === romp && s.buiten)) return opbouw;
  const armen = Object.entries(opbouw.armstellen ?? {}).filter(([, a]) => a.soort === "ketting");
  if (armen.some(([, a]) => (a.breedte ?? ARMSTEL.breedte) > ARMSTEL.breedte)) return opbouw;
  for (const breedte of ARM_SMAL) {
    const smal: Opbouw = { ...opbouw, armstellen: { ...opbouw.armstellen, ...Object.fromEntries(armen.map(([n, a]) => [n, { ...a, breedte: Math.min(a.breedte ?? ARMSTEL.breedte, breedte) }])) } };
    if (stellen(smal).every((s) => s.a.past && !s.buiten)) return smal;
  }
  return opbouw;
}

/** Het model met een andere boom (voor een volgende stap). */
const metBoom = (o: Model, opbouw: Opbouw): Model => ({ modulair: { ...o.modulair!, zwenk: { ...o.modulair!.zwenk, opbouw } } });

/**
 * BD6: een snelle keuze op de rand doet hetzelfde als de stappen van BD1. Middenbak: een vaste romp op het midden (KL1, ZO4).
 * Laag erbij: op de bovenste zwenkbak links en rechts een zwenkbak, zoveel korter als die zelf is (ZO6, ZO7), samen een paar
 * (BD5). Trap: 3 gelijke bakjes aan één armstel op de hele rand van de doos (AT1). Kap: twee schalen (SA1). `naam`: de romp die daarna gekozen is.
 */
export function snel(o: Ontwerp, keuze: "middenbak" | "laagErbij" | "trap" | "kap"): { opbouw: Opbouw; naam: string } {
  if (keuze === "kap") return zetKap(o);
  if (keuze === "middenbak") return voegRomp(o, { zone: "midden", koppeling: "vast" });
  const ob = opbouwVan(o);
  if (keuze === "trap") {
    const armstel = vrijeNaam(Object.keys(ob.armstellen ?? {}), "a");
    const knopen = { ...ob.knopen };
    const namen = Array.from({ length: TRAP_BAKJES }, () => {
      const naam = vrijeNaam([...Object.keys(knopen), ...Object.keys(o.modulair?.rompen ?? {})], "r");
      knopen[naam] = { plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel } };
      return naam;
    });
    return { opbouw: { ...ob, knopen, armstellen: { ...ob.armstellen, [armstel]: { soort: "trap" } } }, naam: namen[0]! };
  }
  let uit: { opbouw: Opbouw; naam: string } | undefined;
  for (const ouder of bovensteZwenkbakken(ob)) {
    const nieuw = voegRomp(uit ? metBoom(o, uit.opbouw) : o, { zone: "heleRand", koppeling: "zwenk", ouder });
    const korter = ob.knopen[ouder]!.korter;
    if (korter !== undefined) nieuw.opbouw.knopen[nieuw.naam] = { ...nieuw.opbouw.knopen[nieuw.naam]!, korter };
    uit = { opbouw: nieuw.opbouw, naam: uit?.naam ?? nieuw.naam };
  }
  return uit ? { ...uit, opbouw: inEenVlak(o, uit.opbouw, uit.naam) } : { opbouw: ob, naam: DOOS };
}

/**
 * BO5, FA25: onder een kap liggen de strips van een trap op een vulring: het been van 12 is dan te kort. De snelle keuzes Trap en Kap
 * zetten het been op de maat die nodig is. Koos de gebruiker het been zelf, is het lang genoeg of helpt ook het langste niet: undefined.
 */
export function beenBij(o: Ontwerp, opbouw: Opbouw): number | undefined {
  if (!werkwijze(o).boren || o.modulair?.zwenk?.been !== undefined) return undefined;
  const nodig = Math.max(0, ...trapSplitpenKort(metOpbouw(o, opbouw)).map((f) => Number(f.waarden.nodig)));
  return nodig > 0 && nodig <= BOREN.beenMax ? nodig : undefined;
}

/** Een veld met zijn waarde: vastgezet (`vrij`) of afgeleid. */
export interface Veld {
  waarde: number;
  vrij: boolean;
  min?: number;
  max?: number;
}

/** BD4, BD5, MO3: wat het venster Opbouw van één gekozen romp toont. */
export interface RompStand {
  naam: string;
  zone: Zone;
  koppeling: Knoop["koppeling"]["soort"];
  /** ZO6: wat haar ouder aanneemt (`koppelingKan`). */
  ouder: OuderInfo;
  /** ZO1: de zones met of zij vrij zijn; de zone van de romp zelf telt als vrij. */
  zones: ZoneKeuze[];
  /** BD5: de romp waarmee zij gelijk blijft; `paarKan`: er is een romp waarmee dat kan. */
  paar?: string;
  paarKan: boolean;
  maten: Record<Maat, Veld>;
  /** OB5: de breedte van een romp aan een armstel volgt haar ouder: niet vast te zetten. */
  wiVast: boolean;
  armstel?: Record<Exclude<ArmVeld, "openHoek">, Veld>;
  /** ZO7: een zwenkbak op een bak: zoveel korter dan haar ouder; `uit`: haar lengte is vastgezet, dan telt het veld niet. */
  korter?: Veld & { uit: boolean };
  /** AK3, AK4: een uitkomst: het armstel staat zoveel verder naar het midden (`schuif`) en zijn armen liggen zoveel verder van de wand (`buiten`); ontbreekt: geen van beide. */
  armplaats?: { schuif: number; buiten: number };
  /** AT1, AT4: de trap waar dit bakje bij hoort: het aantal bakjes en de open hoek. */
  trap?: { aantal: Veld; openHoek: Veld };
  /** MO3: het handvat: `schotten` doorlopende schotten; `kan`: een eigen opbouw en niets op de rand (FA22: een bak zonder schot krijgt het erbij). */
  handvat: { kan: boolean; schotten: number; aan: boolean; schot: number; uitsteek: Veld };
}

/** BD4: de stand van één romp op de rand; een romp die er niet is of niet op de rand staat: undefined. */
export function rompStand(o: Ontwerp, romp: string): RompStand | undefined {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  const zone = zoneVan(k);
  const maat = rompMaten(o).rompen.find((r) => r.naam === romp);
  if (!k || zone === undefined || !maat || romp === ob.onder || romp === DOOS) return undefined;
  const paar = paarVan(ob, romp);
  const zones = zoneKeuzes(o, k.ouder ?? DOOS).map((z) => ({ ...z, vrij: z.vrij || z.zone === zone }));
  const veld = (m: Maat): Veld => ({ waarde: maat[m], vrij: k.maten?.[m] !== undefined });
  const w = werkwijze(o);
  const stel = k.koppeling.soort === "zwenk" ? ob.armstellen?.[k.koppeling.armstel] : undefined;
  const keuze = armstelKeuze(stel, w);
  const arm = (v: ArmVeld): Veld => ({ waarde: keuze[v], vrij: stel?.[v] !== undefined, ...ARMSTEL_KADER[v] });
  const schotten = doorlopendeSchotten(o, romp);
  const trap = trapVan(ob, romp) !== undefined;
  const opBak = k.koppeling.soort === "zwenk" && !trap && zone === "heleRand";
  const plek = zwenkStellen(o).find((x) => x.romp === romp);
  const h = rompRuimte(o, romp).handvat;
  return {
    naam: romp,
    zone,
    koppeling: k.koppeling.soort,
    ouder: ouderInfo(ob, k.ouder ?? DOOS),
    zones,
    ...(paar !== undefined ? { paar } : {}),
    paarKan: paarKan(ob, romp) !== undefined,
    maten: { Li: veld("Li"), Wi: veld("Wi"), Hi: veld("Hi") },
    wiVast: k.koppeling.soort === "zwenk",
    ...(stel ? { armstel: { lagen: arm("lagen"), breedte: arm("breedte"), splitpen: arm("splitpen") } } : {}),
    ...(opBak ? { korter: { waarde: k.korter ?? 0, vrij: k.korter !== undefined, uit: k.maten?.Li !== undefined } } : {}),
    ...(plek?.schuif || plek?.buiten ? { armplaats: { schuif: plek.schuif ?? 0, buiten: plek.buiten ?? 0 } } : {}),
    ...(trap ? { trap: { aantal: { waarde: trapLeden(ob, romp).length, vrij: true, min: TRAP.min, max: TRAP.max }, openHoek: arm("openHoek") } } : {}),
    // (AT1: op een bakje van een trap staat het volgende: geen handvat)
    handvat: { kan: !trap && heeftOpbouw(o) && !ietsOpRand(o, romp), schotten, aan: h !== undefined, schot: h?.schot ?? 0, uitsteek: { waarde: h?.uitsteek ?? HANDVAT.uitsteek, vrij: h?.uitsteek !== undefined, min: HANDVAT.uitsteekMin, max: HANDVAT.uitsteekMax } },
  };
}
