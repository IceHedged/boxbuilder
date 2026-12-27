// H27, 27.31 LO1, LO2 (V531, V532; met RP1, RP3 en RP5; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de basis
// ladetoren, naar de afbeelding van de gebruiker (docs/0.9.6/bron/ladetoren.jpg): een vast middendeel (een bak op zijn
// kant, open naar voren) met twee rompen met lades. De rompen scharnieren als deuren (D2: BB15, BB16) aan de twee
// voorranden van het middendeel. Dicht staan zij vóór het middendeel, met de ladefronten naar elkaar; open staan zij
// links en rechts ernaast, met de lades naar voren.
//
// Zo werkt de kern ermee: elke romp is een gewone modulaire doos met één ruimte (RP1, `rompOntwerp`): de bestaande motor
// rekent haar uit in haar eigen assen (voor = de kant met de lades). Dit bestand zet de twee uitkomsten op hun plaats
// (een kwartslag om de verticale as: een draaiing, geen spiegeling), bouwt het middendeel en de beweging (RP3: de rompen
// in fase 1, de lades in fase 2, `inScharnier`) en telt de stuklijst op (RP5: gelijke rompen één set met × 2).
// Zuivere functies, geen DOM.
import { rondKarton } from "../afronden";
import type { Bouwplan, OnderdeelDef } from "../bouwplan";
import { bouwBak, type Bak } from "../bouwstenen/bak";
import { bouwSluiting } from "../bouwstenen/sluiting";
import { bouwLade, DIKTE_LUSJE, kortLusje, LUSJE, lusjeEindBoven, type Lade as LadeMaten } from "../bouwstenen/lade";
import { karton, type Plaat } from "../bouwstenen/karton";
import { bakBinnen, bakBuiten, binnen, buiten, ladeVlakken, vlak, type Bekledingsvlak, type Zijde6 } from "../bekleding/vlakken";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../ontwerp";
import { blokTussen, matPunt, matRichting, transformeer, vlakAssen, type Blok3D, type Ladebeweging, type Mat, type Scharnier, type Vec3 } from "../ruimte";
import type { LinnenScharnier } from "../scharnieren";
import { standInFasen, type Beweging, type Stand } from "../stand";
import { DEUR_OPEN, deurScharnierVlak } from "../templates/d2-diagonale-deuren";
import { ladeDelen, metCode, voegSamen } from "../templates/gemeen";
import type { Hulpmiddel, Linnendeel, TemplateMelding, TemplateResultaat, VangerResultaat } from "../templates/type";
import { BASIS } from "./basis";
import { klepZijden } from "./cellen";
import { alleRuimtes, dekLooptDoor, ETIKET, FRONTPLAAT_DIKTE, ladeIn, LADETOREN, STANDAARD_MODULAIR, type Kant, type Ladetoren, type Niveau } from "./boom";
import { dekGreep, knopMaat, LIPJE } from "./grepen";
import { knopBlok } from "./module/greep";
import { LADE_KADER } from "./kaders";
import type { CelPlaats, LadeplankPlaats, RompBak, RompDeel } from "./module/gedeeld";
import { BAK_BEWEGING } from "./module/lade";
import { vangerAssen } from "./module/vanger";
import { alleRompen, dichteWandenVan, padInRomp, ROMP_RECHTS, rompenZonderPlaats, rompSoorten, type RompSoort } from "./rompen";

/** LO2: een romp draait 90° open. */
export const ROMP_OPEN = 90;
/** LO2 (H18.1): ten hoogste 110°, zoals de deuren van D2. */
export const ROMP_MAX = DEUR_OPEN;
/** LO1: tussen het middendeel en de dichte rompen ligt c = 1. */
export const ROMP_C = 1;
/** LO1: de ids van de scharnieren van de linker en de rechter romp. */
export const ROMP_SCHARNIER = { links: "rompLinks", rechts: "rompRechts" } as const;
/** LO1 (H11.4, H11.5): de id van de beweging van de lade onderin het middendeel. */
export const MIDDEN_LADE = "middenLade";
/** RP5, V552: de codes van een rechter romp met een eigen inhoud krijgen deze letter erachter (A → AR, LB1 → LB1R). */
export const ROMP_CODE = "R";

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** Is dit de basis ladetoren (de tabel BASIS: twee rompen)? */
export const isLadetoren = (o: Pick<Ontwerp, "modulair">): boolean => BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "twee";

/** De cellen van een romp die aan haar eigen wanden liggen: de cellen van haar ruimte en van de eigen ruimte van een cel (MR27). */
export function* wandCellen(o: Ontwerp): Generator<{ romp: string; pad: string; niveau: Niveau; /** De niveaus van het vak van de cel (V632 (2)). */ niveaus: readonly Niveau[] }> {
  for (const r of alleRompen(o)) {
    const m = r.ontwerp.modulair ?? STANDAARD_MODULAIR;
    for (const x of alleRuimtes(m)) {
      if (x.pad !== "" && !x.cel) continue;
      for (const [sleutel, niveaus] of Object.entries(x.ruimte.inhoud)) {
        for (const [i, niveau] of niveaus.entries()) yield { romp: r.romp, pad: padInRomp(o, r.romp, `${x.pad ? `${x.pad}/` : ""}${sleutel}.${i}`), niveau, niveaus };
      }
    }
  }
}

/**
 * LO1 (V623, besluit van de gebruiker, 24 december 2026): wat elke greep aan de naad van een romp vraagt: `uitsteek` =
 * zo ver steekt zij voor de voorrand van de romp uit; `vrij` = 1 als de gebouwde naad daar 1 speling bij krijgt (een harde
 * greep: een knop of een etiketvak), anders 0.
 * - een halve maan: niets; een lusje zonder frontplaat: niets (het front ligt `LUSJE_TERUG` terug, `ladeInCel`);
 * - een knop: zijn hoogte + p, met 1 vrij (GP4);
 * - een frontplaat: haar dikte + 2p; met een lusje erop + 0,6; met een knop of een etiketvak (V538: 1 + 2p) erop zoals
 *   altijd, met 1 vrij;
 * - V570: een deurtje in de voorwand (LO2 sluit alleen de drie andere wanden; niet in een schot, DH1): het lipje 0,6
 *   (GP2) of de knop zijn hoogte + p met 1 vrij. Zonder dat raken twee knoppen elkaar in de dichte stand (KB5).
 */
export function naadGrepen(o: Ontwerp): { uitsteek: number; vrij: 0 | 1 }[] {
  const uit: { uitsteek: number; vrij: 0 | 1 }[] = [];
  for (const { niveau } of wandCellen(o)) {
    const d = niveau.deur;
    if (d && d.kant === "voor" && !d.schot) {
      const greep = dekGreep(d.greep);
      uit.push(greep === "knop" ? { uitsteek: r6(knopMaat(d.knop).hoogte + P), vrij: 1 } : { uitsteek: greep === "lipje" ? LIPJE.dikte : 0, vrij: 0 });
    }
    const l = ladeIn(niveau);
    if (!l || l.kant !== "voor") continue;
    const greep = l.greep ?? "lusje";
    const plaat = l.frontplaat ? (l.frontplaat.dikte ?? FRONTPLAAT_DIKTE) + 2 * P : 0;
    // SI3 (0.9.6, V538): een etiketvak op de frontplaat steekt met zijn beklede bord 1 + 2p = 1,4 voor de frontplaat uit
    const etiket = l.frontplaat && l.etiketvak ? ETIKET.bord + 2 * P : 0;
    const op = greep === "knop" ? knopMaat(l.knop).hoogte + P : greep === "lusje" && l.frontplaat ? DIKTE_LUSJE : 0;
    uit.push({ uitsteek: r6(plaat + Math.max(op, etiket)), vrij: greep === "knop" || etiket > 0 ? 1 : 0 });
  }
  return uit;
}

/** LO1: wat het verst voor de voorrand van een romp uitsteekt, over beide rompen (`naadGrepen`); niets: 0. */
export const ladeUitsteek = (o: Ontwerp): number => Math.max(0, ...naadGrepen(o).map((g) => g.uitsteek));

/**
 * LO1 (V623): de naad van de formule: 2 × wat een greep uitsteekt, + 1 bij een harde greep; de grootste over beide rompen
 * telt voor het geheel (één knop is genoeg). Niets steekt uit: 0, de beklede rompen sluiten tegen elkaar.
 */
export const ladetorenNaad = (o: Ontwerp): number => r6(Math.max(0, ...naadGrepen(o).map((g) => 2 * g.uitsteek + g.vrij)));

/** LO1: de maten van de ladetoren (alle in mm; "bekleed" = met het papier, zoals het voorbeeld van LO1). */
export interface LadetorenMaten {
  t: number;
  p: number;
  /** LO1, H11.1: één romp: een bak van binnen Li × Wi × Hi (de breedte van het front, de diepte, de hoogte). */
  romp: Bak;
  /** LO1: wat het verst voor de voorrand van een romp uitsteekt (`ladeUitsteek`). */
  uitsteek: number;
  /** LO1 (V623): de naad van de formule (`ladetorenNaad`): 0 als niets uitsteekt. */
  naadFormule: number;
  /** LO1: de naad zoals gebouwd: de beklede breedte van het middendeel − 2 × de beklede diepte van een romp (nooit krapper dan de formule). */
  naad: number;
  /** LO1: de diepte Dm van het middendeel (karton). */
  dm: number;
  /** LO1, H11.1: het middendeel: een bak op zijn kant: `karton.lengte` = de breedte, `karton.breedte` = de hoogte, `karton.hoogte` = de diepte. */
  midden: Bak;
  /** LO1: c = 1 tussen het middendeel en de dichte rompen. */
  c: number;
  /** LO1: de beklede buitenmaat dicht: breed × diep × hoog. */
  dicht: { breed: number; diep: number; hoog: number };
  /** LO1: de beklede breedte open: de breedte + 2 × (de beklede breedte van het front + c). */
  open: { breed: number };
  /** LO1, BB15, BB16 (V532): de stroken van linnen per romp: buiten (2 × 10 + t) × (de hoogte − 4), binnen 2 × 10 × (de hoogte − 4). */
  stroken: { buiten: { breedte: number; lengte: number }; binnen: { breedte: number; lengte: number }; aantal: number };
  /** LO1 (H11.4, H11.5): de lade onderin het middendeel, als zij er is: het ladevak en de lade. */
  lade?: { vak: { lengte: number; hoogte: number; diepte: number }; maten: LadeMaten; /** GP4 (V582): met een knop: zo ver ligt het front terug, en de knop. */ terug?: number; knop?: { doorsnee: number; hoogte: number } };
}

/**
 * LO1, GP4 (0.9.6, stap D; V582): zo ver ligt het front van de lade onderin terug van de voorrand van het middendeel. Met
 * een lusje: 0 (het lusje is 0,6 en past in c = 1). Met een knop: de hoogte van de knop + 2p − c, naar boven op 0,5
 * (10 + 0,4 − 1 → 9,5): de dichte rompen staan c voor het middendeel en raken de knop niet (KB5).
 */
export function middenLadeTerug(greep: "lusje" | "knop" | undefined): number {
  return greep === "knop" ? Math.max(0, Math.ceil((knopMaat().hoogte + 2 * P - ROMP_C) * 2 - 1e-9) / 2) : 0;
}

/** LO1: het veld `modulair.ladetoren` met de standaard voor wat ontbreekt. */
export function ladetorenKeuze(o: Pick<Ontwerp, "modulair">): Required<Pick<Ladetoren, "dm">> & Ladetoren {
  const k = o.modulair?.ladetoren ?? {};
  return { ...k, dm: k.dm ?? LADETOREN.dm };
}

/**
 * LO1 (V531): de maten van de ladetoren uit de invoer (Li, Wi en Hi van één romp, Dm van het middendeel). De naad:
 * `ladetorenNaad` (V623); de breedte van het middendeel (karton) = 2 × de beklede diepte van een romp + de naad −
 * 2p, naar boven op 0,5 (H1.1: het ligt óm de rompen); zijn hoogte = de hoogte van de romp (karton).
 */
export function ladetorenMaten(o: Ontwerp): LadetorenMaten {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const p = P;
  // LO1, H11.1: de romp is een bak: karton Li + 2t × Wi + 2t × Hi + t; bekleed + 2p, + 2p, + p
  const romp = bouwBak(waarde(o, "Li"), waarde(o, "Wi"), waarde(o, "Hi"), t, p);
  const uitsteek = ladeUitsteek(o);
  // LO1 (V623): de naad tussen de rompen: 2 × wat uitsteekt (+ 1 bij een harde greep); met lusjes of halve manen 0
  const naadFormule = ladetorenNaad(o);
  // LO1: de breedte van het middendeel (karton), naar boven op 0,5
  const breed = rondKarton(r6(2 * romp.bekleed.breedte + naadFormule - 2 * p), "om");
  const keuze = ladetorenKeuze(o);
  const dm = keuze.dm;
  // LO1, H11.1: een bak op zijn kant, open naar voren: zijn bodem A is de achterwand (Li = de breedte − 2t, Wi = de
  // hoogte − 2t, Hi = de diepte − t)
  const midden = bouwBak(breed - 2 * t, romp.karton.hoogte - 2 * t, dm - t, t, p);
  const naad = r6(midden.bekleed.lengte - 2 * romp.bekleed.breedte);
  // LO1: dicht staan de rompen vóór het middendeel, met c ertussen; het middendeel is bekleed Ho = Hi + t + p diep (de
  // open voorkant krijgt geen p) en Wo = Wi + 2t + 2p hoog
  const dicht = { breed: r6(midden.bekleed.lengte), diep: r6(midden.bekleed.hoogte + ROMP_C + romp.bekleed.lengte), hoog: Math.max(r6(midden.bekleed.breedte), r6(romp.bekleed.hoogte)) };
  const open = { breed: r6(dicht.breed + 2 * (romp.bekleed.lengte + ROMP_C)) };
  // LO1, BB16 (V532): de stroken van D2 (`deurScharnierVlak`), per romp één buiten en één binnen
  const [buitenStrook, binnenStrook] = deurScharnierVlak(t, romp.karton.hoogte).extra!.polygonen!.map((d) => ({ breedte: d.punten[2]![0], lengte: d.punten[2]![1] })) as [{ breedte: number; lengte: number }, { breedte: number; lengte: number }];
  let lade: LadetorenMaten["lade"];
  if (keuze.lade) {
    // LO1, H11.4: het ladevak onderin: de breedte van binnen × Hk × de diepte van binnen (er is geen voorwand: D = Dm − t)
    const vak = { lengte: midden.A.lengte, hoogte: keuze.lade.hoogte ?? LADETOREN.ladevak, diepte: dm - t };
    // LO1, H11.5: de lade = het vak − 2p − sl − 2p, naar beneden; zonder frontplaat, met een lusje
    // LO1, GP4 (stap D, V582): met een knop ligt haar front terug (`middenLadeTerug`): de lade is zoveel korter
    const terug = middenLadeTerug(keuze.lade.greep);
    lade = { vak, maten: bouwLade({ B: vak.lengte, H: vak.hoogte, D: vak.diepte - terug, t, p, sl: o.parameters.sl?.waarde ?? 1, tf: 0, r: 0 }), ...(keuze.lade.greep === "knop" ? { terug, knop: knopMaat() } : {}) };
  }
  return { t, p, romp, uitsteek, naadFormule, naad, dm, midden, c: ROMP_C, dicht, open, stroken: { buiten: buitenStrook, binnen: binnenStrook, aantal: 2 }, ...(lade ? { lade } : {}) };
}

/**
 * KP5, LC2, O-096-67 (V898; antwoord 13a vii van STOP 2): de rompen waar een klep recht boven een lade een steun heeft aan
 * de kant van die lade: een deksteun (het scharnier links of rechts van de lade) of de scharniersteun zelf (het scharnier
 * boven het front). Die steun staat in de lade. Alleen het scharnier tegenover het front houdt de lade vrij. Alleen uit een
 * bestand dat met de hand is gemaakt: het gereedschap legt boven een lade een vast dek (`ladeDek`).
 */
export function steunInLade(o: Ontwerp): string[] {
  if (!isLadetoren(o)) return [];
  return [...new Set([...wandCellen(o)].flatMap(({ romp, niveau }) => {
    const lade = ladeIn(niveau);
    const dek = niveau.dek;
    return lade && dek?.soort === "klep" && klepZijden(dek.kant ?? "achter", dek.drager === "rondom").includes(lade.kant) ? [romp] : [];
  }))];
}

/** LO1, LO2: een fout van de ladetoren: de code (i18n `weiger.<code>.reden` en `.remedie`), het pad van de cel en de waarden. */
export interface Ladetorenfout {
  code: "ladeTorenWand" | "ladetorenDiepte" | "ladetorenLade" | "ladetorenSluiting" | "ladetorenFrontplaat" | "ladetorenLipje";
  pad: string;
  /** LO1, V627: de romp van de cel (bij `ladetorenFrontplaat`: het venster Meldingen noemt haar). */
  romp?: string;
  /** LO1 (0.9.7, stap D; V842): de reden als de lade onderin alleen te ondiep is; ontbreekt: `weiger.<code>.reden`. */
  reden?: string;
  /** LO2 (V570, voorlopig): de remedie van `ladeTorenWand` noemt wat er in de dichte wand staat (een deurtje, een gat); ontbreekt: `weiger.<code>.remedie` (de lade). */
  remedie?: string;
  waarden: Record<string, number | string>;
}

/**
 * LO2 (RP2): wat in een ladetoren niet mag. (a) `ladeTorenWand`: een lade, een deurtje of een vrij gat in een dichte wand
 * van een romp (de tabel BASIS, `dichteWandenVan`): de wand tegen het middendeel, de wand met het scharnier en de wand die
 * dicht de voorkant van de toren is. (b) LO1: het middendeel: `ladetorenDiepte` (Dm buiten 30 … 300) en `ladetorenLade`
 * (de lade onderin past niet: zij is lager dan 15 of korter dan 30 (LC6), of haar ladevak met de tussenbodem komt boven
 * de binnenhoogte van het middendeel). (c) LO1, V627 (antwoord 2b bij STOP 2, 25 december 2026; vervangt V623 (4)):
 * `ladetorenFrontplaat`: een losse frontplaat op een lade in een romp. Met een plaat van 3 bleef er een naad van 6,8 (een
 * halve maan kan niet met een plaat, FP1), 8 (een lusje) of 28,2 (een knop) tussen de dichte rompen. De lade onderin het
 * middendeel heeft geen frontplaat (LO1: `Ladetoren.lade` kent alleen een hoogte en een greep). Een ontwerp van 0.9.6 dat
 * al een frontplaat heeft, opent en wordt gebouwd zoals het was (de naad van `naadGrepen`), met een melding per romp
 * (MR22, zoals `zwenkFrontplaat`, V567 (5)). Een andere basis: geen.
 */
export function ladetorenFouten(o: Ontwerp): Ladetorenfout[] {
  if (!isLadetoren(o)) return [];
  const uit: Ladetorenfout[] = [];
  const dicht = new Map<string, Kant[]>();
  for (const { romp, pad, niveau, niveaus } of wandCellen(o)) {
    if (!dicht.has(romp)) dicht.set(romp, dichteWandenVan(o, romp));
    const wanden = dicht.get(romp)!;
    const l = ladeIn(niveau);
    // LO2 (V570, voorlopig): de remedie "Zet de lade aan de voorkant" is die van de lade; een deurtje en een vrij gat
    // krijgen dezelfde code en reden met hun eigen woord in de remedie. V564: een deurtje of een gat in een schot (DH1) staat
    // niet in een buitenwand en valt er niet onder
    const kanten: { kant: Kant; wat?: "deur" | "gat" }[] = [...(l ? [{ kant: l.kant }] : []), ...(niveau.deur && !niveau.deur.schot ? [{ kant: niveau.deur.kant, wat: "deur" as const }] : []), ...(niveau.gaten ?? []).filter((g) => !g.schot).map((g) => ({ kant: g.kant, wat: "gat" as const }))];
    const dichte = kanten.find((k) => wanden.includes(k.kant));
    if (dichte) uit.push({ code: "ladeTorenWand", pad, ...(dichte.wat ? { remedie: `weiger.ladeTorenWand.remedie.${dichte.wat}` } : {}), waarden: { kant: dichte.kant } });
    // LO1, V627: geen losse frontplaat op een lade in een romp van de ladetoren (er blijft een naad tussen de rompen)
    if (l?.frontplaat) uit.push({ code: "ladetorenFrontplaat", pad, romp, waarden: { kant: l.kant } });
    // LO1, V629 (antwoord 4a bij STOP 2; O-096-54): een klep of een los dekseltje recht boven een lade loopt door tot de
    // voorrand, met de knop van GP2. Het lipje van linnen om de voorrand (ongeveer 0,8 dik) past niet in de naad van 0 tot
    // 0,4: de twee lipjes zouden de toren openhouden. Een nieuw lipje weigert het gereedschap; een bestaand ontwerp wordt
    // gebouwd zoals het was (het dek 3,5 achter de voorrand), met een melding (MR22)
    // V632 (2): alleen boven ÉÉN lade in de voorkant van het vak: met meer lades (uit een bestand) loopt het dek ook met de
    // knop niet door (`metDekDoor`), en is het lipje dus geen fout. V632 (4): zonder knop is de greep het lipje of de halve
    // maan in de voorrand (GP1, GP3); de melding noemt beide
    if (l && l.kant === "voor" && niveau.dek && niveau.dek.greep !== "knop" && dekLooptDoor({ ...niveau, dek: { ...niveau.dek, greep: "knop" } }) && !niveaus.some((x) => x !== niveau && ladeIn(x)?.kant === "voor")) uit.push({ code: "ladetorenLipje", pad, romp, waarden: { kant: l.kant } });
  }
  // LO1 (V553; herstel na de volledigheidscontrole, V570): een diepte of een ladevakhoogte die geen getal is, en een
  // sluiting die de kern niet kent, zijn een fout (een vergelijking met NaN is onwaar en zag ze niet; het bestand leest
  // alleen een getal groter dan 0 en de sluiting pen en lus)
  const keuze = ladetorenKeuze(o);
  const getal = (x: unknown) => typeof x === "number" && Number.isFinite(x) && x > 0;
  if (keuze.sluiting !== undefined && keuze.sluiting !== "penLus") uit.push({ code: "ladetorenSluiting", pad: "", waarden: { sluiting: String(keuze.sluiting) } });
  if (keuze.dm !== undefined && !getal(keuze.dm)) {
    uit.push({ code: "ladetorenDiepte", pad: "", waarden: { dm: String(keuze.dm), min: LADETOREN.dmMin, max: LADETOREN.dmMax } });
    return uit;
  }
  if (keuze.lade?.hoogte !== undefined && !getal(keuze.lade.hoogte)) {
    uit.push({ code: "ladetorenLade", pad: "", waarden: { hoogte: String(keuze.lade.hoogte), lengte: "–", diepte: "–", minHoogte: LADE_KADER.hoogte, minLengte: LADE_KADER.lengte, nodig: "–", vrij: "–" } });
    return uit;
  }
  const m = ladetorenMaten(o);
  if (m.dm < LADETOREN.dmMin - 1e-9 || m.dm > LADETOREN.dmMax + 1e-9) uit.push({ code: "ladetorenDiepte", pad: "", waarden: { dm: m.dm, min: LADETOREN.dmMin, max: LADETOREN.dmMax } });
  if (m.lade) {
    const binnenhoogte = m.midden.A.breedte;
    const nodig = m.lade.vak.hoogte + m.t;
    // LO1, LC6 (0.9.7, stap D; V842, O-096-25): is alleen de diepte te klein (Dm 30: een lade van 26), dan noemen de reden
    // en de remedie de diepte, met de kleinste hele Dm die wel kan (34): een ander ladevak helpt niet
    const past = { hoog: m.lade.maten.hoogte >= LADE_KADER.hoogte - 1e-9 && nodig <= binnenhoogte + 1e-9, lang: m.lade.maten.lengte >= LADE_KADER.lengte - 1e-9, diep: m.lade.maten.diepte >= LADE_KADER.lengte - 1e-9 };
    if (past.hoog && past.lang && !past.diep) {
      // H11.5: de diepte van de lade = haar ruimte − p − 1 − 3p, naar beneden
      const dmNodig = Math.ceil(r6(LADE_KADER.lengte + (m.dm - m.lade.vak.diepte) + (m.lade.terug ?? 0) + 4 * m.p + 1));
      uit.push({ code: "ladetorenLade", pad: "", reden: "weiger.ladetorenLade.reden.diep", remedie: "weiger.ladetorenLade.remedie.diep", waarden: { hoogte: m.lade.maten.hoogte, lengte: m.lade.maten.lengte, diepte: m.lade.maten.diepte, minHoogte: LADE_KADER.hoogte, minLengte: LADE_KADER.lengte, nodig, vrij: binnenhoogte, dmNodig } });
    } else if (m.lade.maten.hoogte < LADE_KADER.hoogte - 1e-9 || m.lade.maten.lengte < LADE_KADER.lengte - 1e-9 || m.lade.maten.diepte < LADE_KADER.lengte - 1e-9 || nodig > binnenhoogte + 1e-9)
      uit.push({ code: "ladetorenLade", pad: "", waarden: { hoogte: m.lade.maten.hoogte, lengte: m.lade.maten.lengte, diepte: m.lade.maten.diepte, minHoogte: LADE_KADER.hoogte, minLengte: LADE_KADER.lengte, nodig, vrij: binnenhoogte } });
  }
  return uit;
}

/** Het gereedschap Ladetoren (LO1): de diepte van het middendeel, de lade onderin en de sluiting; null = terug naar de standaard. */
export interface LadetorenWijziging {
  dm?: number | null;
  lade?: { hoogte?: number; greep?: "lusje" | "knop" } | null;
  sluiting?: "penLus" | null;
}

/** LO1: het veld `modulair.ladetoren` na een wijziging; een leeg veld verdwijnt uit het ontwerp (ontbreekt = de standaard). */
export function metLadetoren(o: Ontwerp, w: LadetorenWijziging): Ontwerp {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const nu: Ladetoren = { ...(m.ladetoren ?? {}) };
  if (w.dm === null) delete nu.dm;
  else if (w.dm !== undefined) nu.dm = w.dm;
  if (w.lade === null) delete nu.lade;
  else if (w.lade !== undefined) {
    // LO1, GP4 (stap D, V582): de greep blijft staan als de wijziging haar niet noemt; "lusje" is de standaard (geen veld)
    const greep = w.lade.greep ?? nu.lade?.greep;
    nu.lade = { ...(w.lade.hoogte !== undefined ? { hoogte: w.lade.hoogte } : {}), ...(greep === "knop" ? { greep } : {}) };
  }
  if (w.sluiting === null) delete nu.sluiting;
  else if (w.sluiting !== undefined) nu.sluiting = w.sluiting;
  const { ladetoren: _l, ...rest } = m;
  void _l;
  return { ...o, modulair: Object.keys(nu).length ? { ...rest, ladetoren: nu } : rest };
}

/** RP1, LO1: wat de kern per romp van het resultaat bijhoudt. */
export interface LadetorenRomp {
  /** De naam van de romp ("bak" = links, "rompRechts"). */
  romp: string;
  /** Het voorvoegsel van haar ids en paden ("" voor de linker romp, "rompRechts~"). */
  voor: string;
  /** De id van haar scharnier. */
  scharnier: string;
  /** De matrix van haar eigen assen (voor = +z, het midden van de romp op x = z = 0) naar de dichte stand in de toren. */
  matrix: Mat;
  /** RP5: het nummer van haar soort (0 = de eerste). */
  soort: number;
}

/** LO1, LO2, RP3, RP5: de berekende gegevens van de ladetoren in het plan (`TemplateResultaat.modulair.ladetoren`). */
export interface LadetorenPlan {
  /** LO1: de naad (gebouwd en volgens de formule) en wat het verst uitsteekt. */
  naad: number;
  naadFormule: number;
  uitsteek: number;
  c: number;
  /** LO1: de beklede buitenmaat dicht en de beklede breedte open. */
  dicht: { breed: number; diep: number; hoog: number };
  open: { breed: number };
  /** LO1: het middendeel (karton): breed × diep × hoog. */
  midden: { breed: number; diep: number; hoog: number };
  /** LO2: de hoek open (90°) en de grootste hoek (110°), in graden. */
  hoek: number;
  maxHoek: number;
  rompen: LadetorenRomp[];
  /** RP5 (V520): de soorten: gelijke rompen samen (× 2). */
  soorten: RompSoort[];
  /** LO1, BB16: de stroken van linnen (per romp één buiten en één binnen). */
  stroken: LadetorenMaten["stroken"];
  /** LO1, GP4 (V582, V628): met een knop op de lade onderin: zo ver ligt haar front terug van de voorrand van het middendeel (9,5). */
  ladeTerug?: number;
}

/** TO1, M9 (0.9.6): is deze matrix een spiegeling (de determinant van haar draaideel is negatief)? */
export function gespiegeld(m: Mat): boolean {
  return m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]) < 0;
}

/** Een blok een kwartslag (of een andere starre stand) verder: een rechte doos blijft een rechte doos zonder `vorm`. */
export function plaatsBlok(b: Blok3D, m: Mat): Blok3D {
  if (b.vorm) return transformeer(b, m);
  const { sleep: _s, greep: _g, prisma, ...rest } = b;
  void _s;
  void _g;
  const a = matPunt(m, b.min);
  const c = matPunt(m, b.max);
  const min: Vec3 = [r6(Math.min(a[0], c[0])), r6(Math.min(a[1], c[1])), r6(Math.min(a[2], c[2]))];
  const max: Vec3 = [r6(Math.max(a[0], c[0])), r6(Math.max(a[1], c[1])), r6(Math.max(a[2], c[2]))];
  if (!prisma) return { ...rest, min, max };
  // het prisma draait mee: zijn as wordt de as waar de oude as heen wijst; de punten in het vlak van de nieuwe as
  const e: Vec3 = [0, 0, 0];
  e[prisma.as] = 1;
  const naar = matRichting(m, e).map(Math.abs);
  const as = naar.indexOf(Math.max(...naar)) as 0 | 1 | 2;
  const [u, v] = vlakAssen(prisma.as);
  const [nu, nv] = vlakAssen(as);
  const punten = prisma.punten.map(([x, y]) => {
    const q: Vec3 = [0, 0, 0];
    q[u] = x;
    q[v] = y;
    q[prisma.as] = b.min[prisma.as];
    const w = matPunt(m, q);
    return [r6(w[nu]), r6(w[nv])] as [number, number];
  });
  // TO1, M9 (0.9.6): een spiegeling keert de omloop van de veelhoek om (zoals `spiegelZ` van de Bakkentoren)
  return { ...rest, min, max, prisma: { as, punten: gespiegeld(m) ? punten.reverse() : punten } };
}

/**
 * MG22–MG24, LO1 (herstel na de controle): een ladevanger (of het magneetpaar van een klep of een deurtje) van een romp
 * op haar plaats in de toren. De plaatsen `inLade` en `inWand` zijn gemeten vanaf het minimum van de plaat langs de assen
 * van de romp; de romp staat een kwartslag gedraaid, dus de assen draaien mee (`assen`) en een as die omkeert, meet
 * vanaf het andere eind van de plaat. `blokken`: de platen in de assen van de romp (vóór het plaatsen).
 */
function plaatsVanger(v: VangerResultaat, m: Mat, blokken: ReadonlyMap<string, Blok3D>): VangerResultaat {
  const eigen = vangerAssen(v);
  const naar = (i: 0 | 1 | 2): { as: 0 | 1 | 2; teken: 1 | -1 } => {
    const e: Vec3 = [0, 0, 0];
    e[i] = 1;
    const w = matRichting(m, e);
    const grootte = w.map(Math.abs);
    const as = grootte.indexOf(Math.max(...grootte)) as 0 | 1 | 2;
    return { as, teken: w[as]! < 0 ? -1 : 1 };
  };
  const a = naar(eigen.a);
  const h = naar(eigen.h);
  const d = naar(eigen.d);
  const keer = (plaat: Blok3D | undefined, q: { x: number; y: number }): { x: number; y: number } => {
    if (!plaat) return q;
    const maat = (as: 0 | 1 | 2) => plaat.max[as]! - plaat.min[as]!;
    return { ...q, x: a.teken < 0 ? r6(maat(eigen.a) - q.x) : q.x, y: h.teken < 0 ? r6(maat(eigen.h) - q.y) : q.y };
  };
  return {
    ...v,
    inLade: v.inLade.map((q) => keer(blokken.get(v.lade), q)),
    inWand: v.inWand.map((q) => keer(blokken.get(v.wand), q)),
    assen: { a: a.as, h: h.as, d: d.as, naar: (eigen.naar * d.teken) as 1 | -1, onder: matRichting(m, eigen.onder).map(r6) as Vec3 },
  };
}

const PAD = /^\d+\.\d+\.\d+(\/\d+\.\d+\.\d+)*$/;
/** Velden met een vaste betekenis: hun tekst is geen id of pad, ook niet als zij toevallig gelijk is aan een id (de code A, het blok A). */
const GEEN_ID = new Set(["code", "groep", "materiaal", "type", "stap", "soort", "kant", "zijde", "deel", "vorm", "paar", "naam", "laag", "zichtbaar", "methode", "richting", "alleen", "randen", "greep", "plank", "module"]);

/** De velden die een eigen naam binnen één romp dragen: een id, de plaat van een blok in delen (`stuk`) en het vel van een strook. */
const NAAM_VELD = new Set(["id", "stuk", "vel"]);

/** Alle teksten onder een veld met een naam (`NAAM_VELD`) in een structuur. */
function idsIn(x: unknown, uit: Set<string>): void {
  if (Array.isArray(x)) for (const y of x) idsIn(y, uit);
  else if (x && typeof x === "object") {
    for (const [k, v] of Object.entries(x)) {
      if (NAAM_VELD.has(k) && typeof v === "string") uit.add(v);
      else idsIn(v, uit);
    }
  }
}

/**
 * RP1: de ids en de paden van de rechter romp met haar naam ervoor ("rompRechts~B1", "rompRechts~0.0.0"), zodat elk blok,
 * elk vlak, elke lade en elk scharnier in de toren één id heeft. Het segment "bak" wordt de naam van de romp. RP5: met
 * `codes` krijgen de codes van haar kartondelen de letter R erachter (een romp met een eigen inhoud: eigen codes).
 */
function metRompNaam<T>(x: T, ids: ReadonlySet<string>, romp: string, voor: string, codes: ReadonlySet<string> | undefined, letter: string, sleutel = "", idVoor = voor): T {
  if (typeof x === "string") {
    if (sleutel === "code") return (codes?.has(x) ? `${x}${letter}` : x) as unknown as T;
    if (sleutel === "segment") return (x === BASIS.ladetoren.segment ? romp : `${voor}${x}`) as unknown as T;
    if (GEEN_ID.has(sleutel)) return x;
    // een pad (ook de id van een lade: het pad van haar cel) krijgt het voorvoegsel van de paden; elke andere id dat van de ids
    if (PAD.test(x)) return `${voor}${x}` as unknown as T;
    if (ids.has(x)) return `${idVoor}${x}` as unknown as T;
    const bak = /^bak\.(.+)$/.exec(x);
    if (bak && PAD.test(bak[1]!)) return `bak.${voor}${bak[1]}` as unknown as T;
    return x;
  }
  if (Array.isArray(x)) return x.map((y) => metRompNaam(y, ids, romp, voor, codes, letter, sleutel, idVoor)) as unknown as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, metRompNaam(v, ids, romp, voor, codes, letter, k, idVoor)])) as T;
  return x;
}

/** RP1, RP3 (0.9.6): de keuzes bij het plaatsen van een romp die niet voor elke basis gelijk zijn. */
export interface PlaatsOpties {
  /**
   * TO1: het voorvoegsel van de ids van de romp als dat een ander is dan dat van haar paden: de eerste bak van de toren
   * heeft paden zonder voorvoegsel (RP1) en ids met `laag1~` (in de toren staan meer bakken met een blok A). Ontbreekt =
   * het voorvoegsel van de paden (`info.voor`).
   */
  idVoor?: string;
  /** RP3 (a): de fase waarin de modules van de romp openen (standaard 2: na de romp zelf); een lade in een losse bak één later. */
  fase?: number;
  /**
   * TO1, BT1: de romp staat vast (een bak in helft A van de toren): de scharnieren van haar modules hebben geen ouder,
   * haar lades zitten in geen scharnier, en `scharnier` (de uitkomst) heeft geen betekenis.
   */
  vast?: boolean;
}

/** De delen van één romp op haar plaats in de toren. */
export interface GeplaatsteRomp {
  info: LadetorenRomp;
  r: TemplateResultaat;
  blokken: Blok3D[];
  scharnier: Scharnier;
  scharnieren: Scharnier[];
  lades: Ladebeweging[];
  linnenScharnieren: LinnenScharnier[];
  cellen: CelPlaats[];
  vangers: VangerResultaat[];
  /** MU9 (stap D, V577): de losse bakken van de romp op hun plaats, voor "Uit elkaar". */
  bakken: RompBak[];
}

/** MU9 (stap D, V577): de losse bakken van een berekende romp (`r0`, in haar eigen assen) op hun plaats (`m`). */
export function rompBakkenVan(r0: Pick<TemplateResultaat, "modulair" | "blokken">, m: Mat, voor: string, idVoor: string): RompBak[] {
  const exemplaren = (r0.modulair?.bakken ?? []).flatMap((b) => b.exemplaren);
  if (!exemplaren.length) return [];
  // de bovenrand van de romp: de hoogste wand van haar bak (zoals `randDoos` bij één romp)
  const rand = Math.max(0, ...r0.blokken.filter((b) => b.groep === "bak").map((b) => plaatsBlok(b, m).max[1]));
  return exemplaren.map((e) => {
    const a = matPunt(m, e.min);
    const b = matPunt(m, e.max);
    return { pad: `${voor}${e.pad}`, min: [0, 1, 2].map((i) => r6(Math.min(a[i]!, b[i]!))) as Vec3, max: [0, 1, 2].map((i) => r6(Math.max(a[i]!, b[i]!))) as Vec3, voor: idVoor, rand: r6(rand), beweging: `${idVoor}${BAK_BEWEGING}${e.pad}` };
  });
}

/**
 * RP3 (a) (V567, V568, voorlopig): wat ONDER een dek ligt dat beweegt, komt een fase later. (1) De bewegingen recht
 * omhoog van een plateau (`plateau.<pad>`), een inzet (`inzet.<pad>`) en een losse bak (`bak.<pad>`) in een cel met een
 * klep (`klep.<pad>`), een dekseltje, een schuifdeksel of een valse bodem: eerst het dek, dan wat eronder ligt (zoals een
 * lade in een losse bak, LN2). (2) V568: elke beweging IN de ruimte van zo'n cel (haar losse bak of haar eigen ruimte,
 * `<pad>/…`): een klep, een dekseltje, een schuifdeksel, een deurtje, een lade; per dek erboven één fase. De ids zoals de
 * motor ze geeft (zonder de naam van de romp), met het aantal fasen later.
 */
export function onderDek(r: Pick<TemplateResultaat, "lades" | "scharnieren">): Map<string, number> {
  const metDek = new Set<string>();
  for (const s of r.scharnieren ?? []) if (s.id.startsWith("klep.")) metDek.add(s.id.slice(5));
  for (const l of r.lades ?? []) {
    const m = /^(?:dekseltje|schuif|vals)\.(.+)$/.exec(l.id);
    if (m) metDek.add(m[1]!);
  }
  const uit = new Map<string, number>();
  const tel = (id: string, pad: string, zelf: boolean): void => {
    let n = zelf && metDek.has(pad) ? 1 : 0;
    for (const q of metDek) if (pad.startsWith(`${q}/`)) n++;
    if (n) uit.set(id, n);
  };
  for (const l of r.lades ?? []) {
    const m = /^(plateau|inzet|bak|dekseltje|schuif|vals)\.(.+)$/.exec(l.id);
    tel(l.id, m ? m[2]! : l.id, !!m && (m[1] === "plateau" || m[1] === "inzet" || m[1] === "bak"));
  }
  for (const s of r.scharnieren ?? []) {
    const m = /^(?:klep|deurtje)\.(.+)$/.exec(s.id);
    if (m) tel(s.id, m[1]!, false);
  }
  return uit;
}

/** RP3 (a): de fase van een lade van een romp: `fase`; een lade in een losse bak één later (LN2); onder een dek per dek één later (`onderDek`). */
export function ladeFase(l: Ladebeweging, fase: number, later: ReadonlyMap<string, number>): number {
  return fase + (l.naBak ? 1 : 0) + (later.get(l.id) ?? 0);
}

/**
 * LO1, LO2, RP3: één romp op haar plaats: de blokken een kwartslag gedraaid naar de dichte stand, haar scharnier op de
 * voorrand van het middendeel (fase 1), haar lades in dat scharnier (`inScharnier`, fase 2; een lade in een losse bak
 * fase 3) en de scharnieren van haar modules met de romp als ouder (fase 2).
 * ZN1, ZN4 (0.9.6): ook een zwenkbak: `as` is dan haar eigen scharnier (recht, met haar arm als ouder); `letter` is de
 * letter achter de codes van haar kartondelen (RP5; leeg = dezelfde codes), ook voor een romp zonder voorvoegsel.
 */
export function plaatsRomp(r0: TemplateResultaat, info: LadetorenRomp, as: Omit<Scharnier, "id" | "blokken">, letter: string, opties: PlaatsOpties = {}): GeplaatsteRomp {
  let r = r0;
  const eigenCodes = letter !== "";
  const idVoor = opties.idVoor ?? info.voor;
  const fase = opties.fase ?? 2;
  if (idVoor) {
    const ids = new Set<string>();
    idsIn({ blokken: r0.blokken, bekleding: r0.bekleding, lades: r0.lades, scharnieren: r0.scharnieren, linnenScharnieren: r0.linnenScharnieren, vouwkarton: r0.vouwkarton }, ids);
    const codes = eigenCodes ? new Set(r0.karton.map((k) => k.code)) : undefined;
    const { karton, modulair: _m, afgeleid, meldingen, ...rest } = r0;
    void _m;
    const cellen = (r0.modulair?.cellen ?? []).map((c) => ({ ...c, pad: `${info.voor}${c.pad}` }));
    r = { ...metRompNaam(rest, ids, info.romp, info.voor, codes, letter, "", idVoor), karton: codes ? karton.map((k) => ({ ...k, code: `${k.code}${letter}` })) : karton, afgeleid, meldingen, modulair: { bakken: [], steunen: [], cellen } };
    // de sleutels van de segmenten: het segment "bak" heet naar de romp; een pad krijgt het voorvoegsel
    r.segmenten = Object.fromEntries(Object.entries(r0.segmenten).map(([k, v]) => [k === BASIS.ladetoren.segment ? info.romp : `${info.voor}${k}`, v]));
  }
  const m = info.matrix;
  const blokken = r.blokken.map((b) => plaatsBlok(b, m));
  // TO1, M9 (0.9.6): bij een spiegeling keert de draaizin om: de as wijst dan de andere kant op (dezelfde hoek)
  const zin = gespiegeld(m) ? -1 : 1;
  // RP3 (a) (V567, V568): wat onder een dek ligt dat beweegt, een fase later (de ids van de motor: `r0`, dezelfde volgorde)
  const later = onderDek(r0);
  const eigen = (r.scharnieren ?? []).map((s, i): Scharnier => ({ ...s, punt: matPunt(m, s.punt).map(r6) as Vec3, as: matRichting(m, s.as).map((x) => r6(zin * x)) as Vec3, ...(s.ouder || opties.vast ? {} : { ouder: info.scharnier }), fase: fase + (later.get(r0.scharnieren![i]!.id) ?? 0) }));
  const inEigen = new Set(eigen.flatMap((s) => s.blokken));
  // KB1: elk blok in ten hoogste één scharnier: de blokken van een klep of een deurtje draaien met hun eigen scharnier,
  // dat de romp als ouder heeft; al het andere (ook de lades, RP3 b) zit in het scharnier van de romp
  const scharnier: Scharnier = { id: info.scharnier, blokken: blokken.filter((b) => !b.volgt && !inEigen.has(b.id)).map((b) => b.id), ...as };
  const lades = (r.lades ?? []).map((l, i): Ladebeweging => ({ ...l, richting: matRichting(m, l.richting).map(r6) as Vec3, ...(opties.vast ? {} : { inScharnier: info.scharnier }), fase: ladeFase(r0.lades![i]!, fase, later) }));
  const linnenScharnieren = (r.linnenScharnieren ?? []).map((s): LinnenScharnier => ({ ...s, as: { punt: matPunt(m, s.as.punt).map(r6) as Vec3, richting: matRichting(m, s.as.richting).map(r6) as Vec3 }, stroken: s.stroken.map((b) => plaatsBlok(b, m)) as [Blok3D, Blok3D] }));
  const cellen = (r.modulair?.cellen ?? []).map((c) => {
    const a = matPunt(m, c.min);
    const b = matPunt(m, c.max);
    return { ...c, min: [0, 1, 2].map((i) => r6(Math.min(a[i]!, b[i]!))) as Vec3, max: [0, 1, 2].map((i) => r6(Math.max(a[i]!, b[i]!))) as Vec3 };
  });
  // MG22 (herstel na de controle): de magneten van de vangers draaien met de romp mee
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const vangers = (r.vangers ?? []).map((v) => plaatsVanger(v, m, perId));
  return { info, r, blokken, scharnier, scharnieren: eigen, lades, linnenScharnieren, cellen, vangers, bakken: rompBakkenVan(r0, m, info.voor, idVoor) };
}

/** De richting van elke zijde van een blok (`Zijde6`). */
const ZIJDE_RICHTING: Record<Zijde6, Vec3> = { links: [-1, 0, 0], rechts: [1, 0, 0], onder: [0, -1, 0], boven: [0, 1, 0], achter: [0, 0, -1], voor: [0, 0, 1] };

/**
 * LO1, V625 (LK1, GV1): een vlak dat zijn zijden bij naam noemt (een ladeplank: boven, onder en de voorrand; een dek zonder
 * de zijde bij het scharnier) staat in de assen van de romp; in de toren is de romp een kwartslag gedraaid. Zonder dit kreeg
 * de verkeerde rand van de ladeplank en de bovenplaat haar papier en bleef de voorrand in 3D en in "Klaar" kaal.
 */
function zijdenMetRomp(v: Bekledingsvlak, m: Mat): Bekledingsvlak {
  if (!v.blokken.some((z) => z.alleen || z.zonder)) return v;
  const draai = (lijst: Zijde6[]) => lijst.map((z): Zijde6 => {
    const n = matRichting(m, ZIJDE_RICHTING[z]);
    return (Object.keys(ZIJDE_RICHTING) as Zijde6[]).find((y) => ZIJDE_RICHTING[y].reduce((s, x, i) => s + x * n[i]!, 0) > 0.9)!;
  });
  return { ...v, blokken: v.blokken.map((z) => ({ ...z, ...(z.alleen ? { alleen: draai(z.alleen) } : {}), ...(z.zonder ? { zonder: draai(z.zonder) } : {}) })) };
}

/** Gelijke regels band of lint samen (code en maat gelijk: de aantallen opgeteld). */
export function voegBand(lijsten: Linnendeel[][]): Linnendeel[] {
  const uit: Linnendeel[] = [];
  for (const b of lijsten.flat()) {
    const al = uit.find((x) => x.code === b.code && x.lengte === b.lengte && x.breedte === b.breedte);
    if (al) al.aantal += b.aantal;
    else uit.push({ ...b });
  }
  return uit;
}

/**
 * LT5, LO1, V623: zijn er lusjes van meer lengten, dan noemt de stuklijst bij elke lengte de code van het front (LV1, NLV…): de
 * maker ziet dan bij welke lade een lusje hoort. Met één lengte verandert er niets.
 */
function metFront(band: Linnendeel[], lades: readonly { blokken: string[]; lusje?: { lengte: number } }[], blokken: readonly Blok3D[]): Linnendeel[] {
  if (band.filter((b) => b.code === "lusje").length < 2) return band;
  const code = new Map(blokken.map((b) => [b.id, b.code]));
  return band.map((b) => {
    if (b.code !== "lusje") return b;
    const bij = [...new Set(lades.filter((l) => l.lusje?.lengte === b.lengte).flatMap((l) => l.blokken.map((id) => code.get(id) ?? "").filter((c) => /^N?LV\d*/.test(c)).slice(0, 1)))].sort();
    return bij.length ? { ...b, bij } : b;
  });
}

/**
 * LO1, LO2 (V531, V532): de ladetoren. `berekenRomp` rekent één romp uit als een modulaire doos met één ruimte (de motor
 * van bouw.ts); `voegHulpmiddel` telt gelijke hulpmiddelen op (MG4).
 */
export function bouwLadetoren(ingevoerd: Ontwerp, berekenRomp: (o: Ontwerp) => TemplateResultaat, voegHulpmiddel: (lijst: Hulpmiddel[], h: Hulpmiddel) => void): TemplateResultaat {
  const maten = ladetorenMaten(ingevoerd);
  const { t, p, romp, midden, dm } = maten;
  // V615, H1, H11.1 (stap F): "elk volgend deel rekent met de werkelijke maat van het vorige": de cellen en de bovenplaat rekenen
  // met de hoogte die de wand op 0,5 echt heeft; anders steekt de bovenplaat bij Hi = 105,6 0,1 boven de wand uit (INV6)
  const echt = r6(romp.karton.hoogte - t);
  const o: Ontwerp = ingevoerd.parameters.Hi && Math.abs(ingevoerd.parameters.Hi.waarde - echt) > 1e-9 ? { ...ingevoerd, parameters: { ...ingevoerd.parameters, Hi: { ...ingevoerd.parameters.Hi, waarde: echt } } } : ingevoerd;
  const rompen = alleRompen(o);
  const soorten = rompSoorten(o);
  const gelijk = soorten.length === 1;
  // de assen van de toren: x = de breedte (0 = het midden), z = de diepte (+z voor), y omhoog; het karton ligt om z = 0
  const mb = midden.karton.lengte;
  const H = romp.karton.hoogte;
  const diepKarton = r6(maten.dicht.diep - 2 * p);
  const zAchter = -diepKarton / 2;
  // LO1, V551: de voorrand van het middendeel (zijn open voorkant heeft geen p); daar ligt de as, op de beklede
  // buitenhoek; tussen het karton van het middendeel en dat van de dichte romp ligt c + p = 1,2
  const zVoor = r6(zAchter + dm);
  // LO1: c tussen het middendeel en de beklede romp; het karton van de romp ligt p verder
  const zRomp = r6(zVoor + ROMP_C + p);
  const Lk = romp.karton.lengte;
  const Wk = romp.karton.breedte;
  // LO1, V552: elke romp rekent in haar eigen assen (voor = de lades, achter = de wand met het scharnier); de rechter
  // staat een halve slag gedraaid tegenover de linker: een draaiing om de verticale as (geen spiegeling). Links: het front (+z van de romp) naar +x (de naad), de wand
  // met het scharnier (achter) in het vlak van de linker zijwand van het middendeel, de rechter wand tegen het
  // middendeel. Rechts: het front naar −x, de linker wand tegen het middendeel
  const matrices: Mat[] = [
    [0, 0, 1, r6(-mb / 2 + Wk / 2), 0, 1, 0, 0, -1, 0, 0, r6(zRomp + Lk / 2)],
    [0, 0, -1, r6(mb / 2 - Wk / 2), 0, 1, 0, 0, 1, 0, 0, r6(zRomp + Lk / 2)],
  ];
  const assen: { punt: Vec3; as: Vec3; id: string }[] = [
    // LO1: de as op de voorrand van het middendeel; LO2 (H18.1): de linker romp draait naar links, de rechter naar rechts
    { id: ROMP_SCHARNIER.links, punt: [r6(-mb / 2 - p), 0, zVoor], as: [0, -1, 0] },
    { id: ROMP_SCHARNIER.rechts, punt: [r6(mb / 2 + p), 0, zVoor], as: [0, 1, 0] },
  ];
  const geplaatst = rompen.map((x, i) => {
    const info: LadetorenRomp = { romp: x.romp, voor: x.voor, scharnier: assen[i]!.id, matrix: matrices[i]!, soort: soorten.findIndex((s) => s.rompen.includes(x.romp)) };
    const g = plaatsRomp(berekenRomp(x.ontwerp), info, { punt: assen[i]!.punt, as: assen[i]!.as, hoek: (ROMP_OPEN * Math.PI) / 180, volgorde: 1, fase: 1 }, !gelijk && !x.eerste ? ROMP_CODE : "");
    return { ...g, r: { ...g.r, bekleding: g.r.bekleding.map((v) => zijdenMetRomp(v, info.matrix)) } };
  });

  // ---- LO1, H11.1: het middendeel (de codes met N van nis: NA, NB, NC; de bak van een module heet al MA1 …): A = de achterwand (tussen de wanden), B = bodem en dak (over de volle breedte en
  // diepte), C = de zijwanden (tussen bodem en dak)
  const blok = (id: string, code: string, a: Vec3, b: Vec3, groep = "midden"): Blok3D => blokTussen(id, code, groep, a, b);
  const middenBlokken: Blok3D[] = [
    blok("NA", "NA", [-mb / 2 + t, t, zAchter], [mb / 2 - t, H - t, zAchter + t]),
    blok("NB1", "NB", [-mb / 2, 0, zAchter], [mb / 2, t, zVoor]),
    blok("NB2", "NB", [-mb / 2, H - t, zAchter], [mb / 2, H, zVoor]),
    blok("NC1", "NC", [-mb / 2, t, zAchter], [-mb / 2 + t, H - t, zVoor]),
    blok("NC2", "NC", [mb / 2 - t, t, zAchter], [mb / 2, H - t, zVoor]),
  ];
  const middenIds = middenBlokken.map((b) => b.id);
  const middenKarton: Plaat[] = [metCode("NA", midden.A), metCode("NB", midden.B), metCode("NC", midden.C)];
  const middenBekleding: Bekledingsvlak[] = [
    // V597, V626: de voorrand van de wanden NC hoort bij het linnen van het scharnier (`linnenVoorrand`), niet bij dit vel
    { ...bakBuiten(midden, { id: "midden.buiten", stap: "bakBekleden" }), blokken: [...buiten("NA", "NB1", "NB2"), ...buiten("NC1", "NC2").map((z) => ({ ...z, zonder: ["voor" as const] }))], extra: { wanden: { achter: "NB2", voor: "NB1", links: "NC1", rechts: "NC2" }, scharnierBoven: "wandC" } },
    // LO1, V625 (N49, N54): op de wanden NC ligt het linnen van de rompen langs de voorrand, zonder omslag van het buitenvel:
    // het binnenpapier dekt daar het linnen, tot 2 van de rand
    bakBinnen(midden.A.lengte, midden.A.breedte, dm - t, binnen(...middenIds), "bakBinnen", "midden.binnen", { totScharnier: { kanten: ["links", "rechts"], platen: ["NC1", "NC2"] } }),
  ];
  const middenLades: Ladebeweging[] = [];
  // LO1, GV3, V598 (stap E): de tussenbodem komt met een mal in het middendeel, zoals een ladeplank
  const middenPlanken: LadeplankPlaats[] = [];
  const middenMallen: Hulpmiddel[] = [];
  const middenKnoppen: { doorsnee: number; hoogte: number }[] = [];
  const band: Linnendeel[] = [];
  // LO1 (V553, V570; herstel na de controle): een lade onderin die niet past (`ladetorenLade`: uit een bestand, of na een
  // kleinere romp, MR22) wordt gemeld en NIET gebouwd: anders steekt zij door het dak of de wanden van het middendeel
  const fouten = ladetorenFouten(o);
  if (maten.lade && !fouten.some((f) => f.code === "ladetorenLade")) {
    // LO1, H11.4: de tussenbodem boven het ladevak (zoals T van de romp: de breedte × de diepte van binnen)
    const { vak, maten: lade } = maten.lade;
    const T = karton(vak.lengte, vak.diepte, "overig", 1);
    middenKarton.push(metCode("NT", T), ...ladeDelen(lade).map((k) => ({ ...k, code: `N${k.code}` })));
    const mal = { lengte: rondKarton(vak.lengte - 2, "in"), breedte: rondKarton(vak.hoogte, "in") };
    middenMallen.push({ code: "mal", ...mal, aantal: 1 });
    middenPlanken.push({ blok: "NT", code: "NT", soort: "tussen", pad: MIDDEN_LADE, vak: 0, niveau: 1, lengte: T.lengte, breedte: T.breedte, mal: mal.breedte, malLengte: mal.lengte });
    middenBlokken.push(blok("NT", "NT", [-vak.lengte / 2, t + vak.hoogte, zAchter + t], [vak.lengte / 2, 2 * t + vak.hoogte, zVoor]));
    // LO1, H11.4, GV1 (V570, voorlopig): de tussenbodem is een inzet: het middendeel is binnen in één stuk bekleed
    // (midden.binnen, de hele nis) vóór zij erin komt; zij krijgt één vel om de plank: boven, onder en de voorrand, die
    // in het zicht ligt (zoals de ladeplank van 27.29 en het vlak "legplank" van O5); de koppen niet
    middenBekleding.push(
      vlak("midden.tussenbodem", "binnen", "legplank", { Lo: T.lengte, Wo: T.breedte, Ho: t }, [{ id: "NT", zijde: "buiten", alleen: ["boven", "onder", "voor"] as Zijde6[] }], "legplankBekleden", {
        zichtbaar: "open",
        extra: { legplank: { lengte: T.lengte, diepte: T.breedte, t, aantal: 1, lade: true } },
      }),
    );
    // LO1, H11.5: de lade in het ladevak, haar front gelijk met de voorrand van het middendeel
    const ly = t + (vak.hoogte - lade.hoogte) / 2;
    // LO1, GP4 (stap D, V582): met een knop ligt het front terug, zodat de knop achter de dichte rompen blijft
    const lz1 = zVoor - (maten.lade.terug ?? 0);
    const lz0 = lz1 - lade.diepte;
    const lx = lade.lengte / 2;
    const ladeBlokken = [
      blok("NLB", "NLB", [-lx + t, ly, lz0 + t], [lx - t, ly + t, lz1 - t], "lade"),
      blok("NLV1", "NLV", [-lx, ly, lz0], [lx, ly + lade.hoogte, lz0 + t], "lade"),
      blok("NLV2", "NLV", [-lx, ly, lz1 - t], [lx, ly + lade.hoogte, lz1], "lade"),
      blok("NLZ1", "NLZ", [-lx, ly, lz0 + t], [-lx + t, ly + lade.hoogte, lz1 - t], "lade"),
      blok("NLZ2", "NLZ", [lx - t, ly, lz0 + t], [lx, ly + lade.hoogte, lz1 - t], "lade"),
    ];
    middenBlokken.push(...ladeBlokken);
    // RP3 (a): de lade onderin schuift naar voren als de rompen open zijn (fase 2)
    // GP4 (V582): de knop midden op het front, op het papier, naar voren; hij schuift met de lade mee
    const knop = maten.lade.knop ? knopBlok("knop.NLV2", [0, ly + lade.hoogte / 2, lz1 + p], 2, 1, maten.lade.knop, "NLV2") : undefined;
    if (knop) {
      middenBlokken.push(knop);
      middenKnoppen.push(maten.lade.knop!);
    }
    // V623: ook hier het korte lusje: het hangt niet voor de bodem NB1 langs tot onder de toren
    const lusje = knop ? undefined : kortLusje([{ hoogte: lade.hoogte }], t, p);
    // BV3, O-096-50 (0.9.7, V679): met een lusje de arm van het binnenvel op de voorwand tot 2 van de rand
    middenBekleding.push(...ladeVlakken([lade], [{ front: "NLV2", voorwand: "NLV2", achter: "NLV1", zij: ["NLZ1", "NLZ2"], bodem: "NLB" }], t, 0, [lusje ? lusjeEindBoven(lade, t, lusje) : undefined]).map((v) => ({ ...v, id: `midden.${v.id}` })));
    middenLades.push({ id: MIDDEN_LADE, blokken: [...ladeBlokken.map((b) => b.id), ...(knop ? [knop.id] : [])], richting: [0, 0, 1], afstand: lade.diepte, fase: 2, ...(lusje ? { lusje } : { zonderLusje: true as const }) });
    if (lusje) band.push({ code: "lusje", lengte: lusje.lengte, breedte: LUSJE.breedte, aantal: 1 });
  }

  // ---- LO1, BB15, BB16 (V532, V551): de scharnieren volgen de deuren van D2: per romp een buitenstrook (22 breed, niet
  // 21: dezelfde functie als D2) en een binnenstrook
  // van linnen (`deurScharnierVlak`). De buitenstrook ligt op de wand met het scharnier (achter, B1) en op de zijwand van
  // het middendeel: die liggen in één vlak (BB8)
  const d2Vlak = deurScharnierVlak(t, H);
  // (de vellen heten naar hun plaats: buitenstrook en binnenstrook)
  const scharnierVlak = { ...d2Vlak, extra: { ...d2Vlak.extra, polygonen: d2Vlak.extra!.polygonen!.map((d, i) => ({ ...d, naam: i === 0 ? "strookBuiten" : "strookBinnen" })) } };
  const strookPlaten: [string, string][] = geplaatst.map((g, i) => [`${g.info.voor}B1`, i === 0 ? "NC1" : "NC2"]);
  // LO1, V596 (stap E): de binnenstrook ligt op de wand van de romp tegen het middendeel (links C2, rechts C1; V552) en
  // op de binnenkant van de zijwand van het middendeel
  const strookBinnen: [string, string][] = geplaatst.map((g, i) => [`${g.info.voor}${i === 0 ? "C2" : "C1"}`, i === 0 ? "NC1" : "NC2"]);
  // LO1, V597 (stap E; N54): het buitenvel van een romp stopt op de hoek van de wand met het scharnier (achter) en de wand
  // tegen het middendeel: links de hoek achter-rechts, rechts de hoek achter-links
  const scharnierHoek = (i: number) => (i === 0 ? "achter-rechts" : "achter-links") as "achter-links" | "achter-rechts";
  const rompBekleding = geplaatst.flatMap((g, i) => g.r.bekleding.map((v): Bekledingsvlak => (v.id === `${g.info.voor}bak.buiten` ? { ...v, extra: { ...(v.extra ?? {}), scharnierHoek: scharnierHoek(i) } } : v)));
  const bekleding: Bekledingsvlak[] = [...rompBekleding, ...middenBekleding, { ...scharnierVlak, extra: { ...scharnierVlak.extra, strookPlaten, strookBinnen, linnenVoorrand: strookBinnen.map(([, nc]) => nc) } }];

  // ---- de meldingen: per romp (gelijke meldingen één keer), de regels van de ladetoren (uit een bestand) en de sluiting
  const meldingen: TemplateMelding[] = [];
  const gezien = new Set<string>();
  // RP5, MR22 (stap D, V581): elke melding van een romp noemt haar romp (een gelijke melding van beide: beide rompen)
  const perMelding = new Map<string, TemplateMelding>();
  for (const g of geplaatst) {
    for (const x of g.r.meldingen) {
      const k = JSON.stringify(x);
      const al = perMelding.get(k);
      if (al) al.rompen!.push(g.info.romp);
      else {
        const nieuw: TemplateMelding = { ...x, rompen: [g.info.romp] };
        perMelding.set(k, nieuw);
        meldingen.push(nieuw);
      }
      gezien.add(k);
    }
  }
  for (const f of fouten.filter((x) => x.code !== "ladetorenFrontplaat" && x.code !== "ladetorenLipje")) meldingen.push({ code: `ladetoren-${f.code}${f.waarden?.dmNodig !== undefined ? "Diep" : ""}`, waarden: f.waarden });
  // LO1, V629: het lipje van een klep of een dekseltje recht boven een lade: een melding bij de romp
  for (const f of fouten.filter((x) => x.code === "ladetorenLipje")) meldingen.push({ code: "ladetoren-ladetorenLipje", waarden: {}, rompen: [f.romp!] });
  // KP5, LO1, O-096-67 (V898): een steun van een klep staat in de lade eronder: gebouwd zoals altijd, één melding per romp
  for (const romp of steunInLade(o)) meldingen.push({ code: "ladetoren-steunInLade", waarden: {}, rompen: [romp] });
  // LO1, V627: een frontplaat uit een ontwerp van vóór V627: gebouwd zoals zij was; één melding per romp, met het aantal
  for (const romp of new Set(fouten.filter((x) => x.code === "ladetorenFrontplaat").map((x) => x.romp!)))
    meldingen.push({ code: "ladetoren-ladetorenFrontplaat", waarden: { aantal: fouten.filter((x) => x.code === "ladetorenFrontplaat" && x.romp === romp).length }, rompen: [romp] });
  // RP1, RP6 (herstel na de controle): een romp zonder plaats (een naam van een andere basis, uit een bestand): bewaard,
  // niet gebouwd, en gemeld zoals bij de toren
  for (const naam of rompenZonderPlaats(o)) meldingen.push({ code: "romp-zonder-plaats", waarden: { romp: naam } });
  // LO1, V600 (stap E; H13, S1–S5): de sluiting met pen en lus over de naad, op de twee wanden die dicht de voorkant van
  // de toren zijn (links C1, rechts C2; V552), zoals de deuren van D4: de pen aan de rechter romp, de lus op de linker, met
  // het midden van de lus 12 mm van de rand van zijn eigen wand
  const sluiting = ladetorenKeuze(o).sluiting === "penLus" ? bouwSluiting({ penAan: `${geplaatst[1]!.info.voor}C2`, lusOp: `${geplaatst[0]!.info.voor}C1`, rand: H, afstand: 12 + naadKarton(geplaatst), ...(o.sluiting ? { ontwerp: o.sluiting } : {}) }) : undefined;

  const hulpmiddelen: Hulpmiddel[] = [];
  for (const h of geplaatst.flatMap((g) => g.r.hulpmiddelen ?? [])) voegHulpmiddel(hulpmiddelen, { ...h });
  for (const h of middenMallen) voegHulpmiddel(hulpmiddelen, h);
  // GP4 (V582): de knop van de lade onderin bij de hulpmiddelen
  for (const k of middenKnoppen) voegHulpmiddel(hulpmiddelen, { code: "knop", lengte: k.doorsnee, breedte: k.hoogte, aantal: 1 });
  const alleBand = metFront(voegBand([...geplaatst.map((g) => g.r.band ?? []), band]), [...geplaatst.flatMap((g) => g.lades), ...middenLades], [...geplaatst.flatMap((g) => g.blokken), ...middenBlokken]);
  const vangers = geplaatst.flatMap((g) => g.vangers);
  const vouwkarton = geplaatst.flatMap((g) => g.r.vouwkarton ?? []);
  const linnenScharnieren = geplaatst.flatMap((g) => g.linnenScharnieren);
  const plan: LadetorenPlan = {
    naad: maten.naad,
    naadFormule: maten.naadFormule,
    uitsteek: maten.uitsteek,
    c: maten.c,
    dicht: maten.dicht,
    open: maten.open,
    midden: { breed: mb, diep: dm, hoog: midden.karton.breedte },
    hoek: ROMP_OPEN,
    maxHoek: ROMP_MAX,
    rompen: geplaatst.map((g) => g.info),
    soorten,
    stroken: maten.stroken,
    // LO1, GP4, V628 (antwoord 3a bij STOP 2; O-096-47): de handleiding noemt de maat bij "Lade in het middendeel passen"
    ...(middenLades.length && maten.lade?.terug ? { ladeTerug: maten.lade.terug } : {}),
  };
  const eerste = geplaatst[0]!.r;
  // RP5, V585, V596 (stap E): elke romp is in de handleiding een losse doos; gelijke rompen één keer (× 2). De rompen
  // hangen met linnen onder het papier aan het middendeel: hun stappen staan op twee plaatsen (`splits`)
  const rompDelen: RompDeel[] = geplaatst
    .filter((g, i) => i === 0 || !gelijk)
    .map((g, i) => ({
      id: i === 0 ? BASIS.ladetoren.segment : ROMP_RECHTS,
      romp: g.info.romp,
      voor: g.info.voor,
      aantal: gelijk ? 2 : 1,
      ...(gelijk ? { ook: geplaatst.slice(1).map((x) => x.info.voor) } : {}),
      naam: { sleutel: gelijk ? "onderdeel.ladetorenRomp" : i === 0 ? "onderdeel.ladetorenRompLinks" : "onderdeel.ladetorenRompRechts" },
      onderdelen: [i === 0 ? BASIS.ladetoren.segment : ROMP_RECHTS, "legplank", "lade"],
      samen: ["ladePassen"],
      splits: "bak.buiten",
      vlakExtra: { "bak.buiten": { scharnierHoek: scharnierHoek(i) } },
    }));
  return {
    template: "modulair",
    // RP5 (V520): gelijke rompen: één set met × 2 (dezelfde codes, de aantallen opgeteld); een rechter romp met een eigen
    // inhoud heeft eigen codes (… R). Daarna het middendeel
    karton: [...voegSamen(geplaatst.flatMap((g) => g.r.karton)), ...middenKarton],
    blokken: [...geplaatst.flatMap((g) => g.blokken), ...middenBlokken],
    bekleding,
    // de buitenmaat van het karton, dicht (zoals elke template; de beklede maat van LO1 staat in het plan)
    buitenmaat: { lengte: mb, breedte: diepKarton, hoogte: Math.max(H, midden.karton.breedte) },
    afgeleid: { ...eerste.afgeleid, naad: maten.naad, Mb: mb, Dm: dm },
    segmenten: Object.assign({}, ...geplaatst.map((g) => g.r.segmenten)) as TemplateResultaat["segmenten"],
    meldingen,
    // RP3 (a): fase 1 de rompen; fase 2 de lades en de kleppen van de modules
    scharnieren: [...geplaatst.map((g) => g.scharnier), ...geplaatst.flatMap((g) => g.scharnieren)],
    ...(geplaatst.some((g) => g.lades.length) || middenLades.length ? { lades: [...geplaatst.flatMap((g) => g.lades), ...middenLades] } : {}),
    ...(alleBand.length ? { band: alleBand } : {}),
    ...(sluiting ? { sluiting } : {}),
    ...(hulpmiddelen.length ? { hulpmiddelen } : {}),
    ...(vangers.length ? { vangers } : {}),
    ...(vouwkarton.length ? { vouwkarton } : {}),
    ...(linnenScharnieren.length ? { linnenScharnieren } : {}),
    modulair: { bakken: [], steunen: [], cellen: geplaatst.flatMap((g) => g.cellen), ladetoren: plan, rompDelen, ...(middenPlanken.length ? { ladeplanken: middenPlanken } : {}), ...(geplaatst.some((g) => g.bakken.length) ? { rompBakken: geplaatst.flatMap((g) => g.bakken) } : {}) },
  };
}

/** LO1, V600: de afstand tussen de twee voorwanden (karton) over de naad: de rand van de rechter tot die van de linker. */
function naadKarton(geplaatst: readonly { info: { voor: string }; blokken: readonly Blok3D[] }[]): number {
  const wand = (i: number, code: string) => geplaatst[i]!.blokken.find((b) => b.id === `${geplaatst[i]!.info.voor}${code}`)!;
  return r6(wand(1, "C2").min[0] - wand(0, "C1").max[0]);
}

/** LO2: de standen van de ladetoren: dicht, open (de rompen 90°, de lades dicht) en lade uit (de rompen open, de lades 60 % uit). */
export type LadetorenStand = "dicht" | "open" | "ladeUit";

/**
 * LO2, RP3: de stand van de beweging voor een stand van de ladetoren. "ladeUit" met `lade`: alleen die lade uit (de id
 * van de beweging: het pad van de cel, of `MIDDEN_LADE`); zonder: alle lades.
 */
export function ladetorenStand(r: Pick<Beweging, "scharnieren" | "lades">, stand: LadetorenStand, lade?: string): Stand {
  if (stand === "dicht") return standInFasen(r, 0);
  const open = standInFasen(r, 0, [1]);
  if (stand === "open") return open;
  const uit = standInFasen(r, 1);
  return lade === undefined ? uit : { ...open, lades: { ...open.lades, [lade]: uit.lades[lade] ?? 0 } };
}

/**
 * OD4, AR2, RP5 (stap E, V596–V598): de onderdelen en de samenvoegingen van de ladetoren. De romp (soort bak, × 2: per romp
 * een exemplaar) met alles wat erin vastzit, de ladeplanken, het middendeel (soort bak), zijn tussenbodem en zijn lade, en
 * de lades van de rompen (per lade een exemplaar). De stroken van linnen (buiten en binnen) komen op het kale karton als de
 * skeletten klaar zijn (BB16, N49, BC20, zoals de deuren van D2); daarna het middendeel af, dan de romp.
 */
export function ladetorenBouwplan(r: TemplateResultaat): Bouwplan {
  const voorvoegsels = (r.modulair?.ladetoren?.rompen ?? []).map((x) => x.voor).filter((v) => v !== "");
  const rompVan = (b: Blok3D) => voorvoegsels.find((v) => b.id.startsWith(v)) ?? "";
  const ladeVan = new Map((r.lades ?? []).flatMap((l) => l.blokken.map((b) => [b, l.id] as const)));
  const ladeId = (b: Blok3D) => ladeVan.get(b.volgt ?? b.id);
  // LO1, V598: de lade onderin en de tussenbodem zijn eigen onderdelen (niet een lade van een romp, niet het skelet)
  const middenLade = (b: Blok3D) => ladeId(b) === MIDDEN_LADE;
  const inLade = (b: Blok3D) => ladeId(b) !== undefined && !middenLade(b);
  const tussenbodem = (b: Blok3D) => b.id === "NT";
  const midden = (b: Blok3D) => b.groep === "midden" && !tussenbodem(b);
  const legplank = (b: Blok3D) => b.groep === "legplank";
  // RP5 (V520, V552; V569): gelijke rompen zijn één onderdeel "Romp" (× 2); heeft de rechter romp een andere inhoud,
  // dan is zij een eigen soort: "Romp links" en "Romp rechts", elk met haar eigen blokken, codes (R) en vlakken
  const plan = r.modulair?.ladetoren;
  const apart = !!plan && new Set(plan.rompen.map((x) => x.soort)).size > 1;
  const rechts = (b: Blok3D) => apart && rompVan(b) !== "";
  const vanRomp = (b: Blok3D) => b.groep !== "midden" && !legplank(b) && ladeId(b) === undefined;
  const rompDelen: OnderdeelDef[] = apart
    ? [
        { id: "bak", soort: "bak", bij: (b) => vanRomp(b) && !rechts(b), naam: "onderdeel.ladetorenRompLinks", lid: "lid.ladetorenRompLinks" },
        { id: ROMP_RECHTS, soort: "bak", bij: (b) => vanRomp(b) && rechts(b), naam: "onderdeel.ladetorenRompRechts", lid: "lid.ladetorenRompRechts" },
      ]
    : [{ id: "bak", soort: "bak", bij: vanRomp, exemplaar: rompVan, naam: "onderdeel.ladetorenRomp", lid: "lid.ladetorenRomp" }];
  const rompIds = rompDelen.map((d) => d.id);
  const delen: OnderdeelDef[] = [
    { id: "midden", soort: "bak", bij: midden, naam: "onderdeel.ladetorenMidden", lid: "lid.ladetorenMidden" },
    { id: "tussenbodem", soort: "legplank", bij: tussenbodem, naam: "onderdeel.ladetorenTussenbodem", lid: "lid.ladetorenTussenbodem" },
    { id: "middenlade", soort: "lade", bij: middenLade, naam: "onderdeel.ladetorenLade", lid: "lid.ladetorenLade" },
    ...rompDelen,
    { id: "legplank", soort: "legplank", bij: (b) => legplank(b) && !inLade(b), exemplaar: (b) => b.id, naam: "onderdeel.ladeplankBoven", lid: "lid.ladeplank" },
    { id: "lade", soort: "lade", bij: inLade, exemplaar: (b) => ladeId(b) ?? "1" },
  ];
  const heeft = (id: string) => r.blokken.some(delen.find((d) => d.id === id)!.bij);
  const fase = (n: number) => ({ midden: n, ...Object.fromEntries(rompIds.map((id) => [id, n])) });
  const mal = r.modulair?.ladeplanken?.find((x) => x.blok === "NT");
  const terug = r.modulair?.ladetoren?.ladeTerug;
  // O-096-96 a, V532, V551 (V899): de breedte van de buitenstrook voor de uitleg
  const strook = r.linnenScharnieren?.find((x) => x.zijde === "buiten" && x.platen.some((p) => /^NC/.test(p)));
  return {
    delen: delen.filter((d) => heeft(d.id)),
    samen: [
      { id: "rompenOpMidden", delen: ["midden", ...rompIds], verbinding: "linnen", vlak: "scharnier", fase: fase(1), voor: { ...fase(3), ...(heeft("tussenbodem") ? { tussenbodem: 1 } : {}), ...(heeft("middenlade") ? { middenlade: 1 } : {}) }, ...(strook ? { uitleg: { sleutel: "samen.rompenOpMidden.uitleg", waarden: { b: String(strook.breedte).replace(".", ",") } } } : {}) },
      ...(mal ? [{ id: "tussenbodemPlaatsen", delen: ["midden", "tussenbodem"], verbinding: "inzet" as const, eerst: true, mallen: [{ lengte: mal.malLengte!, breedte: mal.mal! }], open: [[0, 0, 1] as Vec3], uitleg: { sleutel: "samen.tussenbodemPlaatsen.uitleg", waarden: { h: String(mal.mal).replace(".", ",") } } }] : []),
      ...(heeft("lade") ? [{ id: "ladePassen", delen: ["bak", "lade"], verbinding: "schuif" as const, meetNa: true, blijftIn: true as const }] : []),
      // LO1, GP4, V628 (O-096-47): met een knop ligt het front van de lade onderin terug: de uitleg zegt hoever en waarom
      ...(heeft("middenlade") ? [{ id: "middenladePassen", delen: ["midden", "middenlade"], verbinding: "schuif" as const, meetNa: true, blijftIn: true as const, ...(terug ? { uitleg: { sleutel: "samen.middenladePassen.uitlegTerug", waarden: { r: String(terug).replace(".", ",") } } } : {}) }] : []),
    ],
  };
}
