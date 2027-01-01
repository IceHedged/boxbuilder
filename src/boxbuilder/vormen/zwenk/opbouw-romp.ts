// H27, 27.35 BD3–BD6, KL5, OB5, AK7, MO3 (0.9.12, fase D): de bediening van één romp op de rand van de doos: haar
// koppeling en haar plaats wijzigen, een maat vastzetten of weer laten afleiden, de velden van haar armstel, links en
// rechts gelijk houden, de snelle keuzes en wat het venster van de gekozen romp toont. Elke bewerking geeft een nieuwe
// opbouw; het gereedschap van de vorm (`pasOpbouw`) weigert wat niet kan. Zuivere functies, geen DOM. Alle maten in mm.
import { HANDVAT } from "../../kern/modulair/module/handvat";
import { rompRuimte } from "../../kern/modulair/rompen";
import type { Ontwerp } from "../../kern/ontwerp";
import { ietsOpRand } from "./afleiding";
import { heeftOpbouw, opbouwVan, vrijeNaam, werkwijze, type Armstel, type Knoop, type Opbouw, type Zone } from "./opbouw";
import { ARMSTEL_KADER, doorlopendeSchotten, linksEerst, voegRomp, zoneKeuzes, type KoppelSoort } from "./opbouw-bediening";
import { armstelKeuze, DOOS, rompMaten } from "./zones";

type Model = Pick<Ontwerp, "modulair">;
export type Maat = "Li" | "Wi" | "Hi";
export type ArmVeld = "lagen" | "breedte" | "splitpen";

const zoneVan = (k: Knoop | undefined): Zone | undefined => (k && "op" in k.plaats ? k.plaats.op : undefined);
const overkant = (zone: Zone | undefined): Zone | undefined => (zone === "links" ? "rechts" : zone === "rechts" ? "links" : undefined);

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

/** BD5: de romp waarmee deze romp een paar kan zijn: op de zone aan de overkant van dezelfde ouder, met dezelfde koppeling. */
export function paarKan(ob: Opbouw, romp: string): string | undefined {
  const k = ob.knopen[romp];
  const kant = overkant(zoneVan(k));
  if (!k || kant === undefined) return undefined;
  return Object.keys(ob.knopen).find((n) => {
    const x = ob.knopen[n]!;
    return n !== romp && n !== ob.onder && (x.ouder ?? DOOS) === (k.ouder ?? DOOS) && zoneVan(x) === kant && x.koppeling.soort === k.koppeling.soort;
  });
}

/** De armstellen die nog een romp dragen, in de volgorde a1, a2, …; geen armstel: het veld ontbreekt. */
function metArmstellen(ob: Opbouw, knopen: Record<string, Knoop>, armstellen: Record<string, Armstel>): Opbouw {
  const gebruikt = new Set(Object.values(knopen).flatMap((k) => (k.koppeling.soort === "zwenk" ? [k.koppeling.armstel] : [])));
  const over = Object.entries(armstellen).filter(([n]) => gebruikt.has(n)).sort(([a], [b]) => Number(a.slice(1)) - Number(b.slice(1)));
  const { armstellen: _a, ...rest } = ob;
  void _a;
  return { ...rest, knopen, ...(over.length ? { armstellen: Object.fromEntries(over) } : {}) };
}

/** BD5: de romp en (als zij gelijk blijven) haar paar, in de volgorde van de boom (links krijgt het eerste armstel, zoals de standaard). */
const samen = (ob: Opbouw, romp: string): string[] => Object.keys(ob.knopen).filter((n) => n === romp || n === paarVan(ob, romp));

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
  const ander: Knoop = { ...zonder(ob.knopen[paar]!, "maten"), ...(k.maten ? { maten: { ...k.maten } } : {}), gelijkAan: romp };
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
 * BD3, BD4, BD5: de opbouw met een romp op een andere zone van dezelfde ouder; wat aan haar hangt, gaat mee (de ouder
 * van haar kinderen blijft zij). De romp gaat alleen: zij en haar paar zijn daarna niet meer gekoppeld. De naam van een
 * romp verandert niet (GG2: haar inhoud en haar papier staan bij die naam); in de boom staat links vóór rechts (FA3: de
 * letters van de codes). Een bezette zone weigert het gereedschap (ZO1, `opbouwZone`).
 */
export function metPlaats(o: Model, romp: string, zone: Zone): Opbouw {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  const nu = zoneVan(k);
  if (!k || nu === undefined || nu === zone) return ob;
  const paar = paarVan(ob, romp);
  const knopen = { ...ob.knopen, [romp]: { ...zonder(k, "gelijkAan"), plaats: { op: zone } } };
  if (paar !== undefined && ob.knopen[paar]!.gelijkAan === romp) knopen[paar] = zonder(ob.knopen[paar]!, "gelijkAan");
  return { ...ob, knopen: linksEerst(knopen) };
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

/** BD6: de snelle keuzes die fase D bouwt (één laag): de middenbak. Laag erbij, trap, kap en zet eronder volgen bij hun fase. */
export type SnelleKeuze = "middenbak";

/** BD6: de snelle keuzes met of zij nu kunnen (ZO1: de zone is vrij). */
export function snelleKeuzes(o: Model): { id: SnelleKeuze; kan: boolean }[] {
  return [{ id: "middenbak", kan: zoneKeuzes(o).some((z) => z.zone === "midden" && z.vrij) }];
}

/** BD6: een snelle keuze doet hetzelfde als de stappen van BD1: de middenbak is een vaste romp op het midden (KL1, ZO4). */
export function snel(o: Model, _keuze: SnelleKeuze): { opbouw: Opbouw; naam: string } {
  return voegRomp(o, { zone: "midden", koppeling: "vast" });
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
  /** ZO1: de zones met of zij vrij zijn; de zone van de romp zelf telt als vrij. */
  zones: { zone: Zone; vrij: boolean }[];
  /** BD5: de romp waarmee zij gelijk blijft; `paarKan`: er is een romp waarmee dat kan. */
  paar?: string;
  paarKan: boolean;
  maten: Record<Maat, Veld>;
  /** OB5: de breedte van een romp aan een armstel volgt haar ouder: niet vast te zetten. */
  wiVast: boolean;
  armstel?: Record<ArmVeld, Veld>;
  /** MO3: het handvat: `schotten` doorlopende schotten; `kan`: een eigen opbouw, een schot en niets op de rand. */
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
  const zones = zoneKeuzes(o, k.ouder ?? DOOS).map((z) => ({ zone: z.zone, vrij: z.vrij || z.zone === zone }));
  const veld = (m: Maat): Veld => ({ waarde: maat[m], vrij: k.maten?.[m] !== undefined });
  const w = werkwijze(o);
  const stel = k.koppeling.soort === "zwenk" ? ob.armstellen?.[k.koppeling.armstel] : undefined;
  const keuze = armstelKeuze(stel, w);
  const arm = (v: ArmVeld): Veld => ({ waarde: keuze[v], vrij: stel?.[v] !== undefined, ...ARMSTEL_KADER[v] });
  const schotten = doorlopendeSchotten(o, romp);
  const h = rompRuimte(o, romp).handvat;
  return {
    naam: romp,
    zone,
    koppeling: k.koppeling.soort,
    zones,
    ...(paar !== undefined ? { paar } : {}),
    paarKan: paarKan(ob, romp) !== undefined,
    maten: { Li: veld("Li"), Wi: veld("Wi"), Hi: veld("Hi") },
    wiVast: k.koppeling.soort === "zwenk",
    ...(stel ? { armstel: { lagen: arm("lagen"), breedte: arm("breedte"), splitpen: arm("splitpen") } } : {}),
    handvat: { kan: heeftOpbouw(o) && schotten > 0 && !ietsOpRand(o, romp), schotten, aan: h !== undefined, schot: h?.schot ?? 0, uitsteek: { waarde: h?.uitsteek ?? HANDVAT.uitsteek, vrij: h?.uitsteek !== undefined, min: HANDVAT.uitsteekMin, max: HANDVAT.uitsteekMax } },
  };
}
