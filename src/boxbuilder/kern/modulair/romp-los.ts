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
import type { RompDeel } from "./module/gedeeld";
import { BASIS } from "./basis";
import { STANDAARD_MODULAIR } from "./boom";
import { isZwenkbak, rompRuimte, torenBak, zwenkBak } from "./rompen";

/** TO1, RP2: is dit ontwerp een modulaire doos met de rompen in lagen (de basis toren; niet de Bakkentoren van vóór 0.9.6, G22)? */
export function inLagen(o: Ontwerp): boolean {
  return o.template === "modulair" && BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "lagen";
}

/** RP5: de binnenmaten (karton) van een romp: de torenbak (TO1), de zwenkbak (ZN1) of Li, Wi en Hi van de invoer (LO1; de doos van de zwenkniveaus). */
export function rompMaten(o: Ontwerp, romp: string): { Li: number; Wi: number; Hi: number } {
  if (BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "lagen") return torenBak(o);
  if (isZwenkbak(o, romp)) return zwenkBak(o);
  return { Li: waarde(o, "Li"), Wi: waarde(o, "Wi"), Hi: waarde(o, "Hi") };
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
  const eigen = (id: string): string | undefined => (id.startsWith(vlakVoor) ? id.slice(vlakVoor.length) : undefined);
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
    modulair: { basis: "bak", deksel: false, ruimte: structuredClone(rompRuimte(o, romp)), losVan: romp },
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
    const ontwerp = losseRomp(o, d.romp, d.voor, o.naam);
    return { ...d, ontwerp, r: berekenTemplate(ontwerp) };
  });
  GEHEUGEN.set(r, uit);
  return uit;
}
