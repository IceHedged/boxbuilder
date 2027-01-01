// H27, 27.35 PA1, PA2, BN1, BN2, VG1, VG2, KA1–KA4, BO5 (0.9.12): de controles van de opbouw, in de volgorde pas → baan →
// volgorde → kantelen, en het been van de splitpen bij boren. De regels van een trap: trap-regels.ts; die van
// de kap: schaal.ts. Dit bestand hoort bij de laag van de regels. Zuivere functies over het ontwerp en het
// resultaat, geen DOM. Alle maten in mm; de massa in gram.
import { KB5_BAKKEN_DICHT, kb5Van, type BaanBotsing } from "../../kern/botsing-baan";
import { ZWENK } from "../../kern/modulair/boom";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../../kern/ontwerp";
import { matPunt, type Blok3D, type Vec3 } from "../../kern/ruimte";
import { standInFasen, standMatrices, type Beweging, type Stand } from "../../kern/stand";
import type { TemplateMelding } from "../../kern/templates/type";
import { armstelMaten, type ArmstelMaten } from "./armstel";
import { kantelRemedie } from "./kantel-remedie";
import { armplaatsen, randNaarMidden, type Armplaats, type PlaatsInvoer } from "./koppeling/armplaats";
import { boomFouten, heeftOpbouw, metOpbouw, opbouwVan, werkwijze, type Armstel } from "./opbouw";
import { trapFouten, trapSplitpenKort, trapStellen, type Trapcode } from "./trap-regels";
import { armstelKeuze, DOOS, MIDDENBAK, onthoud, rompMaten, spleetTotWand, zoekdoos, type Geheugen, type RompMaat } from "./zones";

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;
const r1 = (x: number) => Math.round(x * 10) / 10 + 0;

/** Een uitkomst van een controle: de code (i18n `melding.zwenk-<code>`; een weigering ook `weiger.<code>`), de romp en de waarden. */
export interface Controlefout<C extends string = string> {
  code: C;
  romp?: string;
  waarden: Record<string, number | string>;
}

/** KL3, AK2: één romp aan een armstel: haar maten uit de boom, de velden van haar armstel en de maten van de armen. */
export interface Zwenkstel {
  romp: string;
  ouder: string;
  /** De naam van het armstel in de opbouw (a1, a2, …). */
  armstel: string;
  /** AK5: de kant waarheen de romp zwenkt. */
  zijde: "links" | "rechts";
  maat: RompMaat;
  keuze: Required<Armstel>;
  a: ArmstelMaten;
  /** 27.31 (zwenkniveaus): de hoogte hb van de romp: het karton van haar wand (Hi + t). */
  hb: number;
  /** AK3: het armstel staat zoveel verder naar het midden; AK4: zijn armen liggen zoveel verder van de wand. Ontbreekt: 0. */
  schuif?: number;
  buiten?: number;
  /** AK7: de armen passen op de bak, maar raken dicht in het midden de armen van de bak aan de andere kant (`a.past` is dan onwaar). */
  midden?: true;
  /** ZO8 (onder een kap): de armen liggen binnen de wand van de ouder, met zoveel ruimte ertussen. */
  spleet?: number;
}

/**
 * KL3, AK2, AK7, BO2: elke romp met de koppeling zwenk, met de maten van haar eigen armstel, in de volgorde van de boom.
 * Een armstel zonder eigen splitpen heeft die van het ontwerp (bij boren 3), niet die van een ander armstel. De standaard
 * (GG1): de twee bakken van 27.31. Dezelfde invoer als het bouwen (regels.ts).
 */
export const zwenkStellen = (o: Ontwerp): Zwenkstel[] => geplaatsteStellen(o).stellen;

/** AK3, AK4: de armstellen op hun plaats in de wand (koppeling/armplaats.ts); `fout`: de romp waarvan het armstel nergens past. */
function geplaatsteStellen(o: Ontwerp): { stellen: Zwenkstel[]; fout?: string } {
  return onthoud(STELLEN, o, plaatsStellen);
}
const STELLEN: Geheugen<{ stellen: Zwenkstel[]; fout?: string }> = new WeakMap();
function plaatsStellen(o: Ontwerp): { stellen: Zwenkstel[]; fout?: string } {
  const kaal = kaleStellen(o, () => ({}));
  const { plaatsen, fout } = armplaatsen(plaatsInvoer(o, kaal));
  const anders = [...plaatsen.values()].some((x) => x.schuif !== 0 || x.buiten !== 0);
  return { stellen: anders ? kaleStellen(o, (romp) => plaatsen.get(romp) ?? {}) : kaal, ...(fout !== undefined ? { fout } : {}) };
}

const plaatsInvoer = (o: Ontwerp, stellen: readonly Zwenkstel[]): PlaatsInvoer[] => stellen.map((s) => ({ romp: s.romp, ouder: s.ouder, maat: s.maat, breedte: s.keuze.breedte, dik: s.keuze.lagen * (o.instellingen.t ?? standaardInstellingen.t) + 2 * P, splitpen: s.keuze.splitpen, a: s.a }));

/**
 * AK2: de armstellen met de maten van hun armen, op een gegeven plaats. AK7: met een opbouw passen de armen van een bak op de
 * doos (of op een romp zonder armen) ook niet als hun hoek dicht voorbij het midden van de naad met de bak aan de andere kant
 * komt (`midden`); voor een bak op een bak zoekt koppeling/armplaats.ts dat uit.
 */
function kaleStellen(o: Ontwerp, plaats: (romp: string) => Partial<Armplaats>): Zwenkstel[] {
  const stellen = rekenStellen(o, plaats);
  if (!heeftOpbouw(o)) return stellen;
  const invoer = plaatsInvoer(o, stellen);
  return stellen.map((s, i) => {
    if (!s.a.past || stellen.some((x) => x.romp === s.ouder)) return s;
    // (`inBak` telt vanaf het buiteneind van de bak)
    const over = s.maat.bak.bekleed.lengte - s.a.inBak[1];
    return over >= randNaarMidden(invoer[i]!, invoer) - 1e-6 ? s : { ...s, midden: true as const, a: { ...s.a, past: false } };
  });
}

function rekenStellen(o: Ontwerp, plaats: (romp: string) => Partial<Armplaats>): Zwenkstel[] {
  const ob = opbouwVan(o);
  const w = werkwijze(o);
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const { rompen } = rompMaten(o);
  return rompen.flatMap((maat): Zwenkstel[] => {
    const kp = maat.knoop?.koppeling;
    if (kp?.soort !== "zwenk" || maat.kant === undefined || maat.ouder === undefined) return [];
    const keuze = armstelKeuze(ob.armstellen?.[kp.armstel], w);
    const { schuif, buiten } = plaats(maat.naam);
    const spleet = spleetTotWand(maat, rompen.find((x) => x.naam === maat.ouder)!, keuze.lagen, t);
    const a = armstelMaten({ lengte: maat.bak.bekleed.lengte, ...(maat.terug ? { terug: maat.terug } : {}), t, p: P, lagen: keuze.lagen, breedte: keuze.breedte, splitpen: keuze.splitpen, gatSpel: w.gatSpel, spreiden: w.spreiden, ...(w.been !== undefined ? { been: w.been } : {}), ...(schuif ? { schuif } : {}), ...(buiten ? { buiten } : {}), ...(spleet !== undefined ? { spleet } : {}) });
    return [{ romp: maat.naam, ouder: maat.ouder, armstel: kp.armstel, ...(spleet !== undefined ? { spleet } : {}), ...(schuif ? { schuif } : {}), ...(buiten ? { buiten } : {}), zijde: maat.kant < 0 ? "links" : "rechts", maat, keuze, a, hb: r6(maat.bak.karton.hoogte) }];
  });
}

/**
 * 27.31 (eindstop), AK6: de kanten van een romp waar een open zwenkbak op haar rand rust, met de lengte van die rust.
 * De standaard: links en rechts van de doos, met dezelfde rust.
 */
export function openZijden(o: Ontwerp, romp: string = DOOS): Partial<Record<"links" | "rechts", number>> {
  return Object.fromEntries(zwenkStellen(o).filter((s) => s.ouder === romp).map((s) => [s.zijde, s.a.rust]));
}

// ---- pas (PA)

export type Pascode = "opbouwLaag" | "opbouwOuder" | "opbouwArmstel" | "opbouwZone" | "opbouwMaat" | "opbouwMaatKlein" | "opbouwMaatWi" | "opbouwPlaats" | "opbouwTrap" | Trapcode;

/** Het ontwerp met een andere vastgezette lengte Li van één romp. */
export function metLengte(o: Ontwerp, romp: string, Li: number): Ontwerp {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp]!;
  return metOpbouw(o, { ...ob, knopen: { ...ob.knopen, [romp]: { ...k, maten: { ...k.maten, Li } } } });
}

/**
 * PA1, PA2 (OB2, OB3, OB5, ZO1, ZO4, ZO9): past elke romp in de boom en in haar zone? De fouten van de boom (`boomFouten`)
 * en van het afleiden (`rompMaten`), bij hun romp. ET5: elke fout heeft een reden en een remedie. Een vastgezette maat die te groot is: `opbouwMaat` met de grootste
 * waarde die past; te klein (de middenbak onder 30): `opbouwMaatKlein`. Een middenbak die zo lang is dat de armen van de
 * bakken naast haar niet meer passen (27.31: het verste draaipunt blijft 12 van het eind van de bak): `opbouwMaat` bij de
 * middenbak, met de grootste lengte waarbij de armen passen. De standaard (GG1): geen.
 */
export function pas(o: Ontwerp): Controlefout<Pascode>[] {
  if (!heeftOpbouw(o)) return [];
  const ob = opbouwVan(o);
  const uit: Controlefout<Pascode>[] = boomFouten(ob, DOOS).map((f) => ({ code: f.code, romp: f.romp, waarden: f.waarden }));
  const { rompen, fouten } = rompMaten(o);
  for (const f of fouten) {
    if (f.code !== "opbouwMaat") uit.push({ code: f.code, romp: f.romp, waarden: f.waarden });
    else if (typeof f.waarden.min === "number" && Number(f.waarden.waarde) < f.waarden.min) uit.push({ code: "opbouwMaatKlein", romp: f.romp, waarden: { maat: f.waarden.maat!, waarde: f.waarden.waarde!, min: f.waarden.min } });
    else uit.push({ code: "opbouwMaat", romp: f.romp, waarden: { maat: f.waarden.maat!, waarde: f.waarden.waarde!, max: f.waarden.max! } });
  }
  // ZO3, ZO4: de middenbak neemt lengte van de bakken naast haar: hun armen moeten blijven passen
  const stellen = zwenkStellen(o);
  for (const m of rompen.filter((x) => x.zone === "midden" && x.ouder !== undefined)) {
    if (uit.some((f) => f.romp === m.naam && f.code === "opbouwMaatKlein")) continue;
    if (stellen.filter((s) => s.ouder === m.ouder).every((s) => s.a.past)) continue;
    const pastBij = (Li: number) => zwenkStellen(metLengte(o, m.naam, Li)).filter((s) => s.ouder === m.ouder).every((s) => s.a.past);
    // de grootste lengte op 0,5 (H1.1) die past: korter past ook, dus halveren
    const al = uit.find((f) => f.romp === m.naam && f.code === "opbouwMaat" && f.waarden.maat === "Li");
    let laag = MIDDENBAK.min * 2;
    let hoog = Math.floor(Math.min(m.Li, al ? Number(al.waarden.max) + 0.5 : m.Li) * 2) - 1;
    if (hoog < laag || !pastBij(laag / 2)) continue;
    while (laag < hoog) {
      const mid = Math.ceil((laag + hoog) / 2);
      if (pastBij(mid / 2)) laag = mid;
      else hoog = mid - 1;
    }
    if (al) al.waarden = { ...al.waarden, max: laag / 2 };
    else uit.push({ code: "opbouwMaat", romp: m.naam, waarden: { maat: "Li", waarde: m.Li, max: laag / 2 } });
  }
  // AT1, AT3, AT4, AT7: de trappen
  uit.push(...trapFouten(o));
  return uit;
}

// ---- de kleinste lengte (AK1)

/**
 * AK1 (27.31: het verste draaipunt blijft 12 van het eind van de bak): de kleinste Li van de bak aan dit armstel waarbij
 * haar armen passen, op stappen van 0,5: de eerste lengte boven de laatste die niet past. Past geen lengte (een arm
 * buiten het kader van AK7): undefined.
 */
export function kleinsteBak(o: Ontwerp, s: Zwenkstel): number | undefined {
  // (de uitkomst volgt uit de dikte, het armstel en waar de bak begint; de lengte telt alleen mee als zij vastgezet is)
  const { bakken } = zoekdoos(o);
  const sleutel = [s.keuze.lagen, s.keuze.breedte, s.keuze.splitpen, s.maat.terug ?? 0, s.maat.knoop?.maten?.Li !== undefined ? s.maat.Li : ""].join("|");
  if (!bakken.has(sleutel)) bakken.set(sleutel, zoekKleinsteBak(o, s));
  return bakken.get(sleutel);
}

function zoekKleinsteBak(o: Ontwerp, s: Zwenkstel): number | undefined {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const grootst = 600;
  let fout = 0;
  // (ZO7: `korter` blijft gelijk; een vastgezette Li die langer wordt, ligt minder ver terug)
  const terug = (Li: number) => Math.max(0, (s.maat.terug ?? 0) + (s.maat.knoop?.maten?.Li !== undefined ? s.maat.Li - Li : 0));
  for (let Li = 20; Li <= grootst; Li += 0.5) if (!armstelMaten({ lengte: Li + 2 * t + 2 * P, terug: terug(Li), t, p: P, lagen: s.keuze.lagen, breedte: s.keuze.breedte, splitpen: s.keuze.splitpen }).past) fout = Li;
  return fout < grootst ? fout + 0.5 : undefined;
}

/**
 * AK1, PA1: de kleinste lengte Li van de doos waarbij de armen passen van elke romp van `stellen` (ontbreekt: alle) met
 * een afgeleide lengte, elk met haar eigen armstel. Een vastgezette Li volgt de doos niet en telt niet mee. Geen romp
 * volgt de doos, of geen lengte past: undefined. AK7: raken de armen van links en rechts elkaar in het midden (`midden`), dan
 * de kleinste lengte waarbij zij vrij blijven; die helpt ook bij een vastgezette Li (de naad wordt breder).
 */
export const kleinsteDoos = (o: Ontwerp, stellen: readonly Zwenkstel[] = zwenkStellen(o)): number | undefined => doosVoor(o, stellen)?.Li;

/** AK1, AK3, ET5: `kleinsteDoos`, met `vast`: bij die lengte passen de armen wel op de bakken, maar de draaipunten van twee armstellen nergens in één wand, ook niet met een langere doos: een lengte noemen helpt dan niet. */
export function doosVoor(o: Ontwerp, stellen: readonly Zwenkstel[]): { Li: number; vast?: Controlefout<"armstelPlaatsVast"> } | undefined {
  const met = zoekdoos(o).op;
  const volgt = (s: Zwenkstel) => s.maat.knoop?.maten?.Li === undefined;
  const uit = stellen.filter((s) => volgt(s) || s.midden).map((s) => {
    if (!volgt(s)) return waarde(o, "Li");
    const nodig = kleinsteBak(o, s);
    const past = (Li: number) => nodig !== undefined && (rompMaten(met(Li)).rompen.find((x) => x.naam === s.romp)?.Li ?? 0) >= nodig - 1e-9;
    // een langere doos geeft nooit een kortere bak: halveren, op stappen van 0,5
    let [laag, hoog] = [20 * 2, 2000 * 2];
    if (!past(hoog / 2)) return undefined;
    while (laag < hoog) {
      const mid = Math.floor((laag + hoog) / 2);
      if (past(mid / 2)) hoog = mid;
      else laag = mid + 1;
    }
    return laag / 2;
  });
  if (!uit.length || uit.some((x) => x === undefined)) return undefined;
  let Li = Math.max(...(uit as number[]));
  // AK7: bij brede armen: de eerste lengte boven de laatste waarbij zij in het midden raken (e en de bakken springen per 0,5,
  // dus een iets langere doos kan weer raken: tot 20 verder kijken)
  const namen = new Set(stellen.filter((s) => volgt(s) || s.midden).map((s) => s.romp));
  const vrij = (lengte: number) => kaleStellen(met(lengte), () => ({})).every((s) => !s.midden || !namen.has(s.romp));
  // (de hoek van een arm steekt ten hoogste √2 × zijn halve breedte uit: smaller raakt nooit)
  if (stellen.some((s) => s.keuze.breedte * Math.SQRT1_2 > ZWENK.rand)) for (let x = Li; x <= Math.min(Li + 20, LANGSTE_DOOS); x += 0.5) if (!vrij(x)) Li = x + 0.5;
  // AK3: met meer lagen moeten bij die lengte ook de draaipunten van twee armstellen in één wand passen
  const fout = plaatsFout(met(Li))[0];
  return { Li: Number(fout?.waarden.min ?? Li), ...(fout?.code === "armstelPlaatsVast" ? { vast: { ...fout, code: fout.code } } : {}) };
}

/** AK3: zo lang zoekt de app naar een doos waarbij de armen passen (zoals `kleinsteBak`). */
const LANGSTE_DOOS = 600;

/**
 * AK3, AK4: past een armstel nergens in de wand van de bak die het draagt (`armstelPlaats`, met de kleinste lengte van de
 * doos waarbij het wel past; `armstelPlaatsVast`: een langere doos helpt niet, tot en met 600).
 */
export function plaatsFout(o: Ontwerp): Controlefout<"armstelPlaats" | "armstelPlaatsVast">[] {
  const { fout: romp } = geplaatsteStellen(o);
  if (romp === undefined) return [];
  const met = zoekdoos(o).op;
  const past = (Li: number) => { const g = geplaatsteStellen(met(Li)); return g.fout === undefined && g.stellen.every((s) => s.a.past); };
  const nu = waarde(o, "Li");
  const lengten = (Li: number) => zwenkStellen(met(Li)).map((s) => s.maat.Li).join();
  // (elke bak heeft een vaste lengte: een langere doos verandert niets)
  const max = Math.max(LANGSTE_DOOS, nu);
  const volgt = lengten(nu + 200) !== zwenkStellen(o).map((s) => s.maat.Li).join();
  // op stappen van 0,5: eerst steeds verder vooruit, dan halveren tot de kleinste die past
  let laag = Math.floor(nu * 2);
  for (let verder = 20; volgt && laag < max * 2; verder *= 2) {
    let hoog = Math.min(max * 2, Math.floor(nu * 2) + verder);
    if (!past(hoog / 2)) {
      laag = hoog;
      continue;
    }
    while (hoog - laag > 1) {
      const mid = Math.floor((laag + hoog) / 2);
      if (past(mid / 2)) hoog = mid;
      else laag = mid;
    }
    return [{ code: "armstelPlaats", romp, waarden: { lengte: nu, min: hoog / 2 } }];
  }
  return [{ code: "armstelPlaatsVast", romp, waarden: { max } }];
}

// ---- het been van de splitpen (BO5)

/**
 * BO5: bij boren is het been van de splitpen een gegeven (12; 8 tot en met 25). Het moet door de beklede arm (lagen × t +
 * 2p) en de beklede wand (t + 2p) en dan nog `spreiden` (5 bij boren): naar boven op 1. Korter: de melding `splitpenKort`
 * met de maat die nodig is, per armstel (AK4: armen die verder naar buiten liggen: `splitpenKortBuiten`). Geen weigering. Zonder boren is het been een uitkomst (27.31): geen melding.
 */
export function splitpenKort(o: Ontwerp): Controlefout<"splitpenKort" | "splitpenKortBuiten">[] {
  return zwenkStellen(o).flatMap((s) => {
    const { lengte, nodig } = s.a.splitpen;
    return nodig !== undefined && lengte < nodig - 1e-9 ? [{ code: s.buiten ? ("splitpenKortBuiten" as const) : ("splitpenKort" as const), romp: s.romp, waarden: { been: lengte, nodig, lagen: s.keuze.lagen } }] : [];
  });
}

// ---- baan (BN)

/**
 * BN1, BN2 (27.31: botsing van de nieuwe vormen, KB5): de botsingen over de hele baan van alles wat beweegt: elke
 * zwenkbak met wat erin en eraan hangt, tegen de middenbak, de andere bakken en de armen. Leeg = vrij. De toets zelf is
 * KB5 (kern/botsing-baan.ts); zij kost tijd en loopt daarom niet mee bij het bouwen (het scherm toont haar al).
 */
export function baan(r: Parameters<typeof kb5Van>[0]): BaanBotsing[] {
  return kb5Van(r) ?? [];
}

/**
 * VG2: bestaat er geen volgorde zonder botsing: per paar delen dat elkaar blokkeert één regel, met de diepste overlap. Een
 * deel is hier wat samen beweegt (een lade, een klep, een romp); de regel noemt de codes uit de stuklijst. Zonder
 * `eind`: de hele baan, ook de inhoud van een bak met de bakken dicht (ZN4). Met `eind`: alleen het eind van elke beweging
 * in de volgorde van VG1: zitten twee delen open in elkaar, dan helpt geen andere volgorde. De dichte stand is de pas (PA).
 */
export function blokkeert(r: Parameters<typeof kb5Van>[0], eind = false): Controlefout<"opbouwBlokkeert">[] {
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const deelVan = new Map<string, string>();
  for (const x of [...(r.scharnieren ?? []), ...(r.lades ?? [])]) for (const id of x.blokken) deelVan.set(id, x.id);
  const deel = (id: string) => deelVan.get(perId.get(id)?.volgt ?? id) ?? (id.includes("~") ? id.slice(0, id.indexOf("~")) : "");
  const perPaar = new Map<string, BaanBotsing>();
  for (const b of kb5Van(r, eind ? { stap: Infinity } : {}) ?? []) {
    if (b.deel === "dicht" || (eind && b.deel.startsWith(KB5_BAKKEN_DICHT))) continue;
    const sleutel = [deel(b.a), deel(b.b)].sort().join("|");
    const al = perPaar.get(sleutel);
    if (!al || b.diep > al.diep) perPaar.set(sleutel, b);
  }
  const code = (id: string) => perId.get(id)?.code || id;
  const uit = [...perPaar.values()].map((b) => ({ code: "opbouwBlokkeert" as const, waarden: { a: code(b.a), b: code(b.b), diep: r1(b.diep) } }));
  // (twee gelijke rompen hebben dezelfde codes: één regel)
  const zelfde = (x: (typeof uit)[number]) => [x.waarden.a, x.waarden.b].sort().join("|");
  return uit.filter((x, i) => uit.findIndex((y) => zelfde(y) === zelfde(x)) === i);
}

// ---- volgorde (VG)

/** VG1: één fase van het openen: de zwenkbakken van een laag, of wat daarna opent (de inhoud en de kleppen, dan de lades). */
export interface OpenFase {
  fase: number;
  soort: "zwenk" | "inhoud" | "kap";
  ids: string[];
}

const isArm = (id: string) => id.includes(".arm.");
/** KL4: het scharnier van een schaal (`KAP_SCHARNIER`, schaal.ts). */
const isKap = (id: string) => id.endsWith(".kap");

/**
 * VG1 (27.31: beweging in fasen): de volgorde van openen: eerst de kap (fase 1; de zwenkbakken dan één fase later), dan de zwenkbakken, van onder naar boven (laag n in fase n),
 * dan wat in de rompen zit en de kleppen, dan de lades (regels.ts zet de fasen). Per fase de vrije bewegingen (een scharnier dat zijn ouder recht volgt, telt niet).
 */
export function openFasen(r: Pick<Beweging, "scharnieren" | "lades">): OpenFase[] {
  const per = new Map<number, OpenFase>();
  const zet = (fase: number, id: string, soort: OpenFase["soort"]) => {
    const f = per.get(fase) ?? { fase, soort, ids: [] };
    if (soort !== "inhoud") f.soort = soort;
    f.ids.push(id);
    per.set(fase, f);
  };
  for (const s of r.scharnieren ?? []) if (!s.recht && s.hoek !== 0) zet(s.fase ?? 1, s.id, isKap(s.id) ? "kap" : isArm(s.id) ? "zwenk" : "inhoud");
  for (const l of r.lades ?? []) zet(l.fase ?? 1, l.id, "inhoud");
  return [...per.values()].sort((a, b) => a.fase - b.fase);
}

/**
 * VG1: klopt de volgorde? De fasen van de zwenkbakken zijn 1, 2, … zonder gat, en niets anders opent in of vóór de
 * laatste fase van de zwenkbakken (anders opent de inhoud terwijl er nog een bak overheen ligt). Fout: `opbouwVolgorde`
 * met het deel. Zonder zwenkbakken: geen.
 */
export function volgorde(r: Pick<Beweging, "scharnieren" | "lades">): Controlefout<"opbouwVolgorde">[] {
  const armen = (r.scharnieren ?? []).filter((s) => !s.recht && isArm(s.id));
  if (!armen.length) return [];
  const laatste = Math.max(...armen.map((s) => s.fase ?? 1));
  const uit: Controlefout<"opbouwVolgorde">[] = [];
  // (met een kap: zij is fase 1, en niets anders)
  const eerste = (r.scharnieren ?? []).some((s) => isKap(s.id)) ? 2 : 1;
  for (let k = eerste; k <= laatste; k++) if (!armen.some((s) => (s.fase ?? 1) === k)) uit.push({ code: "opbouwVolgorde", waarden: { deel: "", fase: k, na: laatste } });
  for (const f of openFasen(r)) {
    if (f.fase > laatste) continue;
    for (const id of f.ids) if (!(eerste === 2 && f.fase === 1 ? isKap(id) : isArm(id))) uit.push({ code: "opbouwVolgorde", waarden: { deel: id, fase: f.fase, na: laatste } });
  }
  return uit;
}

// ---- kantelen (KA)

/** KA2, KA4: de standaard: de marge 10, het karton 1250 g per m² bij 2 mm dik, de lading 0,5 kg per liter. */
export const KANTEL = { marge: 10, karton: 1250, lading: 0.5 } as const;

/** KA4: de instellingen van het kantelen (`instellingen.kantel`), met de standaard voor wat ontbreekt. */
export function kantelKeuze(o: Pick<Ontwerp, "instellingen">): { marge: number; karton: number; lading: number } {
  const k = o.instellingen.kantel ?? {};
  return { marge: k.marge ?? KANTEL.marge, karton: k.karton ?? KANTEL.karton, lading: k.lading ?? KANTEL.lading };
}

/** KA1, KA3: één geval: wat vol is, de stand, de massa (g), het zwaartepunt langs Li (x) en Wi (z), en hoe ver het buiten de veilige rand ligt (> 0 = kantelt). */
export interface Kantelgeval {
  geval: "leeg" | "vol" | "eenKant" | "trap";
  stand: "dicht" | "open";
  /** Alleen bij `eenKant`: de kant die vol en open is. */
  kant?: "links" | "rechts";
  massa: number;
  x: number;
  z: number;
  buiten: number;
}

/** De inhoud van een blok karton (mm³): een doos, of een prisma (de veelhoek × de dikte); een gedraaid blok in zijn eigen vorm. */
function inhoud(b: Blok3D): number {
  const v = b.vorm ?? b;
  const d = [v.max[0] - v.min[0], v.max[1] - v.min[1], v.max[2] - v.min[2]] as const;
  if (!v.prisma) return d[0] * d[1] * d[2];
  const pt = v.prisma.punten;
  let twee = 0;
  for (let i = 0; i < pt.length; i++) {
    const [x0, y0] = pt[i]!;
    const [x1, y1] = pt[(i + 1) % pt.length]!;
    twee += x0 * y1 - x1 * y0;
  }
  return (Math.abs(twee) / 2) * d[v.prisma.as];
}

/**
 * KA1–KA3: het zwaartepunt in elk geval. De massa (KA2): elk blok karton (inhoud × het gewicht; papier telt niet), op het
 * midden van het blok in die stand; de lading: 0,5 kg per liter netto inhoud van een romp, op het midden van haar ruimte.
 * De gevallen (KA3): alles leeg en alles vol, dicht en met alle zwenkbakken open; en per kant: alleen de bakken aan die
 * kant vol en open, de rest leeg en dicht. Meer lagen (ZO6, BN2): elke laag die opengaat, brengt alles erboven verder naar
 * buiten: alle lagen open is het zwaarste geval, een lager aantal lagen open hoeft niet apart. Het grondvlak (KA1): de beklede eerste romp. `buiten`: hoe ver het
 * zwaartepunt voorbij (de rand − de marge) ligt, langs Li of langs Wi (de grootste van de twee).
 */
export function kantelGevallen(o: Ontwerp, r: Beweging): Kantelgeval[] {
  const { marge, karton, lading } = kantelKeuze(o);
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const rompen = rompMaten(o).rompen;
  const eerste = rompen.find((x) => x.laag === 0) ?? rompen[0];
  if (!eerste) return [];
  // KA2: 1250 g per m² bij 2 mm, evenredig met de dikte: per mm³
  const dichtheid = karton / 2 / 1e6;
  const blokken = r.blokken.filter((b) => b.materiaal === "karton" && !b.volgt).map((b) => ({ id: b.id, massa: inhoud(b) * dichtheid, midden: [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2] as Vec3 }));
  const scharnieren = r.scharnieren ?? [];
  // de romp beweegt als het eerste blok van haar scharnier (27.31: de bak is een scharnier dat recht blijft)
  const volgt = new Map(rompen.map((x) => [x.naam, scharnieren.find((s) => s.id === x.naam)?.blokken[0]]));
  const ladingen = rompen.map((x) => ({ naam: x.naam, kant: x.kant, massa: (x.bak.netto.lengte * x.bak.netto.breedte * Math.max(0, x.Hi - P) * lading) / 1000, midden: [x.x, x.y + t + x.Hi / 2, 0] as Vec3 }));
  const armen = scharnieren.filter((s) => !s.recht && isArm(s.id));
  const gebouwd = new Set(armen.map((s) => s.id.slice(0, s.id.indexOf(".arm."))));
  // BN2, KA3: een romp op een zwenkbak gaat met haar mee, ook van het midden of de andere kant van haar rand: de kant van de onderste
  // voorouder aan een armstel; anders haar eigen kant (de ouder staat vóór haar kinderen)
  const mee = new Map<string, "links" | "rechts">();
  const zijdeVan = new Map(rompen.map((x) => {
    const eigen = x.kant === undefined ? undefined : x.kant < 0 ? ("links" as const) : ("rechts" as const);
    const kant = (x.ouder !== undefined ? mee.get(x.ouder) : undefined) ?? (x.koppeling === "zwenk" ? eigen : undefined);
    if (kant !== undefined) mee.set(x.naam, kant);
    return [x.naam, kant ?? eigen];
  }));
  // (KA3: "open" is ook met de kap open: zij is fase 1; een open schaal rust op de tafel, KA1 telt alleen de eerste romp)
  const kap = scharnieren.some((s) => isKap(s.id));
  const laatste = Math.max(kap ? 1 : 0, ...armen.map((s) => s.fase ?? 1));
  const dicht = standInFasen(r, 0);
  // VG1: alle lagen zwenkbakken open, de rest dicht
  const open = (kant?: "links" | "rechts"): Stand => {
    const s = standInFasen(r, 0, Array.from({ length: laatste }, () => 1));
    if (kant === undefined) return s;
    return { ...s, scharnieren: { ...s.scharnieren, ...Object.fromEntries(armen.filter((a) => zijdeVan.get(a.id.slice(0, a.id.indexOf(".arm."))) !== kant).map((a) => [a.id, 0])) } };
  };
  const reken = (geval: Kantelgeval["geval"], stand: Kantelgeval["stand"], s: Stand, vol: (naam: string) => boolean, kant?: "links" | "rechts"): Kantelgeval => {
    const mat = standMatrices(r, s);
    let massa = 0;
    let mx = 0;
    let mz = 0;
    const tel = (m: number, punt: Vec3, blok: string | undefined) => {
      const mm = blok !== undefined ? mat.get(blok) : undefined;
      const q = mm ? matPunt(mm, punt) : punt;
      massa += m;
      mx += m * q[0];
      mz += m * q[2];
    };
    for (const b of blokken) tel(b.massa, b.midden, b.id);
    for (const l of ladingen) if (vol(l.naam)) tel(l.massa, l.midden, volgt.get(l.naam));
    const x = massa > 0 ? mx / massa : eerste.x;
    const z = massa > 0 ? mz / massa : 0;
    const buiten = Math.max(Math.abs(x - eerste.x) - (eerste.bak.bekleed.lengte / 2 - marge), Math.abs(z) - (eerste.bak.bekleed.breedte / 2 - marge));
    return { geval, stand, ...(kant !== undefined ? { kant } : {}), massa: r6(massa), x: r6(x), z: r6(z), buiten: r6(buiten) };
  };
  const uit: Kantelgeval[] = [reken("leeg", "dicht", dicht, () => false), reken("vol", "dicht", dicht, () => true)];
  if (!gebouwd.size && !kap) return uit;
  uit.push(reken("leeg", "open", open(), () => false), reken("vol", "open", open(), () => true));
  for (const kant of ["links", "rechts"] as const) {
    if (![...gebouwd].some((n) => zijdeVan.get(n) === kant)) continue;
    uit.push(reken("eenKant", "open", open(kant), (naam) => naam !== eerste.naam && zijdeVan.get(naam) === kant, kant));
  }
  // KA3: alleen de trap vol en open, de rest leeg
  const trap = new Set(trapStellen(o).flatMap((s) => s.rompen.map((x) => x.naam)).filter((n) => volgt.get(n) !== undefined));
  if (trap.size) uit.push(reken("trap", "open", open(), (naam) => trap.has(naam)));
  return uit;
}

export type Kantelcode = `opbouwKantelt${"Leeg" | "Vol" | "EenKant" | "Trap"}${"" | "Lengte" | "Lagen" | "LengteLagen"}`;

/**
 * KA1, KA4: ligt het zwaartepunt in een geval minder dan de marge binnen de rand van het grondvlak, dan de melding
 * `opbouwKantelt…` van het ergste geval (leeg, vol, één kant of de trap vol en open), met hoe ver het buiten de veilige rand
 * ligt (op 0,1). Een melding, geen weigering. ET5: het eind van de code noemt wat helpt (`Lengte`, `Lagen`, allebei of niets:
 * kantel-remedie.ts), met de waarden.
 */
export function kantelen(o: Ontwerp, r: Beweging): Controlefout<Kantelcode>[] {
  const fout = kantelGevallen(o, r).filter((g) => g.buiten > 1e-9);
  if (!fout.length) return [];
  // het ergste eerst: leeg kantelen is erger dan vol, vol erger dan één kant vol
  const rang = { leeg: 0, vol: 1, eenKant: 2, trap: 3 } as const;
  const erg = fout.reduce((a, b) => (rang[b.geval] < rang[a.geval] || (rang[b.geval] === rang[a.geval] && b.buiten > a.buiten) ? b : a));
  const keuze = kantelKeuze(o);
  const help = kantelRemedie(o, fout, keuze);
  const remedie = `${help.lengte !== undefined ? "Lengte" : ""}${help.lagen !== undefined ? "Lagen" : ""}` as const;
  const geval = ({ leeg: "Leeg", vol: "Vol", eenKant: "EenKant", trap: "Trap" } as const)[erg.geval];
  return [{ code: `opbouwKantelt${geval}${remedie}`, waarden: { buiten: r1(erg.buiten), marge: keuze.marge, ...help } }];
}

// ---- samen

/**
 * 27.35 (controles), BO5: de meldingen van de opbouw bij het bouwen, in de volgorde van de controles: het been van de
 * splitpen (BO5), de volgorde (VG1, VG2) en het kantelen (KA1). De pas (PA) staat bij de weigeringen (fouten.ts); de hele
 * baan (BN) toetst het scherm met KB5. VG2: hier alleen het eind van elke beweging (één stap per deel van de baan: een paar
 * ms). De zwenkdoos van 27.31 (zonder opbouw en zonder boren): geen.
 */
export function opbouwMeldingen(o: Ontwerp, r: Parameters<typeof kb5Van>[0]): { melding: TemplateMelding; romp?: string }[] {
  if (!heeftOpbouw(o) && !werkwijze(o).boren) return [];
  const lijst: Controlefout[] = [...splitpenKort(o), ...trapSplitpenKort(o), ...volgorde(r), ...(heeftOpbouw(o) ? blokkeert(r, true) : []), ...kantelen(o, r)];
  return lijst.map((f) => ({ melding: { code: `zwenk-${f.code}`, waarden: f.waarden }, ...(f.romp !== undefined ? { romp: f.romp } : {}) }));
}
