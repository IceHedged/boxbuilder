// H27, 27.31 ZN1–ZN4 (V525–V530; met RP1, RP3, RP4 en RP5; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de basis
// zwenk, de zwenkniveaus: een doos (H11.1, invoer Li, Wi, Hi) met twee bakken erop, links en rechts. Elke bak hangt aan
// 4 armen (2 op de voorwand, 2 op de achterwand) en zwenkt over een boog naar buiten; zij blijft recht en komt op
// dezelfde hoogte uit, met haar bodem op de kopwand van de doos (de eindstop).
//
// Zo werkt de kern ermee: de doos en elke bak zijn een romp (RP1): een gewone modulaire doos met één ruimte, die de
// bestaande motor uitrekent (`rompOntwerp` geeft een zwenkbak haar eigen Li, Wi en Hi). Dit bestand rekent de maten
// (ZN1–ZN3), zet de bakken op de rand van de doos, bouwt de armen en de beweging (ZN4, RP3: de eerste arm is een
// scharnier, de bak is zijn kind met `recht`, de andere armen zijn kinderen van de bak met `recht`; fase 1 de bakken,
// fase 2 wat in de doos en in de bakken zit) en telt de stuklijst op (RP5). Zuivere functies, geen DOM.
import { rondKarton } from "../../kern/afronden";
import type { Bouwplan, OnderdeelDef } from "../../kern/bouwplan";
import { bouwBak, type Bak } from "../../kern/bouwstenen/bak";
import { karton, type Plaat } from "../../kern/bouwstenen/karton";
import { vlak } from "../../kern/bekleding/vlakken";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../../kern/ontwerp";
import { blokTussen, draaiMat, prismaBlok, transformeer, type Blok3D, type Ladebeweging, type Mat, type Scharnier, type Vec3 } from "../../kern/ruimte";
import { standInFasen, type Beweging, type Stand } from "../../kern/stand";
import { metCode, voegSamen } from "../../kern/templates/gemeen";
import type { Hulpmiddel, TemplateMelding, TemplateResultaat } from "../../kern/templates/type";
import { BASIS } from "../../kern/modulair/basis";
import { alleRuimtes, ladeIn, STANDAARD_MODULAIR, ZWENK, ZWENK_SPLITPEN, type Kant, type Zwenk } from "../../kern/modulair/boom";
import type { RompDeel } from "../../kern/modulair/module/gedeeld";
import { alleRuimteMaten, buitenwanden, doosMaten, schuifKant } from "../../kern/modulair/cellen";
import { ladeFase, onderDek, plaatsRomp, rompBakkenVan, voegBand, type GeplaatsteRomp, type LadetorenRomp } from "../../kern/modulair/romp-plaats";
import { alleRompen, dichteWandenVan, isZwenkbak, naadWandenVan, padInRomp, rompenZonderPlaats, rompSoorten, ruimteLeeg, zwenkBak, ZWENK_LINKS, ZWENK_RECHTS, type RompSoort } from "../../kern/modulair/rompen";

/** ZN2: de code van de plaat van een arm (3 platen per arm). */
export const ARM_CODE = "ZA";
/** ZN3: de code van de splitpen bij de hulpmiddelen. */
export const SPLITPEN_CODE = "splitpen";
/** ZN3 (V577): de kop van een splitpen is 4 breder dan de splitpen. */
export const SPLITPEN_KOP_RAND = 4;
/** ZN2: de groep van de blokken van een arm (3D tekent een arm in zijn echte, schuine vorm: `Blok3D.vorm`). */
export const GROEP_ARM = "arm";
/** ZN3 (stap D, V577): de groep van de koppen van de splitpennen in 3D. */
export const GROEP_SPLITPEN = "splitpen";
/** ZN2, V602 (stap E): het bekledingsvlak van de armen (één vel per arm). */
export const ARM_VLAK = "arm.buiten";
/** ZN3, V603 (stap E): de twee samenvoegingen: de armen met splitpennen op de doos, dan de zwenkbakken op de armen. */
export const ARMEN_OP_DOOS = "armenOpDoos";
export const BAKKEN_OP_ARMEN = "bakkenOpArmen";
/** RP5: het onderdeel van de (linker of twee gelijke) zwenkbak in het bouwplan. */
const ZWENKBAK = "zwenkbak";
/** RP5 (V554): de codes van de kartondelen van een zwenkbak krijgen deze letter erachter (A → AZ); een rechter bak met een eigen inhoud ook de R (A → AZR). */
export const ZWENK_LETTER = "Z";
export const ZWENK_LETTER_RECHTS = "ZR";
/** ZN2: de vier armen van een bak: 2 op de voorwand en 2 op de achterwand; 1 = het dichtst bij de kopwand van de doos. */
export const ARMEN = ["voor1", "voor2", "achter1", "achter2"] as const;
export type ArmNaam = (typeof ARMEN)[number];

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** Is dit de basis zwenk (de tabel BASIS: de doos en twee zwenkbakken)? */
export const isZwenk = (o: Pick<Ontwerp, "modulair">): boolean => BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "zwenk";

/** ZN1, ZN3: het veld `modulair.zwenk` met de standaard voor wat ontbreekt (hb = 40, splitpen = 4). */
export function zwenkKeuze(o: Pick<Ontwerp, "modulair">): Required<Zwenk> {
  const k = o.modulair?.zwenk ?? {};
  return { hb: k.hb ?? ZWENK.hb, splitpen: k.splitpen ?? ZWENK.splitpen };
}

/** ZN1–ZN3: de maten van de zwenkniveaus (alle in mm; "bekleed" = met het papier; hoeken in radialen). */
export interface ZwenkMaten {
  t: number;
  p: number;
  /** ts = t + 2p: een beklede wand. */
  ts: number;
  /** ZN1, H11.1: de doos: een bak van binnen Li × Wi × Hi. */
  doos: Bak;
  /** ZN1: de hoogte hb van een zwenkbak (karton: de wand B). */
  hb: number;
  /** ZN1, H11.1: één zwenkbak: Li = (de beklede lengte van de doos − c) ÷ 2 − 2p − 2t, naar beneden; Wi van de doos; Hi = hb − t. */
  bak: Bak;
  /** ZN1 (MR1): de hoogte van de ruimte van de bak: Hi − p. */
  hr: number;
  /** ZN1: tussen de beklede bakken: de beklede lengte van de doos − 2 × de beklede lengte van een bak (c en de afronding). */
  naad: number;
  /** ZN2 (V526): de eindstop: de bak rust open ten minste ts + 2 op de rand van de doos. */
  stop: number;
  /** ZN2 (V527): de hoogte tussen de draaipunten: 20 onder de rand van de doos + 20 boven de onderkant van de bak. */
  hoogte: number;
  /** ZN2: de armlengte hart op hart: √(hoogte² + ((de bak − de stop) ÷ 2)²), exact en naar beneden op 0,5. */
  armExact: number;
  arm: number;
  /** ZN2: de helft van de weg opzij: √(arm² − hoogte²). */
  half: number;
  /** ZN2: de bak gaat 2 × de helft opzij; zij rust open (de bak − opzij) op de rand. */
  opzij: number;
  rust: number;
  /** ZN2: de beginhoek van de arm (0 = plat naar het midden van de doos): asin(hoogte ÷ arm); de draai: 180° − 2 × de beginhoek. */
  beginhoek: number;
  draai: number;
  /** ZN2: halverwege gaat de bak (de armlengte − de hoogte) omhoog. */
  omhoog: number;
  /** ZN2: de afstand tussen de twee armen van een paar: e × sin(de beginhoek) ≥ 15 + 1, e naar boven op 0,5. */
  e: number;
  /** ZN2: de draaipunten in de doos, vanaf de beklede kopwand; in de bak (dicht), vanaf haar buiteneind. */
  inDoos: [number, number];
  inBak: [number, number];
  /** ZN2: het verste draaipunt van de bak blijft 12 van haar eind (`zwenkLengte`). */
  past: boolean;
  /** ZN2: de plaat van een arm: (de armlengte + 15) × 15, 3 lagen per arm; 8 armen, 24 platen. */
  armplaat: { lengte: number; breedte: number; lagen: number; dikte: number; armen: number; platen: number };
  /** ZN3 (V529): de splitpen: de doorsnee, het gat (+ 0,5), de lengte (de arm + de wand + 6, naar boven op 1) en het aantal (16). */
  splitpen: { doorsnee: number; gat: number; lengte: number; aantal: number };
  /** ZN3: wat de armen en de koppen per kant aan de breedte toevoegen: 3t + 2p + 1,5. */
  perKant: number;
  /** ZN1, ZN3: de beklede buitenmaat dicht: de lengte, de breedte met de armen en de koppen, de hoogte van doos en bak. */
  dicht: { lengte: number; breedte: number; hoogte: number };
  /** ZN2: de beklede lengte open: de doos + 2 × de weg opzij. */
  open: { lengte: number };
}

/**
 * ZN1–ZN3 (V525–V529): de maten van de zwenkniveaus uit de invoer (Li, Wi en Hi van de doos; hb en de doorsnee van de
 * splitpen uit het veld `zwenk`). `Li` (optioneel): reken met een andere lengte van de doos (voor de kleinste doos).
 */
export function zwenkMaten(o: Ontwerp, Li = waarde(o, "Li")): ZwenkMaten {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const p = P;
  const ts = t + 2 * p;
  const keuze = zwenkKeuze(o);
  // ZN1, H11.1: de doos is de bouwsteen bak
  const doos = bouwBak(Li, waarde(o, "Wi"), waarde(o, "Hi"), t, p);
  // ZN1: de bak: Li = (de beklede lengte van de doos − c) ÷ 2 − 2p − 2t, naar beneden op 0,5; Wi = Wi van de doos; hb is
  // het karton van de wand B: Hi = hb − t
  const maat = zwenkBak({ ...o, parameters: { ...o.parameters, Li: { waarde: Li, bron: "gebruiker", status: "vastgezet" } } });
  const bak = bouwBak(maat.Li, maat.Wi, maat.Hi, t, p);
  const lengte = bak.bekleed.lengte;
  // ZN2 (V526): de eindstop ts + 2; (V527): de draaipunten 20 onder de rand en 20 boven de onderkant: 40 ertussen
  const stop = ts + ZWENK.stop;
  const hoogte = 2 * ZWENK.draai;
  // ZN2: de armlengte (hart op hart), naar beneden op 0,5
  const armExact = Math.hypot(hoogte, (lengte - stop) / 2);
  const arm = rondKarton(armExact, "in");
  const half = Math.sqrt(Math.max(0, arm * arm - hoogte * hoogte));
  const beginhoek = Math.asin(Math.min(1, hoogte / arm));
  // ZN2: e × sin(de beginhoek) ≥ 15 + 1, e naar boven op 0,5
  const e = rondKarton(r6((ZWENK.armBreed + ZWENK.armSpel) / Math.sin(beginhoek)), "om");
  // ZN2: de draaipunten: in de doos op 12 en 12 + e van de kopwand; in de bak (dicht) de helft verder
  const inDoos: [number, number] = [ZWENK.rand, ZWENK.rand + e];
  const inBak: [number, number] = [inDoos[0] + half, inDoos[1] + half];
  // ZN3: de arm bekleed (3t + 2p), de wand bekleed (t + 2p) en 6 om te spreiden, naar boven op 1
  const armDik = ZWENK.armLagen * t;
  const perKant = armDik + 2 * p + ZWENK.kop;
  return {
    t,
    p,
    ts,
    doos,
    hb: keuze.hb,
    bak,
    hr: maat.Hi - p,
    naad: r6(doos.bekleed.lengte - 2 * lengte),
    stop,
    hoogte,
    armExact,
    arm,
    half,
    opzij: 2 * half,
    rust: lengte - 2 * half,
    beginhoek,
    draai: Math.PI - 2 * beginhoek,
    omhoog: arm - hoogte,
    e,
    inDoos,
    inBak,
    past: inBak[1] <= lengte - ZWENK.rand + 1e-9,
    armplaat: { lengte: arm + ZWENK.armBreed, breedte: ZWENK.armBreed, lagen: ZWENK.armLagen, dikte: armDik, armen: 2 * ARMEN.length, platen: 2 * ARMEN.length * ZWENK.armLagen },
    splitpen: { doorsnee: keuze.splitpen, gat: keuze.splitpen + ZWENK.gatSpel, lengte: Math.ceil(armDik + 2 * p + ts + ZWENK.spreiden - 1e-9), aantal: 2 * 2 * ARMEN.length },
    perKant,
    dicht: { lengte: doos.bekleed.lengte, breedte: r6(doos.bekleed.breedte + 2 * perKant), hoogte: r6(doos.bekleed.hoogte + bak.bekleed.hoogte) },
    open: { lengte: r6(doos.bekleed.lengte + 4 * half) },
  };
}

/**
 * ZN2 (V528): de kleinste lengte Li van de doos waarbij de armen op de bak passen, op stappen van 0,5 (H1.1): de eerste
 * lengte boven de laatste die niet past (bij de standaard: 177,5).
 */
export function zwenkKleinsteLengte(o: Ontwerp): number {
  let fout = 0;
  for (let Li = 20; Li <= 400; Li += 0.5) if (!zwenkMaten(o, Li).past) fout = Li;
  return fout + 0.5;
}

/** ZN4: de plaats van een bak bij een hoek van de arm (radialen; 0 = plat naar het midden van de doos): opzij en omhoog vanaf dicht. */
export function zwenkPlaats(m: Pick<ZwenkMaten, "arm" | "beginhoek" | "hoogte">, hoek: number): { opzij: number; omhoog: number } {
  return { opzij: m.arm * (Math.cos(m.beginhoek) - Math.cos(hoek)), omhoog: m.arm * Math.sin(hoek) - m.hoogte };
}

/** ZN4: de afstand tussen de twee armen van een paar bij een hoek van de arm: e × sin(de hoek). */
export const armAfstand = (m: Pick<ZwenkMaten, "e">, hoek: number): number => m.e * Math.sin(hoek);

/** ZN1, ZN2: een fout van de zwenkniveaus: de code (i18n `weiger.<code>.reden` en `.remedie`), het pad van de cel en de waarden. */
export interface Zwenkfout {
  code: "zwenkArmWand" | "zwenkLengte" | "zwenkHoogte" | "zwenkHoog" | "zwenkNaadWand" | "zwenkKlepNaad" | "zwenkRand" | "zwenkFrontplaat" | "zwenkSplitpen" | "zwenkKlepWand" | "zwenkDeurBoven" | "zwenkKnop" | "zwenkDeurKnop";
  pad: string;
  waarden: Record<string, number | string>;
}

/**
 * ZN1 (0.9.6, stap D; V584, voorlopig): de grootste hoogte hb van een zwenkbak: de lengte van de bak (karton, Li + 2t).
 * De Zwenkdoos: 117 + 4 = 121.
 */
export function zwenkHoogsteBak(o: Ontwerp): number {
  return r6(zwenkMaten(o).bak.karton.lengte);
}

/** De sleutel van een fout: dezelfde fout op dezelfde plaats (bij `zwenkHoogte`: de bak of de doos). */
export const zwenkfoutSleutel = (f: Zwenkfout): string => `${f.code}|${f.pad}|${f.waarden.deel ?? ""}`;

/**
 * ZN1, ZN4 (V630; het antwoord 6a bij STOP 2; O-096-16, O-096-37, V577 (6)): een losse bak of een inzet in een
 * vak van de DOOS tegen haar linker- of rechterwand MAG, met een melding (`zwenk-zwenkLosseBak`, geen weigering): de open
 * bak ligt (de rust − de beklede kopwand) over dat vak (2,9 in het voorbeeld), zodat de bak of de inzet er niet recht
 * omhoog uit kan (hij raakt de open zwenkbak met 1,4 tot 2). Een klep, een dekseltje, een plateau en een valse bodem
 * weigert het gereedschap daar (`zwenkRand`, V567); een bak of een inzet til je er schuin uit. Het middelste vak, een
 * zwenkbak en wat in een losse bak staat: geen melding. V632 (7): ook op een lager niveau (hij moet langs dezelfde rand). Een andere basis: geen.
 */
export function zwenkLosseBakken(o: Ontwerp): { pad: string; over: number }[] {
  if (!isZwenk(o)) return [];
  const r = alleRompen(o)[0]!;
  const md = r.ontwerp.modulair ?? STANDAARD_MODULAIR;
  if (ruimteLeeg(md.ruimte)) return [];
  const m = zwenkMaten(o);
  // de melding noemt het getal van V567 (1) op 0,1 (2,9 in het voorbeeld; exact 2,89)
  const over = Math.round((m.rust - m.ts) * 10) / 10;
  // de wanden van de doos die een cel raakt, op elke diepte (zoals `zwenkFouten`)
  const raakt = new Map<string, Kant[]>();
  for (const rm of alleRuimteMaten(doosMaten(r.ontwerp))) {
    const ouder = rm.pad === "" ? undefined : (raakt.get(rm.pad) ?? []);
    for (const v of rm.vakken) {
      const w = buitenwanden(v, rm.netto).map((z) => z.kant).filter((k) => !ouder || ouder.includes(k));
      for (const c of v.niveaus) raakt.set(c.pad, w);
    }
  }
  const uit: { pad: string; over: number }[] = [];
  // alleen de cellen aan de wanden van de doos zelf: die van haar ruimte en van de eigen ruimte van een cel (MR27)
  for (const x of alleRuimtes(md).filter((y) => y.pad === "" || !!y.cel)) {
    for (const [sleutel, niveaus] of Object.entries(x.ruimte.inhoud)) {
      niveaus.forEach((niveau, i) => {
        const binnen = `${x.pad ? `${x.pad}/` : ""}${sleutel}.${i}`;
        const soort = niveau.module?.soort;
        // V632 (7) (herstel na het nakijken): ook op een lager niveau: de bak of de inzet moet er langs dezelfde rand uit
        if ((soort === "bak" || soort === "inzet") && (raakt.get(binnen) ?? []).some((k) => k === "links" || k === "rechts")) uit.push({ pad: padInRomp(o, r.romp, binnen), over });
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
  for (const r of alleRompen(o)) {
    const md = r.ontwerp.modulair ?? STANDAARD_MODULAIR;
    if (ruimteLeeg(md.ruimte)) continue;
    const arm = dichteWandenVan(o, r.romp);
    const naad = naadWandenVan(o, r.romp);
    const isBak = isZwenkbak(o, r.romp);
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
            const armKant = [...(l ? [l.kant] : []), ...deur, ...gaten, ...schuif].find((k) => arm.includes(k));
            if (armKant) uit.push({ code: "zwenkArmWand", pad, waarden: { kant: armKant } });
            // (d) V567: de wand aan de naad: wat uitsteekt, opendraait of bovenop ligt: de knop van een lade, een deurtje,
            // een schuifdeksel; een lade met een lusje of een halve maan mag: zij kan open als de bakken uit zijn
            const naadKant = [...(l?.greep === "knop" ? [l.kant] : []), ...deur, ...schuif].find((k) => naad.includes(k));
            if (naadKant) uit.push({ code: "zwenkNaadWand", pad, waarden: { kant: naadKant, naad: m.naad } });
            // (g) V567: een frontplaat ligt óp de wand (FP1): buiten de buitenmaat
            if (l?.frontplaat) uit.push({ code: "zwenkFrontplaat", pad, waarden: { kant: l.kant } });
            // (j) V568: een deurtje in de linker- of de rechterwand van de doos met het scharnier boven draait omhoog
            // (110°) tegen de bodem van de open bak, die buiten die wand op de rand rust (KB5: 2 bij 93 %)
            const zijDeur = !isBak && niveau.deur && !niveau.deur.schot && niveau.deur.scharnier === "boven" && (niveau.deur.kant === "links" || niveau.deur.kant === "rechts");
            if (zijDeur) uit.push({ code: "zwenkDeurBoven", pad, waarden: { kant: niveau.deur!.kant } });
            // (l) V575: een knop op een valklep (het scharnier onder of boven) in een wand van een zwenkbak: de knop raakt
            // de wand of de bodem van de lage bak als het deurtje opengaat (KB5: 2 bij 41 %; boven 0,42 bij 98 %)
            const valKnop = isBak && niveau.deur && !niveau.deur.schot && niveau.deur.greep === "knop" && (niveau.deur.scharnier === "onder" || niveau.deur.scharnier === "boven");
            if (valKnop) uit.push({ code: "zwenkDeurKnop", pad, waarden: { kant: niveau.deur!.kant } });
          }
          const kant = dek?.soort === "klep" ? (dek.kant ?? "achter") : undefined;
          // (e), (f): alleen een cel bovenaan: haar dek komt boven de rand van de romp
          // (f) V568: een valse bodem in een vak van de doos tegen haar linker- of rechterwand gaat er helemaal uit, van
          // elk niveau: zij kan niet langs de open bak (KB5: 1,39 bij 65 %); in een losse bak ligt zij verder naar binnen
          if (!isBak && !binnenin && dek?.soort === "vals" && wanden.some((k) => k === "links" || k === "rechts")) uit.push({ code: "zwenkRand", pad, waarden: { over } });
          if (!bovenaan.get(binnen)) {
            // (i) V567: een klep onder de rand (in de eigen ruimte van een cel of in een losse bak onder een hoger niveau)
            // die naar een wand van de romp scharniert: zij draait 10° voorbij rechtop (KP2) en ligt dan in die wand (in
            // een losse bak scheelt het de wand en de speling van die bak: 1,5 tot 1,7 te weinig in de voorbeelden)
            if (kant !== undefined && wanden.includes(kant)) uit.push({ code: "zwenkKlepWand", pad, waarden: { kant } });
            return;
          }
          if (!isBak) {
            // (f) V567: onder de open bak door kan niets omhoog. In een losse bak (een wand en een speling binnen de wand
            // van de doos) kan het dekseltje er langs; alleen een klep die naar die wand opendraait, raakt de bak
            const zij: Kant[] = wanden.filter((k) => k === "links" || k === "rechts");
            const beweegt = dek?.soort === "klep" || dek?.soort === "los" || niveau.module?.soort === "plateau";
            if (binnenin ? kant !== undefined && zij.includes(kant) : beweegt && zij.length > 0) uit.push({ code: "zwenkRand", pad, waarden: { over } });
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

/** Het gereedschap Zwenk (ZN1, ZN3): de hoogte van de bakken en de doorsnee van de splitpen; null = terug naar de standaard. */
export interface ZwenkWijziging {
  hb?: number | null;
  splitpen?: number | null;
}

/** ZN1, ZN3: het veld `modulair.zwenk` na een wijziging; een leeg veld verdwijnt uit het ontwerp (ontbreekt = de standaard). */
export function metZwenk(o: Ontwerp, w: ZwenkWijziging): Ontwerp {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const nu: Zwenk = { ...(m.zwenk ?? {}) };
  if (w.hb === null) delete nu.hb;
  else if (w.hb !== undefined) nu.hb = w.hb;
  if (w.splitpen === null) delete nu.splitpen;
  else if (w.splitpen !== undefined) nu.splitpen = w.splitpen;
  const { zwenk: _z, ...rest } = m;
  void _z;
  return { ...o, modulair: Object.keys(nu).length ? { ...rest, zwenk: nu } : rest };
}

/** ZN2: één arm in het plan: zijn scharnier, zijn blokken (3 lagen) en zijn twee draaipunten in de dichte stand. */
export interface ZwenkArm {
  naam: ArmNaam;
  scharnier: string;
  blokken: string[];
  /** Het draaipunt in de wand van de doos en dat in de wand van de bak (dicht), in de assen van de doos. */
  inDoos: Vec3;
  inBak: Vec3;
}

/** RP1, ZN1: een zwenkbak in het plan. */
export interface ZwenkBakPlan extends LadetorenRomp {
  kant: "links" | "rechts";
  armen: ZwenkArm[];
  /**
   * ZN4 (V567): de lades van deze bak die door haar wand aan de naad schuiven (naar de andere bak toe): zij kunnen alleen
   * open als de bakken uit zijn en doen in KB5 met de bakken dicht niet mee.
   */
  naadLades: string[];
}

/** ZN1–ZN4, RP3, RP5: de berekende gegevens van de zwenkniveaus in het plan (`TemplateResultaat.modulair.zwenk`). */
export interface ZwenkPlan {
  /** ZN1: de bak bekleed (lengte × breedte × hoogte), haar netto ruimte en Hr, en de naad tussen de bakken. */
  bak: { lengte: number; breedte: number; hoogte: number; netto: { lengte: number; breedte: number }; hr: number };
  naad: number;
  /** ZN2: de armlengte, e, de weg opzij, de rust op de rand en hoe ver de bak halverwege omhoog gaat. */
  arm: number;
  e: number;
  opzij: number;
  rust: number;
  omhoog: number;
  /** ZN2, ZN4: de hoek van de arm dicht, de draai en de hoek open, in graden. */
  beginhoek: number;
  draai: number;
  eindhoek: number;
  /** ZN3: de splitpen en het gat. */
  splitpen: ZwenkMaten["splitpen"];
  /** ZN1, ZN3: de beklede buitenmaat dicht en de beklede lengte open. */
  dicht: ZwenkMaten["dicht"];
  open: ZwenkMaten["open"];
  /** ZN2 (V528): de kleinste lengte van de doos. */
  kleinsteLengte: number;
  /** De bakken (leeg als zij niet gebouwd zijn: `zwenkLengte` of `zwenkHoogte`). */
  bakken: ZwenkBakPlan[];
  /** RP5 (V520): de soorten: de doos, en de bakken (gelijke bakken samen, × 2). */
  soorten: RompSoort[];
}

const schuif = (d: Vec3): Mat => [1, 0, 0, d[0], 0, 1, 0, d[1], 0, 0, 1, d[2]];

/**
 * ZN1–ZN4 (V525–V530): de zwenkniveaus. `berekenRomp` rekent één romp uit als een modulaire doos met één ruimte (de motor
 * van bouw.ts); `voegHulpmiddel` telt gelijke hulpmiddelen op (MG4).
 */
export function bouwZwenk(o: Ontwerp, berekenRomp: (o: Ontwerp, romp?: string) => TemplateResultaat, voegHulpmiddel: (lijst: Hulpmiddel[], h: Hulpmiddel) => void): TemplateResultaat {
  const maten = zwenkMaten(o);
  const { t, p, doos, bak } = maten;
  const rompen = alleRompen(o);
  const soorten = rompSoorten(o);
  const fouten = zwenkFouten(o);
  // ZN2 (V528; MR22: een maat die een kader breekt, gaat door met een melding): passen de armen niet (`zwenkLengte`) of
  // de draaipunten niet (`zwenkHoogte`), dan worden de bakken en de armen gemeld en NIET gebouwd: de doos staat er alleen
  const metBakken = !fouten.some((f) => f.code === "zwenkLengte" || f.code === "zwenkHoogte");
  const doosR = berekenRomp(rompen[0]!.ontwerp);
  const meldingen: TemplateMelding[] = [];
  const gezien = new Set<string>();
  // RP5, MR22 (stap D, V581): een melding van een romp (de doos, een zwenkbak) noemt haar romp (`romp`); een gelijke
  // melding van een andere romp staat er één keer, met beide rompen
  const perMelding = new Map<string, TemplateMelding>();
  const meld = (lijst: TemplateMelding[], romp?: string) => {
    for (const x of lijst) {
      const k = JSON.stringify(x);
      const al = perMelding.get(k);
      if (al && romp !== undefined && al.rompen && !al.rompen.includes(romp)) al.rompen.push(romp);
      if (!gezien.has(k)) {
        const nieuw: TemplateMelding = romp !== undefined ? { ...x, rompen: [romp] } : x;
        perMelding.set(k, nieuw);
        meldingen.push(nieuw);
      }
      gezien.add(k);
    }
  };
  const kleinsteLengte = zwenkKleinsteLengte(o);
  const graden = (rad: number) => (rad * 180) / Math.PI;
  const plan: ZwenkPlan = {
    bak: { lengte: r6(bak.bekleed.lengte), breedte: r6(bak.bekleed.breedte), hoogte: r6(bak.bekleed.hoogte), netto: { lengte: r6(bak.netto.lengte), breedte: r6(bak.netto.breedte) }, hr: r6(maten.hr) },
    naad: maten.naad,
    arm: maten.arm,
    e: maten.e,
    opzij: maten.opzij,
    rust: maten.rust,
    omhoog: maten.omhoog,
    beginhoek: graden(maten.beginhoek),
    draai: graden(maten.draai),
    eindhoek: graden(Math.PI - maten.beginhoek),
    splitpen: maten.splitpen,
    dicht: maten.dicht,
    open: maten.open,
    kleinsteLengte,
    bakken: [],
    soorten,
  };
  const eind = (r: TemplateResultaat): TemplateResultaat => {
    // ZN2 (V556; V571): de melding van `zwenkHoogte` zegt welk deel te laag is: een eigen tekst voor de bak en de doos
    meld(fouten.map((f) => ({ code: `zwenk-${f.code}${f.code === "zwenkHoogte" ? (f.waarden.deel === "doos" ? "Doos" : "Bak") : ""}`, waarden: f.waarden })));
    // V630 (6a): een losse bak of een inzet onder de open zwenkbak: toegestaan en gemeld (één keer, ook bij meer vakken)
    if (metBakken) meld(zwenkLosseBakken(o).map((f) => ({ code: "zwenk-zwenkLosseBak", waarden: { over: f.over } })));
    // RP1, RP6: een romp zonder plaats (een naam van een andere basis, uit een bestand): bewaard, niet gebouwd, gemeld
    meld(rompenZonderPlaats(o).map((naam) => ({ code: "romp-zonder-plaats", waarden: { romp: naam } })));
    return { ...r, meldingen };
  };
  if (!metBakken) {
    meld(doosR.meldingen, rompen[0]!.romp);
    return eind({ ...doosR, modulair: { ...(doosR.modulair ?? { bakken: [], steunen: [], cellen: [] }), zwenk: plan } });
  }

  // ---- de assen: die van de doos (x = de lengte, 0 = het midden; y omhoog, 0 = de onderkant; z = de breedte, +z voor)
  const Lb = doos.bekleed.lengte;
  const Wk = doos.karton.breedte;
  // ZN1: de bak ligt met haar bodem op de beklede rand van de doos; ZN2: de draaipunten 20 eronder en 20 erboven
  const yRand = doos.bekleed.hoogte;
  const yDoos = yRand - ZWENK.draai;
  const yBak = yRand + ZWENK.draai;
  const gelijk = soorten.filter((s) => s.rompen.includes(ZWENK_LINKS) || s.rompen.includes(ZWENK_RECHTS)).length === 1;
  const armBlokken: Blok3D[] = [];
  const armScharnieren: Scharnier[] = [];
  const geplaatst: GeplaatsteRomp[] = [];
  for (const [i, x] of rompen.slice(1).entries()) {
    const kant = x.romp === ZWENK_LINKS ? ("links" as const) : ("rechts" as const);
    // links ligt de kopwand van de doos op −x en zwenkt de bak naar −x; rechts gespiegeld
    const s = kant === "links" ? -1 : 1;
    // ZN1: het buiteneind van de beklede bak gelijk met de beklede kopwand van de doos
    const matrix = schuif([r6(s * (Lb / 2 - bak.bekleed.lengte / 2)), yRand, 0]);
    // ZN4: de arm draait om de as door de wand (z); links tegen de klok in van voren gezien (+z), rechts met de klok mee
    const as: Vec3 = [0, 0, -s];
    const xDoos = (j: 0 | 1) => s * (Lb / 2 - maten.inDoos[j]);
    // (niet afgerond: de bak komt open precies op dezelfde hoogte uit)
    const xBak = (j: 0 | 1) => s * (Lb / 2 - maten.inBak[j]);
    const armen: ZwenkArm[] = [];
    const bakScharnier = x.romp;
    const eersteArm = `${x.romp}.arm.${ARMEN[0]}`;
    for (const naam of ARMEN) {
      const j = naam.endsWith("1") ? 0 : 1;
      const voor = naam.startsWith("voor") ? 1 : -1;
      // ZN2, ZN3: de arm ligt buiten op de beklede wand: het papier van de wand (p), het papier van de arm (p), dan 3 lagen
      const z0 = Wk / 2 + 2 * p;
      const inDoos: Vec3 = [xDoos(j), yDoos, r6(voor * (z0 + (ZWENK.armLagen * t) / 2))];
      const inBak: Vec3 = [xBak(j), yBak, inDoos[2]];
      // ZN2: de plaat (de armlengte + 15) × 15 met rechte einden, 7,5 voorbij elk draaipunt; eerst plat naar het midden
      // van de doos (de hoek 0), dan om het draaipunt in de doos naar de beginhoek
      const naarMidden = -s;
      const stand = draaiMat([inDoos[0], inDoos[1], 0], as, maten.beginhoek);
      const blokken: string[] = [];
      for (let laag = 0; laag < ZWENK.armLagen; laag++) {
        const id = `${x.voor}${ARM_CODE}.${naam}.${laag + 1}`;
        const a: Vec3 = [inDoos[0] - (naarMidden * ZWENK.armBreed) / 2, yDoos - ZWENK.armBreed / 2, voor * (z0 + laag * t)];
        const b: Vec3 = [inDoos[0] + naarMidden * (maten.arm + ZWENK.armBreed / 2), yDoos + ZWENK.armBreed / 2, voor * (z0 + (laag + 1) * t)];
        armBlokken.push(transformeer(blokTussen(id, ARM_CODE, GROEP_ARM, a, b), stand));
        blokken.push(id);
      }
      const eerste = naam === ARMEN[0];
      const scharnier = `${x.romp}.arm.${naam}`;
      // ZN4, RP3 (c): de eerste arm is het vrije scharnier (om zijn draaipunt in de doos); elke andere arm hangt aan de
      // bak (om zijn draaipunt in de bak) met `recht`: min de hoek van de bak = de hoek van de eerste arm
      armScharnieren.push(
        eerste
          ? { id: scharnier, blokken, punt: inDoos, as, hoek: maten.draai, volgorde: 1, fase: 1 }
          : { id: scharnier, blokken, punt: inBak, as, hoek: maten.draai, ouder: bakScharnier, volgorde: 1, fase: 1, recht: true },
      );
      armen.push({ naam, scharnier, blokken, inDoos, inBak });
    }
    const info: ZwenkBakPlan = { romp: x.romp, voor: x.voor, scharnier: bakScharnier, matrix, soort: soorten.findIndex((y) => y.rompen.includes(x.romp)), kant, armen, naadLades: [] };
    // ZN4, RP3 (c): de bak is het kind van de eerste arm met de tegengestelde hoek (`recht`): zij blijft recht
    const g = plaatsRomp(berekenRomp(x.ontwerp, x.romp), info, { punt: armen[0]!.inBak, as, hoek: -maten.draai, ouder: eersteArm, volgorde: 1, fase: 1, recht: true }, gelijk || i === 0 ? ZWENK_LETTER : ZWENK_LETTER_RECHTS);
    // ZN4 (V567): de naad ligt voor de linker bak op +x, voor de rechter op −x
    // (een schuifdeksel is geen lade: het is daar geweigerd, `zwenkNaadWand`, en doet uit een bestand wel mee)
    info.naadLades = g.lades.filter((l) => l.richting[0] * -s > 0.5 && !l.id.startsWith(`${x.voor}schuif.`)).map((l) => l.id);
    geplaatst.push(g);
    plan.bakken.push(info);
  }

  // ---- RP3 (a): fase 1 de bakken; fase 2 wat in de doos zit (en in de bakken: `plaatsRomp`); een lade in een losse bak fase 3
  // (V567, V568: wat onder een dek ligt dat beweegt, een fase later: `onderDek`)
  const later = onderDek(doosR);
  const doosScharnieren = (doosR.scharnieren ?? []).map((s): Scharnier => ({ ...s, fase: 2 + (later.get(s.id) ?? 0) }));
  const doosLades = (doosR.lades ?? []).map((l): Ladebeweging => ({ ...l, fase: ladeFase(l, 2, later) }));
  meld(doosR.meldingen, rompen[0]!.romp);
  for (const g of geplaatst) meld(g.r.meldingen, g.info.romp);

  // MU9 (stap D, V577): de losse bakken van de doos en van de zwenkbakken, voor "Uit elkaar"
  const rompBakken = [...rompBakkenVan(doosR, schuif([0, 0, 0]), "", ""), ...geplaatst.flatMap((g) => g.bakken)];

  // ---- ZN2: de armen in de stuklijst: 3 platen per arm; ZN3: de splitpennen onder Hulpmiddelen
  const armKarton: Plaat = metCode(ARM_CODE, karton(maten.armplaat.lengte, maten.armplaat.breedte, "overig", maten.armplaat.platen));
  const hulpmiddelen: Hulpmiddel[] = [];
  for (const h of [...(doosR.hulpmiddelen ?? []), ...geplaatst.flatMap((g) => g.r.hulpmiddelen ?? [])]) voegHulpmiddel(hulpmiddelen, { ...h });
  hulpmiddelen.push({ code: SPLITPEN_CODE, lengte: maten.splitpen.lengte, breedte: maten.splitpen.doorsnee, aantal: maten.splitpen.aantal });
  // ZN2, V602 (stap E): de bekleding van de armen: één vel per arm om de drie lagen heen. De omslag is de dikte van de arm
  // en dan tot 0,5 voor het midden van de binnenkant: de twee lange flappen raken elkaar bijna en dekken de binnenkant
  // (die tegen de wand ligt); een los vel op de binnenkant is niet nodig
  // H3, BK2, V886 (0.9.7, stap F; vraag 7; vervangt V669): de knip van 45° zoals bij een frontplaat: de dikte van de arm × √2 (bij 6 dik: 8,5)
  const armen = plan.bakken.flatMap((x) => x.armen.map((a) => a.blokken));
  const armDik = ZWENK.armLagen * t;
  const RANDEN = ["boven", "onder", "links", "rechts"] as const;
  const armVlak = vlak(ARM_VLAK, "buiten", "vrij-plaat", { Lo: maten.armplaat.lengte, Wo: maten.armplaat.breedte, Ho: armDik }, plan.bakken.flatMap((x) => x.armen.flatMap((a) => a.blokken.map((id, i) => {
    // PZ3 (stap F): de binnenste laag heeft ook haar kant tegen de wand: de twee flappen dekken die (V602)
    const [weg, naarWand] = a.naam.startsWith("voor") ? (["voor", "achter"] as const) : (["achter", "voor"] as const);
    return { id, zijde: "buiten" as const, alleen: [...(i === 0 ? [naarWand] : []), ...(i === ZWENK.armLagen - 1 ? [weg] : []), ...RANDEN] };
  }))), "plaatBekleden", {
    randen: { boven: "omslag", onder: "omslag" },
    extra: { t: armDik, plaat: { lengte: maten.armplaat.lengte, breedte: maten.armplaat.breedte, omslag: r6(armDik + maten.armplaat.breedte / 2 - 0.5), aantal: armen.length, doel: armen } },
  });
  // RP5, V585, V601 (stap E): de doos en elke soort zwenkbak zijn in de handleiding een losse doos; eerst hun buitenkant,
  // dan de armen (ZN3), dan de binnenkant en de inhoud
  const rompDelen: RompDeel[] = [
    { id: BASIS.zwenk.segment, romp: rompen[0]!.romp, voor: "", aantal: 1, naam: { sleutel: "onderdeel.zwenkDoos" }, onderdelen: [BASIS.zwenk.segment, "legplank", "lade"], samen: ["ladePassen"], montage: ARMEN_OP_DOOS },
    ...geplaatst.filter((_, i) => i === 0 || !gelijk).map((x, i): RompDeel => ({
      id: i === 0 ? ZWENKBAK : ZWENK_RECHTS,
      romp: x.info.romp,
      voor: x.info.voor,
      aantal: gelijk ? geplaatst.length : 1,
      ...(gelijk ? { ook: geplaatst.slice(1).map((y) => y.info.voor) } : {}),
      naam: { sleutel: gelijk ? "onderdeel.zwenkBak" : i === 0 ? "onderdeel.zwenkBakLinks" : "onderdeel.zwenkBakRechts" },
      onderdelen: [i === 0 ? ZWENKBAK : ZWENK_RECHTS, "legplank", "lade"],
      samen: ["ladePassen"],
      montage: BAKKEN_OP_ARMEN,
    })),
  ];
  const band = voegBand([doosR.band ?? [], ...geplaatst.map((g) => g.r.band ?? [])]);
  const vangers = [...(doosR.vangers ?? []), ...geplaatst.flatMap((g) => g.vangers)];
  const vouwkarton = [...(doosR.vouwkarton ?? []), ...geplaatst.flatMap((g) => g.r.vouwkarton ?? [])];
  const linnenScharnieren = [...(doosR.linnenScharnieren ?? []), ...geplaatst.flatMap((g) => g.linnenScharnieren)];
  const lades = [...doosLades, ...geplaatst.flatMap((g) => g.lades)];
  return eind({
    ...doosR,
    // RP5 (V520, V554): de doos, dan de bakken (gelijke bakken: één set met × 2, de codes met Z), dan de armen
    karton: [...doosR.karton, ...voegSamen(geplaatst.flatMap((g) => g.r.karton)), armKarton],
    blokken: [...doosR.blokken, ...geplaatst.flatMap((g) => g.blokken), ...armBlokken],
    bekleding: [...doosR.bekleding, ...geplaatst.flatMap((g) => g.r.bekleding), armVlak],
    // de buitenmaat van het karton, dicht (zoals elke template; de beklede maat van ZN1 en ZN3 staat in het plan)
    // ZN3 (V529; herstel na de volledigheidscontrole, V571): "de buitenmaat van de doos telt de armen en de koppen mee:
    // per kant 3t + 2p + 1,5": het karton 154 + 2 × 7,9 = 169,8 (bekleed 170,2). Het scherm en het voorblad lezen deze
    // maat; zonder de koppen (166,8) paste de doos niet in de ruimte die zij noemden
    buitenmaat: { lengte: doos.karton.lengte, breedte: r6(Wk + 2 * maten.perKant), hoogte: r6(yRand + bak.karton.hoogte) },
    segmenten: Object.assign({}, doosR.segmenten, ...geplaatst.map((g) => g.r.segmenten)) as TemplateResultaat["segmenten"],
    meldingen,
    scharnieren: [...armScharnieren.filter((s) => !s.ouder), ...geplaatst.map((g) => g.scharnier), ...armScharnieren.filter((s) => s.ouder), ...doosScharnieren, ...geplaatst.flatMap((g) => g.scharnieren)],
    ...(lades.length ? { lades } : {}),
    ...(band.length ? { band } : {}),
    hulpmiddelen,
    ...(vangers.length ? { vangers } : {}),
    ...(vouwkarton.length ? { vouwkarton } : {}),
    ...(linnenScharnieren.length ? { linnenScharnieren } : {}),
    modulair: { bakken: [], steunen: [], cellen: [...(doosR.modulair?.cellen ?? []), ...geplaatst.flatMap((g) => g.cellen)], zwenk: plan, rompDelen, ...(rompBakken.length ? { rompBakken } : {}) },
  });
}

/**
 * ZN3 (0.9.6, stap D; V557, V577): de koppen van de splitpennen voor de 3D-weergave: per arm twee ronde koppen, buiten op
 * de arm, op zijn draaipunt in de doos en op dat in de bak (16 bij twee bakken). Een kop is een schijf van de doorsnee
 * van de splitpen + 4, 1,5 dik (ZN3: de kop telt 1,5 in de buitenmaat). Hij volgt de buitenste laag van zijn arm
 * (`volgt`): de kop ligt op een draaipunt en blijft daar in elke stand. De gaten liggen onder de koppen en worden niet
 * getekend. Geen karton en niet in `blokken`: de stuklijst, de buitenmaat en KB5 veranderen niet.
 */
export function splitpenBlokken(r: Pick<TemplateResultaat, "modulair" | "blokken">): Blok3D[] {
  const plan = r.modulair?.zwenk;
  if (!plan) return [];
  const straal = (plan.splitpen.doorsnee + SPLITPEN_KOP_RAND) / 2;
  const schijf = (x: number, y: number): [number, number][] => Array.from({ length: 16 }, (_, i) => [x + straal * Math.cos((i * Math.PI) / 8), y + straal * Math.sin((i * Math.PI) / 8)] as [number, number]);
  return plan.bakken.flatMap((bak) =>
    bak.armen.flatMap((arm) => {
      const lagen = arm.blokken.flatMap((id) => r.blokken.filter((b) => b.id === id));
      if (!lagen.length) return [];
      // de buitenkant van de arm: voor op +z, achter op −z
      const voor = arm.inDoos[2] >= 0 ? 1 : -1;
      const buiten = voor > 0 ? Math.max(...lagen.map((b) => b.max[2])) : Math.min(...lagen.map((b) => b.min[2]));
      const laag = lagen.find((b) => (voor > 0 ? b.max[2] : b.min[2]) === buiten) ?? lagen[lagen.length - 1]!;
      const [z0, z1] = voor > 0 ? [buiten, buiten + ZWENK.kop] : [buiten - ZWENK.kop, buiten];
      return ([["doos", arm.inDoos], ["bak", arm.inBak]] as const).map(([waar, punt]): Blok3D => ({ ...prismaBlok(`${arm.scharnier}.splitpen.${waar}`, SPLITPEN_CODE, GROEP_SPLITPEN, 2, schijf(punt[0], punt[1]), z0, z1), materiaal: "papier", volgt: laag.id }));
    }),
  );
}

/** ZN4: de standen van de zwenkniveaus: dicht, halverwege (de armen loodrecht), open (de bakken uit, de rest dicht) en alles open. */
export type ZwenkStand = "dicht" | "half" | "open" | "allesOpen";

/**
 * ZN4, RP3: de stand van de beweging voor een stand van de zwenkniveaus. `bak` (de naam van de romp): alleen die bak
 * beweegt; zonder: beide.
 */
export function zwenkStand(r: Pick<Beweging, "scharnieren" | "lades">, stand: ZwenkStand, bak?: string): Stand {
  const dicht = standInFasen(r, 0);
  if (stand === "dicht") return dicht;
  const s = stand === "allesOpen" ? standInFasen(r, 1) : standInFasen(r, 0, [stand === "half" ? 0.5 : 1]);
  if (bak === undefined) return s;
  // één bak: het vrije scharnier van de andere bak (haar eerste arm) blijft dicht
  const ander = (r.scharnieren ?? []).filter((x) => (x.fase ?? 1) === 1 && !x.recht && !x.id.startsWith(`${bak}.`)).map((x) => x.id);
  return { ...s, scharnieren: { ...s.scharnieren, ...Object.fromEntries(ander.map((id) => [id, 0])) } };
}

/**
 * OD4, AR2, RP5, ZN3 (stap E, V601, V603): de onderdelen en de samenvoegingen: de doos (soort bak) met alles wat erin
 * vastzit, haar ladeplanken en lades, de zwenkbak (soort bak, per bak een exemplaar) en de armen (soort plaat, per arm een
 * exemplaar). ZN3: eerst buiten bekleden, dan de armen met de splitpennen aan de doos, dan de doos binnen; dan de bakken
 * aan de armen, dan de bakken binnen.
 */
export function zwenkBouwplan(r: TemplateResultaat): Bouwplan {
  const voorvoegsels = (r.modulair?.zwenk?.bakken ?? []).map((x) => x.voor);
  const bakVan = (b: Blok3D) => voorvoegsels.find((v) => b.id.startsWith(v));
  const ladeVan = new Map((r.lades ?? []).flatMap((l) => l.blokken.map((b) => [b, l.id] as const)));
  const inLade = (b: Blok3D) => ladeVan.has(b.volgt ?? b.id);
  const arm = (b: Blok3D) => b.groep === GROEP_ARM;
  const legplank = (b: Blok3D) => b.groep === "legplank";
  const rest = (b: Blok3D) => !arm(b) && !legplank(b) && !inLade(b);
  // RP5 (V520, V554; V569): gelijke bakken zijn één onderdeel "Zwenkbak" (× 2); heeft de rechter bak een andere inhoud,
  // dan is zij een eigen soort: "Zwenkbak links" en "Zwenkbak rechts", elk met haar eigen blokken, codes (ZR) en vlakken
  const plan = r.modulair?.zwenk;
  const apart = !!plan && new Set(plan.bakken.map((x) => x.soort)).size > 1;
  const rechtsVoor = plan?.bakken.find((x) => x.romp === ZWENK_RECHTS)?.voor;
  const bakDelen: OnderdeelDef[] = apart
    ? [
        { id: ZWENKBAK, soort: "bak", bij: (b) => rest(b) && bakVan(b) !== undefined && bakVan(b) !== rechtsVoor, naam: "onderdeel.zwenkBakLinks", lid: "lid.zwenkBakLinks" },
        { id: ZWENK_RECHTS, soort: "bak", bij: (b) => rest(b) && bakVan(b) === rechtsVoor, naam: "onderdeel.zwenkBakRechts", lid: "lid.zwenkBakRechts" },
      ]
    : [{ id: ZWENKBAK, soort: "bak", bij: (b) => rest(b) && bakVan(b) !== undefined, exemplaar: (b) => bakVan(b) ?? "", naam: "onderdeel.zwenkBak", lid: "lid.zwenkBak" }];
  // (de ladeplanken en de lades vóór de zwenkbakken: zij zijn af als de bakken op de armen komen, V601)
  const delen: OnderdeelDef[] = [
    { id: "bak", soort: "bak", bij: (b) => rest(b) && bakVan(b) === undefined, naam: "onderdeel.zwenkDoos", lid: "lid.zwenkDoos" },
    { id: "legplank", soort: "legplank", bij: (b) => legplank(b) && !inLade(b), exemplaar: (b) => b.id, naam: "onderdeel.ladeplankBoven", lid: "lid.ladeplank" },
    { id: "lade", soort: "lade", bij: inLade, exemplaar: (b) => ladeVan.get(b.volgt ?? b.id) ?? "1" },
    ...bakDelen,
    { id: "arm", soort: "plaat", bij: arm, exemplaar: (b) => b.id.replace(/\.\d+$/, ""), naam: "onderdeel.zwenkArm", lid: "lid.zwenkArm" },
  ];
  const heeft = (d: OnderdeelDef) => r.blokken.some(d.bij);
  const deel = (id: string) => delen.find((d) => d.id === id)!;
  const bakIds = bakDelen.filter(heeft).map((d) => d.id);
  const metArmen = bakIds.length > 0 && heeft(deel("arm"));
  return {
    delen: delen.filter(heeft),
    samen: [
      ...(metArmen
        ? [
            // ZN3, V603: de armen op de beklede buitenkant van de doos; daarna pas haar binnenkant
            { id: ARMEN_OP_DOOS, delen: ["bak", "arm"], verbinding: "splitpen" as const, fase: { bak: 3, arm: 7 }, voor: { bak: 4 } },
            { id: BAKKEN_OP_ARMEN, delen: ["bak", "arm", ...bakIds], verbinding: "splitpen" as const, na: [ARMEN_OP_DOOS], fase: { bak: 7, arm: 7, ...Object.fromEntries(bakIds.map((id) => [id, 3])) }, voor: Object.fromEntries(bakIds.map((id) => [id, 4])) },
          ]
        : []),
      ...(heeft(deel("lade")) ? [{ id: "ladePassen", delen: ["bak", "lade"], verbinding: "schuif" as const, meetNa: true }] : []),
    ],
  };
}
