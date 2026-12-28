// H27, 27.31 RP1, RP5, RP6 en TO1 (V514–V521; bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): meer
// rompen. Een modulair ontwerp heeft één of meer rompen (een romp = een deel van de doos met een eigen ruimte, MA4). De
// eerste romp is `modulair.ruimte`, zoals altijd; de andere staan in het optionele veld `modulair.rompen`, onder hun
// naam. Het pad van een cel in een andere romp is de naam, een tilde en het gewone pad (`laag2~0.0.0`).
//
// Zo werkt de kern ermee: elke functie van de kern (cellen, kaders, gereedschap, bediening) ziet ÉÉN romp, als een
// gewoon ontwerp met één ruimte (`rompOntwerp`: de ruimte van die romp op de plaats van `modulair.ruimte`, zonder de
// andere rompen). Dit bestand verdeelt een pad over de rompen (`inRomp`), zet de uitkomst terug (`metRompRuimte`) en
// loopt alle rompen af (`alleRompen`). Een ontwerp zonder `modulair.rompen` bij een basis met één romp komt hier niet:
// het loopt door precies dezelfde code als vóór 0.9.6 (G22). Zuivere functies, geen DOM.
import { rondKarton } from "../afronden";
import { bouwBak } from "../bouwstenen/bak";
import { P, standaardInstellingen, waarde, type Ontwerp, type Parameter } from "../ontwerp";
import { BAKKENTOREN_INVOER, helftVan, torenMaten, type Helft } from "../templates/bakkentoren";
import { BASIS } from "./basis";
import { legeRuimte, rompPad, splitsRompPad, STANDAARD_MODULAIR, ZWENK, type Kant, type Modulair, type Romp, type Ruimte } from "./boom";

/** RP1: heeft de basis van dit ontwerp meer dan één romp (toren; later zwenk en ladetoren)? */
export const meerRompen = (o: Pick<Ontwerp, "modulair">): boolean => BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen !== "een";

/**
 * TO1, H17.2: een ontwerp met de basis toren met elke invoer die de formules van H17.3 nodig hebben: wat ontbreekt
 * (een bestand zonder Ab, Db of n), krijgt de standaard van de Bakkentoren (Ab = Db = 117, n = 5). Heeft het alles: het
 * object zelf.
 */
export function metTorenInvoer(o: Ontwerp): Ontwerp {
  const mist = (["Ab", "Db", "n"] as const).filter((k) => o.parameters[k] === undefined);
  if (mist.length === 0) return o;
  const par = (waarde: number): Parameter => ({ waarde, bron: "template", status: "vastgezet" });
  return { ...o, parameters: { ...o.parameters, ...Object.fromEntries(mist.map((k) => [k, par(BAKKENTOREN_INVOER[k])])) } };
}

/**
 * TO1 (V516), MR16: de binnenmaten van het karton van een torenbak: Li = de lengte van A, Wi = de breedte van A, Hi = de
 * hoogte van B − t. De bak is de bouwsteen bak van H17.3 (Li = Ab − 2t − 2p, Hi = hb − t − p); alle bakken van een toren
 * zijn gelijk. De netto ruimte is daarna Li − 2p × Wi − 2p, Hr = Hi − p (MR1, zoals elke doos).
 */
export function torenBak(o: Ontwerp): { Li: number; Wi: number; Hi: number } {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const { Ab, Db, hb } = torenMaten(metTorenInvoer(o));
  const bak = bouwBak(Ab - 2 * t - 2 * P, Db - 2 * t - 2 * P, hb - t - P, t, P);
  return { Li: bak.A.lengte, Wi: bak.A.breedte, Hi: bak.B.breedte - t };
}

/** RP1, LO1 (0.9.6): de naam van de rechter romp van de ladetoren in het veld `rompen`. */
export const ROMP_RECHTS = "rompRechts";

/** RP1, ZN1 (0.9.6): de namen van de twee zwenkbakken in het veld `rompen`. */
export const ZWENK_LINKS = "zwenkLinks";
export const ZWENK_RECHTS = "zwenkRechts";

/** ZN1: is deze romp een zwenkbak van dit ontwerp (de basis zwenk, niet de doos)? */
export const isZwenkbak = (o: Pick<Ontwerp, "modulair">, naam: string): boolean => BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "zwenk" && naam !== eersteRomp(o);

/**
 * ZN1 (V525), H11.1: de binnenmaten van het karton van een zwenkbak, uit de invoer van de doos (Li, Wi, Hi): de bakken
 * zijn samen zo lang en precies zo breed als de doos. Li = (de beklede lengte van de doos − c) ÷ 2 − 2p − 2t, naar
 * beneden op 0,5 (H1.1: de bakken passen óp de doos); Wi = Wi van de doos; Hi = hb − t (hb is het karton van de wand B).
 * `o` is het hele ontwerp (niet het ontwerp gezien vanuit een zwenkbak).
 */
export function zwenkBak(o: Ontwerp): { Li: number; Wi: number; Hi: number } {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const doos = bouwBak(waarde(o, "Li"), waarde(o, "Wi"), waarde(o, "Hi"), t, P);
  const hb = o.modulair?.zwenk?.hb ?? ZWENK.hb;
  return { Li: rondKarton((doos.bekleed.lengte - ZWENK.c) / 2 - 2 * P - 2 * t, "in"), Wi: waarde(o, "Wi"), Hi: hb - t };
}

/** RP1: de naam van de eerste romp (`modulair.ruimte`): het segment uit de tabel BASIS ("bak"; bij de toren "laag1"). */
export const eersteRomp = (o: Pick<Ontwerp, "modulair">): string => BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].segment;

/**
 * RP1 (V515): de namen van de rompen van een ontwerp, de eerste eerst. Bak, scharnier en magneet: één romp ("bak").
 * Toren (TO1): elke bak is een romp: laag1 (de eerste) … laagN, met N het aantal lagen van H17.3 (2 … 12, K3).
 * Ladetoren (LO1): de linker romp ("bak", `modulair.ruimte`) en `rompRechts`. Zwenkniveaus (ZN1): de doos ("bak") en de
 * bakken `zwenkLinks` en `zwenkRechts`.
 */
export function rompNamen(o: Ontwerp): string[] {
  const regel = BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis];
  if (regel.rompen === "een") return [regel.segment];
  // LO1 (0.9.6): de ladetoren: de linker romp (`modulair.ruimte`, het segment "bak") en de rechter
  if (regel.rompen === "twee") return [regel.segment, ROMP_RECHTS];
  // ZN1 (0.9.6): de zwenkniveaus: de doos (`modulair.ruimte`, het segment "bak") en de twee bakken erop
  if (regel.rompen === "zwenk") return [regel.segment, ZWENK_LINKS, ZWENK_RECHTS];
  const n = torenMaten(metTorenInvoer(o)).n;
  return Array.from({ length: n }, (_, i) => `laag${i + 1}`);
}

/** TO1: het nummer van de laag van een romp van de toren ("laag3" → 3); geen laag: undefined. */
export function laagVan(naam: string): number | undefined {
  const m = /^laag(\d+)$/.exec(naam);
  return m ? Number(m[1]) : undefined;
}

/** RP1: de ruimte van een romp; een romp die in het veld ontbreekt, is een lege ruimte met één vak. */
export function rompRuimte(o: Pick<Ontwerp, "modulair">, naam: string): Ruimte {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  return naam === eersteRomp(o) ? m.ruimte : (m.rompen?.[naam]?.ruimte ?? legeRuimte());
}

/** RP1: is deze ruimte leeg (één vak, niets erin)? Zo'n romp heeft geen regel in het veld `rompen`. */
export function ruimteLeeg(r: Ruimte): boolean {
  const rijen = r.vakindeling.rijen;
  const eenVak = rijen.length === 1 && rijen[0]!.vakken.length === 1 && Object.keys(rijen[0]!.vakken[0]!).every((k) => k === "aandeel");
  return eenVak && Object.keys(r.inhoud).length === 0 && !r.losseWanden?.length;
}

/**
 * RP1, V844 (0.9.7, stap C3): de ruimte van een romp zonder regel in `rompen`: leeg, en haar ene vak in de standaard (richting
 * lengte, doorlopend, geen vaste maat). Alleen dan valt de regel weg; `ruimteLeeg` kijkt alleen of er inhoud of een schot is.
 */
export function ruimteStandaard(r: Ruimte): boolean {
  const v = r.vakindeling;
  return ruimteLeeg(r) && v.richting === "lengte" && v.methode === "doorlopend" && v.rijen[0]!.vastMm === undefined;
}

/**
 * RP1: het ontwerp gezien vanuit één romp: haar ruimte op de plaats van `modulair.ruimte`, zonder de andere rompen. De
 * functies van de kern rekenen hiermee zoals met elke doos, met paden zonder voorvoegsel. De eerste romp van een ontwerp
 * zonder het veld `rompen`: het ontwerp zelf (hetzelfde object).
 */
export function rompOntwerp(o: Ontwerp, naam: string): Ontwerp {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  if (naam === eersteRomp(o) && !m.rompen) return o;
  const { rompen: _r, ...rest } = m;
  void _r;
  // ZN1 (0.9.6): een zwenkbak heeft haar eigen maten (`zwenkBak`) op de plaats van Li, Wi en Hi, en boven haar ligt niets
  // (`deksel: false`, de tabel BASIS). `uitRompOntwerp` zet de invoer van de doos terug
  if (isZwenkbak(o, naam)) {
    const par = (w: number): Parameter => ({ waarde: w, bron: "template", status: "vastgezet" });
    const { Li, Wi, Hi } = zwenkBak(o);
    return { ...o, parameters: { ...o.parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi) }, modulair: { ...rest, deksel: false, ruimte: rompRuimte(o, naam) } };
  }
  return { ...o, modulair: { ...rest, ruimte: rompRuimte(o, naam) } };
}

/**
 * RP1, ZN1 (0.9.6): de uitkomst van een gereedschap op het ontwerp gezien vanuit een romp (`uit`), terug in het hele
 * ontwerp `o`: de ruimte komt in haar romp, de eerste romp en de andere rompen blijven zoals zij waren. Wat `rompOntwerp`
 * voor een zwenkbak zette (haar eigen Li, Wi en Hi, `deksel: false`), gaat er weer af: de invoer blijft die van de doos.
 */
export function uitRompOntwerp(o: Ontwerp, naam: string, uit: Ontwerp): Ontwerp {
  const m0 = o.modulair ?? STANDAARD_MODULAIR;
  const mu = uit.modulair ?? STANDAARD_MODULAIR;
  let basis: Ontwerp = { ...uit, modulair: { ...mu, ruimte: m0.ruimte, ...(m0.rompen ? { rompen: m0.rompen } : {}) } };
  if (isZwenkbak(o, naam)) {
    const { deksel: _d, ...zonder } = basis.modulair!;
    void _d;
    const { Li, Wi, Hi } = o.parameters;
    basis = { ...basis, parameters: { ...basis.parameters, ...(Li ? { Li } : {}), ...(Wi ? { Wi } : {}), ...(Hi ? { Hi } : {}) }, modulair: zonder };
  }
  return metRompRuimte(basis, naam, mu.ruimte);
}

/**
 * RP1: een nieuw ontwerp met een andere ruimte in de romp `naam`. Een lege romp verdwijnt uit het veld `rompen`; een
 * leeg veld verdwijnt uit het ontwerp (een romp die ontbreekt, is leeg). Het origineel blijft gelijk.
 */
export function metRompRuimte(o: Ontwerp, naam: string, ruimte: Ruimte): Ontwerp {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  if (naam === eersteRomp(o)) return { ...o, modulair: { ...m, ruimte } };
  const rompen: Record<string, Romp> = { ...(m.rompen ?? {}) };
  if (ruimteStandaard(ruimte)) delete rompen[naam];
  else rompen[naam] = { ...(rompen[naam] ?? {}), ruimte };
  const { rompen: _r, ...rest } = m;
  void _r;
  // de namen in de volgorde van de rompen (laag2, laag3 …), zodat hetzelfde ontwerp altijd hetzelfde bestand geeft
  const namen = rompNamen(o);
  const volgorde = Object.keys(rompen).sort((a, b) => (namen.indexOf(a) < 0 ? Infinity : namen.indexOf(a)) - (namen.indexOf(b) < 0 ? Infinity : namen.indexOf(b)));
  return { ...o, modulair: volgorde.length ? { ...rest, rompen: Object.fromEntries(volgorde.map((k) => [k, rompen[k]!])) } : rest };
}

export interface InRomp {
  /** De naam van de romp ("laag2"; de eerste: het segment van de basis). */
  romp: string;
  /** Is dit de eerste romp (`modulair.ruimte`)? */
  eerste: boolean;
  /** Het ontwerp gezien vanuit die romp (`rompOntwerp`). */
  ontwerp: Ontwerp;
  /** Het pad binnen de romp, zonder voorvoegsel ("" = de ruimte van de romp). */
  pad: string;
}

/**
 * RP1: een pad verdeeld over de rompen: de romp, het ontwerp gezien vanuit die romp en het pad daarbinnen. Een pad zonder
 * naam: de eerste romp. Een naam die geen romp van dit ontwerp is (een laag boven n, een naam van een andere basis):
 * undefined.
 */
export function inRomp(o: Ontwerp, pad: string): InRomp | undefined {
  const s = splitsRompPad(pad);
  const eerste = eersteRomp(o);
  const romp = s.romp ?? eerste;
  if (s.romp !== undefined && !rompNamen(o).includes(romp)) return undefined;
  return { romp, eerste: romp === eerste, ontwerp: rompOntwerp(o, romp), pad: s.pad };
}

/** RP1: het pad in het hele ontwerp van een pad binnen een romp: de eerste romp zonder voorvoegsel, de andere met hun naam. */
export const padInRomp = (o: Pick<Ontwerp, "modulair">, romp: string, pad: string): string => rompPad(romp === eersteRomp(o) ? undefined : romp, pad);

/** RP1: alle rompen van een ontwerp, de eerste eerst: de naam, het voorvoegsel van haar paden en het ontwerp vanuit de romp. */
export function alleRompen(o: Ontwerp): { romp: string; eerste: boolean; voor: string; ontwerp: Ontwerp }[] {
  const eerste = eersteRomp(o);
  return rompNamen(o).map((romp) => ({ romp, eerste: romp === eerste, voor: padInRomp(o, romp, ""), ontwerp: rompOntwerp(o, romp) }));
}

/**
 * RP1, RP6: de namen in het veld `rompen` die geen romp van dit ontwerp zijn (een laag boven n na minder lagen, een naam
 * van een andere basis). Zij blijven bewaard (zoals een vak dat verdween, MA4) en de app meldt ze (`romp-zonder-plaats`).
 */
export function rompenZonderPlaats(o: Ontwerp): string[] {
  const namen = rompNamen(o);
  return Object.keys(o.modulair?.rompen ?? {}).filter((k) => !namen.includes(k) && !ruimteLeeg(o.modulair!.rompen![k]!.ruimte));
}

/** RP6: de andere rompen (niet de eerste) die inhoud hebben, ook die zonder plaats. */
export function rompenMetInhoud(o: Ontwerp): string[] {
  return Object.entries(o.modulair?.rompen ?? {})
    .filter(([, r]) => !ruimteLeeg(r.ruimte))
    .map(([k]) => k);
}

/** JSON met de velden van elk object op naam gesorteerd: dezelfde gegevens geven dezelfde tekst, in welke volgorde zij ook gezet zijn. */
function vasteTekst(x: unknown): string {
  return JSON.stringify(x, (_k, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : v));
}

export interface RompSoort {
  /** De namen van de rompen van deze soort, in de volgorde van de rompen. */
  rompen: string[];
  /** RP5: heeft deze soort een eigen inhoud (iets anders dan een lege ruimte met één vak)? */
  eigen: boolean;
}

/**
 * RP5 (V520; MR21, N35): rompen met dezelfde maten en dezelfde inhoud zijn één soort: zij worden één keer gebouwd, met
 * "× n" (zoals de bakken van de Bakkentoren). Een romp met een eigen inhoud of een eigen opening is een eigen soort. De
 * soorten in de volgorde van hun eerste romp. `gelijk` (TO2 c): rompen op een plaats waar iets anders geldt (een bak in
 * de andere helft staat in de andere hoek) zijn alleen gelijk als hun inhoud leeg is, of als `plaats` hetzelfde geeft.
 */
export function rompSoorten(o: Ontwerp): RompSoort[] {
  const uit: (RompSoort & { sleutel: string })[] = [];
  for (const { romp, ontwerp } of alleRompen(o)) {
    const ruimte = ontwerp.modulair?.ruimte ?? STANDAARD_MODULAIR.ruimte;
    const eigen = !ruimteLeeg(ruimte);
    // de maten van de rompen van een toren zijn gelijk (TO1); de inhoud beslist. Een eigen inhoud in een andere helft
    // is een andere soort (de wanden van de toren staan er aan de andere kant: de dichte wanden, de steunen)
    // RP5 (herstel na de controle): de inhoud vergelijken zonder de volgorde van de velden: dezelfde inhoud langs een
    // andere weg gebouwd (of uit een bestand gelezen) is dezelfde soort
    // ZN1, RP5 (0.9.6): de doos van de zwenkniveaus en een zwenkbak hebben andere maten: nooit dezelfde soort
    const maat = isZwenkbak(o, romp) ? "zwenkbak|" : "";
    const sleutel = `${maat}${eigen ? `${vasteTekst(ruimte)}|${rompHelft(o, romp) ?? ""}` : ""}`;
    const soort = uit.find((x) => x.sleutel === sleutel);
    if (soort) soort.rompen.push(romp);
    else uit.push({ rompen: [romp], eigen, sleutel });
  }
  return uit.map(({ rompen, eigen }) => ({ rompen, eigen }));
}

/** BT1, BT3 (H17): de helft van een romp van de toren (A: de vaste helft; B draait); een andere basis: undefined. */
export function rompHelft(o: Ontwerp, romp: string): Helft | undefined {
  if (BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen !== "lagen") return undefined;
  const i = laagVan(romp);
  return i === undefined ? undefined : helftVan(o, i);
}

const TEGENOVER: Record<Kant, Kant> = { voor: "achter", achter: "voor", links: "rechts", rechts: "links" };

/**
 * RP2, TO2 (b), BT1: de dichte wanden van een romp: een wand waar geen lade, deurtje of vrij gat in mag. Bak, scharnier en
 * magneet: geen (de tabel). Toren: een bak in helft A staat in de hoek rechts achter, tegen de achterwand en de
 * rechterwand van de toren (de tabel); een bak in helft B staat in de hoek links voor: de wanden ertegenover. De kanten
 * zijn die van het ontwerp (bij de scharnierhoek voor spiegelt de toren, met de kanten van de modules mee, TO1).
 */
export function dichteWandenVan(o: Ontwerp, romp: string): Kant[] {
  const wanden = BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].dichteWanden;
  return rompHelft(o, romp) === "B" ? wanden.map((k) => TEGENOVER[k]) : [...wanden];
}

/**
 * RP2, ZN1 (V567, voorlopig): de wanden van een romp aan de naad (de tabel BASIS, `naadWanden`): de andere zwenkbak staat
 * er dicht 1,6 voor. Dicht voor een lade, een deurtje en een schuifdeksel; een vrij gat mag. Een andere romp of basis: geen.
 */
export function naadWandenVan(o: Pick<Ontwerp, "modulair">, romp: string): Kant[] {
  return [...(BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].naadWanden?.[romp] ?? [])];
}
