// H27, 27.35 MO2–MO4, FA1, FA7, FA8 (0.9.12): de modules in een romp van de opbouw: het handvatschot toepassen (MO3), de
// klepstop van een klep op een romp die beweegt (MO2, FA7), het vrije deel van een wand met draaipunten (FA1, MO4) en
// wat daarbij geweigerd wordt. De standaard (GG1, de zwenkdoos van 27.31) verandert niet. Dit bestand hoort bij de laag
// van de regels; het leest fouten.ts en regels.ts niet (ST6). Zuivere functies, geen DOM. Alle maten in mm.
import { alleRuimtes, ZWENK, type Dek, type Kant, type Ruimte } from "../../kern/modulair/boom";
import { buitenwanden, doosMaten } from "../../kern/modulair/cellen";
import { handvatMaten, metHandvat, metHandvatDikte } from "../../kern/modulair/module/handvat";
import { alleRompen, padInRomp } from "../../kern/modulair/rompen";
import { P, standaardInstellingen, type Ontwerp } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates/type";
import { dichteDelen, ietsOpRand } from "./afleiding";
import { armstelMaten } from "./armstel";
import { heeftOpbouw, kinderenVan, opbouwVan, trapVan, werkwijze, type Knoop } from "./opbouw";
import { rompVakregels } from "./vakregels";
import { armstelKeuze, DOOS, rompMaten } from "./zones";

/** MO2, MO3, FA7: een fout van een module in een romp van de opbouw: de code (i18n `weiger.<code>`), het pad en de waarden. */
export interface Modulefout {
  code: "handvatSmal" | "handvatRand" | "klepOnderRomp" | "opbouwOnderDicht";
  pad: string;
  waarden: Record<string, number | string>;
}

/** FA1: naast het laatste draaipunt en de halve weg opzij blijft 12 dicht (27.31, armen en draaipunten: de rand om een draaipunt). */
export const DICHT_RAND = ZWENK.rand;

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;
const dikten = (o: Ontwerp) => ({ t: o.instellingen.t ?? standaardInstellingen.t, p: P });

/** BN2: beweegt deze romp? Zij of een romp onder haar hangt aan een armstel (de koppeling zwenk). */
export function rompBeweegt(o: Pick<Ontwerp, "modulair">, romp: string): boolean {
  const ob = opbouwVan(o);
  let nu: string | undefined = romp;
  for (let i = 0; nu !== undefined && nu !== DOOS && i < 16; i++) {
    const k: Knoop | undefined = ob.knopen[nu];
    if (!k) return false;
    if (k.koppeling.soort === "zwenk") return true;
    nu = k.ouder ?? DOOS;
  }
  return false;
}

/** MO2, FA7: de wand van een romp aan de buitenkant van de doos: de kant waarheen zij zwenkt; een romp in het midden: geen. */
export function buitenKant(o: Ontwerp, romp: string): "links" | "rechts" | undefined {
  const kant = rompMaten(o).rompen.find((x) => x.naam === romp)?.kant;
  return kant === undefined ? undefined : kant < 0 ? "links" : "rechts";
}

/** Elke klep in een ruimte en in wat daarin zit (een cel met een eigen ruimte, een losse bak, een lade): `doe` geeft het dek dat blijft. */
function metKleppen<T>(x: T, doe: (dek: Dek) => Dek): T {
  if (Array.isArray(x)) return x.map((y) => metKleppen(y, doe)) as T;
  if (!x || typeof x !== "object") return x;
  return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "dek" && v && typeof v === "object" && (v as Dek).soort === "klep" ? doe(v as Dek) : metKleppen(v, doe)])) as T;
}

/**
 * MO2, FA7: het ontwerp van een romp (`ro`, `rompOntwerp`) zoals de opbouw het bouwt: op een romp die beweegt, heeft
 * elke klep een klepstop (27.25, klepstop: de standaard, 100°), en een klep op de romp zelf zonder gekozen scharnierkant
 * scharniert aan de wand aan de buitenkant van de doos. De standaard (GG1) en een romp die niet beweegt: `ro` zelf.
 */
export function metKlepstop(o: Ontwerp, romp: string, ro: Ontwerp): Ontwerp {
  if (!heeftOpbouw(o) || !ro.modulair || !rompBeweegt(o, romp)) return ro;
  const buiten = buitenKant(o, romp);
  let anders = false;
  const stop = (dek: Dek): Dek => {
    if (dek.klepstop) return dek;
    anders = true;
    return { ...dek, klepstop: {} };
  };
  const ruimte: Ruimte = metKleppen(ro.modulair.ruimte, stop);
  const inhoud = Object.fromEntries(
    Object.entries(ruimte.inhoud).map(([sleutel, niveaus]) => [
      sleutel,
      niveaus.map((n, i) => {
        if (i !== niveaus.length - 1 || n.dek?.soort !== "klep" || n.dek.kant !== undefined || buiten === undefined) return n;
        anders = true;
        return { ...n, dek: { ...n.dek, kant: buiten } };
      }),
    ]),
  );
  return anders ? { ...ro, modulair: { ...ro.modulair, ruimte: { ...ruimte, inhoud } } } : ro;
}

/** AT3, BO17 (voorlopig, AT8): de omslag van een romp met draaipunten van een trap: die liggen 15 onder de rand, precies op het eind van de gewone omslag. */
export const TRAP_OMSLAG = 10;
/**
 * AT3, V601: op een romp met draaipunten van een trap (de ouder en elk bakje) is de omslag van het buitenpapier 10 in plaats van 15, en komt het
 * binnenpapier evenveel hoger (Hi − o + 2): het gat blijft van binnen vrij, en het binnenpapier dekt de benen ruim 5. Kiest de
 * gebruiker zelf een omslag, dan geldt die. Een andere romp: niets.
 */
function metTrapOmslag(o: Ontwerp, romp: string, r: TemplateResultaat): TemplateResultaat {
  const ob = opbouwVan(o);
  if (trapVan(ob, romp) === undefined && !kinderenVan(ob, romp, DOOS).some((n) => trapVan(ob, n) !== undefined)) return r;
  const wand = new Set(r.blokken.filter((b) => b.groep === "bak" && b.materiaal === "karton").map((b) => b.id));
  const omslag = Math.min(TRAP_OMSLAG, o.instellingen.o ?? standaardInstellingen.o);
  return { ...r, bekleding: r.bekleding.map((v) => (v.blokken.some((b) => wand.has(b.id)) ? { ...v, extra: { ...v.extra, o: omslag } } : v)) };
}

/** MO3: wordt het handvatschot van deze romp gebouwd? Niet met iets op haar rand (`handvatRand`) en niet in een bak smaller dan 50 (`handvatSmal`). */
function handvatKomt(o: Ontwerp, romp: string, ro: Ontwerp): boolean {
  if (!ro.modulair?.ruimte.handvat || ietsOpRand(o, romp)) return false;
  const doos = doosMaten(ro);
  return doos.maten.methode === "doorlopend" && handvatMaten(r6(doos.maten.A + 2 * dikten(o).p)).past;
}

/** FA23, V4: de romp rekent met haar eigen verhouding van een vak; een melding noemt die verhouding. Een andere romp: de motor zelf. */
function metVakregels(o: Ontwerp, romp: string, bereken: (o: Ontwerp, romp?: string) => TemplateResultaat): (o: Ontwerp, romp?: string) => TemplateResultaat {
  const regels = rompVakregels(o, romp);
  if (!regels) return bereken;
  return (ro, naam) => {
    const r = bereken({ ...ro, instellingen: { ...ro.instellingen, ...regels } }, naam);
    return { ...r, meldingen: r.meldingen.map((x) => (x.code === "vak-verhouding" ? { code: "zwenk-vakVerhouding", waarden: { ...x.waarden, ...regels } } : x)) };
  };
}

/**
 * MO1–MO3, FA7, FA8: de motor voor één romp (`berekenRomp`) met wat de opbouw eraan toevoegt: de klepstop (`metKlepstop`)
 * en het handvatschot (`metHandvat`) op een romp waar niets op de rand staat; AT3: de kortere omslag bij een trap. Zonder opbouw: de motor zelf.
 */
export function metRompModules(o: Ontwerp, bereken: (o: Ontwerp, romp?: string) => TemplateResultaat): (o: Ontwerp, romp?: string) => TemplateResultaat {
  if (!heeftOpbouw(o)) return bereken;
  const { t, p } = dikten(o);
  return (ro, romp) => {
    const naam = romp ?? DOOS;
    const stop = metKlepstop(o, naam, ro);
    // MO3: de rijen naast het handvatschot rekenen met zijn dikte (2 lagen); alleen als het gebouwd wordt
    const zo = handvatKomt(o, naam, stop) ? { ...stop, modulair: { ...stop.modulair!, ruimte: metHandvatDikte(stop.modulair!.ruimte, t) } } : stop;
    const r = metTrapOmslag(o, naam, metVakregels(o, naam, bereken)(zo, romp));
    return zo !== stop ? metHandvat(r, doosMaten(zo), t, p) : r;
  };
}

/**
 * FA1: zo ver is de voorwand en de achterwand van de ouder dicht voor het armstel van `kind`, vanaf de kopwand waar de
 * bak gelijk mee ligt: het laatste draaipunt in die wand + de halve weg opzij + 12. Doos 2 (320 × 140 × 70, middenbak
 * 76): 40,5 + 58,05 + 12 = 110,55. Een trap of een romp zonder armstel: undefined (de hele wand blijft dicht).
 */
export function dichtBereik(o: Ontwerp, kind: string): number | undefined {
  const ob = opbouwVan(o);
  const kp = ob.knopen[kind]?.koppeling;
  const maat = rompMaten(o).rompen.find((x) => x.naam === kind);
  if (!kp || kp.soort !== "zwenk" || !maat) return undefined;
  const stel = ob.armstellen?.[kp.armstel];
  if (stel?.soort === "trap") return undefined;
  const w = werkwijze(o);
  const { t, p } = dikten(o);
  const keuze = armstelKeuze(stel, w);
  const a = armstelMaten({ lengte: maat.bak.bekleed.lengte, ...(maat.terug ? { terug: maat.terug } : {}), t, p, lagen: keuze.lagen, breedte: keuze.breedte, splitpen: keuze.splitpen, gatSpel: w.gatSpel, spreiden: w.spreiden, ...(w.been !== undefined ? { been: w.been } : {}) });
  return r6(Math.max(...a.inDoos) + a.opzij / 2 + DICHT_RAND);
}

/**
 * FA1, MO4: welke cellen van een romp (`ro`: het ontwerp vanuit de romp) liggen in het vrije deel van haar voorwand en
 * achterwand? Het vak van de cel ligt dan langs de lengte buiten elk dicht deel (`dichteDelen`).
 * Een cel dieper in de romp telt met het vak van de romp waarin zij ligt. De standaard: geen cel (de hele wand is dicht).
 */
export function inVrijDeel(o: Ontwerp, romp: string, ro: Ontwerp): (pad: string) => boolean {
  const delen = dichteDelen(o, romp, (kind) => dichtBereik(o, kind));
  if (delen === "heel") return () => false;
  const midden = rompMaten(o).rompen.find((x) => x.naam === romp)?.x ?? 0;
  const doos = doosMaten(ro);
  const vrij = new Map<string, boolean>();
  for (const v of doos.vakken) {
    const x0 = midden - doos.netto.lengte / 2 + v.x;
    const x1 = x0 + v.b;
    const ok = delen.every((d) => x1 <= d.van + 1e-9 || x0 >= d.tot - 1e-9);
    for (const c of v.niveaus) vrij.set(c.pad, ok);
  }
  return (pad) => vrij.get(pad.split("/")[0]!) ?? false;
}

/**
 * MO2, MO3, FA7: wat de modules in een romp van de opbouw niet mogen. (a) `handvatSmal`: het handvatschot in een bak
 * smaller dan 50 (langs het schot). (b) `handvatRand`: het handvatschot in een romp met een romp of een schaal op haar
 * rand: het steekt erin. (c) `klepOnderRomp`: wat omhoog moet in een romp met een andere romp erop: een klep, een
 * dekseltje of een plateau bovenaan, en een valse bodem op elk niveau (dezelfde delen als `zwenkRand`, 27.31): op de doos
 * in een vak onder een romp die vast of los op de rand staat (KL1, KL2; aan een kant waar een zwenkbak hangt: `zwenkRand`),
 * op een andere romp onder elke romp. (d) `opbouwOnderDicht`: een losse bak, een inzet of een schuifdeksel bovenaan in de
 * romp onder de doos (OB8). MO1: een losse wand telt bij (c) en (d) mee, in elke romp met iets op haar rand.
 * De standaard (GG1): geen.
 */
export function moduleFouten(o: Ontwerp): Modulefout[] {
  if (!heeftOpbouw(o)) return [];
  const ob = opbouwVan(o);
  const { p } = dikten(o);
  const maten = rompMaten(o).rompen;
  const uit: Modulefout[] = [];
  const isTrap = (n: string) => { const k = ob.knopen[n]?.koppeling; return k?.soort === "zwenk" && ob.armstellen?.[k.armstel]?.soort === "trap"; };
  const trapOnder = new Set(maten.filter((x) => isTrap(x.naam) && maten.some((y) => y.ouder === x.ouder && isTrap(y.naam) && y.y > x.y)).map((x) => x.naam));
  for (const r of alleRompen(o)) {
    const ruimte = r.ontwerp.modulair?.ruimte;
    if (!ruimte) continue;
    // 27.35, AT2 (0.9.12): boven een bakje van een trap staat ook open het volgende bakje
    const bezet = ietsOpRand(o, r.romp) || trapOnder.has(r.romp);
    const doos = ruimte.handvat || bezet ? doosMaten(r.ontwerp) : undefined;
    if (ruimte.handvat && doos) {
      const breedte = r6(doos.maten.A + 2 * p);
      if (bezet) uit.push({ code: "handvatRand", pad: padInRomp(o, r.romp, ""), waarden: {} });
      else if (doos.maten.methode === "doorlopend" && !handvatMaten(breedte).past) uit.push({ code: "handvatSmal", pad: padInRomp(o, r.romp, ""), waarden: { breedte, min: 50 } });
    }
    if (!bezet || !doos) continue;
    // de doos: de kanten waar een zwenkbak hangt, en langs de lengte de stukken rand waar een romp zonder armen staat
    const kinderen = maten.filter((x) => x.ouder === r.romp && x.zone !== undefined);
    const zwenkKant = new Set<Kant>(kinderen.filter((x) => x.koppeling === "zwenk" && x.kant !== undefined).map((x) => (x.kant === -1 ? "links" : "rechts")));
    const stil = kinderen.filter((x) => x.koppeling !== "zwenk" || x.kant === undefined).map((x) => [x.x - x.bak.bekleed.lengte / 2, x.x + x.bak.bekleed.lengte / 2] as const);
    const begin = (maten.find((x) => x.naam === r.romp)?.x ?? 0) - doos.netto.lengte / 2;
    const vast = kinderenVan(ob, r.romp, DOOS).some((n) => ob.knopen[n]!.koppeling.soort !== "zwenk" || isTrap(n)) || r.romp === ob.onder;
    // MO1: een losse wand gaat recht omhoog uit haar geleiders: niet onder iets op de rand, en niet in de romp onder de doos
    if (alleRuimtes(r.ontwerp.modulair!).some((x) => (x.pad === "" || !!x.cel) && !!x.ruimte.losseWanden?.length)) uit.push({ code: r.romp === ob.onder ? "opbouwOnderDicht" : "klepOnderRomp", pad: padInRomp(o, r.romp, ""), waarden: {} });
    for (const v of doos.vakken) {
      const zij = buitenwanden(v, doos.netto).map((w: { kant: Kant }) => w.kant).filter((k) => k === "links" || k === "rechts");
      // op de doos: het vak tegen een kopwand waar een zwenkbak hangt, weigert `zwenkRand` al; tegen een andere kopwand telt
      // of er een vaste of een losse romp boven staat; het middelste vak is vrij als er niets vast op staat
      const onder = zij.length ? !zij.some((k) => zwenkKant.has(k)) && stil.some(([a, b]) => begin + v.x < b - 1e-9 && begin + v.x + v.b > a + 1e-9) : vast;
      if (r.romp === DOOS && !onder) continue;
      v.niveaus.forEach((c, i) => {
        const niveau = ruimte.inhoud[`${v.rij}.${v.vak}`]?.[i];
        const boven = i === v.niveaus.length - 1;
        const omhoog = niveau?.dek?.soort === "vals" || (boven && (niveau?.dek?.soort === "klep" || niveau?.dek?.soort === "los" || niveau?.module?.soort === "plateau"));
        // OB8, MO5: de doos is op de romp eronder gelijmd: een losse bak of een inzet komt er niet meer uit, en een schuifdeksel bovenaan ligt tegen de bodem van de doos
        if (r.romp === ob.onder && (niveau?.module?.soort === "bak" || niveau?.module?.soort === "inzet" || (boven && niveau?.dek?.soort === "schuif"))) uit.push({ code: "opbouwOnderDicht", pad: padInRomp(o, r.romp, c.pad), waarden: {} });
        if (omhoog) uit.push({ code: "klepOnderRomp", pad: padInRomp(o, r.romp, c.pad), waarden: {} });
      });
    }
  }
  return uit;
}
