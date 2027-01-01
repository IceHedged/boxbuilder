// H27, 27.31 ZN1–ZN4 (RP2; V528, V567, V568, V575, V584, V630): wat bij de zwenkniveaus niet mag (de weigeringen) en de
// melding van een losse bak onder een open zwenkbak. Verplaatst uit regels.ts (0.9.12, fase B). Zuivere functies, geen DOM.
// 27.35, PA1, PA2, KL1, KL2 (0.9.12): met een eigen opbouw gelden de regels per romp en per kant: een open zwenkbak ligt
// alleen over de kant van de doos waar zij hangt (naast een vaste middenbak, of tegenover een losse romp), elk armstel
// heeft zijn eigen lengte, hoogte en splitpen, en de fouten van de boom en van de zones (controles.ts, `pas`) tellen mee.
import { waarde, type Ontwerp } from "../../kern/ontwerp";
import { alleRuimtes, ladeIn, STANDAARD_MODULAIR, ZWENK, ZWENK_SPLITPEN, type Kant } from "../../kern/modulair/boom";
import { alleRuimteMaten, buitenwanden, doosMaten, schuifKant } from "../../kern/modulair/cellen";
import { alleRompen, dichteWandenVan, isZwenkbak, naadWandenVan, padInRomp, ruimteLeeg } from "../../kern/modulair/rompen";
import { isZwenk, r6, zwenkKleinsteLengte, zwenkMaten } from "./armstel";
import { doosVoor, kleinsteBak, kleinsteDoos, metLengte, openZijden, pas, plaatsFout, zwenkStellen, type Pascode } from "./controles";
import { inVrijDeel, moduleFouten, rompBeweegt, type Modulefout } from "./modules";
import { heeftOpbouw, onderKap, opbouwVan } from "./opbouw";
import { onderKapFouten, type OnderKapFout } from "./onder-kap";
import { kapFouten, type Kapcode } from "./schaal";
import { ARMSTEL, DOOS, randOpTafel, rompMaten, type RompMaat } from "./zones";

/** ZN1, ZN2: een fout van de zwenkniveaus: de code (i18n `weiger.<code>.reden` en `.remedie`), het pad van de cel en de waarden. */
export interface Zwenkfout {
  code: "zwenkArmWand" | "zwenkLengte" | "zwenkHoogte" | "zwenkHoog" | "zwenkNaadWand" | "zwenkKlepNaad" | "zwenkRand" | "zwenkFrontplaat" | "zwenkSplitpen" | "zwenkKlepWand" | "zwenkDeurBoven" | "zwenkKnop" | "zwenkDeurKnop" | "opbouwArmstelMaat" | "opbouwBuurWand" | "kapWand" | "armstelPlaats" | "armstelPlaatsVast" | "armstelBakKort" | Pascode | Kapcode | OnderKapFout["code"] | Modulefout["code"];
  pad: string;
  /** 27.35 (0.9.12): met een eigen opbouw: de romp waar de fout over gaat (een fout van de boom, een zone of een armstel). */
  romp?: string;
  waarden: Record<string, number | string>;
}

/**
 * ZN1 (0.9.6, stap D; V584, voorlopig): de grootste hoogte hb van een zwenkbak: de lengte van de bak (karton, Li + 2t).
 * De Zwenkdoos: 117 + 4 = 121.
 */
export function zwenkHoogsteBak(o: Ontwerp): number {
  return r6(zwenkMaten(o).bak.karton.lengte);
}

/** De sleutel van een fout: dezelfde fout op dezelfde plaats (bij `zwenkHoogte`: de bak of de doos; bij `opbouwArmstelMaat`: de lagen of de breedte). */
export const zwenkfoutSleutel = (f: Zwenkfout): string => `${f.code}|${f.pad}|${f.waarden.deel ?? (f.code === "opbouwArmstelMaat" ? f.waarden.maat! : "")}${f.romp !== undefined ? `|${f.romp}` : ""}`;

/**
 * 27.35, AK5, AK6 (0.9.12): de kanten van de doos waar een open zwenkbak over haar binnenruimte ligt, met hoe ver (de
 * rust − de beklede kopwand). De standaard (27.31): links en rechts, met `over`. Met een eigen opbouw: alleen de kanten
 * waar een romp aan een armstel hangt; onder een vaste of een losse romp ligt geen open bak. ZO6: zo ook bij een romp die
 * zelf op de rand staat en een zwenkbak draagt: de bak van de volgende laag rust open op haar rand.
 */
function overPerKant(o: Ontwerp, romp: string, ts: number, over: number, rond: (x: number) => number): Partial<Record<Kant, number>> {
  if (!heeftOpbouw(o)) return romp === DOOS ? { links: over, rechts: over } : {};
  return Object.fromEntries(Object.entries(openZijden(o, romp)).map(([kant, rust]) => [kant, rond(rust - ts)]));
}

/** ZO6: staan twee rompen (deels) op dezelfde hoogte? Twee rompen op dezelfde rand altijd; op een andere laag naast de middenbak ook. */
const opHoogte = (a: RompMaat, b: RompMaat): boolean => a.y < b.y + b.bak.bekleed.hoogte - 1e-9 && b.y < a.y + a.bak.bekleed.hoogte - 1e-9;

/** 27.35, ZO3 (0.9.12): de ruimte tussen een romp en de romp die op dezelfde hoogte aan deze kant naast haar staat. */
function naadBij(o: Ontwerp, romp: string, kant: Kant): number {
  const alle = rompMaten(o).rompen;
  const zelf = alle.find((x) => x.naam === romp);
  const s = kant === "links" ? -1 : 1;
  const tussen = alle.filter((b) => zelf && b.naam !== romp && opHoogte(b, zelf) && b.zone !== undefined && (b.x - zelf.x) * s > 0).map((b) => Math.abs(b.x - zelf!.x) - (b.bak.bekleed.lengte + zelf!.bak.bekleed.lengte) / 2);
  return tussen.length ? r6(Math.max(0, Math.min(...tussen))) : 0;
}

/**
 * 27.35, KL1, KL2, BN1 (0.9.12): staat aan deze kant van de romp een buur die niet opzij gaat? Alleen tussen twee rompen
 * zonder armen (vast of los): een romp aan een armstel zwenkt zelf weg, of haar buur doet dat (7.9, `naadWanden`).
 */
function buurStaatStil(o: Ontwerp, romp: string, kant: Kant): boolean {
  if (!heeftOpbouw(o) || (kant !== "links" && kant !== "rechts")) return false;
  const alle = rompMaten(o).rompen;
  const zelf = alle.find((x) => x.naam === romp);
  // (BN2: een romp op een zwenkbak gaat met haar mee)
  if (!zelf?.ouder || zelf.zone === undefined || rompBeweegt(o, romp)) return false;
  const s = kant === "links" ? -1 : 1;
  const buren = alle.filter((b) => b.naam !== romp && opHoogte(b, zelf) && b.zone !== undefined && (b.x - zelf.x) * s > 0).sort((a, b) => (a.x - b.x) * s);
  return !!buren[0] && !rompBeweegt(o, buren[0].naam);
}

/**
 * ZN1, ZN4 (V630; het antwoord 6a bij STOP 2; O-096-16, O-096-37, V577 (6)): een losse bak of een inzet in een
 * vak van de DOOS tegen haar linker- of rechterwand MAG, met een melding (`zwenk-zwenkLosseBak`, geen weigering): de open
 * bak ligt (de rust − de beklede kopwand) over dat vak (2,9 in het voorbeeld), zodat de bak of de inzet er niet recht
 * omhoog uit kan (hij raakt de open zwenkbak met 1,4 tot 2). Een klep, een dekseltje, een plateau en een valse bodem
 * weigert het gereedschap daar (`zwenkRand`, V567); een bak of een inzet til je er schuin uit. Het middelste vak, een
 * zwenkbak waar niets op staat en wat in een losse bak staat: geen melding. V632 (7): ook op een lager niveau (hij moet langs dezelfde rand). Een andere basis: geen.
 * 27.35, ZO6 (0.9.12): ook in een zwenkbak die een zwenkbak draagt (`bak`).
 */
export function zwenkLosseBakken(o: Ontwerp): { pad: string; over: number; bak?: true }[] {
  if (!isZwenk(o)) return [];
  return alleRompen(o).flatMap((r) => losseBakkenIn(o, r));
}

function losseBakkenIn(o: Ontwerp, r: ReturnType<typeof alleRompen>[number]): { pad: string; over: number; bak?: true }[] {
  const md = r.ontwerp.modulair ?? STANDAARD_MODULAIR;
  if (ruimteLeeg(md.ruimte)) return [];
  const m = zwenkMaten(o);
  // de melding noemt het getal van V567 (1) op 0,1 (2,9 in het voorbeeld; exact 2,89)
  const op01 = (x: number) => Math.round(x * 10) / 10;
  const over = op01(m.rust - m.ts);
  // 27.35 (0.9.12): alleen aan een kant waar een zwenkbak hangt
  const open = overPerKant(o, r.romp, m.ts, over, op01);
  if (!Object.keys(open).length) return [];
  // de wanden van de doos die een cel raakt, op elke diepte (zoals `zwenkFouten`)
  const raakt = new Map<string, Kant[]>();
  for (const rm of alleRuimteMaten(doosMaten(r.ontwerp))) {
    const ouder = rm.pad === "" ? undefined : (raakt.get(rm.pad) ?? []);
    for (const v of rm.vakken) {
      const w = buitenwanden(v, rm.netto).map((z) => z.kant).filter((k) => !ouder || ouder.includes(k));
      for (const c of v.niveaus) raakt.set(c.pad, w);
    }
  }
  const uit: { pad: string; over: number; bak?: true }[] = [];
  // alleen de cellen aan de wanden van de doos zelf: die van haar ruimte en van de eigen ruimte van een cel (MR27)
  for (const x of alleRuimtes(md).filter((y) => y.pad === "" || !!y.cel)) {
    for (const [sleutel, niveaus] of Object.entries(x.ruimte.inhoud)) {
      niveaus.forEach((niveau, i) => {
        const binnen = `${x.pad ? `${x.pad}/` : ""}${sleutel}.${i}`;
        const soort = niveau.module?.soort;
        // V632 (7) (herstel na het nakijken): ook op een lager niveau: de bak of de inzet moet er langs dezelfde rand uit
        const ligtOver = (raakt.get(binnen) ?? []).map((k) => open[k]).find((x) => x !== undefined);
        if ((soort === "bak" || soort === "inzet") && ligtOver !== undefined) uit.push({ pad: padInRomp(o, r.romp, binnen), over: ligtOver, ...(r.romp !== DOOS ? { bak: true as const } : {}) });
      });
    }
  }
  return uit;
}

/** ZN3 (V567, voorlopig): past deze doorsnee van de splitpen in het kader (2 tot en met 8)? Geen getal: nee. */
export const splitpenPast = (doorsnee: number): boolean => Number.isFinite(doorsnee) && doorsnee >= ZWENK_SPLITPEN.min - 1e-9 && doorsnee <= ZWENK_SPLITPEN.max + 1e-9;

/**
 * ZN1, ZN2 (RP2, V528): wat bij de zwenkniveaus niet mag. (a) `zwenkArmWand`: een lade, een deurtje of een vrij gat in
 * de voorwand of de achterwand van de doos of van een bak (de tabel BASIS, `dichteWandenVan`): daar draaien de armen.
 * (b) `zwenkLengte`: de doos is te kort: het verste draaipunt van de bak blijft niet 12 van haar eind. (c) `zwenkHoogte`:
 * de bak is te laag (hb < 20 + 12 = 32) of de doos is te laag (Hi + t + p < 32). Een andere basis: geen.
 * V567 (stap C deel 3, voorlopig; nagerekend met KB5): (a) geldt ook voor een schuifdeksel dat door zo'n wand schuift
 * (het schuift door de armen). (d) `zwenkNaadWand`: een lade met een knop, een deurtje of een schuifdeksel in de wand van een
 * zwenkbak aan de naad (de tabel BASIS, `naadWandenVan`): de andere bak staat er 1,6 voor. Een lade met een lusje of een
 * halve maan mag daar (ZN1): zij kan open als de bakken uit zijn. (e) `zwenkKlepNaad`: een klep op
 * een zwenkbak met het scharnier aan de naad: zij draait open over de andere bak en raakt wat daar opengaat. (f) `zwenkRand`: een klep, een dekseltje of een
 * plateau (op het bovenste niveau) in een vak van de DOOS tegen haar linker- of rechterwand: de open bak rust op de
 * rand en ligt (de rust − ts) over dat vak (2,9 in het voorbeeld). (g) `zwenkFrontplaat`: een frontplaat op een lade in
 * een wand van de doos of van een bak: zij steekt buiten de buitenmaat van ZN1 en ZN3. (h) `zwenkSplitpen`: de doorsnee
 * van de splitpen buiten 2 tot en met 8. (i) `zwenkKlepWand`: een klep onder de rand van de doos of van een bak (in de
 * eigen ruimte van een cel of in een losse bak, onder een hoger niveau) met het scharnier naar een wand van de romp: zij kan niet voorbij
 * rechtop.
 * V568 (stap C, herstel na de tweede controle, voorlopig; nagerekend met KB5): (f) geldt ook voor een valse bodem in zo'n
 * vak van de doos (op elk niveau: zij gaat er helemaal uit). (j) `zwenkDeurBoven`: een deurtje in de linker- of de
 * rechterwand van de DOOS met het scharnier boven: het draait omhoog tegen de open bak. (k) `zwenkKnop`: een knop op een
 * schuifdeksel op het bovenste niveau van de DOOS: de knop steekt in de bodem van de bak erboven.
 * V575 (stap D, voorlopig; nagerekend met KB5): (l) `zwenkDeurKnop`: een knop op een deurtje met het scharnier onder of
 * boven (een valklep, VL1) in een wand van een ZWENKBAK: de bak is laag (hb 40): onder valt het deurtje 180° open en de
 * knop raakt de wand en de bodem van de bak (2 diep), boven raakt de knop de wandstrook erboven (0,42 bij 98 %). De regel
 * kijkt niet naar de maten (zoals `zwenkDeurBoven`).
 */
export function zwenkFouten(o: Ontwerp): Zwenkfout[] {
  if (!isZwenk(o)) return [];
  const uit: Zwenkfout[] = [];
  const m = zwenkMaten(o);
  // ZN2: de open bak ligt (de rust − de beklede kopwand) over de binnenruimte van de doos
  const over = r6(m.rust - m.ts);
  // 27.35 (0.9.12): met een eigen opbouw: per kant van de doos, en elk armstel apart
  const eigen = heeftOpbouw(o);
  for (const r of alleRompen(o)) {
    const open = overPerKant(o, r.romp, m.ts, over, r6);
    const md = r.ontwerp.modulair ?? STANDAARD_MODULAIR;
    if (ruimteLeeg(md.ruimte)) continue;
    const arm = dichteWandenVan(o, r.romp);
    // 27.35, FA1 (0.9.12): met een opbouw is alleen het deel van de wand bij de draaipunten dicht
    const vrij = inVrijDeel(o, r.romp, r.ontwerp);
    const naad = naadWandenVan(o, r.romp);
    const isBak = isZwenkbak(o, r.romp);
    // 27.35, ZO6, MO2 (0.9.12): op een bak die een bak draagt, gelden ook de regels van de doos voor wat eronder ligt; wat
    // daar zelf omhoog moet, heet `klepOnderRomp` (in een cel van de romp zelf: modules.ts)
    const draagt = isBak && Object.keys(open).length > 0;
    const bijBak: Record<string, string> = draagt ? { deel: "bak" } : {};
    const doos = doosMaten(r.ontwerp);
    // de wanden van de romp die een cel raakt, op elke diepte: het vak van de cel raakt de wand van zijn ruimte, en de
    // cel met die ruimte raakt de wand ook (MR26, `buitenwanden`)
    const raakt = new Map<string, Kant[]>();
    // ligt de cel bovenaan (het bovenste niveau van haar vak, op elke diepte)? Alleen dan komt haar dek boven de rand
    const bovenaan = new Map<string, boolean>();
    for (const rm of alleRuimteMaten(doos)) {
      const ouder = rm.pad === "" ? undefined : (raakt.get(rm.pad) ?? []);
      const ouderBoven = rm.pad === "" || !!bovenaan.get(rm.pad);
      for (const v of rm.vakken) {
        const w = buitenwanden(v, rm.netto).map((z) => z.kant).filter((k) => !ouder || ouder.includes(k));
        for (const [j, c] of v.niveaus.entries()) {
          raakt.set(c.pad, w);
          bovenaan.set(c.pad, ouderBoven && j === v.niveaus.length - 1);
        }
      }
    }
    const ruimtes = alleRuimtes(md);
    // een cel in een losse bak of in een lade ligt een wand en een speling binnen de wand van de romp
    const los = new Set(ruimtes.filter((x) => x.pad !== "" && !x.cel).map((x) => x.pad));
    const inLos = (pad: string) => pad.split("/").some((_, i, delen) => los.has(delen.slice(0, i + 1).join("/")));
    for (const x of ruimtes) {
      // de cellen aan de wanden van de romp zelf: die van haar ruimte en van de eigen ruimte van een cel (MR27)
      const aanWand = x.pad === "" || !!x.cel;
      const binnenin = x.pad !== "" && inLos(x.pad);
      for (const [sleutel, niveaus] of Object.entries(x.ruimte.inhoud)) {
        niveaus.forEach((niveau, i) => {
          const binnen = `${x.pad ? `${x.pad}/` : ""}${sleutel}.${i}`;
          const pad = padInRomp(o, r.romp, binnen);
          const dek = niveau.dek;
          const wanden = raakt.get(binnen) ?? [];
          if (aanWand) {
            const l = ladeIn(niveau);
            // SF1 (27.25): een schuifdeksel schuift door een buitenwand van de romp (alleen op een cel van de romp zelf)
            const schuif = x.pad === "" && dek?.soort === "schuif" ? [schuifKant(dek, doos.netto)] : [];
            const deur = niveau.deur && !niveau.deur.schot ? [niveau.deur.kant] : [];
            const gaten = (niveau.gaten ?? []).filter((g) => !g.schot).map((g) => g.kant);
            // (a) ZN1: de wanden waar de armen draaien
            const armKant = [...(l ? [l.kant] : []), ...deur, ...gaten, ...schuif].find((k) => arm.includes(k) && !vrij(binnen));
            // (7.9: onder een kap is elke wand dicht: een eigen reden)
            if (armKant) uit.push({ code: onderKap(opbouwVan(o), r.romp, DOOS) ? "kapWand" : "zwenkArmWand", pad, waarden: { kant: armKant } });
            // (d) V567: de wand aan de naad: wat uitsteekt, opendraait of bovenop ligt: de knop van een lade, een deurtje,
            // een schuifdeksel; een lade met een lusje of een halve maan mag: zij kan open als de bakken uit zijn
            const naadKant = [...(l?.greep === "knop" ? [l.kant] : []), ...deur, ...schuif].find((k) => naad.includes(k));
            if (naadKant) uit.push({ code: "zwenkNaadWand", pad, waarden: { kant: naadKant, naad: eigen ? naadBij(o, r.romp, naadKant) : m.naad } });
            // 27.35, KL1, KL2, BN1 (0.9.12): wat door een wand opent waar een romp zonder armen voor staat (`opbouwBuurWand`):
            // ook een lade met een lusje of een halve maan; die buur gaat niet opzij
            const buurKant = naadKant ? undefined : [...(l ? [l.kant] : []), ...deur, ...schuif].find((k) => buurStaatStil(o, r.romp, k));
            if (buurKant) uit.push({ code: "opbouwBuurWand", pad, waarden: { kant: buurKant } });
            // (g) V567: een frontplaat ligt óp de wand (FP1): buiten de buitenmaat
            if (l?.frontplaat) uit.push({ code: "zwenkFrontplaat", pad, waarden: { kant: l.kant } });
            // (j) V568: een deurtje in de linker- of de rechterwand van de doos met het scharnier boven draait omhoog
            // (110°) tegen de bodem van de open bak, die buiten die wand op de rand rust (KB5: 2 bij 93 %)
            const zijDeur = (!isBak || draagt) && niveau.deur && !niveau.deur.schot && niveau.deur.scharnier === "boven" && open[niveau.deur.kant] !== undefined;
            if (zijDeur) uit.push({ code: "zwenkDeurBoven", pad, waarden: { kant: niveau.deur!.kant, ...bijBak } });
            // (l) V575: een knop op een valklep (het scharnier onder of boven) in een wand van een zwenkbak: de knop raakt
            // de wand of de bodem van de lage bak als het deurtje opengaat (KB5: 2 bij 41 %; boven 0,42 bij 98 %)
            const valKnop = isBak && niveau.deur && !niveau.deur.schot && niveau.deur.greep === "knop" && (niveau.deur.scharnier === "onder" || niveau.deur.scharnier === "boven");
            if (valKnop) uit.push({ code: "zwenkDeurKnop", pad, waarden: { kant: niveau.deur!.kant } });
          }
          const kant = dek?.soort === "klep" ? (dek.kant ?? "achter") : undefined;
          // (e), (f): alleen een cel bovenaan: haar dek komt boven de rand van de romp
          // (f) V568: een valse bodem in een vak van de doos tegen haar linker- of rechterwand gaat er helemaal uit, van
          // elk niveau: zij kan niet langs de open bak (KB5: 1,39 bij 65 %); in een losse bak ligt zij verder naar binnen
          const ligtOver = wanden.map((k) => open[k]).find((x) => x !== undefined);
          const onderBak = draagt && x.pad !== "";
          if ((!isBak || onderBak) && !binnenin && dek?.soort === "vals" && ligtOver !== undefined) uit.push(onderBak ? { code: "klepOnderRomp", pad, waarden: {} } : { code: "zwenkRand", pad, waarden: { over: ligtOver } });
          if (!bovenaan.get(binnen)) {
            // (i) V567: een klep onder de rand (in de eigen ruimte van een cel of in een losse bak onder een hoger niveau)
            // die naar een wand van de romp scharniert: zij draait 10° voorbij rechtop (KP2) en ligt dan in die wand (in
            // een losse bak scheelt het de wand en de speling van die bak: 1,5 tot 1,7 te weinig in de voorbeelden)
            if (kant !== undefined && wanden.includes(kant)) uit.push({ code: "zwenkKlepWand", pad, waarden: { kant } });
            return;
          }
          // (k) 27.35 (0.9.12): ook in een bak waar een bak op staat
          if (draagt && x.pad === "" && dek?.soort === "schuif" && dek.greep === "knop") uit.push({ code: "zwenkKnop", pad, waarden: bijBak });
          if (!isBak || onderBak) {
            // (f) V567: onder de open bak door kan niets omhoog. In een losse bak (een wand en een speling binnen de wand
            // van de doos) kan het dekseltje er langs; alleen een klep die naar die wand opendraait, raakt de bak
            const zij: Kant[] = wanden.filter((k) => open[k] !== undefined);
            const beweegt = dek?.soort === "klep" || dek?.soort === "los" || niveau.module?.soort === "plateau";
            if (binnenin ? kant !== undefined && zij.includes(kant) : beweegt && zij.length > 0) uit.push(onderBak ? { code: "klepOnderRomp", pad, waarden: {} } : { code: "zwenkRand", pad, waarden: { over: ligtOver ?? over } });
            // (k) V568: een knop op een schuifdeksel bovenaan in de doos steekt boven de rand: in de bodem van de bak die
            // erop ligt (KB5: 2 in de dichte stand); een lipje of een duimgat ligt in het vlak
            if (x.pad === "" && dek?.soort === "schuif" && dek.greep === "knop") uit.push({ code: "zwenkKnop", pad, waarden: {} });
          }
          // (e) V567: een klep die aan de naad scharniert (KP1: zonder kant achter), op elke diepte: zij draait open over
          // de andere bak (zij helt 10° voorbij rechtop) en raakt wat daar opengaat
          else if (kant !== undefined && naad.includes(kant) && wanden.includes(kant)) uit.push({ code: "zwenkKlepNaad", pad, waarden: { kant } });
        });
      }
    }
  }
  // 27.35, MO2, MO3, FA7 (0.9.12): het handvatschot en de klep in een romp van de opbouw
  uit.push(...moduleFouten(o));
  // 27.35, FA25: wat in de doos in de baan van de strips van een trap onder een kap staat
  if (eigen) uit.push(...onderKapFouten(o));
  if (eigen) return [...uit, ...armstelFouten(o, m), ...[...pas(o), ...kapFouten(o)].map((f): Zwenkfout => ({ code: f.code, pad: "", ...(f.romp !== undefined ? { romp: f.romp } : {}), waarden: f.waarden }))];
  if (!m.past) uit.push({ code: "zwenkLengte", pad: "", waarden: { lengte: waarde(o, "Li"), min: zwenkKleinsteLengte(o) } });
  const min = ZWENK.draai + ZWENK.rand;
  if (m.hb < min - 1e-9) uit.push({ code: "zwenkHoogte", pad: "", waarden: { deel: "bak", hoogte: m.hb, min } });
  if (m.doos.bekleed.hoogte < min - 1e-9) uit.push({ code: "zwenkHoogte", pad: "", waarden: { deel: "doos", hoogte: r6(m.doos.bekleed.hoogte), min } });
  // ZN1 (0.9.6, stap D; V584, voorlopig): de grens naar boven: een zwenkbak is niet hoger dan hij lang is (karton: hb ≤
  // de lengte van de bak). ZN1 en ZN2 geven geen grens naar boven; het gereedschap weigert, een maat of een bestand
  // wordt gemeld (MR22) en de bakken worden wel gebouwd
  const max = zwenkHoogsteBak(o);
  if (m.past && Number.isFinite(m.hb) && m.hb > max + 1e-9) uit.push({ code: "zwenkHoog", pad: "", waarden: { hoogte: m.hb, max } });
  // (h) ZN3 (V567): de doorsnee van de splitpen 2 tot en met 8 (uit een bestand: gemeld)
  if (!splitpenPast(m.splitpen.doorsnee)) uit.push({ code: "zwenkSplitpen", pad: "", waarden: { doorsnee: m.splitpen.doorsnee, min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max } });
  return uit;
}

/**
 * 27.35, AK1, AK7 (0.9.12; 27.31: armen en draaipunten, splitpennen): de regels van 27.31 per armstel, met een eigen
 * opbouw: `zwenkLengte` (de armen passen niet op deze bak; met een vastgezette Li: `opbouwMaatKlein`), `zwenkHoogte` (de bak, of de doos als er een bak aan haar
 * hangt), `zwenkHoog` (de bak is hoger dan zij lang is), `opbouwArmstelMaat` (AK7: de lagen of de breedte buiten het kader) en `zwenkSplitpen` (de doorsnee van dit armstel). Per regel de
 * eerste romp die haar breekt. Een romp zonder armen (vast of los op de rand) heeft geen van deze grenzen.
 */
function armstelFouten(o: Ontwerp, m: ReturnType<typeof zwenkMaten>): Zwenkfout[] {
  const uit: Zwenkfout[] = [];
  const stellen = zwenkStellen(o);
  const min = ZWENK.draai + ZWENK.rand;
  // AK7: het kader van een armstel: 2 tot en met 4 lagen, 10 tot en met 25 breed; per armstel, met de grens (`opbouwArmstelMaat`)
  for (const s of stellen.filter((x, i) => stellen.findIndex((y) => y.armstel === x.armstel) === i)) {
    for (const [maat, w, laagst, hoogst] of [["lagen", s.keuze.lagen, ARMSTEL.lagenMin, ARMSTEL.lagenMax], ["breedte", s.keuze.breedte, ARMSTEL.breedteMin, ARMSTEL.breedteMax]] as const) {
      const past = w >= laagst - 1e-9 && w <= hoogst + 1e-9 && (maat === "breedte" || Number.isInteger(w));
      if (!past) uit.push({ code: "opbouwArmstelMaat", pad: "", romp: s.romp, waarden: { maat, waarde: w, min: laagst, max: hoogst } });
    }
  }
  // AK1, PA1: de armen passen niet: volgt de bak de doos, dan de kleinste lengte van de doos voor al die bakken; helpt een
  // langere doos niet (een vastgezette Li), dan de kleinste Li van die bak zelf (`armstelBakKort`: die past niet op haar ouder). Past geen lengte, dan is de arm buiten
  // zijn kader (hierboven gemeld)
  const korte = stellen.filter((s) => !s.a.past);
  const volgt = korte.filter((s) => kleinsteDoos(o, [s]) !== undefined);
  // (ET5, AK3: past bij die lengte het ene armstel niet in de wand van het andere, dan helpt geen lengte: dat melden)
  const plaatsen = plaatsFout(o);
  const doos = volgt.length ? doosVoor(o, volgt) : undefined;
  if (doos && !doos.vast) uit.push({ code: "zwenkLengte", pad: "", romp: volgt[0]!.romp, waarden: { lengte: waarde(o, "Li"), min: doos.Li } });
  else if (doos?.vast && !plaatsen.length) plaatsen.push(doos.vast);
  for (const s of korte.filter((x) => !volgt.includes(x))) {
    const min = kleinsteBak(o, s);
    // ET5, OB5: past die Li niet op de bak eronder, dan helpt zij niet: smallere armen, of een langere bak eronder
    const langst = min !== undefined ? rompMaten(metLengte(o, s.romp, min)).fouten.find((f) => f.romp === s.romp && f.code === "opbouwMaat" && f.waarden.maat === "Li")?.waarden.max : undefined;
    if (langst !== undefined) uit.push({ code: "armstelBakKort", pad: "", romp: s.romp, waarden: { max: langst, breedte: s.keuze.breedte } });
    else if (min !== undefined) uit.push({ code: "opbouwMaatKlein", pad: "", romp: s.romp, waarden: { maat: "Li", waarde: s.maat.Li, min } });
  }
  // AK3, AK4: geen plaats voor de draaipunten in de wand van de bak eronder
  uit.push(...plaatsen.map((f): Zwenkfout => ({ code: f.code, pad: "", romp: f.romp!, waarden: f.waarden })));
  const laag = stellen.find((s) => s.hb < min - 1e-9);
  if (laag) uit.push({ code: "zwenkHoogte", pad: "", romp: laag.romp, waarden: { deel: "bak", hoogte: laag.hb, min } });
  // AK3: een bak die draagt, heeft twee rijen draaipunten in haar wand: 20 boven haar onderkant (hierboven getoetst) en 20
  // onder haar rand: dezelfde kleinste hoogte. Een vaste of een losse romp die een zwenkbak draagt: alleen de bovenste rij
  const drager = rompMaten(o).rompen.find((x) => x.ouder !== undefined && x.naam !== DOOS && x.koppeling !== "zwenk" && x.bak.bekleed.hoogte < min - 1e-9 && stellen.some((s) => s.ouder === x.naam));
  if (drager && !laag) uit.push({ code: "zwenkHoogte", pad: "", romp: drager.naam, waarden: { deel: "bak", hoogte: r6(drager.bak.bekleed.hoogte), min } });
  // ZN2, AK7: staat de doos op de tafel, dan blijven ook de hoeken van brede armen erboven (`randOpTafel`)
  const opTafel = rompMaten(o).rompen.find((x) => x.naam === DOOS)?.laag === 0 ? stellen.filter((s) => s.ouder === DOOS) : [];
  const minDoos = Math.max(min, ...opTafel.map((s) => ZWENK.draai + randOpTafel(o, s.keuze.breedte)));
  if (stellen.length && m.doos.bekleed.hoogte < minDoos - 1e-9) uit.push({ code: "zwenkHoogte", pad: "", waarden: { deel: "doos", hoogte: r6(m.doos.bekleed.hoogte), min: minDoos } });
  const hoog = stellen.find((s) => s.a.past && Number.isFinite(s.hb) && s.hb > s.maat.bak.karton.lengte + 1e-9);
  if (hoog) uit.push({ code: "zwenkHoog", pad: "", romp: hoog.romp, waarden: { hoogte: hoog.hb, max: r6(hoog.maat.bak.karton.lengte) } });
  const pen = stellen.find((s) => !splitpenPast(s.keuze.splitpen));
  if (pen) uit.push({ code: "zwenkSplitpen", pad: "", romp: pen.romp, waarden: { doorsnee: pen.keuze.splitpen, min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max } });
  return uit;
}
