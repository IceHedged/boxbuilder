// H27, 27.35 MO2–MO4, FA1, FA7, FA8 (0.9.12): de modules in een romp van de opbouw: het handvatschot toepassen (MO3), de
// klepstop van een klep op een romp die beweegt (MO2, FA7), het vrije deel van een wand met draaipunten (FA1, MO4) en
// wat daarbij geweigerd wordt. De standaard (GG1, de zwenkdoos van 27.31) verandert niet. Dit bestand hoort bij de laag
// van de regels; het leest fouten.ts en regels.ts niet (ST6). Zuivere functies, geen DOM. Alle maten in mm.
import { ZWENK, type Dek, type Kant, type Ruimte } from "../../kern/modulair/boom";
import { buitenwanden, doosMaten } from "../../kern/modulair/cellen";
import { handvatMaten, metHandvat, metHandvatDikte } from "../../kern/modulair/module/handvat";
import { alleRompen, padInRomp } from "../../kern/modulair/rompen";
import { P, standaardInstellingen, type Ontwerp } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates/type";
import { dichteDelen, ietsOpRand } from "./afleiding";
import { armstelMaten, zwenkMaten } from "./armstel";
import { heeftOpbouw, kinderenVan, opbouwVan, werkwijze, type Knoop } from "./opbouw";
import { armstelKeuze, DOOS, rompMaten } from "./zones";

/** MO2, MO3, FA7: een fout van een module in een romp van de opbouw: de code (i18n `weiger.<code>`), het pad en de waarden. */
export interface Modulefout {
  code: "handvatSmal" | "handvatRand" | "klepOnderRomp";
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

/** MO3: wordt het handvatschot van deze romp gebouwd? Niet met iets op haar rand (`handvatRand`) en niet in een bak smaller dan 50 (`handvatSmal`). */
function handvatKomt(o: Ontwerp, romp: string, ro: Ontwerp): boolean {
  if (!ro.modulair?.ruimte.handvat || ietsOpRand(o, romp)) return false;
  const doos = doosMaten(ro);
  return doos.maten.methode === "doorlopend" && handvatMaten(r6(doos.maten.A + 2 * dikten(o).p)).past;
}

/**
 * MO1–MO3, FA7, FA8: de motor voor één romp (`berekenRomp`) met wat de opbouw eraan toevoegt: de klepstop (`metKlepstop`)
 * en het handvatschot (`metHandvat`) op een romp waar niets op de rand staat. Zonder opbouw: de motor zelf.
 */
export function metRompModules(o: Ontwerp, bereken: (o: Ontwerp, romp?: string) => TemplateResultaat): (o: Ontwerp, romp?: string) => TemplateResultaat {
  if (!heeftOpbouw(o)) return bereken;
  const { t, p } = dikten(o);
  return (ro, romp) => {
    const naam = romp ?? DOOS;
    const stop = metKlepstop(o, naam, ro);
    // MO3: de rijen naast het handvatschot rekenen met zijn dikte (2 lagen); alleen als het gebouwd wordt
    const zo = handvatKomt(o, naam, stop) ? { ...stop, modulair: { ...stop.modulair!, ruimte: metHandvatDikte(stop.modulair!.ruimte, t) } } : stop;
    const r = bereken(zo, romp);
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
  const keuze = armstelKeuze(stel, { lagen: w.lagen, splitpen: zwenkMaten(o).splitpen.doorsnee });
  const a = armstelMaten({ lengte: maat.bak.bekleed.lengte, t, p, lagen: keuze.lagen, breedte: keuze.breedte, splitpen: keuze.splitpen, gatSpel: w.gatSpel, spreiden: w.spreiden, ...(w.been !== undefined ? { been: w.been } : {}) });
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
 * rand: het steekt erin. (c) `klepOnderRomp`: een klep bovenaan in een romp met een andere romp erop: op de doos onder
 * een romp die vast of los op de rand staat (onder een zwenkbak: 27.31, `zwenkRand`), op een andere romp onder elke romp.
 * De standaard (GG1): geen.
 */
export function moduleFouten(o: Ontwerp): Modulefout[] {
  if (!heeftOpbouw(o)) return [];
  const ob = opbouwVan(o);
  const { p } = dikten(o);
  const uit: Modulefout[] = [];
  for (const r of alleRompen(o)) {
    const ruimte = r.ontwerp.modulair?.ruimte;
    if (!ruimte) continue;
    const bezet = ietsOpRand(o, r.romp);
    const doos = ruimte.handvat || bezet ? doosMaten(r.ontwerp) : undefined;
    if (ruimte.handvat && doos) {
      const breedte = r6(doos.maten.A + 2 * p);
      if (bezet) uit.push({ code: "handvatRand", pad: padInRomp(o, r.romp, ""), waarden: {} });
      else if (doos.maten.methode === "doorlopend" && !handvatMaten(breedte).past) uit.push({ code: "handvatSmal", pad: padInRomp(o, r.romp, ""), waarden: { breedte, min: 50 } });
    }
    if (!bezet || !doos) continue;
    const vast = kinderenVan(ob, r.romp, DOOS).some((n) => ob.knopen[n]!.koppeling.soort !== "zwenk") || r.romp === ob.onder;
    for (const v of doos.vakken) {
      const top = v.niveaus[v.niveaus.length - 1];
      if (!top || ruimte.inhoud[`${v.rij}.${v.vak}`]?.[v.niveaus.length - 1]?.dek?.soort !== "klep") continue;
      const zij = buitenwanden(v, doos.netto).some((w: { kant: Kant }) => w.kant === "links" || w.kant === "rechts");
      // op de doos onder een zwenkbak: het vak tegen de kopwand weigert `zwenkRand` al; het middelste vak is vrij als er niets vast op staat
      if (r.romp === DOOS && (zij || !vast)) continue;
      uit.push({ code: "klepOnderRomp", pad: padInRomp(o, r.romp, top.pad), waarden: {} });
    }
  }
  return uit;
}
