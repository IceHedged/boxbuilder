// H27.31, RP5 (V520; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): een romp met eigen inhoud als een LOSSE doos.
// De handleiding bouwt zo'n romp op de werkbank als een gewone modulaire doos (basis bak, zonder deksel) en zet hem
// daarna in het geheel (de bak in de helft van de toren). Dit bestand maakt van één romp dat losse ontwerp: dezelfde
// maten, dezelfde ruimte, het papier van haar vlakken. De motor rekent het uit zoals elke doos met één romp; de test
// tests/h27-096-handleiding.test.ts bewijst dat het karton en de blokken gelijk zijn aan de romp in het geheel.
//
// DE ALGEMENE LAAG VOOR MEER ROMPEN (RP5, V585). Een template met meer rompen zet in haar plan `modulair.rompDelen`
// (type `RompDeel`, module/gedeeld.ts): per soort romp met eigen inhoud de id van haar onderdeel in het bouwplan, haar
// voorvoegsel, haar naam en welke onderdelen en samenvoegingen van het geheel in haar horen. Meer is niet nodig:
//   - `losseRompen(o, r)` (dit bestand) rekent per soort de losse doos uit (één keer per resultaat);
//   - `handleidingStappen` (kern/handleiding.ts) zet haar stappen op de plaats van haar onderdeel, met de romp in de kop;
//   - `maakBeeldmodel` (kern/instructie/stappen.ts → rompen.ts) doet hetzelfde met de beelden en hernoemt codes en vellen;
//   - `beeldproef` (kern/instructie/proef.ts) controleert het geheel en elke losse doos met dezelfde controles.
// Zuivere functies, geen DOM.
import { waarde, type Ontwerp, type Parameter } from "../ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../templates";
import type { Blok3D, Scharnier } from "../ruimte";
import { verplaats } from "../instructie/geometrie";
import type { RompDeel } from "./module/gedeeld";
import { lussenOnderPlat, lussenPlat } from "./lus";
import { herzien } from "../herzien";
import { BASIS } from "./basis";
import { STANDAARD_MODULAIR, type Ruimte } from "./boom";
import { vormVanOntwerp } from "../contract/vormen";
import { regelsVanOntwerp } from "../contract/vormen-regels";
import { rompRuimte } from "./rompen";

/** TO1, RP2: is dit ontwerp een modulaire doos met de rompen in lagen (de basis toren; niet de Bakkentoren van vóór 0.9.6, G22)? */
export function inLagen(o: Ontwerp): boolean {
  return o.template === "modulair" && BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "lagen";
}

/**
 * HZ1 (0.9.7, stap C2; V772): is de handleiding die van twee helften met de bakken in lagen: de basis toren, en de
 * Bakkentoren (ook D5) zodra zij in de lijst HERZIEN staat? Zij krijgt dan dezelfde recepten: het vel op DD met de lijmkant
 * op het karton (V620, V622), de lus vastlijmen met de helften open (V591), "Zet de schotten in de bak" (V588), het
 * deksel naast de open toren (V589) en de peillijn op de onderkant van een bak (V591). Alleen beelden en zinnen.
 */
export function inHelften(o: Ontwerp): boolean {
  return inLagen(o) || (o.template === "bakkentoren" && herzien(o));
}

/**
 * H27.31, TO1 (0.9.6, stap E; V595): de dichte basis toren: het slappe lusje van een lade ligt dan naar binnen gevouwen,
 * achter de helften. In het beeld schuift het zijn eigen lengte naar binnen, terug langs de weg van de lade (anders
 * steekt het door het karton heen).
 * 27.33, HZ4 (0.9.7, stap C1; V659, antwoord 8a): de lus van een losse bak schoof hier haar eigen lengte naar beneden
 * (verbergen); zij ligt nu omgevouwen op de rand, zoals in elke doos: `doosDicht`.
 */
export function torenDicht(o: Ontwerp, r: Pick<TemplateResultaat, "lades">, blokken: Blok3D[]): Blok3D[] {
  if (!inLagen(o)) return blokken;
  return blokken.map((b) => {
    const lade = b.code === "lusje" ? (r.lades ?? []).find((l) => b.id === `lusje-${l.id}`) : undefined;
    if (!lade) return b;
    const maat = Math.max(...lade.richting.map((v, i) => Math.abs(v) * (b.max[i]! - b.min[i]!)));
    // (1 mm verder dan het front: niets van de lus ligt in het vlak van het front)
    return verplaats([b], lade.richting.map((v) => -v * (maat + 1)) as [number, number, number])[0]!;
  });
}

/**
 * 27.33, HZ4 (MR20; V659, antwoord 8a): de blokken van een dichte doos zoals de handleiding haar toont: elke lus van
 * band plat over de rand van haar bak (`lussenPlat`), in elke modulaire doos en ook in de basis toren; bij de toren
 * daarna de lusjes van de lades naar binnen (`torenDicht`). `alle`: waar de wand van een lus te vinden is als zij niet
 * in `blokken` staat. Een doos zonder lussen en zonder lagen: dezelfde lijst (G22).
 * MR20, B6 (bouwplan 0.8.6; V683): de lussen liggen alleen plat als iets de doos sluit: een klep (een scharnier) of een
 * deksel. In een bak zonder klep en zonder deksel staan zij, zoals in de 3D-weergave (`zetLussen`).
 * O-097-9 (0.9.7, stap C2; V812): ook dan ligt een lus plat zodra er iets op haar bak ligt (de bak van een hoger
 * niveau, een dekseltje): `lussenOnderPlat`.
 */
export function doosDicht(o: Ontwerp, r: Pick<TemplateResultaat, "lades" | "scharnieren" | "blokken" | "modulair">, blokken: Blok3D[], alle: readonly Blok3D[] = blokken): Blok3D[] {
  const sluit = (r.scharnieren?.length ?? 0) > 0 || r.blokken.some((b) => b.groep === "deksel");
  return torenDicht(o, r, sluit ? lussenPlat(blokken, alle) : lussenOnderPlat(blokken, bakBlokken(r), alle));
}

/** O-097-9 (V812): per losse bak (elk exemplaar) de ids van haar blokken. */
export function bakBlokken(r: Pick<TemplateResultaat, "modulair">): string[][] {
  return (r.modulair?.bakken ?? []).flatMap((b) => b.exemplaren.map((e) => e.blokken));
}

/** RP5: de binnenmaten (karton) van een romp: de torenbak (TO1), de zwenkbak (ZN1) of Li, Wi en Hi van de invoer (LO1; de doos van de zwenkniveaus). */
export function rompMaten(o: Ontwerp, romp: string): { Li: number; Wi: number; Hi: number } {
  return vormVanOntwerp(o).bakMaat?.(o) ?? vormVanOntwerp(o).eigenMaat?.(o, romp) ?? { Li: waarde(o, "Li"), Wi: waarde(o, "Wi"), Hi: waarde(o, "Hi") };
}

/**
 * RP5 (V520, V585): de romp `romp` van een doos met meer rompen als een losse modulaire doos: basis bak, zonder deksel,
 * met Li, Wi en Hi van de romp en haar ruimte. `vlakVoor` is het voorvoegsel van haar bekledingsvlakken in het geheel
 * ("laag1~"): het papier van die vlakken geldt voor dezelfde vlakken van de losse doos. Wat bij het geheel hoort (de
 * sluiting, de voetjes, de vulling van het deksel, de klepstop en de acrylspiegel van de basis), gaat niet mee.
 */
export function losseRomp(o: Ontwerp, romp: string, vlakVoor: string, naam: string): Ontwerp {
  const par = (w: number): Parameter => ({ waarde: w, bron: "template", status: "vastgezet" });
  const { Li, Wi, Hi } = rompMaten(o, romp);
  const { sluiting: _s, modulair: _m, bron: _b, lusjes: _l, bakkenApart: _a, tegenkasjeren, looprichting: _lr, wijzigingslog: _w, onderdelen: _o, nagemeten: _n, ...rest } = o;
  void [_s, _m, _b, _l, _a, _lr, _w, _o, _n];
  // (LO1: de linker romp van de ladetoren heeft geen voorvoegsel: de vlakken van het middendeel en van de andere romp niet;
  // ZN2, V602: het vlak van de armen van de zwenkniveaus hoort ook bij geen romp)
  const vanAnder = (id: string) => vlakVoor === "" && (id.includes("~") || /^(midden\.|scharnier|arm\.)/.test(id));
  const eigen = (id: string): string | undefined => (id.startsWith(vlakVoor) && !vanAnder(id) ? id.slice(vlakVoor.length) : undefined);
  const bekleding = (o.bekleding ?? []).flatMap((b) => {
    const vlak = eigen(b.vlakken);
    return vlak === undefined ? [] : [{ ...b, vlakken: vlak }];
  });
  const kraft = (tegenkasjeren ?? []).flatMap((v) => eigen(v) ?? []);
  const segment = o.segmenten?.[romp];
  return {
    ...rest,
    naam,
    template: "modulair",
    parameters: { Li: par(Li), Wi: par(Wi), Hi: par(Hi) },
    bekleding,
    ...(kraft.length ? { tegenkasjeren: kraft } : {}),
    segmenten: segment ? { bak: segment } : {},
    // (geen structuredClone: de export geeft het reactieve ontwerp van de app, een proxy; 0.9.6, stap F)
    modulair: { basis: "bak", deksel: false, ruimte: JSON.parse(JSON.stringify(rompRuimte(o, romp))) as Ruimte, losVan: romp, losUit: (o.modulair ?? STANDAARD_MODULAIR).basis },
  };
}

/** RP5 (V585): een soort romp met eigen inhoud, met haar losse doos (het ontwerp en het resultaat van de motor). */
export interface LosseRomp extends RompDeel {
  ontwerp: Ontwerp;
  r: TemplateResultaat;
}

const GEHEUGEN = new WeakMap<TemplateResultaat, LosseRomp[]>();
const GEEN: LosseRomp[] = [];

/**
 * RP5 (V585): de rompen van `r.modulair.rompDelen` als losse dozen, in de volgorde van het plan. Leeg voor elke doos met
 * één romp en voor een doos met meer rompen zonder eigen inhoud (G22: elke oude handleiding blijft zoals zij was). Eén
 * keer per resultaat uitgerekend (de handleiding, het beeldmodel, de beeldproef en de PDF vragen er alle om).
 */
export function losseRompen(o: Ontwerp, r: TemplateResultaat): LosseRomp[] {
  const delen = r.modulair?.rompDelen;
  if (!delen?.length) return GEEN;
  const al = GEHEUGEN.get(r);
  if (al) return al;
  const uit = delen.map((d): LosseRomp => {
    const kaal = losseRomp(o, d.romp, d.voor, o.naam);
    // 27.35, MO2, MO3 (0.9.12): de vorm bouwt haar romp soms met iets erbij (het handvatschot, de klepstop): dan de losse doos ook
    const { ontwerp, r: los } = regelsVanOntwerp(o).losseDoos?.(o, d.romp, kaal, berekenTemplate) ?? { ontwerp: kaal, r: berekenTemplate(kaal) };
    // LO1, V597: wat alleen het geheel van een vlak weet (de hoek met het scharnier onder het papier)
    const bekleding = d.vlakExtra ? los.bekleding.map((v) => (d.vlakExtra![v.id] ? { ...v, extra: { ...(v.extra ?? {}), ...d.vlakExtra![v.id] } } : v)) : los.bekleding;
    // V633 (O-096-61): een klep die in het geheel tot de wand opengaat (`metKlepTegenWand`), doet dat ook in de losse doos
    const hoek = new Map((r.scharnieren ?? []).filter((s) => s.module).map((s) => [s.id, Math.abs(s.hoek)]));
    const anders = (s: Scharnier) => s.module && hoek.has(d.voor + s.id) && Math.abs(hoek.get(d.voor + s.id)! - Math.abs(s.hoek)) > 1e-9;
    const scharnieren = los.scharnieren?.some(anders) ? los.scharnieren.map((s) => (anders(s) ? { ...s, hoek: Math.sign(s.hoek || 1) * hoek.get(d.voor + s.id)! } : s)) : undefined;
    return { ...d, ontwerp, r: d.vlakExtra || scharnieren ? { ...los, bekleding, ...(scharnieren ? { scharnieren } : {}) } : los };
  });
  GEHEUGEN.set(r, uit);
  return uit;
}

/** 6.3: hoort blok `id` bij de bak van laag `i`? (L2B1; TO1, RP1 (0.9.6): een bak met inhoud heet `laag2~…`) */
export const vanLaag = (i: number, id: string): boolean => new RegExp(`^(L${i}(?!\\d)|laag${i}~)`).test(id);
