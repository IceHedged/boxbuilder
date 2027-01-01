// H27, 27.35 BD1, BD3–BD6, OB3, OB8, ZO6, AT1, MO5 (0.9.12, fase E): de bediening van meer lagen, van de romp onder de
// doos en van een trap: waar een romp op kan staan, de romp aan de overkant per laag, het aantal bakjes van een trap, de
// rijen lades van de romp eronder, en de vrije plaatsen als vlakken voor 3D. Zuivere functies, geen DOM. Alle maten in mm.
import { kaderFouten, kaderSleutel } from "../../kern/modulair/kaders";
import type { Niveau, Ruimte } from "../../kern/modulair/boom";
import { rompOntwerp, rompRuimte } from "../../kern/modulair/rompen";
import type { Ontwerp } from "../../kern/ontwerp";
import type { Blok3D } from "../../kern/ruimte";
import { ERONDER, haalEronderWeg, isLadekast, ladeRijen, zetEronder, type EronderSoort } from "./eronder";
import { lagenVan, MAX_LAAG, metOpbouw, opbouwVan, schalenOp, takVan, trapLeden, trapVan, vrijeNaam, type Knoop, type Opbouw, type Zone } from "./opbouw";
import { DOOS, ONDER_HI, rompMaten } from "./zones";

type Model = Pick<Ontwerp, "modulair">;

// ---- waar een romp op kan staan (BD1, ZO6, OB3)

/** ZO6, AT1: wat de bediening van een ouder moet weten: `zwenkt`: zij hangt aan een ketting (op haar rand alleen de hele rand); `kant`: zij staat links of rechts, dus een zwenkbak op haar hele rand weet waarheen zij opent; `bakje`: zij is een bakje van een trap; `kap` (FA27): er staat een kap op haar rand. */
export interface OuderInfo {
  zwenkt: boolean;
  kant: boolean;
  bakje: boolean;
  kap?: true;
}

const zoneVan = (k: Knoop | undefined): Zone | undefined => (k && "op" in k.plaats ? k.plaats.op : undefined);
const ouderVan = (k: Knoop): string => k.ouder ?? DOOS;

export function ouderInfo(ob: Opbouw, ouder: string): OuderInfo {
  const bakje = trapVan(ob, ouder) !== undefined;
  let kant = false;
  for (let nu: string = ouder, i = 0; nu !== DOOS && nu !== ob.onder && i < 16 && ob.knopen[nu]; nu = ouderVan(ob.knopen[nu]!), i++) {
    const z = zoneVan(ob.knopen[nu]);
    if (z === "links" || z === "rechts") kant = true;
    if (z !== "heleRand") break;
  }
  return { zwenkt: !bakje && ob.knopen[ouder]?.koppeling.soort === "zwenk", kant: kant && !bakje, bakje, ...(schalenOp(ob, ouder, DOOS).length ? { kap: true as const } : {}) };
}

/** BD1, OB3: waarom er op een romp geen andere romp kan: zij staat al op de bovenste laag, of zij is een bakje van een trap. */
export type OuderReden = "laag" | "bakje";

/**
 * BD1: de ouder voor "+ Romp": de gekozen romp; geen gekozen romp of de romp onder de doos (daar staat alleen de doos op):
 * de doos. OB3: op laag 4 kan niets meer staan (`laag`).
 */
export function ouderKeuze(o: Model, gekozen: string | null): { ouder: string; reden?: OuderReden } {
  const ob = opbouwVan(o);
  const ouder = gekozen !== null && gekozen !== ob.onder && gekozen in ob.knopen ? gekozen : DOOS;
  const reden: OuderReden | undefined = ouderInfo(ob, ouder).bakje ? "bakje" : (lagenVan(ob, DOOS).get(ouder) ?? 0) >= MAX_LAAG ? "laag" : undefined;
  return { ouder, ...(reden ? { reden } : {}) };
}

/** OB3, BD3: past deze romp met alles wat aan haar hangt op deze ouder (niet dieper dan laag 4)? */
export function takPast(ob: Opbouw, romp: string, ouder: string): boolean {
  const lagen = lagenVan(ob, DOOS);
  const diepte = Math.max(...takVan(ob, romp, DOOS).map((n) => (lagen.get(n) ?? 0) - (lagen.get(romp) ?? 0)));
  return (lagen.get(ouder) ?? 0) + 1 + diepte <= MAX_LAAG;
}

/**
 * BD5: de romp aan de overkant, ook per laag: op de zone links of rechts de romp op de andere zone van dezelfde ouder; op
 * de hele rand de romp op de hele rand van de overkant van haar ouder. Alleen met dezelfde koppeling.
 */
export function spiegelVan(ob: Opbouw, romp: string): string | undefined {
  const k = ob.knopen[romp];
  const zone = zoneVan(k);
  if (!k || zone === undefined || zone === "midden" || romp === ob.onder || romp === DOOS) return undefined;
  const ouder = zone === "heleRand" ? (ouderVan(k) === DOOS ? undefined : spiegelVan(ob, ouderVan(k))) : ouderVan(k);
  if (ouder === undefined) return undefined;
  const kant = zone === "links" ? "rechts" : zone === "rechts" ? "links" : zone;
  return Object.keys(ob.knopen).find((n) => {
    const x = ob.knopen[n]!;
    return n !== romp && n !== ob.onder && n !== DOOS && ouderVan(x) === ouder && zoneVan(x) === kant && x.koppeling.soort === k.koppeling.soort;
  });
}

// ---- de trap (AT1, BD4)

/** BD6, AT1: de trap van de snelle keuze heeft 3 bakjes. */
export const TRAP_BAKJES = 3;

/**
 * AT1, BD4: het ontwerp met een ander aantal bakjes in de trap van deze romp. Een bakje erbij komt bovenop en is gelijk aan
 * de andere: dezelfde maten en dezelfde inhoud. Een bakje weg: het bovenste. 2 tot en met 4 toetst de kern (`trapAantal`).
 */
export function metTrapAantal(o: Ontwerp, romp: string, aantal: number): Ontwerp {
  const ob = opbouwVan(o);
  if (!o.modulair || trapVan(ob, romp) === undefined) return o;
  const leden = trapLeden(ob, romp);
  const weg = new Set(leden.slice(aantal));
  const rij = Object.entries(ob.knopen).filter(([n]) => !weg.has(n));
  const rompen = Object.fromEntries(Object.entries(o.modulair.rompen ?? {}).filter(([n]) => !weg.has(n)));
  const { titel: _t, ...knoop } = ob.knopen[leden[0]!]!;
  void _t;
  let plek = Math.max(...leden.map((n) => rij.findIndex(([x]) => x === n))) + 1;
  for (let i = leden.length; i < aantal; i++) {
    const naam = vrijeNaam([...rij.map(([n]) => n), ...Object.keys(rompen)], "r");
    rij.splice(plek++, 0, [naam, structuredClone(knoop)]);
    const inhoud = rompen[leden[0]!];
    if (inhoud) rompen[naam] = structuredClone(inhoud);
  }
  const { rompen: _r, ...rest } = o.modulair;
  void _r;
  return metOpbouw({ ...o, modulair: Object.keys(rompen).length ? { ...rest, rompen } : rest }, { ...ob, knopen: Object.fromEntries(rij) });
}

/** FA24: heeft de trap van deze romp een stopnok? Geen bakje van een trap: undefined. */
export function trapNok(o: Model, romp: string): boolean | undefined {
  const ob = opbouwVan(o);
  const armstel = trapVan(ob, romp);
  return armstel === undefined ? undefined : ob.armstellen![armstel]!.nok !== false;
}

/** FA24: de opbouw met de stopnok van deze trap aan of uit; aan is de standaard: het veld verdwijnt. */
export function metNok(o: Model, romp: string, aan: boolean): Opbouw {
  const ob = opbouwVan(o);
  const armstel = trapVan(ob, romp);
  if (armstel === undefined) return ob;
  const { nok: _n, ...rest } = ob.armstellen![armstel]!;
  void _n;
  return { ...ob, armstellen: { ...ob.armstellen, [armstel]: aan ? rest : { ...rest, nok: false } } };
}

// ---- de romp onder de doos (OB8, MO5, BD4)

/** MO5 (voorlopig): een ladekast heeft in de bediening ten hoogste 6 rijen lades. */
export const RIJEN = { min: 1, max: 6 } as const;

/** MO5 (voorlopig): de hoogte Hi die bij een aantal rijen hoort: één rij 42, drie rijen 130 (hoofdstuk 8), de andere naar rato op 0,5. */
export const onderHoogte = (rijen: number): number => (rijen <= 1 ? ONDER_HI : Math.round((ERONDER.ladekast.Hi / ERONDER.ladekast.rijen) * rijen * 2) / 2);

/** Het aantal rijen van een ruimte met één vak met alleen lades boven elkaar; een andere indeling: undefined (de gebruiker deelde haar zelf in). */
function rijenVan(r: Ruimte): number | undefined {
  const { rijen } = r.vakindeling;
  const niveaus = r.inhoud["0.0"] ?? [];
  const eenVak = rijen.length === 1 && rijen[0]!.vakken.length === 1;
  return eenVak && niveaus.length > 0 && niveaus.every((n) => n.module?.soort === "lade") ? niveaus.length : undefined;
}

/** BD4: wat de bediening van de romp onder de doos toont; geen romp eronder: undefined. `rijen` ontbreekt bij een eigen indeling. */
export interface OnderStand {
  naam: string;
  soort: EronderSoort;
  rijen?: number;
  Hi: { waarde: number; vrij: boolean };
}

export function onderStand(o: Ontwerp): OnderStand | undefined {
  const ob = opbouwVan(o);
  const maat = rompMaten(o).rompen.find((r) => r.naam === ob.onder);
  if (ob.onder === undefined || !maat) return undefined;
  const rijen = rijenVan(rompRuimte(o, ob.onder));
  // de hoogte die bij het aantal rijen hoort, telt als afgeleid, ook als zij in de knoop staat (een ladekast)
  return { naam: ob.onder, soort: isLadekast(o) ? "ladekast" : "ladevak", ...(rijen !== undefined ? { rijen } : {}), Hi: { waarde: maat.Hi, vrij: rijen === undefined ? ob.knopen[ob.onder]?.maten?.Hi !== undefined : Math.abs(maat.Hi - onderHoogte(rijen)) > 1e-9 } };
}

/**
 * OB6, OB8: paste de gebruiker de romp onder de doos aan (haar indeling, haar lades, een greep, wat erin zit, of de hoogte)?
 * Dan vervalt dat als hij de andere soort kiest, en vraagt de app eerst.
 */
export function onderEigen(o: Ontwerp): boolean {
  const stand = onderStand(o);
  if (!stand) return false;
  return stand.Hi.vrij || stand.rijen === undefined || JSON.stringify(rompRuimte(o, stand.naam)) !== JSON.stringify(ladeRijen(stand.rijen));
}

/** Het ontwerp met een andere hoogte van de romp eronder; null: de hoogte die bij haar rijen hoort. */
export function metOnderHoogte(o: Ontwerp, Hi: number | null): Ontwerp {
  const ob = opbouwVan(o);
  const stand = onderStand(o);
  if (!stand) return o;
  const w = Hi ?? onderHoogte(stand.rijen ?? (stand.soort === "ladekast" ? ERONDER.ladekast.rijen : 1));
  const { maten: _m, ...k } = ob.knopen[stand.naam]!;
  void _m;
  return metOpbouw(o, { ...ob, knopen: { ...ob.knopen, [stand.naam]: { ...k, ...(w !== ONDER_HI ? { maten: { Hi: w } } : {}) } } });
}

/** OB8, BD6: het ontwerp met een ladevak of een ladekast onder de doos; null: weer weg. Dezelfde soort: er verandert niets. */
export function metOnder(o: Ontwerp, soort: EronderSoort | null): Ontwerp {
  if (soort === null) return haalEronderWeg(o);
  return onderStand(o)?.soort === soort ? o : zetEronder(o, soort);
}

/**
 * MO5, LK1, BD4: het ontwerp met een ander aantal rijen lades in de romp eronder. De lades die blijven, houden hun greep en
 * hun inhoud; een nieuwe rij komt bovenop. Was de hoogte afgeleid, dan volgt zij het aantal rijen; een vastgezette hoogte blijft.
 */
export function metRijen(o: Ontwerp, rijen: number): Ontwerp {
  const stand = onderStand(o);
  if (!stand || stand.rijen === undefined || stand.rijen === rijen) return o;
  const romp = o.modulair!.rompen![stand.naam]!;
  const oud = romp.ruimte.inhoud["0.0"]!;
  // (een vastgezette rijhoogte kan bij een ander aantal niet kloppen: de rijen zijn weer even hoog)
  const schoon = (n: Niveau): Niveau => {
    const { hoogte: _h, ...rest } = n;
    void _h;
    return rest;
  };
  const niveaus = ladeRijen(rijen).inhoud["0.0"]!.map((n, i) => (oud[i] ? schoon(oud[i]!) : n));
  const uit: Ontwerp = { ...o, modulair: { ...o.modulair!, rompen: { ...o.modulair!.rompen, [stand.naam]: { ...romp, ruimte: { ...romp.ruimte, inhoud: { "0.0": niveaus } } } } } };
  return stand.Hi.vrij ? uit : metOnderHoogte(uit, null);
}

/** De kaders (MA8, LC6) die in de romp eronder breken: de sleutels. */
const onderKaders = (o: Ontwerp, naam: string): string[] => kaderFouten(rompOntwerp(o, naam)).map(kaderSleutel);

/** MO5, LC6: passen de lades van de romp eronder niet in haar hoogte, dan de kleinste hoogte waarbij zij passen (op 0,5); zij passen: undefined. */
export function onderTeLaag(o: Ontwerp): { hoogte: number; min: number } | undefined {
  const stand = onderStand(o);
  if (!stand || !(stand.Hi.waarde > 0) || !onderKaders(o, stand.naam).length) return undefined;
  const hoog = onderKaders(metOnderHoogte(o, 600), stand.naam).length;
  if (hoog) return undefined;
  let [laag, past] = [0, 1200];
  while (past - laag > 1) {
    const mid = Math.floor((laag + past) / 2);
    if (onderKaders(metOnderHoogte(o, mid / 2), stand.naam).length) laag = mid;
    else past = mid;
  }
  return { hoogte: stand.Hi.waarde, min: past / 2 };
}

// ---- de vrije plaatsen in 3D (BD1)

/** BD1: zo hoog is het vlak van een vrije plaats in 3D. */
const VLAK_HOOG = 6;

/** BD1: de vrije plaatsen van een ouder als platte vlakken op haar rand, in de dichte stand: links, midden en rechts elk een derde, of de hele rand. */
export function plaatsVlakken(o: Ontwerp, ouder: string, zones: readonly Zone[]): Blok3D[] {
  const r = rompMaten(o).rompen.find((x) => x.naam === ouder);
  if (!r) return [];
  const { lengte, breedte, hoogte } = r.bak.bekleed;
  const deel: Record<Zone, [number, number]> = { links: [0, 1 / 3], midden: [1 / 3, 2 / 3], rechts: [2 / 3, 1], heleRand: [0, 1] };
  const los = zones.filter((z) => z !== "heleRand");
  return (los.length ? los : zones).map((z): Blok3D => {
    const [a, b] = deel[z];
    const y = r.y + hoogte;
    return { id: `plaats:${ouder}:${z}`, code: "", groep: "cel", materiaal: "karton", min: [r.x - lengte / 2 + a * lengte + 1, y + 0.5, -breedte / 2 + 1], max: [r.x - lengte / 2 + b * lengte - 1, y + 0.5 + VLAK_HOOG, breedte / 2 - 1] };
  });
}
