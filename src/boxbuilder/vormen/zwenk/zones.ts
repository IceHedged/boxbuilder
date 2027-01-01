// H27, 27.35 ZO1–ZO9, OB5, OB8, KL1, KL2 (0.9.12): de maten en de plaats van elke romp van de opbouw, afgeleid uit haar
// ouder, haar plaats en haar koppeling. De standaard (GG1) geeft precies de zwenkbak van 27.31 (zwenkniveaus). Dit bestand
// hoort bij de lichte laag: geen import van de regels. Zuivere functies, geen DOM. Alle maten in mm.
//
// De assen zijn die van het geheel, dicht: x langs de lengte (0 = het midden van de doos), y omhoog (0 = de onderkant
// van de doos; OB8: een romp onder de doos ligt op negatieve y, van − haar beklede hoogte tot 0), z langs de breedte (0 = het midden).
import { rondKarton } from "../../kern/afronden";
import { bouwBak, type Bak } from "../../kern/bouwstenen/bak";
import { BASIS } from "../../kern/modulair/basis";
import { VOETJES, ZWENK } from "../../kern/modulair/boom";
import { pasregels } from "../../kern/modulair/pasregels";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../../kern/ontwerp";
import { geenTrapOp, kinderenVan, lagenVan, onderGoed, opbouwVan, rompVolgorde, schalenOp, trapVan, werkwijze, type Armstel, type Knoop, type Opbouw, type Werkwijze, type Zone } from "./opbouw";

/** ZO4: de middenbak: standaard 56 lang (karton buiten 60), kleinst 30. */
export const MIDDENBAK = { Li: 56, min: 30 } as const;
/** ZO8: onder een kap blijft 1 vrij tussen een bakje van de trap (met de strips) en de kap. */
export const KAP_SPEL = 1;
/** AK7: de standaard en het kader van een armstel. */
export const ARMSTEL = { lagen: ZWENK.armLagen, lagenMin: 2, lagenMax: 4, breedte: ZWENK.armBreed, breedteMin: 10, breedteMax: 25, openHoek: 100 } as const;

/**
 * ZN2, AT3 (aanvulling): zoveel blijft er ten minste onder een draaipunt in de romp die op de tafel staat. Een arm of een strip steekt met
 * zijn hoek tot √½ × zijn breedte + het papier onder zijn draaipunt uit: vanaf 17 breed is dat meer dan de 12 van ZN2, en dan zou de doos
 * op haar armen staan. Voetjes tillen de doos op.
 */
export const randOpTafel = (o: Ontwerp, breedte: number): number => Math.max(ZWENK.rand, Math.ceil((breedte * Math.SQRT1_2 + P - voetHoogte(o)) * 10 - 1e-9) / 10);

/** SI2, 7.9: zo hoog staat de eerste romp op haar voetjes (blokjes van 3 lagen, of de hoogte van een gekocht voetje); geen voetjes: 0. */
export function voetHoogte(o: Ontwerp): number {
  const v = o.modulair?.voetjes;
  return !v ? 0 : v.soort === "gekocht" ? (v.hoogte ?? VOETJES.gekocht.hoogte) : VOETJES.lagen * (o.instellingen.t ?? standaardInstellingen.t);
}

/**
 * ZO8, FA25 (voorlopig): onder een kap liggen de strips van een trap tegen de bakjes zelf, dus BINNEN de wand van de ouder: de kap staat op haar rand.
 * Dit is de ruimte tussen de beklede strip en de beklede binnenkant van die wand (de kop, 1 en de afronding): een vulring. Zonder kap: undefined.
 */
export const spleetTotWand = (maat: RompMaat, ouder: RompMaat, lagen: number, t: number): number | undefined =>
  maat.inspringing ? r6(ouder.Wi / 2 - P - (maat.bak.karton.breedte / 2 + lagen * t + 3 * P)) : undefined;

/** MO5: de standaardhoogte Hi van een ladevak onder de doos (H18.1: een ladevak van 42 hoog). Haar plaats (y): `rompMaten`. */
export const ONDER_HI = 42;

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** De naam van de doos (`modulair.ruimte`): het segment van de basis. */
export const DOOS = BASIS.zwenk.segment;

/** De maten en de plaats van één romp (een bak; een schaal heeft geen ruimte en staat hier niet). */
export interface RompMaat {
  naam: string;
  /** OB1–OB3: het aantal koppelingen tot de eerste romp. */
  laag: number;
  /** De naam van de ouder; de eerste romp heeft er geen. */
  ouder?: string;
  /** De knoop; de doos zonder romp eronder heeft er geen. */
  knoop?: Knoop;
  /** De koppeling met de ouder; de eerste romp heeft er geen. */
  koppeling?: Knoop["koppeling"]["soort"];
  /** De zone op de rand van de ouder (een bak in een cel en de eerste romp: geen). */
  zone?: Zone;
  /** H11.1: de binnenmaten van het karton. */
  Li: number;
  Wi: number;
  Hi: number;
  bak: Bak;
  /** Het midden van de romp langs x en haar onderkant (y), dicht. */
  x: number;
  y: number;
  /** AK2: x van haar buiteneind (aan de kant waarheen zij zwenkt): daar tellen de draaipunten vanaf. */
  eind?: number;
  /** AK2, ZO7: zoveel ligt dat buiteneind dicht terug van de beklede kopwand van de ouder; ontbreekt: 0. */
  terug?: number;
  /** AK5: de kant waarheen de romp zwenkt en waar zij korter is (ZO7): −1 = links (−x), 1 = rechts; een romp in het midden: geen. */
  kant?: -1 | 1;
  /** ZO8, FA32: een bakje van een trap onder een kap: zoveel springt het in aan elke lange zijde (na het afronden van Wi) en aan elke kopse zijde. */
  inspringing?: { lang: number; kops: number };
}

/** OB5, ZO1: een fout bij het afleiden: de code (i18n `weiger.<code>`), de romp en de waarden. */
export interface Zonefout {
  code: "opbouwZone" | "opbouwMaat" | "opbouwMaatWi" | "opbouwPlaats" | "opbouwTrap";
  romp: string;
  waarden: Record<string, number | string>;
}

/** AK7, BO2: een armstel met de standaard voor wat ontbreekt: de lagen en de splitpen van de werkwijze van het ontwerp. */
export function armstelKeuze(a: Armstel | undefined, w: Pick<Werkwijze, "lagen" | "splitpen">): Required<Armstel> {
  return { soort: a?.soort ?? "ketting", lagen: a?.lagen ?? w.lagen, breedte: a?.breedte ?? ARMSTEL.breedte, splitpen: a?.splitpen ?? w.splitpen, openHoek: a?.openHoek ?? ARMSTEL.openHoek, nok: a?.nok ?? true };
}

const zoneVan = (k: Knoop): Zone | undefined => ("op" in k.plaats ? k.plaats.op : undefined);
const isBak = (k: Knoop) => (k.soort ?? "bak") === "bak";

/** GG2, RP1: de namen van de rompen met een ruimte (de bakken), zonder de doos, in de volgorde van de boom. */
export const bakNamen = (ob: Opbouw): string[] => rompVolgorde(ob, DOOS).filter((n) => n === ob.onder || isBak(ob.knopen[n]!));

/** SA1: de schalen op de rand van een romp. */
export const schalenVan = (ob: Opbouw, ouder: string): string[] => schalenOp(ob, ouder, DOOS);

/**
 * ZO1–ZO9, OB5: de maten en de plaats van alle rompen, de eerste romp eerst, dan in de volgorde van de boom. Een romp
 * die niet af te leiden is (haar ouder ontbreekt), staat er niet in. De fouten: een zone met twee rompen (`opbouwZone`),
 * een vastgezette maat die niet past (`opbouwMaat`, met de grootste waarde die past; `opbouwMaatWi`: de breedte van een
 * romp aan een armstel) en een plaats die de koppeling niet aanneemt (`opbouwPlaats`; `opbouwTrap`: een trap niet op de hele rand; niet gebouwd).
 */
export function rompMaten(o: Ontwerp): { rompen: RompMaat[]; fouten: Zonefout[] } {
  return onthoud(ONTHOUDEN, o, leidAf);
}
const ONTHOUDEN: Geheugen<{ rompen: RompMaat[]; fouten: Zonefout[] }> = new WeakMap();

/** Een uitkomst per doos van `zoekdoos`. */
export type Geheugen<T> = WeakMap<Ontwerp, T>;
/**
 * Een uitkomst onthouden. Zij volgt alleen uit de maten van de doos, de instellingen en het veld `zwenk`: `reken` krijgt een
 * doos met alleen die velden. Het scherm wijzigt een maat in het ontwerp zelf (hetzelfde object), en probeert per cijfer tientallen ontwerpen die alleen
 * in iets anders verschillen (voetjes, papier): zij delen één uitkomst.
 */
export function onthoud<T>(geheugen: Geheugen<T>, o: Ontwerp, reken: (o: Ontwerp) => T): T {
  const doos = zoekdoos(o).op(waarde(o, "Li"));
  if (!geheugen.has(doos)) geheugen.set(doos, reken(doos));
  return geheugen.get(doos)!;
}

/**
 * 27.35, AK1, AK3 (0.9.12): dezelfde doos op elke lengte. Zoeken naar de kleinste lengte rekent tientallen lengten uit; zij blijven staan, zodat
 * een volgende vraag, ook na een ander cijfer bij de lengte, niet opnieuw zoekt. Het ontwerp hier is een eigen kopie van
 * de velden die tellen: wat het scherm daarna wijzigt, verandert haar niet.
 */
export interface Zoekdoos {
  op: (Li: number) => Ontwerp;
  /** De kleinste bak per armstel (`kleinsteBak`). */
  bakken: Map<string, number | undefined>;
}
const ZOEKDOZEN = new Map<string, Zoekdoos>();
/** De zoekdoos van een ontwerp dat zelf uit een zoekdoos komt: dat verandert nooit. */
const EIGEN = new WeakMap<Ontwerp, Zoekdoos>();
/** Zoveel ontwerpen blijven staan (dat van nu en de proeven van het scherm ernaast), elk met zoveel lengten. */
const MAX = { dozen: 24, lengten: 200 } as const;
export function zoekdoos(o: Ontwerp): Zoekdoos {
  const eigen = EIGEN.get(o);
  if (eigen) return eigen;
  const [Wi, Hi] = [waarde(o, "Wi"), waarde(o, "Hi")];
  const sleutel = `${Wi}|${Hi}|${JSON.stringify([o.instellingen, o.modulair?.zwenk])}`;
  const uit = ZOEKDOZEN.get(sleutel) ?? maakZoekdoos(o, Wi, Hi);
  // (de laatst gebruikte staat achteraan: de oudste vervalt)
  ZOEKDOZEN.delete(sleutel);
  ZOEKDOZEN.set(sleutel, uit);
  if (ZOEKDOZEN.size > MAX.dozen) ZOEKDOZEN.delete(ZOEKDOZEN.keys().next().value!);
  return uit;
}

/** Een kopie van gewone gegevens, met elke waarde zoals zij is (ook NaN: dat weigert de bediening, met haar waarde). */
export const kopie = <T>(x: T): T => (Array.isArray(x) ? (x.map(kopie) as T) : x !== null && typeof x === "object" ? (Object.fromEntries(Object.entries(x).map(([k, v]) => [k, kopie(v)])) as T) : x);

function maakZoekdoos(o: Ontwerp, Wi: number, Hi: number): Zoekdoos {
  const vast = (w: number) => ({ waarde: w, bron: "gebruiker" as const, status: "vastgezet" as const });
  const [instellingen, zwenk] = [kopie(o.instellingen), kopie(o.modulair?.zwenk)];
  const rest = { instellingen, modulair: zwenk === undefined ? {} : { zwenk } } as unknown as Ontwerp;
  const lengten = new Map<number, Ontwerp>();
  const uit: Zoekdoos = {
    bakken: new Map(),
    op(Li) {
      const al = lengten.get(Li);
      if (al) return al;
      if (lengten.size >= MAX.lengten) lengten.clear();
      const doos: Ontwerp = { ...rest, parameters: { Li: vast(Li), Wi: vast(Wi), Hi: vast(Hi) } };
      lengten.set(Li, doos);
      EIGEN.set(doos, uit);
      return doos;
    },
  };
  return uit;
}
function leidAf(o: Ontwerp): { rompen: RompMaat[]; fouten: Zonefout[] } {
  const ob = opbouwVan(o);
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const p = P;
  const ts = t + 2 * p;
  const hb = o.modulair?.zwenk?.hb ?? ZWENK.hb;
  const w = werkwijze(o);
  const lagen = lagenVan(ob, DOOS);
  const fouten: Zonefout[] = [];
  const uit = new Map<string, RompMaat>();
  const doosBak = bouwBak(waarde(o, "Li"), waarde(o, "Wi"), waarde(o, "Hi"), t, p);

  // OB8, FA2: de romp onder de doos: dezelfde buitenmaat (Li en Wi van de doos), haar eigen hoogte; de doos staat erop.
  // De doos blijft op y = 0 (de gedeelde code rekent met haar assen: de cellen, de lades, de losse bakken); de romp eronder ligt
  // op negatieve y, zoals de voetjes van 27.31
  // (OB8, ET5: een `onder` zonder goede knoop: gemeld door `boomFouten`, niet gebouwd)
  if (ob.onder !== undefined && onderGoed(ob)) {
    const k = ob.knopen[ob.onder];
    const Hi = k?.maten?.Hi ?? ONDER_HI;
    const bak = bouwBak(waarde(o, "Li"), waarde(o, "Wi"), Hi, t, p);
    uit.set(ob.onder, { naam: ob.onder, laag: 0, ...(k ? { knoop: k } : {}), Li: waarde(o, "Li"), Wi: waarde(o, "Wi"), Hi, bak, x: 0, y: -bak.bekleed.hoogte });
    // ZO1: de doos bezet de hele bovenkant van de romp eronder: daar past geen andere romp
    for (const n of kinderenVan(ob, ob.onder, DOOS)) fouten.push({ code: "opbouwZone", romp: n, waarden: { zone: "heleRand" } });
  }
  const doosKnoop = ob.knopen[DOOS];
  uit.set(DOOS, { naam: DOOS, laag: lagen.get(DOOS)!, ...(ob.onder !== undefined ? { ouder: ob.onder, koppeling: "vast" as const, zone: "heleRand" as const } : {}), ...(doosKnoop ? { knoop: doosKnoop } : {}), Li: waarde(o, "Li"), Wi: waarde(o, "Wi"), Hi: waarde(o, "Hi"), bak: doosBak, x: 0, y: 0 });

  /** ZO5: de hoogte van een bak op de rand: vastgezet, of hb − t (ZN1). */
  const hiVan = (k: Knoop) => k.maten?.Hi ?? hb - t;
  /** ZO5: de beklede hoogte van alle lagen boven elkaar op één zone van een ouder. */
  const stapel = (naam: string): number => {
    const k = ob.knopen[naam]!;
    const eigen = hiVan(k) + t + p;
    const boven = kinderenVan(ob, naam, DOOS).filter((n) => isBak(ob.knopen[n]!) && zoneVan(ob.knopen[n]!) !== undefined);
    return eigen + Math.max(0, ...boven.map(stapel));
  };

  /** BN2: hangt deze romp, of een romp onder haar, aan een armstel? */
  const zwenktMee = (r: RompMaat | undefined): boolean => r !== undefined && (r.koppeling === "zwenk" || (r.ouder !== undefined && zwenktMee(uit.get(r.ouder))));

  const plaats = (ouderNaam: string) => {
    const ouder = uit.get(ouderNaam);
    if (!ouder) return;
    const Lb = ouder.bak.bekleed.lengte;
    const kinderen = kinderenVan(ob, ouderNaam, DOOS).filter((n) => isBak(ob.knopen[n]!));
    // KL3, KL5, AK5: een ketting zwenkt naar buiten: haar romp hangt links of rechts, of op de hele rand van een romp die
    // zelf een kant heeft (ZO6). Op het midden, of op de hele rand van een romp zonder kant, is er geen kant: geweigerd en
    // niet gebouwd. Een trap (AT1) staat op de hele rand van een romp zonder kant, ook onder een kap (ZO8):
    // anders geweigerd, niet stil als ketting gebouwd
    const kanNiet = (n: string): Zonefout["code"] | undefined => {
      const kp = ob.knopen[n]!.koppeling;
      const zone = zoneVan(ob.knopen[n]!);
      if (zone === undefined) return undefined;
      // AT1, ET5: op een bakje van een trap staat niets: boven haar ligt dicht het volgende bakje
      if (trapVan(ob, ouderNaam) !== undefined) return "opbouwPlaats";
      // KL4: een scharnier is alleen voor een schaal
      if (kp.soort === "scharnier") return "opbouwPlaats";
      if (kp.soort !== "zwenk") return undefined;
      // AT1, BN2: een trap gaat niet mee met een bak die zwenkt, ook niet als daar een vaste romp tussen staat
      if (ob.armstellen?.[kp.armstel]?.soort === "trap") return zone !== "heleRand" || ouder.kant !== undefined || zwenktMee(ouder) ? "opbouwTrap" : undefined;
      return zone === "midden" || (zone === "heleRand" && ouder.kant === undefined) ? "opbouwPlaats" : undefined;
    };
    for (const n of kinderen) {
      const code = kanNiet(n);
      if (code) fouten.push({ code, romp: n, waarden: {} });
    }
    const opRand = kinderen.filter((n) => zoneVan(ob.knopen[n]!) !== undefined && !kanNiet(n));
    // ZO8: onder een kap (schalen op deze rand) springen de bakjes van een trap in. FA27, FA32: staat hier een andere bak, dan komt er geen
    // kap (`kapKetting`, `kapBak`) en staat alles zoals zonder kap
    const kap = schalenVan(ob, ouderNaam).length > 0 && !geenTrapOp(ob, ouderNaam, DOOS).length;
    const perZone = new Map<Zone, string[]>();
    for (const n of opRand) perZone.set(zoneVan(ob.knopen[n]!)!, [...(perZone.get(zoneVan(ob.knopen[n]!)!) ?? []), n]);
    // ZO1: een zone bevat één romp; de hele rand sluit de andere zones uit. De bakjes van één trap delen de hele rand
    const trap = (n: string) => {
      const kp = ob.knopen[n]!.koppeling;
      return kp.soort === "zwenk" && ob.armstellen?.[kp.armstel]?.soort === "trap" ? kp.armstel : undefined;
    };
    for (const [zone, namen] of perZone) {
      const eenTrap = zone === "heleRand" && namen.every((n) => trap(n) !== undefined && trap(n) === trap(namen[0]!));
      if (namen.length > 1 && !eenTrap) for (const n of namen.slice(1)) fouten.push({ code: "opbouwZone", romp: n, waarden: { zone } });
    }
    if (perZone.has("heleRand")) for (const z of ["links", "midden", "rechts"] as const) for (const n of perZone.get(z) ?? []) fouten.push({ code: "opbouwZone", romp: n, waarden: { zone: z } });

    const midden = perZone.get("midden")?.[0];
    const inspring = (n: string) => {
      const armstel = trapVan(ob, n);
      if (!kap || armstel === undefined) return undefined;
      // ZO8: aan elke lange zijde ts + de dikte van de strip + de kop van de splitpen + 1; aan elke kopse zijde ts + 1.
      // H1.1, OB5: Wi naar beneden op 0,5; `lang` is de inspringing die dan overblijft: zo noemen de kern en de bediening dezelfde grootste Wi
      const lang = ts + armstelKeuze(ob.armstellen![armstel], w).lagen * t + 2 * p + ZWENK.kop + KAP_SPEL;
      return { lang: (ouder.Wi - rondKarton(r6(ouder.Wi - 2 * lang), "in")) / 2, kops: r6(ts + KAP_SPEL) };
    };
    // ZO4: de middenbak eerst: haar lengte is invoer (standaard 56); haar beklede lengte m bepaalt links en rechts
    let m = 0;
    const zet = (n: string, zone: Zone, Li: number, x: (lengte: number) => number, kant: -1 | 1 | undefined, eind?: (lengte: number) => number, y = ouderNaam === DOOS ? ouder.bak.bekleed.hoogte : r6(ouder.y + ouder.bak.bekleed.hoogte)) => {
      const k = ob.knopen[n]!;
      const ins = inspring(n);
      // ZO5: Wi van een romp op de rand = Wi van de ouder, min de inspringing van ZO8. OB5, PA1: een vastgezette Wi die
      // breder is, past niet; aan een armstel moet zij er gelijk aan zijn: de armen hangen aan de wanden van de ouder
      const WiMax = ins ? r6(ouder.Wi - 2 * ins.lang) : ouder.Wi;
      const Wi = k.maten?.Wi ?? WiMax;
      if (k.koppeling.soort === "zwenk" ? Math.abs(Wi - WiMax) > 1e-9 : Wi > WiMax + 1e-9) fouten.push({ code: k.koppeling.soort === "zwenk" ? "opbouwMaatWi" : "opbouwMaat", romp: n, waarden: { maat: "Wi", waarde: Wi, max: WiMax } });
      let Hi = hiVan(k);
      // ZO5: de middenbak is standaard zo hoog als alle lagen zwenkbakken naast haar
      if (zone === "midden" && k.maten?.Hi === undefined) {
        const naast = [...(perZone.get("links") ?? []), ...(perZone.get("rechts") ?? [])].map(stapel);
        if (naast.length) Hi = r6(Math.max(...naast) - t - p);
      }
      const bak = bouwBak(Li, Wi, Hi, t, p);
      const terug = eind && kant !== undefined ? r6(Lb / 2 - kant * (eind(bak.bekleed.lengte) - ouder.x)) : 0;
      uit.set(n, { naam: n, laag: lagen.get(n)!, ouder: ouderNaam, knoop: k, koppeling: k.koppeling.soort, zone, Li, Wi, Hi, bak, x: r6(x(bak.bekleed.lengte)), y, ...(kant !== undefined ? { kant } : {}), ...(eind ? { eind: eind(bak.bekleed.lengte) } : {}), ...(terug > 0 ? { terug } : {}), ...(ins ? { inspringing: ins } : {}) });
    };
    if (midden !== undefined) {
      const k = ob.knopen[midden]!;
      const Li = k.maten?.Li ?? MIDDENBAK.Li;
      zet(midden, "midden", Li, () => ouder.x, undefined);
      m = uit.get(midden)!.bak.bekleed.lengte;
      const max = rondKarton(Lb - 2 * p - 2 * t, "in");
      if (Li < MIDDENBAK.min - 1e-9 || Li > max + 1e-9) fouten.push({ code: "opbouwMaat", romp: midden, waarden: { maat: "Li", waarde: Li, min: MIDDENBAK.min, max } });
    }
    for (const zone of ["links", "rechts"] as const) {
      const n = perZone.get(zone)?.[0];
      if (n === undefined) continue;
      const k = ob.knopen[n]!;
      const s = zone === "links" ? -1 : 1;
      // ZO2 (zonder midden, ZN1): (Lb − c) ÷ 2 − 2p − 2t; ZO3 (met midden): (Lb − m − 2c) ÷ 2 − 2p − 2t; naar beneden op 0,5
      const ruimte = midden !== undefined ? (Lb - m - 2 * ZWENK.c) / 2 : (Lb - ZWENK.c) / 2;
      // KL2: voor een losse romp geldt langs Li de pasregel van de losse bak (27.6, MS1: 1,0 per zijde, of haar eigen speling)
      const speling = k.koppeling.soort === "los" ? (k.koppeling.speling ?? pasregels(o).losseBak) : 0;
      const wand = 2 * p + 2 * t + 2 * speling;
      const helft = rondKarton(ruimte - wand, "in");
      const Li = k.maten?.Li ?? helft;
      // ZO9: links en rechts zijn apart vast te zetten: de som met het midden en de naden is niet groter dan de rand. Met
      // een middenbak (in het midden, ZO4) is dat een grens per kant. Zonder: is de andere kant ook vastgezet en korter
      // dan de helft, dan mag deze kant zoveel langer zijn
      const ander = perZone.get(zone === "links" ? "rechts" : "links")?.[0];
      const anderLi = ander !== undefined ? ob.knopen[ander]!.maten?.Li : undefined;
      const over = midden === undefined && anderLi !== undefined ? rondKarton(Lb - ZWENK.c - (anderLi + 2 * t + 2 * p) - wand, "in") : helft;
      const max = Math.max(helft, over);
      if (Li > max + 1e-9) fouten.push({ code: "opbouwMaat", romp: n, waarden: { maat: "Li", waarde: Li, max } });
      // ZN1: het buiteneind van de beklede bak gelijk met de beklede kopwand van de ouder
      // (een losse romp: haar speling daarbinnen)
      zet(n, zone, Li, (lengte) => ouder.x + s * (Lb / 2 - speling - lengte / 2), s, () => ouder.x + s * (Lb / 2 - speling));
    }
    const heel = perZone.get("heleRand") ?? [];
    // ZO8: onder een kap is de rand aan elke kopse zijde zoveel korter
    const vrij = Lb - 2 * (kap ? ts + KAP_SPEL : 0);
    heel.forEach((n, i) => {
      const k = ob.knopen[n]!;
      const korter = k.korter ?? 0;
      // ZO6: Li = Lb van de ouder − 2p − 2t − korter, naar beneden op 0,5
      const max = rondKarton(vrij - 2 * p - 2 * t, "in");
      const Li = k.maten?.Li ?? rondKarton(vrij - 2 * p - 2 * t - korter, "in");
      if (Li > max + 1e-9) fouten.push({ code: "opbouwMaat", romp: n, waarden: { maat: "Li", waarde: Li, max } });
      // ZO7: gelijk met de ouder aan de kant van het midden, korter aan de buitenkant; zonder kant: in het midden
      const kant = ouder.kant;
      // AT1: de bakjes van een trap staan dicht recht boven elkaar
      const onder = heel.slice(0, i).reduce((som, v) => som + (uit.get(v)?.bak.bekleed.hoogte ?? 0), 0);
      zet(n, "heleRand", Li, (lengte) => ouder.x - (kant ?? 0) * ((vrij - lengte) / 2), kant, kant !== undefined ? (lengte) => ouder.x + kant * (vrij / 2) - kant * (vrij - lengte) : undefined, r6(ouder.y + ouder.bak.bekleed.hoogte + onder));
    });
    // KL2 (in een cel): de bestaande module losse bak; een knoop met een cel als plaats heeft daar geen eigen maat
    for (const n of kinderen.filter((x) => zoneVan(ob.knopen[x]!) === undefined)) fouten.push({ code: "opbouwPlaats", romp: n, waarden: {} });
    for (const n of opRand) if (uit.has(n)) plaats(n);
  };
  plaats(DOOS);
  const volgorde = [DOOS, ...bakNamen(ob)];
  return { rompen: volgorde.flatMap((n) => (uit.has(n) ? [uit.get(n)!] : [])), fouten };
}

/** ZN1, OB5: de eigen Li, Wi en Hi van een romp die niet de doos is; een romp die er niet is: undefined. MO5: de romp onder de doos heeft wanden C tot de voorrand. */
export function rompMaat(o: Ontwerp, romp: string): { Li: number; Wi: number; Hi: number; wandenDoor?: true } | undefined {
  if (romp === DOOS) return undefined;
  const r = rompMaten(o).rompen.find((x) => x.naam === romp);
  return r ? { Li: r.Li, Wi: r.Wi, Hi: r.Hi, ...(romp === opbouwVan(o).onder ? { wandenDoor: true as const } : {}) } : undefined;
}
