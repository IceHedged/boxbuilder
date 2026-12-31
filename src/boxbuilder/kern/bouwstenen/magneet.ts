// H28 (vanaf 0.8.5; bouwplan 0.8.5, MM1–MM6): bouwsteen magneetsluiting. De magneet zit verstopt in het bord
// (MG5a): één in de voorwand, één (of een staalplaatje) in de voorklep. Er is één bron: de plaats op de voorwand
// (MG2). Geen DOM, geen bijwerkingen. Alle maten in mm.
import { getal, vertaal, type Sleutel, type Taal } from "../../../i18n";
import type { Magneet, Sluiting } from "../ontwerp";
import { prismaBlok, type Blok3D } from "../ruimte";
import type { Hulpmiddel, MagneetResultaat, TemplateMelding, TemplateResultaat } from "../templates/type";
import type { Inkeping } from "./karton";
import { rondKarton } from "../afronden";
import { LINNEN_OMSLAG } from "./kast";
import { sluitingen } from "./sluiting";

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/** H28, MG4 (besluit B5): de standaardmagneet: blok 10 × 10 × 1,5, magneet + magneet (MG3, B12), symmetrisch (MG12). */
export const MAGNEET_STANDAARD: Magneet = { vorm: "blok", l: 10, b: 10, d: 1.5, paar: "magneet", symmetrisch: true };

/** H28.13, MF1 (bouwplan 0.9, ronde 0.9.0): een strook magneetfolie is 10 breed en 0,5 dik (de dikte is vrij te geven). */
export const FOLIE_STANDAARD = { b: 10, d: 0.5 } as const;
/** MF1 (V254): de strook blijft 2 buiten de omslag van het linnen (H2.1: 15), aan elk eind en aan de vrije rand. */
export const FOLIE_BUITEN_OMSLAG = 2;
/** MF2: bij folie is de tussenlaag ten hoogste 0,5. */
export const FOLIE_TUSSENLAAG_MAX = 0.5;

/** H28, MG4: de keuzelijst (daarna: eigen maat). Een schijf heeft l = b = de doorsnee. */
export const MAGNEET_LIJST: readonly Pick<Magneet, "vorm" | "l" | "b" | "d">[] = [
  { vorm: "blok", l: 10, b: 10, d: 1.5 },
  { vorm: "blok", l: 10, b: 5, d: 1 },
  { vorm: "schijf", l: 10, b: 10, d: 1 },
  { vorm: "schijf", l: 10, b: 10, d: 1.5 },
];

/** H28, MG6: tussen de middens van twee paren ligt ten minste 40 (zoals SG5). */
export const MAGNEET_TUSSEN = 40;
/** H28, MG5: onder de inkeping blijft ten minste 0,5 bord over. */
export const MAGNEET_REST = 0.5;
/** H28, MG5: de inkeping is 0,5 groter dan de magneet. */
const INKEPING_RUIMTE = 0.5;
/** H28, MG3: het staalplaatje is 4 groter dan de magneet. */
const STAAL_GROTER = 4;
/** H28, MG7: melding als de tussenlaag groter is dan 1,0 en de magneet 1,0 of dunner. */
const TUSSENLAAG_MAX = 1;

export interface Plaats {
  x: number;
  y: number;
}

/** H28, MG12: een opening in de voorwand (x van links, y van de onderkant). Sinds 0.8.7 (MG20) de echte openingen van de modulaire doos. */
export interface WandOpening {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

type Maat = Pick<Magneet, "l" | "b"> & Partial<Magneet>;
interface Vlak {
  lengte: number;
  hoogte: number;
}

/** H28, MG2, MG6: de voorwand, de voorklep en de grenzen, voor het slepen (MM10). */
export interface MagneetGrenzen {
  wand: Vlak;
  klep: Vlak;
  /** De vrije rand van de voorklep boven de onderkant van de voorwand (dichte stand). */
  vrij: number;
  /** MG6: de kleinste afstand van het midden tot een rand van de voorwand. */
  rand: number;
  /** MG6: dezelfde afstand in de voorklep (groter bij een staalplaatje, MG3); ontbreekt = `rand`. */
  randKlep?: number;
}

/** H28, MG1, MG4: de magneet van een sluiting; zonder eigen magneet de standaard. */
export function magneetVan(s: Sluiting | undefined): Magneet {
  const m = { ...MAGNEET_STANDAARD, ...(s?.magneet ?? {}) };
  // MF1 (0.9.0): folie is een strook: geen schijf; b = de breedte, d = de dikte
  if (m.paar === "folie") return { ...m, vorm: "blok" };
  // MG4: een schijf heeft één doorsnee
  return m.vorm === "schijf" ? { ...m, b: m.l } : m;
}

/** H28, MG6: het midden ligt ten minste (grootste maat ÷ 2 + 5) van elke rand van zijn plaat. */
export function magneetRand(m: Maat): number {
  return Math.max(m.l, m.b) / 2 + 5;
}

/** H28, MG3: het staalplaatje: 4 groter in lengte en breedte (schijf: in doorsnee), even dik als de magneet (V11). */
export function staalVan(m: Pick<Magneet, "l" | "b" | "d"> & Partial<Magneet>): { l: number; b: number; d: number } {
  return { l: m.l + STAAL_GROTER, b: m.b + STAAL_GROTER, d: m.d };
}

/** H28.13, MF1a (0.9.0): de dikte van de folie op de voorwand (en op de voorklep); 0 zonder folie. De kast is 2 × zo veel dieper. */
export function folieDikte(s: Sluiting | undefined): number {
  return (s?.soort ?? "magneet") === "magneet" && s?.magneet?.paar === "folie" ? magneetVan(s).d : 0;
}

/**
 * H28.13, MF1 (V254): de lengte van een strook folie = de vrije rand van de voorklep − 2 × (15 + 2), naar beneden op
 * 0,5; het midden ligt 15 + breedte ÷ 2 + 2 van de vrije rand.
 */
export function folieStrook(klepLengte: number, breedte: number): { lengte: number; midden: number } {
  return { lengte: rondKarton(klepLengte - 2 * (LINNEN_OMSLAG + FOLIE_BUITEN_OMSLAG), "in"), midden: LINNEN_OMSLAG + breedte / 2 + FOLIE_BUITEN_OMSLAG };
}

/** H28, MG3: het deel in de voorklep: de tweede magneet of het staalplaatje. */
export function klepDeel(m: Magneet): { l: number; b: number; d: number } {
  return m.paar === "staal" ? staalVan(m) : { l: m.l, b: m.b, d: m.d };
}

/** H28, MG5: inkeping = de magneet + 0,5 (schijf: doorsnee + 0,5); diepte = de dikte van de magneet. */
export function inkepingVan(m: Pick<Magneet, "l" | "b" | "d"> & { vorm?: Magneet["vorm"] }): Pick<Inkeping, "l" | "b" | "diepte" | "rond"> {
  return { l: m.l + INKEPING_RUIMTE, b: m.b + INKEPING_RUIMTE, diepte: m.d, ...(m.vorm === "schijf" ? { rond: true } : {}) };
}

/**
 * H28, MG12 (MM4): "boven de hoogste opening in de wand": het midden ligt ten minste `rand` boven elke opening.
 * Een functie met een lijst openingen; in 0.8.5 is die lijst leeg (echte openingen: 0.8.6).
 */
export function bovenOpeningen(y: number, rand: number, openingen: readonly WandOpening[]): number {
  return Math.max(y, ...openingen.map((o) => o.y1 + rand));
}

/**
 * H28, MG13 (MM3): de automatische plaats van de paren op de voorwand. Langs de lengte de verdeling van S3
 * (afstand tot het eind 0,22 × lengte, minstens 30), afgerond op 1 (V10). In de hoogte het midden op
 * (grootste maat ÷ 2 + 5) van de vrije rand van de voorklep, naar boven op 1.
 */
export function autoPlaatsen(i: { wand: Vlak; vrij: number; magneet: Magneet; aantal?: "auto" | number; openingen?: readonly WandOpening[] }): Plaats[] {
  // MG1: het aantal paren volgt S3 (1, 2 of 3), of de gebruiker kiest het; 0 paren bestaat niet (dat is de soort "geen")
  const aantal = i.aantal === undefined || i.aantal === 0 ? "auto" : i.aantal;
  const xs = sluitingen(i.wand.lengte, aantal).map((x) => Math.round(x));
  // MG6: de grens van de voorwand en die van de voorklep (bij een staalplaatje telt het plaatje, MG3)
  const laag = Math.max(magneetRand(i.magneet), i.vrij + magneetRand(klepDeel(i.magneet)));
  const y = Math.ceil(bovenOpeningen(Math.ceil(laag - 1e-9), magneetRand(i.magneet), i.openingen ?? []) - 1e-9);
  return xs.map((x) => ({ x, y }));
}

/**
 * H28, MG2: de plaats in de voorklep volgt uit de plaats op de voorwand, via de dichte stand: de klep hangt midden
 * voor de wand en zijn vrije rand ligt `vrij` boven de onderkant van de wand. x van de rand van de klep (van voren
 * gezien), y van de vrije rand.
 */
export function plaatsInKlep(p: Plaats, g: { wand: number; klep: number; vrij: number }): Plaats {
  return { x: r6(p.x + (g.klep - g.wand) / 2), y: r6(p.y - g.vrij) };
}

/** H28, MG6: de kleinste afstand van een punt tot een rand van zijn plaat. */
function totRand(p: Plaats, v: Vlak): number {
  return r6(Math.min(p.x, v.lengte - p.x, p.y, v.hoogte - p.y));
}

/**
 * H28, MG12 (MM10), MG6: paar i naar `doel` slepen over de voorwand, in x en y. Stap 1 mm (fijn = Alt: 0,1, zoals
 * SG3). Met symmetrie (SG4) spiegelt het paar aan de andere kant om het midden van de wand en gaat het mee in de
 * hoogte. Slepen stopt bij een grens: (grootste maat ÷ 2 + 5) van elke rand van de voorwand en de voorklep, en 40
 * tussen de middens van twee paren.
 */
export function sleepMagneet(plaatsen: readonly Plaats[], i: number, doel: Plaats, g: MagneetGrenzen, opties: { symmetrie: boolean; fijn?: boolean }): Plaats[] {
  const fijn = opties.fijn === true;
  const stap = fijn ? 0.1 : 1;
  const per = fijn ? 10 : 1;
  const op = (v: number) => Math.round(v * per) / per;
  const omhoog = (v: number) => Math.ceil(v * per - 1e-9) / per;
  const omlaag = (v: number) => Math.floor(v * per + 1e-9) / per;
  const randKlep = g.randKlep ?? g.rand;
  const schuin = (g.klep.lengte - g.wand.lengte) / 2;
  // MG6: elke rand van de voorwand en van de voorklep
  const xMin = omhoog(Math.max(g.rand, randKlep - schuin));
  const xMax = omlaag(Math.min(g.wand.lengte - g.rand, g.klep.lengte - randKlep - schuin));
  const yMin = omhoog(Math.max(g.rand, g.vrij + randKlep));
  const yMax = omlaag(Math.min(g.wand.hoogte - g.rand, g.vrij + g.klep.hoogte - randKlep));
  const origineel = plaatsen.map((p) => ({ x: p.x, y: p.y }));
  const huidig = plaatsen[i];
  if (!huidig || xMin > xMax || yMin > yMax) return origineel;
  const klem = (v: number, laag: number, hoog: number) => Math.min(hoog, Math.max(laag, v));
  const y = klem(op(doel.y), yMin, yMax);
  const j = plaatsen.length - 1 - i;
  const zet = (x: number): Plaats[] => {
    const uit = plaatsen.map((p) => ({ x: p.x, y: p.y }));
    uit[i] = { x, y };
    // SG4: het paar aan de andere kant spiegelt om het midden van de wand
    if (opties.symmetrie && j !== i) uit[j] = { x: r6(g.wand.lengte - x), y };
    return uit;
  };
  const geldig = (lijst: Plaats[]) =>
    lijst.every((p) => p.x >= xMin - 1e-9 && p.x <= xMax + 1e-9) && lijst.every((p, a) => lijst.every((q, b) => b <= a || Math.hypot(p.x - q.x, p.y - q.y) >= MAGNEET_TUSSEN - 1e-9));
  let x = klem(op(doel.x), xMin, xMax);
  // een plaats die een grens breekt, schuift terug (naar waar hij vandaan kwam) tot hij past
  const terug = Math.sign(huidig.x - x) || 1;
  for (let k = 0; k < 5000 && !geldig(zet(x)); k++) {
    const volgende = op(x + terug * stap);
    if (volgende < xMin || volgende > xMax) break;
    x = volgende;
  }
  return geldig(zet(x)) ? zet(x) : origineel;
}

export interface MagneetInvoer {
  /** De sluiting van het ontwerp (aantal, magneet, plaatsen); de soort beslist de template (MG1, MG14). */
  sluiting?: Sluiting;
  /** De voorwand: blok-id en buitenmaat (van voren gezien). */
  wand: Vlak & { id: string };
  /** De voorklep: blok-id en maat. */
  klep: Vlak & { id: string };
  /** De vrije rand van de voorklep boven de onderkant van de voorwand (dichte stand). */
  vrij: number;
  /** Bord, papier (p) en linnen (l). */
  t: number;
  p: number;
  l: number;
  /** MG7: de ruimte tussen de bekleding van de voorwand en die van de voorklep (afronding van de diepte van de kast). */
  speling: number;
  openingen?: readonly WandOpening[];
}

export interface MagneetBouw {
  magneet: MagneetResultaat;
  meldingen: TemplateMelding[];
  hulpmiddelen: Hulpmiddel[];
  /** MG5, MG9: de inkepingen per plaat, op de kant waar gesneden wordt. */
  inkepingen: { wand: Inkeping[]; klep: Inkeping[] };
}

/**
 * H28: de magneetsluiting als geheel: plaats (MG2, MG12, MG13), grenzen met melding en remedie (MG5, MG6),
 * inkepingen (MG5), tussenlaag (MG7) en stuklijst (MG3, MG4).
 */
export function bouwMagneet(i: MagneetInvoer): MagneetBouw {
  const m = magneetVan(i.sluiting);
  if (m.paar === "folie") return bouwFolie(i, m);
  const inKlepDeel = klepDeel(m);
  const maten = { wand: i.wand.lengte, klep: i.klep.lengte, vrij: i.vrij };
  // MG13 automatisch; MG12: een getypte of versleepte plaats is vastgezet (zolang het aantal paren gelijk is, SG6)
  const auto = autoPlaatsen({ wand: i.wand, vrij: i.vrij, magneet: m, ...(i.sluiting ? { aantal: i.sluiting.aantal } : {}), ...(i.openingen ? { openingen: i.openingen } : {}) });
  const vast = m.plaatsen && m.plaatsen.length === auto.length ? m.plaatsen.map((p) => ({ x: p.x, y: p.y })) : undefined;
  const plaatsen = vast ?? auto;
  // MG2: één bron; de plaats in de voorklep volgt uit de dichte stand
  const inKlep = plaatsen.map((p) => plaatsInKlep(p, maten));
  const rand = magneetRand(m);
  const randKlep = magneetRand(inKlepDeel);
  const meldingen: TemplateMelding[] = [];

  // MG20 (bouwplan 0.8.7, V149): een paar dat te dicht bij een opening in de voorwand ligt, of (automatisch) boven de
  // hoogste opening niet meer in de wand past: één melding met de remedie "Maak de opening lager …"
  const openingen = i.openingen ?? [];
  const inOpening = (p: Plaats) => openingen.some((o) => p.x > o.x0 - rand + 1e-9 && p.x < o.x1 + rand - 1e-9 && p.y > o.y0 - rand + 1e-9 && p.y < o.y1 + rand - 1e-9);
  const teHoog = (p: Plaats) => openingen.length > 0 && !vast && totRand(p, i.wand) < rand - 1e-9;
  const opening = plaatsen.some((p) => inOpening(p) || teHoog(p));
  if (opening) {
    const hoogste = Math.max(...openingen.map((o) => o.y1));
    meldingen.push({ code: "magneet-opening", waarden: { opening: r6(hoogste), y: r6(hoogste + rand), max: r6(i.wand.hoogte - rand) } });
  }
  // MG6: grenzen; een getypte maat buiten een grens geeft een melding met remedie (de voorwand is de bron: eerst)
  plaatsen.forEach((p, n) => {
    const wand = totRand(p, i.wand);
    const klep = totRand(inKlep[n]!, i.klep);
    if (opening) return;
    if (wand < rand - 1e-9) meldingen.push({ code: "magneet-rand", waarden: { afstand: wand, minimum: rand } });
    else if (klep < randKlep - 1e-9) meldingen.push({ code: "magneet-rand", waarden: { afstand: klep, minimum: randKlep } });
  });
  plaatsen.forEach((p, a) => {
    for (const q of plaatsen.slice(a + 1)) {
      const afstand = r6(Math.hypot(p.x - q.x, p.y - q.y));
      if (afstand < MAGNEET_TUSSEN - 1e-9) meldingen.push({ code: "magneet-tussen", waarden: { afstand, minimum: MAGNEET_TUSSEN } });
    }
  });
  // MG5: de inkeping gaat niet door de plaat: er blijft ten minste 0,5 bord over
  const rest = r6(i.t - m.d);
  if (rest < MAGNEET_REST - 1e-9) meldingen.push({ code: "magneet-te-dik", waarden: { rest: Math.max(0, rest), minimum: MAGNEET_REST } });

  // MG7: de tussenlaag: het papier van de bak (p), het binnenvel van de kast (p, BB9) en, waar het deel in de voorklep
  // onder de omslag van het linnen ligt (15 vanaf de vrije rand en de zijranden van de klep, H2.1), het linnen (l)
  const onderOmslag = inKlep.some((p) => Math.min(p.y - inKlepDeel.b / 2, p.x - inKlepDeel.l / 2, i.klep.lengte - p.x - inKlepDeel.l / 2) < LINNEN_OMSLAG - 1e-9);
  const lagen = { papier: i.p, linnen: onderOmslag ? i.l : 0, binnenvel: i.p, speling: r6(i.speling) };
  const tussenlaag = r6(lagen.papier + lagen.linnen + lagen.binnenvel + lagen.speling);
  if (tussenlaag > TUSSENLAAG_MAX + 1e-9 && m.d <= TUSSENLAAG_MAX + 1e-9) meldingen.push({ code: "magneet-tussenlaag", waarden: { tussenlaag, dikte: m.d } });

  const inkeping = inkepingVan(m);
  const inkepingKlep = inkepingVan({ ...inKlepDeel, vorm: m.vorm });
  const paren = plaatsen.length;
  return {
    magneet: {
      vorm: m.vorm,
      l: m.l,
      b: m.b,
      d: m.d,
      paar: m.paar,
      symmetrisch: m.symmetrisch,
      wand: i.wand.id,
      klep: i.klep.id,
      plaatsen,
      inKlep,
      vastgezet: vast !== undefined,
      inkeping,
      ...(m.paar === "staal" ? { staal: staalVan(m) } : {}),
      tussenlaag,
      lagen,
      grenzen: { wand: { lengte: i.wand.lengte, hoogte: i.wand.hoogte }, klep: { lengte: i.klep.lengte, hoogte: i.klep.hoogte }, vrij: i.vrij, rand, randKlep },
    },
    meldingen,
    // MG4, MG3 (MM6): de stuklijst onder Hulpmiddelen
    hulpmiddelen:
      m.paar === "staal"
        ? [
            { code: "magneet", lengte: m.l, breedte: m.b, aantal: paren, dikte: m.d, vorm: m.vorm },
            { code: "staal", lengte: inKlepDeel.l, breedte: inKlepDeel.b, aantal: paren, dikte: inKlepDeel.d, vorm: m.vorm },
          ]
        : [{ code: "magneet", lengte: m.l, breedte: m.b, aantal: 2 * paren, dikte: m.d, vorm: m.vorm }],
    inkepingen: {
      // MG5a, MG9: de voorwand van buiten gezien: x van links, y van de onderrand
      wand: plaatsen.map((p) => ({ x: p.x, y: p.y, ...inkeping, blok: i.wand.id })),
      // MG5a, MG9: de voorklep van binnen gezien (daar wordt gesneden): links en rechts wisselen; y van de vrije rand
      klep: inKlep.map((p) => ({ x: r6(i.klep.lengte - p.x), y: p.y, ...inkepingKlep })),
    },
  };
}

/**
 * H28.13, MF1–MF3 (bouwplan 0.9, ronde 0.9.0): folie + folie. Eén paar stroken, in de dichte stand recht tegenover
 * elkaar (MG2): één op de buitenkant van de voorwand, één op de binnenkant van de voorklep. Geen inkeping (MG5 en MG9
 * vervallen); de strook ligt óp het bord, onder het papier (MG5a, MG8), of met `opPapier` op het papier (MF2).
 */
function bouwFolie(i: MagneetInvoer, m: Magneet): MagneetBouw {
  const { lengte, midden } = folieStrook(i.klep.lengte, m.b);
  const maten = { wand: i.wand.lengte, klep: i.klep.lengte, vrij: i.vrij };
  const rand = m.b / 2 + 5;
  const openingen = i.openingen ?? [];
  // MF1: de strook ligt midden voor de wand; in de hoogte 22 van de vrije rand, en boven de hoogste opening (MG20)
  const x = r6(i.wand.lengte / 2);
  const autoY = Math.max(i.vrij + midden, openingen.length ? Math.ceil(bovenOpeningen(0, rand, openingen) - 1e-9) : 0);
  // MG12: een getypte of versleepte hoogte is vastgezet; langs de lengte blijft de strook in het midden
  const vast = m.plaatsen?.length === 1 ? { x, y: m.plaatsen[0]!.y } : undefined;
  const plaatsen = [vast ?? { x, y: r6(autoY) }];
  const inKlep = plaatsen.map((p) => plaatsInKlep(p, maten));
  const meldingen: TemplateMelding[] = [];
  const p0 = plaatsen[0]!;
  const k0 = inKlep[0]!;
  // MG20: de strook ligt over de hele lengte: elke opening in de voorwand telt
  const hoogste = openingen.length ? Math.max(...openingen.map((o) => o.y1)) : 0;
  const wandBoven = r6(i.wand.hoogte - p0.y);
  if (openingen.length && (p0.y < hoogste + rand - 1e-9 || (!vast && wandBoven < rand - 1e-9))) {
    meldingen.push({ code: "magneet-opening", waarden: { opening: r6(hoogste), y: r6(hoogste + rand), max: r6(i.wand.hoogte - rand) } });
  } else {
    // MG6: (breedte ÷ 2 + 5) van de onder- en de bovenrand van de voorwand en van de voorklep
    const wand = r6(Math.min(p0.y, wandBoven));
    const klep = r6(Math.min(k0.y, i.klep.hoogte - k0.y));
    if (wand < rand - 1e-9) meldingen.push({ code: "magneet-rand", waarden: { afstand: wand, minimum: rand } });
    else if (klep < rand - 1e-9) meldingen.push({ code: "magneet-rand", waarden: { afstand: klep, minimum: rand } });
  }
  // MF2: de tussenlaag: het papier van de bak, het binnenvel van de kast en, onder de omslag van het linnen (15 van de
  // vrije rand en van de zijranden van de klep, H2.1), het linnen. Op het papier: alleen de speling.
  const opPapier = m.opPapier === true;
  const onderOmslag = Math.min(k0.y - m.b / 2, k0.x - lengte / 2, i.klep.lengte - k0.x - lengte / 2) < LINNEN_OMSLAG - 1e-9;
  const lagen = opPapier ? { papier: 0, linnen: 0, binnenvel: 0, speling: r6(i.speling) } : { papier: i.p, linnen: onderOmslag ? i.l : 0, binnenvel: i.p, speling: r6(i.speling) };
  const tussenlaag = r6(lagen.papier + lagen.linnen + lagen.binnenvel + lagen.speling);
  if (tussenlaag > FOLIE_TUSSENLAAG_MAX + 1e-9) meldingen.push({ code: "folie-tussenlaag", waarden: { tussenlaag, max: FOLIE_TUSSENLAAG_MAX } });
  return {
    magneet: {
      vorm: "blok",
      l: lengte,
      b: m.b,
      d: m.d,
      paar: "folie",
      ...(opPapier ? { opPapier: true } : {}),
      symmetrisch: true,
      wand: i.wand.id,
      klep: i.klep.id,
      plaatsen,
      inKlep,
      vastgezet: vast !== undefined,
      tussenlaag,
      lagen,
      grenzen: { wand: { lengte: i.wand.lengte, hoogte: i.wand.hoogte }, klep: { lengte: i.klep.lengte, hoogte: i.klep.hoogte }, vrij: i.vrij, rand, randKlep: rand },
    },
    meldingen,
    // MF3: de stuklijst onder Hulpmiddelen: lengte × breedte
    hulpmiddelen: [{ code: "magneetfolie", lengte, breedte: m.b, aantal: 2, dikte: m.d, ...(opPapier ? { zelfklevend: true } : {}) }],
    inkepingen: { wand: [], klep: [] },
  };
}

/**
 * H28, MG4, MG3 (MM6): de regel van een hulpmiddel in de stuklijst, bijv. "4 magneten blok 10 × 10 × 1,5" of
 * "2 staalplaatjes 14 × 14 × 1,5". Een ander hulpmiddel (de mal van de ladekast, GV3) houdt zijn regel.
 */
export function hulpmiddelTekst(h: Hulpmiddel, taal: Taal): string {
  return hulpmiddelRegel(h, { t: (sleutel) => vertaal(taal, sleutel as Sleutel), g: (n) => getal(taal, n) });
}

/** H28, MG4 (MM6): dezelfde regel met de teksten van de aanroeper (het voorblad van de PDF, het resultaatpaneel). */
export function hulpmiddelRegel(h: Hulpmiddel, tk: { t: (sleutel: string) => string; g: (n: number) => string }): string {
  const g = tk.g;
  // MF3 (0.9.0): "2 stroken magneetfolie 176,5 × 10"; op het papier: zelfklevende folie
  if (h.code === "magneetfolie") return `${h.aantal} ${tk.t(`hulpmiddel.magneetfolie${h.zelfklevend ? "Zelfklevend" : ""}.${h.aantal === 1 ? "een" : "meer"}`)} ${g(h.lengte)} × ${g(h.breedte)}`;
  // H27.27, SPI3 (0.9.4): "Acrylspiegel (rechthoek) 35,5 × 45 × 1"; meer dan één: "2× Acrylspiegel (…) …"
  if (h.code === "acrylspiegel") return `${h.aantal > 1 ? `${h.aantal}× ` : ""}${tk.t("hulpmiddel.acrylspiegel")} (${tk.t(`vorm.${h.omtrek ?? "rechthoek"}`)}) ${g(h.lengte)} × ${g(h.breedte)} × ${g(h.dikte ?? 0)}`;
  // 27.31, ZN3 (0.9.6, V529): "Splitpen 4 × 15, 16 stuks": de doorsnee (breedte) × de lengte
  if (h.code === "splitpen") return `${tk.t("hulpmiddel.splitpen")} ${g(h.breedte)} × ${g(h.lengte)}, ${h.aantal} ${tk.t("hulpmiddel.stuks")}`;
  // 27.35, BO6 (0.9.12): bij boren: "Splitpen 3 mm, been 12 mm, 16 stuks", "Boor 3 mm" en "Priem of schroefpons"
  if (h.code === "splitpenBeen") return `${tk.t("hulpmiddel.splitpen")} ${g(h.breedte)} mm, ${tk.t("hulpmiddel.been")} ${g(h.lengte)} mm, ${h.aantal} ${tk.t("hulpmiddel.stuks")}`;
  if (h.code === "boor") return `${tk.t("hulpmiddel.boor")} ${g(h.breedte)} mm`;
  if (h.code === "priemPons") return tk.t("hulpmiddel.priemPons");
  // 27.31, SI1 (0.9.6, V536): "Vulling 106,5 × 99,5 × 3"; meer dan één: "2× Vulling …"
  if (h.code === "vulling") return `${h.aantal > 1 ? `${h.aantal}× ` : ""}${tk.t("hulpmiddel.vulling")} ${g(h.lengte)} × ${g(h.breedte)} × ${g(h.dikte ?? 0)}`;
  // 27.31, SI2 (0.9.6, V537): "4 voetjes Ø 10 × 5" (gekochte voetjes: doorsnee × hoogte)
  if (h.code === "voetje") return `${h.aantal} ${tk.t("hulpmiddel.voetje")} Ø ${g(h.lengte)} × ${g(h.dikte ?? 0)}`;
  if (h.code !== "magneet" && h.code !== "staal") return `${tk.t(`hulpmiddel.${h.code}${h.extra ? "Extra" : ""}`).replace("{deel}", h.voor ?? "")}: ${h.aantal}× ${g(h.lengte)} × ${g(h.breedte)}`;
  const naam = tk.t(`hulpmiddel.${h.code}.${h.aantal === 1 ? "een" : "meer"}`);
  const vorm = h.code === "magneet" ? ` ${tk.t(`magneet.vorm.${h.vorm ?? "blok"}`)}` : "";
  const maat = h.vorm === "schijf" ? `Ø ${g(h.lengte)} × ${g(h.dikte ?? 0)}` : `${g(h.lengte)} × ${g(h.breedte)} × ${g(h.dikte ?? 0)}`;
  return `${h.aantal} ${naam}${vorm} ${maat}`;
}

/** Een schijf als veelhoek (24 punten) in het vlak van de plaat. */
function schijf(mx: number, my: number, straal: number): [number, number][] {
  return Array.from({ length: 24 }, (_, k) => [r6(mx + straal * Math.cos((k * Math.PI) / 12)), r6(my + straal * Math.sin((k * Math.PI) / 12))] as [number, number]);
}

/**
 * H28, MG5a: de magneten als blokken in de dichte stand, vlak met het bord: in de voorwand aan de buitenkant, in de
 * voorklep aan de binnenkant. Ze staan níet in de blokken van de doos (in de klare doos is geen magneet zichtbaar);
 * het gereedschap Sluiting, "Scharnieren tonen" en het recept van de handleiding vragen ze hier op. Elk blok volgt
 * zijn plaat (`volgt`). Per paar: `magneet<n>` (voorwand) en `magneet<n>k` (voorklep; code "staal" bij een plaatje).
 */
export function magneetBlokken(r: Pick<TemplateResultaat, "magneet" | "blokken">): Blok3D[] {
  const m = r.magneet;
  if (!m) return [];
  const wand = r.blokken.find((b) => b.id === m.wand);
  const klep = r.blokken.find((b) => b.id === m.klep);
  if (!wand || !klep) return [];
  const inKlep = m.staal ?? { l: m.l, b: m.b, d: m.d };
  // MF1 (0.9.0): folie ligt óp het bord (geen inkeping): buiten op de voorwand, binnen op de voorklep. Met `opPapier`
  // ligt zij op het papier; 3D tekent het papier zonder dikte, dus het blok is hetzelfde.
  const folie = m.paar === "folie";
  const blok = (id: string, code: string, plaat: Blok3D, p: Plaats, deel: { l: number; b: number; d: number }, buitenkant: boolean): Blok3D => {
    // MG20: in een strook van de voorwand telt de plaats vanaf de rand van de hele voorwand
    const [dx, dy] = plaat === wand ? [m.wandLinks ?? 0, m.wandOnder ?? 0] : [0, 0];
    const mx = plaat.min[0] + p.x - dx;
    const my = plaat.min[1] + p.y - dy;
    // vlak met het bord: aan de buitenkant (+z) van de voorwand, aan de binnenkant (−z) van de voorklep
    const [z0, z1] = folie ? (buitenkant ? [plaat.max[2], plaat.max[2] + deel.d] : [plaat.min[2] - deel.d, plaat.min[2]]) : buitenkant ? [plaat.max[2] - deel.d, plaat.max[2]] : [plaat.min[2], plaat.min[2] + deel.d];
    const basis = m.vorm === "schijf" ? prismaBlok(id, code, "magneet", 2, schijf(mx, my, deel.l / 2), z0, z1) : { id, code, groep: "magneet", min: [mx - deel.l / 2, my - deel.b / 2, z0], max: [mx + deel.l / 2, my + deel.b / 2, z1] };
    return { ...basis, materiaal: "papier", volgt: plaat.id } as Blok3D;
  };
  return m.plaatsen.flatMap((p, n) => [
    blok(`magneet${n + 1}`, folie ? "magneetfolie" : "magneet", wand, p, { l: m.l, b: m.b, d: m.d }, true),
    blok(`magneet${n + 1}k`, folie ? "magneetfolie" : m.staal ? "staal" : "magneet", klep, m.inKlep[n]!, inKlep, false),
  ]);
}
