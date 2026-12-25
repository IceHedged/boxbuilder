// H30 (vanaf 0.8.6, bouwplan 0.8.6 6.2, stap H): de opening in een plaat. Een opening is vol (stroken, H11.4) of
// gedeeltelijk: een uitsparing (aan de rand, als veelhoek in Plaat.vorm) of een gat (binnen de omtrek, Plaat.gaten).
// Hier: de soort (OP2), de randen (OP3), de toevoeging in de stuklijst (OP4), de flappen en lijnen in het papier (OP6),
// de plaat met een gat als blokken zonder naad (OP7) en de invariant INV7 (OP9). Zuiver, geen DOM. Alle maten in mm.
import type { Tekst } from "../instructie/handeling";
import { rondKarton } from "../afronden";
import { prismaBlok, vlakAssen, type Blok3D, type Vec3 } from "../ruimte";
import { stukken } from "./uitsnede";
import type { Gat, Plaat, Rechthoek } from "./karton";
import { SVG } from "../svgpad";
import { BOOG_VV2, omtrekVan, verschuifOmtrek, verschuivingKan, type Punt, type Vorm } from "./vorm";

/** H30, OP3 (voorstel V17): gat tot de rand 8 (ook een uitsparing tot een zijrand); tussen twee openingen 10; kleinste opening 20. */
export const OPENING = { rand: 8, tussen: 10, min: 20 } as const;

/** H30, OP2: vol, uitsparing of gat. */
export type OpeningSoort = "vol" | "uitsparing" | "gat";

/** Een opening in de assen van de plaat: x langs de lengte vanaf de linkerrand, y vanaf de onderrand. */
export interface Gebied {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** MR22: een weigering met de sleutels van reden en remedie (zoals kern/modulair/gereedschap.ts). */
export interface OpeningWeigering {
  reden: string;
  remedie: string;
  waarden?: Record<string, number | string>;
}

const E = 1e-9;
const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
/** Naar beneden en naar boven op 0,5 (H1.1: afronden op één plaats, hier aan het eind van de opening). */
const omlaag = (n: number) => Math.floor(n * 2 + 1e-6) / 2 + 0;
const omhoog = (n: number) => Math.ceil(n * 2 - 1e-6) / 2 + 0;

/**
 * H30, OP2: de app kiest. Vol: de opening beslaat de hele lengte van de plaat. Gedeeltelijk: een uitsparing als zij de
 * onderrand of de bovenrand raakt, anders een gat.
 */
export function soortOpening(m: Rechthoek, o: Gebied): OpeningSoort {
  if (o.x0 <= E && o.x1 >= m.lengte - E) return "vol";
  if (o.y0 <= E || o.y1 >= m.breedte - E) return "uitsparing";
  return "gat";
}

/**
 * H30, OP3 (voorstel V17), DT2, LC4: de gedeeltelijke openingen van één plaat, uit de ruwe doorsnede (bijv. van een cel).
 * 1. De randen naar binnen (deurtje, DT2) of naar buiten (lade, LC4) op 0,5.
 * 2. Ten minste 8 tot de zijranden; een gat ook 8 tot de onder- en bovenrand. Een opening die de onder- of bovenrand
 *    raakt, blijft daar (een uitsparing).
 * 3. Tussen twee openingen naast elkaar ten minste 10: elke opening wijkt de helft (naar binnen op 0,5).
 * 4. Kleiner dan 20: een weigering met reden en remedie. Het ontwerp verandert niet (de functie is zuiver).
 */
export function plaatsOpeningen(ruw: readonly Gebied[], m: Rechthoek, afronding: "binnen" | "buiten" | readonly ("binnen" | "buiten")[]): { openingen: Gebied[]; weigering?: OpeningWeigering } {
  const L = m.lengte;
  const H = m.breedte;
  // per opening: een deurtje naar binnen (DT2), een lade naar buiten (LC4); op één wand kunnen beide staan
  const naarBinnen = (i: number) => (typeof afronding === "string" ? afronding : afronding[i]) === "binnen";
  const uit = ruw.map((o, i): Gebied => {
    const binnen = naarBinnen(i);
    // DT2 (stap J): een deurtje (naar binnen) heeft altijd een gat: 8 wand rondom, ook aan de onder- en bovenrand (een
    // drempel onder, een rand boven); alleen een lade kan een uitsparing in de rand hebben (LC4)
    const onder = !binnen && o.y0 <= E;
    const boven = !binnen && o.y1 >= H - E;
    // 1. DT2: naar binnen; LC4: naar buiten
    let x0 = binnen ? omhoog(o.x0) : omlaag(o.x0);
    let x1 = binnen ? omlaag(o.x1) : omhoog(o.x1);
    let y0 = onder ? 0 : binnen ? omhoog(o.y0) : omlaag(o.y0);
    let y1 = boven ? H : binnen ? omlaag(o.y1) : omhoog(o.y1);
    // 2. OP3, V17: 8 tot de zijranden; een gat ook tot de onder- en bovenrand (naar binnen op 0,5)
    x0 = omhoog(Math.max(x0, OPENING.rand));
    x1 = omlaag(Math.min(x1, L - OPENING.rand));
    if (!onder) y0 = omhoog(Math.max(y0, OPENING.rand));
    if (!boven) y1 = omlaag(Math.min(y1, H - OPENING.rand));
    return { x0, x1, y0, y1 };
  });
  // 3. OP3: tussen twee openingen naast elkaar (die elkaar in de hoogte overlappen) ten minste 10; elk wijkt de helft
  const volgorde = [...uit].sort((a, b) => a.x0 - b.x0);
  for (let i = 0; i + 1 < volgorde.length; i++) {
    const a = volgorde[i]!;
    const b = volgorde[i + 1]!;
    if (a.y1 <= b.y0 + E || b.y1 <= a.y0 + E) continue;
    if (b.x0 - a.x1 >= OPENING.tussen - E) continue;
    const midden = (a.x1 + b.x0) / 2;
    a.x1 = omlaag(midden - OPENING.tussen / 2);
    b.x0 = omhoog(midden + OPENING.tussen / 2);
  }
  // 4. OP3: kleiner dan 20 → weigering ("Maak de doos hoger" of "Kies minder vakken")
  for (const o of uit) {
    const h = r6(o.y1 - o.y0);
    if (h < OPENING.min - E) return { openingen: uit, weigering: { reden: "weiger.openingLaag.reden", remedie: "weiger.openingLaag.remedie", waarden: { maat: h, min: OPENING.min } } };
    const b = r6(o.x1 - o.x0);
    if (b < OPENING.min - E) return { openingen: uit, weigering: { reden: "weiger.openingSmal.reden", remedie: "weiger.openingSmal.remedie", waarden: { maat: b, min: OPENING.min } } };
  }
  return { openingen: uit };
}

/** H30, MD14: een plaat met gaten. Zonder gaten blijft de plaat precies gelijk (G1, G2). */
export function metGaten(p: Plaat, gaten: readonly Gat[]): Plaat {
  if (gaten.length === 0) return p;
  return { ...p, gaten: gaten.map((g) => ({ x: g.x, y: g.y, l: g.l, b: g.b })) };
}

/**
 * V442 (PH-094-1; H1.1, aan het eind; zoals V204): de getoonde maten van een vrij gat met een vorm (VV5, BE2, VV6; ook een
 * rechthoek met een vorm) op 0,5: de plaatsmaten (links, onder) naar beneden, de maat (l, b) naar boven. Op het snijvel,
 * in de stuklijst en in de zin dezelfde getallen. De vorm, de omtrek en de lijnen blijven exact (print 1:1). Een gat
 * zonder vorm en een uitsparing houden hun exacte maten (G22).
 */
export function getoondeGatMaat(g: { x: number; y: number; l: number; b: number; vorm?: unknown }): { x: number; y: number; l: number; b: number } {
  if (!g.vorm) return { x: g.x, y: g.y, l: g.l, b: g.b };
  return { x: rondKarton(g.x, "in"), y: rondKarton(g.y, "in"), l: rondKarton(g.l, "om"), b: rondKarton(g.b, "om") };
}

/**
 * H30, OP4: de toevoeging in de stuklijst: "met gat l × b" (meer gaten: "met n gaten") of "met uitsparing". H27.27, VV5
 * (0.9.4): een vrij gat met een vorm die geen rechthoek is: "met gat (vorm) l × b" (de omvattende rechthoek); de vorm is
 * een tekstsleutel (vorm.cirkel …).
 */
export function plaatToevoeging(p: Pick<Plaat, "gaten" | "uitsparingen">): Tekst | undefined {
  const gaten = p.gaten ?? [];
  const vorm = gaten[0]?.vorm?.vorm;
  // V442 (PH-094-1): een vrij gat met een vorm met de getoonde maten (op 0,5)
  const getoond = gaten.length === 1 ? getoondeGatMaat(gaten[0]!) : undefined;
  if (gaten.length === 1 && vorm && vorm !== "rechthoek") return { sleutel: "stuklijst.metGatVorm", waarden: { vorm: `vorm.${vorm}`, l: getoond!.l, b: getoond!.b } };
  if (gaten.length === 1) return { sleutel: "stuklijst.metGat", waarden: { l: getoond!.l, b: getoond!.b } };
  if (gaten.length > 1) return { sleutel: "stuklijst.metGaten", waarden: { n: gaten.length } };
  if (p.uitsparingen?.length) return { sleutel: "stuklijst.metUitsparing", waarden: {} };
  return undefined;
}

/** H30, OP6: de lengte van de flap aan elke rand van een gat. */
/** De vier randen van een gat. */
export type FlapRand = "onder" | "boven" | "links" | "rechts";

export interface Flappen {
  onder: number;
  boven: number;
  links: number;
  rechts: number;
  /**
   * HS16, V206 (bouwplan 0.8.8): het gat loopt tot deze rand van de plaat (een opening tot de bovenrand). Daar is geen
   * flap; de zijflappen eindigen er met een verstek van 45°.
   */
  verstek?: "onder" | "boven";
}

/**
 * H30, OP6 (voorstel V33): een flap is t + o lang (de omslag o naar binnen, zoals een bovenrand, plus de dikte van de
 * rand). Is de flap langer dan de halve opening (haaks op zijn rand), dan wordt hij ingekort tot de halve opening. Met
 * de rechthoek van de plaat ook ten hoogste t + de afstand tot de plaatrand − 1 (besluit V44).
 */
export function gatFlappen(g: Pick<Gat, "l" | "b"> & Partial<Gat>, t: number, o: number, plaat?: PlaatRand, zonder?: FlapRand): Flappen {
  const basis = basisFlappen(g, t, o, plaat);
  // HS16 (K9, O1): een gat dat tot de rand van de plaat loopt (boven of onder), heeft daar geen flap; de zijflappen
  // eindigen er met een verstek van 45° (V206)
  const tot = gatTotRand(g, plaat);
  const uit: Flappen = tot ? { ...basis, [tot]: 0, verstek: tot } : basis;
  // DT4, N54 (stap J): aan de scharnierzijde van een deurtje geen flap (het linnen ligt daar; het papier stopt op de rand)
  return zonder ? { ...uit, [zonder]: 0 } : uit;
}

function basisFlappen(g: Pick<Gat, "l" | "b"> & Partial<Gat>, t: number, o: number, plaat?: PlaatRand): Flappen {
  const f = t + o;
  // besluit V44: de flap gaat om de rand naar de binnenkant en blijft daar 1 mm binnen de plaat (H3): ten hoogste
  // t + de afstand van de opening tot de plaatrand − 1 (de rechthoek van de plaat in dezelfde assen als het gat)
  const rand = (afstand: number) => (plaat && g.x !== undefined && g.y !== undefined ? t + afstand - 1 : Infinity);
  const x = g.x ?? 0;
  const y = g.y ?? 0;
  return {
    onder: r6(Math.min(f, g.b / 2, rand(y - (plaat?.y0 ?? 0)))),
    boven: r6(Math.min(f, g.b / 2, rand((plaat?.y1 ?? 0) - y - g.b))),
    links: r6(Math.min(f, g.l / 2, rand(x - (plaat?.x0 ?? 0)))),
    rechts: r6(Math.min(f, g.l / 2, rand((plaat?.x1 ?? 0) - x - g.l))),
  };
}

/** HS16: de rand van de plaat (onder of boven, in de assen van het gat) waar het gat tot loopt; anders undefined. */
export function gatTotRand(g: Partial<Gat> & Pick<Gat, "b">, plaat?: PlaatRand): "onder" | "boven" | undefined {
  if (!plaat || g.y === undefined) return undefined;
  if (Math.abs(g.y - plaat.y0) < 1e-6) return "onder";
  if (Math.abs(g.y + g.b - plaat.y1) < 1e-6) return "boven";
  return undefined;
}

/** H30, OP6, besluit V44: de rechthoek van de plaat rond een gat (in dezelfde assen als het gat). */
export interface PlaatRand {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

type P2 = [number, number];

/**
 * H30, OP6: de lijnen van een gat in het papier (assen van de plaat: x naar rechts, y omhoog). De randen van het gat
 * zijn vouwlijnen. Het papier in het gat wordt ingesneden van hoek naar hoek (de diagonalen); waar een flap is ingekort,
 * loopt een snede evenwijdig aan zijn rand. Elke diagonaal loopt van haar hoek tot het eind van de langste van de twee
 * flappen ernaast; het stuk in het midden valt weg.
 */
export function gatLijnen(g: Gat, f: Flappen): { vouwlijnen: [P2, P2][]; sneden: [P2, P2][] } {
  const x0 = g.x;
  const y0 = g.y;
  const x1 = g.x + g.l;
  const y1 = g.y + g.b;
  const hl = g.l / 2;
  const hb = g.b / 2;
  const p = (x: number, y: number): P2 => [r6(x), r6(y)];
  // N54 (stap J): een rand zonder flap is geen vouwlijn; het papier wordt er langs gesneden (de snede hieronder)
  const vouwlijnen: [P2, P2][] = (
    [
      [[p(x0, y0), p(x1, y0)], f.onder],
      [[p(x1, y0), p(x1, y1)], f.rechts],
      [[p(x1, y1), p(x0, y1)], f.boven],
      [[p(x0, y1), p(x0, y0)], f.links],
    ] as [[P2, P2], number][]
  )
    .filter(([, lengte]) => lengte > 0)
    .map(([l]) => l);
  // de diagonalen: van elke hoek naar het midden, tot het eind van de langste flap ernaast (s = 1: het midden)
  const s = (fy: number, fx: number) => Math.min(1, Math.max(fy / hb, fx / hl));
  const hoeken: [P2, number, number, number][] = [
    [p(x0, y0), 1, 1, s(f.onder, f.links)],
    [p(x1, y0), -1, 1, s(f.onder, f.rechts)],
    [p(x1, y1), -1, -1, s(f.boven, f.rechts)],
    [p(x0, y1), 1, -1, s(f.boven, f.links)],
  ];
  // HS16, V206: aan de rand zonder flap (het gat loopt tot de rand van de plaat) eindigt elke zijflap met een verstek
  // van 45°: de diagonaal uit die hoek loopt tot het eind van de zijflap, onder 45°
  const v = verstekVan(g, f);
  const sneden: [P2, P2][] = hoeken.map(([c, dx, dy, k], i) => {
    const hoekV = (f.verstek === "onder" && i < 2) || (f.verstek === "boven" && i >= 2);
    if (hoekV) return [c, p(c[0] + dx * (i === 0 || i === 3 ? f.links : f.rechts), c[1] + dy * (i === 0 || i === 3 ? v.links : v.rechts))];
    return [c, p(c[0] + dx * k * hl, c[1] + dy * k * hb)];
  });
  // de ingekorte flappen: een snede evenwijdig aan de rand, tussen de twee diagonalen
  const ya = (k: "links" | "rechts") => (f.verstek === "onder" ? y0 + v[k] : y0 + (f[k] * g.b) / g.l);
  const yb = (k: "links" | "rechts") => (f.verstek === "boven" ? y1 - v[k] : y1 - (f[k] * g.b) / g.l);
  // (HS16: aan de rand van de plaat is geen snede nodig: daar houdt het vel op)
  if (f.onder < hb - E && f.verstek !== "onder") sneden.push([p(x0 + (f.onder * g.l) / g.b, y0 + f.onder), p(x1 - (f.onder * g.l) / g.b, y0 + f.onder)]);
  if (f.rechts < hl - E) sneden.push([p(x1 - f.rechts, ya("rechts")), p(x1 - f.rechts, yb("rechts"))]);
  if (f.boven < hb - E && f.verstek !== "boven") sneden.push([p(x1 - (f.boven * g.l) / g.b, y1 - f.boven), p(x0 + (f.boven * g.l) / g.b, y1 - f.boven)]);
  if (f.links < hl - E) sneden.push([p(x0 + f.links, yb("links")), p(x0 + f.links, ya("links"))]);
  return { vouwlijnen, sneden };
}

/**
 * H30, OP6: de vorm van elke flap in het papier (assen van de plaat), van de rand van het gat (de vouwlijn, de eerste
 * twee punten) tot zijn eind. Voor de beelden (de flappen omgevouwen).
 */
export function flapVormen(g: Gat, f: Flappen): Record<FlapRand, P2[]> {
  const x0 = g.x;
  const y0 = g.y;
  const x1 = g.x + g.l;
  const y1 = g.y + g.b;
  const p = (x: number, y: number): P2 => [r6(x), r6(y)];
  const k = g.l / g.b;
  // HS16, V206: aan de rand zonder flap eindigt een zijflap met een verstek van 45°
  const v = verstekVan(g, f);
  const ya = (z: "links" | "rechts") => (f.verstek === "onder" ? y0 + v[z] : y0 + f[z] / k);
  const yb = (z: "links" | "rechts") => (f.verstek === "boven" ? y1 - v[z] : y1 - f[z] / k);
  return {
    onder: [p(x0, y0), p(x1, y0), p(x1 - f.onder * k, y0 + f.onder), p(x0 + f.onder * k, y0 + f.onder)],
    boven: [p(x1, y1), p(x0, y1), p(x0 + f.boven * k, y1 - f.boven), p(x1 - f.boven * k, y1 - f.boven)],
    links: [p(x0, y1), p(x0, y0), p(x0 + f.links, ya("links")), p(x0 + f.links, yb("links"))],
    rechts: [p(x1, y0), p(x1, y1), p(x1 - f.rechts, yb("rechts")), p(x1 - f.rechts, ya("rechts"))],
  };
}

/**
 * HS16, V206: hoe ver het verstek van een zijflap langs de rand loopt: 45° (de lengte van de flap), ten hoogste tot de
 * diagonaal van de flap aan de overkant (bij een laag gat).
 */
function verstekVan(g: Pick<Gat, "l" | "b">, f: Flappen): { links: number; rechts: number } {
  const tegen = f.verstek === "onder" ? f.boven : f.onder;
  const k = g.l / g.b;
  const m = (z: number) => Math.max(0, Math.min(z, g.b - z / k, g.b - tegen));
  return { links: m(f.links), rechts: m(f.rechts) };
}

/**
 * H27.27, VV3 (V365): de vrije opening. `inkeping`: de inkepingen langs een boog ten hoogste 5 uit elkaar; `totRand`: een
 * inkeping stopt 1 van de rand van het karton; `boogZijde` en `boogHoek`: een zijde hoort bij een boog als zij niet langer
 * is dan 3 en als zij aan een boogpunt ten hoogste 10° draait (VV2: de stappen van een boog). V394 (VV7, SV5): bij een
 * vorm uit punten (het SVG-pad of een veelhoek) is een punt een boogpunt als de cirkel door het punt en zijn buren ten
 * hoogste `svgAfwijking` (de grootste tolerantie van 29.9) van de zijden ernaast afwijkt en de rand er ten hoogste
 * `svgHoek`° draait.
 */
/** V395: einden op de middensnede die dichter dan dit bij elkaar liggen, vallen samen (de nauwkeurigheid van de middensnede). */
const MIDDEN_SAMEN = 0.01;

export const VRIJE_OPENING = { inkeping: 5, totRand: 1, boogZijde: 3, boogHoek: 10, svgAfwijking: SVG.tolerantie.eind, svgHoek: 45 } as const;

/**
 * VV3, V365, OP6: een rechthoek die langs de assen ligt (geen draai, of een veelvoud van 90°) is het gat van OP6. Geeft
 * de maat langs de assen (bij 90° en 270° l en b omgewisseld); anders undefined.
 */
export function rechthoekLangsAssen(v: Vorm | undefined): { l: number; b: number } | undefined {
  if (!v || v.vorm !== "rechthoek") return undefined;
  const k = (v.draai ?? 0) / 90;
  if (Math.abs(k - Math.round(k)) > 1e-9) return undefined;
  return Math.abs(Math.round(k)) % 2 === 1 ? { l: v.b, b: v.l } : { l: v.l, b: v.b };
}

/** V394: een vorm uit punten (het SVG-pad of een veelhoek): haar bogen volgen de regel van V394 (afwijking en draai). */
export function uitPunten(v: Pick<Vorm, "vorm" | "bron"> | undefined): boolean {
  return v?.bron === "svg" || v?.vorm === "veelhoek";
}

/**
 * VV3 (V33, V44); BE4, V383: de flap van een vrije opening, één flap rondom: `diepte` + o (de diepte is t van de plaat;
 * bij het plateau de diepte van het bed of n × t), ten hoogste de helft van de kleinste zijde van de omvattende rechthoek
 * (V33) en ten hoogste `diepte` + de kleinste afstand tot de rand van de plaat − 1 (V44; zonder afstand geen grens: het
 * bed van een plateau, BE4).
 */
export function vrijeOpeningFlap(kleinste: number, t: number, o: number, afstand?: number, diepte: number = t): number {
  // (een vorm groter dan de plaat: geen flap; OP3 en VV5 weigeren dat vooraf)
  return r6(Math.max(0, Math.min(diepte + o, kleinste / 2, afstand === undefined ? Infinity : diepte + afstand - 1)));
}

/** VV3: de opties van een vrije opening. */
export interface VrijeOpeningOpties {
  /** V44: de rechthoek van de plaat, in dezelfde assen als de vorm; de kleinste afstand van de omtrek tot haar rand telt. */
  plaat?: PlaatRand;
  /** V44: de kleinste afstand tot de rand van de plaat (gaat voor `plaat`). */
  afstand?: number;
  /** BE4, V383: de diepte waar het papier omheen gaat (het bed: de diepte; door: n × t). Zonder: t. */
  diepte?: number;
  /** V33: de kleinste zijde van de omvattende rechthoek (bij een omtrek zonder vorm: de omvattende rechthoek van de punten). */
  kleinste?: number;
  /**
   * V394 (VV7, SV5): een vorm uit punten (het SVG-pad of een veelhoek; bij een vorm: `bron: "svg"` of `vorm: "veelhoek"`);
   * de bogen volgen de regel van V394 in plaats van die van VV2.
   */
  svg?: boolean;
  /** VV3: de punten zijn een cirkel of een ovaal (helemaal boog; bij een vorm: uit `vorm`). */
  rond?: boolean;
}

/** VV3: de lijnen van een vrije opening in het papier, in de assen van de vorm (of van de gegeven omtrek). */
export interface VrijeOpening {
  /** De lengte van de flap rondom. */
  flap: number;
  /** De omtrek (de rand van het karton), gesloten, tegen de klok in. Bij OP6 de vier hoeken. */
  omtrek: P2[];
  /** De vouwlijnen: de omtrek. */
  vouwlijnen: [P2, P2][];
  /**
   * Langs een boog: van de binnenrand tot 1 van de rand, loodrecht op de rand (de boog). V395: raakt zij de binnenrand niet
   * (een boog scherper dan de flap), dan tot de middensnede.
   */
  inkepingen: [P2, P2][];
  /**
   * Een hoek kleiner dan 180°: één snede van de binnenrand tot de hoek (V46). Een hoek groter dan 180°: een inkeping op de
   * bissectrice tot t van het hoekpunt (H19.4). Bij een rechthoek (OP6) de sneden van gatLijnen.
   */
  sneden: [P2, P2][];
  /** Wat binnen de flappen ligt, wordt weggesneden: de rand daarvan (gesloten). Geen: de flappen sluiten (de cirkel). */
  binnenrand?: P2[];
  /**
   * V395: zonder binnenrand (de flappen raken elkaar: de cirkel, of een flap van de halve kleinste zijde) verbindt een snede
   * de binnenste einden van de inkepingen en de sneden, in de volgorde langs de omtrek; bij een rechthoek is dat de
   * middenas. Zo komt elke flap los. Met een binnenrand (voorstel) alleen waar een inkeping of snede de binnenrand niet
   * raakt: die einden onderling en met de dichtstbijzijnde hoek van de binnenrand (de ovaal: op de lange as bij de punten;
   * de afgeronde rechthoek: van het middelpunt van de hoekboog naar de hoek van de binnenrand).
   */
  middensneden: [P2, P2][];
}

const opp = (p: readonly P2[]) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1], 0) / 2;

/** De omtrek zonder dubbele punten (ook het laatste op het eerste), tegen de klok in. */
function schoon(punten: readonly P2[]): P2[] {
  const uit: P2[] = [];
  for (const q of punten) {
    const v = uit[uit.length - 1];
    if (!v || Math.hypot(q[0] - v[0], q[1] - v[1]) > 1e-9) uit.push([q[0], q[1]]);
  }
  while (uit.length > 1 && Math.hypot(uit[0]![0] - uit[uit.length - 1]![0], uit[0]![1] - uit[uit.length - 1]![1]) <= 1e-9) uit.pop();
  return opp(uit) < 0 ? uit.reverse() : uit;
}

/** Een bolle veelhoek (tegen de klok in) afgesneden door het halfvlak links van a → b (Sutherland–Hodgman). */
function knip(p: P2[], a: P2, b: P2): P2[] {
  const kant = (q: P2) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  const uit: P2[] = [];
  p.forEach((q, i) => {
    const r = p[(i + 1) % p.length]!;
    const kq = kant(q);
    const kr = kant(r);
    if (kq >= 0) uit.push(q);
    if ((kq >= 0) !== (kr >= 0)) {
      const s = kq / (kq - kr);
      uit.push([q[0] + s * (r[0] - q[0]), q[1] + s * (r[1] - q[1])]);
    }
  });
  return uit;
}

/**
 * H27.27, VV3 (V365; BE4, V383): het bekleden van een vrije opening (een vrij gat, een venster, het gat van een plateau).
 * Het papier in de opening wordt van het midden uit ingesneden; de omtrek is de vouwlijn.
 * - De flap: `vrijeOpeningFlap` (één flap rondom).
 * - Een rechte rand: één flap (OP6). Een rechthoek langs de assen (geen draai of een veelvoud van 90°) blijft het gat van
 *   OP6: dezelfde lijnen (V365, G22).
 * - Een boog (cirkel en ovaal helemaal; anders een rij zijden van ten hoogste 3 met boogpunten van ten hoogste 10°, VV2;
 *   bij een vorm uit punten de regel van V394, zie `VRIJE_OPENING`):
 *   n = ⌈lengte ÷ 5⌉ inkepingen, gelijk verdeeld langs de boog, elk loodrecht op de rand (de boog), van de binnenrand tot
 *   1 van de rand. Een gesloten boog begint op het eerste punt van de omtrek; een open boog heeft ook een inkeping op elk
 *   eind dat geen hoek is (de aansluiting op een rechte rand). V394: bij een vorm uit punten (SVG of veelhoek) de regel van
 *   afwijking en draai.
 * - Een hoek kleiner dan 180°: één snede tot de hoek (V46); groter dan 180°: een inkeping op de bissectrice tot t (H19.4).
 * - Het papier binnen de flappen wordt weggesneden (`binnenrand`); raken de flappen elkaar, dan verbindt de middensnede
 *   de binnenste einden (`middensneden`). V395: een inkeping of snede die de binnenrand niet raakt (een boog scherper dan
 *   de flap), loopt tot de middensnede: het punt dat even ver van haar eigen rand ligt als van de rest van de rand.
 * - Een lege vorm (minder dan 3 punten, geen oppervlak) geeft geen lijnen; de flap is nooit kleiner dan 0.
 * `vorm`: x en y het midden (VV1); of de punten van de omtrek zelf (in de assen van de uitslag).
 */
export function vrijeOpening(vorm: Vorm | readonly P2[], t: number, o: number, opties: VrijeOpeningOpties = {}): VrijeOpening {
  const diepte = opties.diepte ?? t;
  const isVorm = !Array.isArray(vorm);
  const v = isVorm ? (vorm as Vorm) : undefined;
  // V365, G22: een rechthoek langs de assen (geen draai of een veelvoud van 90°) is het gat van OP6 (de flap per zijde, de
  // diagonalen)
  const langs = rechthoekLangsAssen(v);
  if (v && langs) {
    const gat: Gat = { x: r6(v.x - langs.l / 2), y: r6(v.y - langs.b / 2), l: langs.l, b: langs.b };
    const a = opties.afstand;
    const plaat = a !== undefined ? { x0: gat.x - a, y0: gat.y - a, x1: gat.x + gat.l + a, y1: gat.y + gat.b + a } : opties.plaat;
    const f = gatFlappen(gat, diepte, o, plaat);
    const l = gatLijnen(gat, f);
    const omtrek: P2[] = [[gat.x, gat.y], [gat.x + gat.l, gat.y], [gat.x + gat.l, gat.y + gat.b], [gat.x, gat.y + gat.b]];
    return { flap: Math.min(f.onder, f.boven, f.links, f.rechts), omtrek: omtrek.map(([x, y]) => [r6(x), r6(y)]), vouwlijnen: l.vouwlijnen, inkepingen: [], sneden: l.sneden, middensneden: [] };
  }
  const p = schoon(v ? omtrekVan(v, BOOG_VV2) : (vorm as readonly P2[]));
  const n = p.length;
  // een lege vorm (minder dan 3 punten of geen oppervlak): geen lijnen (OP3 en VV5 weigeren dat vooraf)
  if (n < 3 || opp(p) <= 1e-9) return { flap: 0, omtrek: p.map(([x, y]) => [r6(x), r6(y)]), vouwlijnen: [], inkepingen: [], sneden: [], middensneden: [] };
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  const kader = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  // V33: de kleinste zijde van de omvattende rechthoek (van de vorm zelf, vóór de draai)
  const kleinste = opties.kleinste ?? (v ? Math.min(v.l, v.b) : Math.min(kader.x1 - kader.x0, kader.y1 - kader.y0));
  // V44: de kleinste afstand van de omtrek tot de rand van de plaat
  const pl = opties.plaat;
  const afstand = opties.afstand ?? (pl ? Math.min(kader.x0 - pl.x0, kader.y0 - pl.y0, pl.x1 - kader.x1, pl.y1 - kader.y1) : undefined);
  const f = vrijeOpeningFlap(kleinste, t, o, afstand, diepte);
  const punt = (q: P2): P2 => [r6(q[0]), r6(q[1])];
  // de zijden (van punt i naar i + 1), hun lengte en hun normaal naar binnen (links van de zijde: tegen de klok in)
  const zijde = p.map((a, i) => {
    const b = p[(i + 1) % n]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { a, b, l, n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as P2 };
  });
  // de draaiing in elk punt (tussen de zijde ervoor en de zijde erna; > 0: een hoek kleiner dan 180°, gezien vanuit de opening)
  const draai = p.map((_, i) => {
    const z1 = zijde[(i - 1 + n) % n]!;
    const z2 = zijde[i]!;
    const d1 = [z1.b[0] - z1.a[0], z1.b[1] - z1.a[1]];
    const d2 = [z2.b[0] - z2.a[0], z2.b[1] - z2.a[1]];
    return Math.atan2(d1[0]! * d2[1]! - d1[1]! * d2[0]!, d1[0]! * d2[0]! + d1[1]! * d2[1]!);
  });
  // VV3, VV2: welke punten op een boog liggen. Een cirkel en een ovaal: alle; een rechthoek: geen. Anders (VV2) een punt
  // tussen twee zijden van ten hoogste 3 dat ten hoogste 10° draait. V394 (VV7, SV5): een vorm uit punten (de parser of een
  // veelhoek; de punten van de parser hebben langere zijden en grotere stappen, tot 2 acos(1 − 0,5 ÷ r)): een punt is een boogpunt als de cirkel door het
  // punt en zijn buren ten hoogste 0,5 van de zijden ernaast afwijkt en de rand er ten hoogste 45° draait
  const rond = opties.rond ?? (v?.vorm === "cirkel" || v?.vorm === "ovaal");
  const svg = opties.svg ?? uitPunten(v);
  const grens = (VRIJE_OPENING.boogHoek * Math.PI) / 180 + 1e-6;
  const svgGrens = (VRIJE_OPENING.svgHoek * Math.PI) / 180 + 1e-6;
  const boogpunt = p.map((_, i) => {
    if (rond) return true;
    if (v?.vorm === "rechthoek") return false;
    const z1 = zijde[(i - 1 + n) % n]!;
    const z2 = zijde[i]!;
    const d = Math.abs(draai[i]!);
    if (!svg) return z1.l <= VRIJE_OPENING.boogZijde + 1e-6 && z2.l <= VRIJE_OPENING.boogZijde + 1e-6 && d <= grens;
    // een punt op een rechte lijn (een gesplitste zijde) is geen boogpunt
    if (d < 1e-6 || d > svgGrens) return false;
    // de straal van de cirkel door de drie punten (R = abc ÷ 4A, met sin(draai) = 2A ÷ (a·b)) en de pijl van elke zijde
    const c = Math.hypot(z2.b[0] - z1.a[0], z2.b[1] - z1.a[1]);
    const R = c / (2 * Math.sin(d));
    const pijl = (l: number) => R - Math.sqrt(Math.max(0, R * R - (l * l) / 4));
    return Math.max(pijl(z1.l), pijl(z2.l)) <= VRIJE_OPENING.svgAfwijking + 1e-6;
  });
  // een zijde hoort bij een boog als een van haar einden een boogpunt is
  const boog = zijde.map((_, i) => boogpunt[i]! || boogpunt[(i + 1) % n]!);
  type Soort = "boog" | "eind" | "hoek" | "recht";
  const soort: Soort[] = p.map((_, i) => {
    const b1 = boog[(i - 1 + n) % n]!;
    const b2 = boog[i]!;
    const d = Math.abs(draai[i]!);
    if (boogpunt[i]) return "boog";
    if (!b1 && !b2 && d < 1e-9) return "recht";
    // de aansluiting van een boog op een rechte rand: de rand draait er niet meer dan in het boogpunt ernaast (glad)
    const buur = b1 ? (i - 1 + n) % n : (i + 1) % n;
    if (b1 !== b2 && d <= Math.max(grens, Math.abs(draai[buur]!) + 1e-6)) return "eind";
    return "hoek";
  });
  // de plaats langs de omtrek (vanaf het eerste punt) van elk punt: de volgorde van de middensnede
  const plaats: number[] = [];
  zijde.reduce((s, z, i) => ((plaats[i] = s), s + z.l), 0);
  // V395: `midden`: het binnenste eind ligt op de middensnede (de inkeping raakt de binnenrand niet); `lijn`: de inkeping of
  // snede waarvan het eerste punt dit eind is (geen lijn: een boog met r ≤ 1, waar de inkeping wegvalt)
  const binnenEinden: { s: number; q: P2; midden: boolean; lijn?: [P2, P2] }[] = [];
  const inkepingen: [P2, P2][] = [];
  const sneden: [P2, P2][] = [];
  // de bissectrice naar binnen in punt i (het gemiddelde van de twee normalen) en het snijpunt van de verschoven zijden
  const bissectrice = (i: number) => {
    const n1 = zijde[(i - 1 + n) % n]!.n;
    const n2 = zijde[i]!.n;
    const cos = n1[0] * n2[0] + n1[1] * n2[1];
    const m: P2 = [n1[0] + n2[0], n1[1] + n2[1]];
    const lm = Math.hypot(m[0], m[1]);
    return { e: [m[0] / lm, m[1] / lm] as P2, diep: (d: number) => (d * lm) / (1 + cos) };
  };
  // VV3: het papier binnen de flappen gaat weg. Een bolle vorm: de omtrek met elke zijde f naar binnen (de halfvlakken);
  // een vorm met een hoek groter dan 180°: de verschoven omtrek, als die kan (verschuivingKan)
  let binnenrand: P2[] | undefined;
  if (draai.every((d) => d >= -1e-9)) {
    let q: P2[] = p.map(([x, y]) => [x, y]);
    for (const z of zijde) {
      q = knip(q, [z.a[0] + f * z.n[0], z.a[1] + f * z.n[1]], [z.b[0] + f * z.n[0], z.b[1] + f * z.n[1]]);
      if (q.length < 3) break;
    }
    const r = schoon(q.map(punt));
    if (r.length >= 3 && opp(r) > 1e-6) binnenrand = r;
  } else if (verschuivingKan(p as Punt[], -f)) binnenrand = verschuifOmtrek(p as Punt[], -f).map(punt);
  // V395: de bolling van een zijde van een boog (de pijl, l/2 · tan(δ/4) met δ de draai in haar einden) en de punten van de
  // vorm waarmee de middensnede wordt gerekend: de punten van de omtrek en op elke zijde van een boog drie punten op de boog
  // (een parabool door de einden met die pijl), zodat de middensnede niet van de keuze van de punten afhangt
  // (de hoek die de zijde van de boog omspant: het gemiddelde van de draai in haar einden; een eind (de aansluiting op een
  // rechte rand) draait maar de helft)
  const omspant = (k: number) => {
    const j = (k + 1) % n;
    const d = (i: number) => (soort[i] === "eind" ? 2 : 1) * draai[i]!;
    return soort[k] === "boog" || soort[k] === "eind" ? (soort[j] === "boog" || soort[j] === "eind" ? (d(k) + d(j)) / 2 : d(k)) : d(j);
  };
  const bolling = zijde.map((z, k) => (boog[k] ? (z.l / 2) * Math.tan(omspant(k) / 4) : 0));
  const opBoogVan = (k: number, u: number): P2 => {
    const z = zijde[k]!;
    const h = 4 * bolling[k]! * u * (1 - u);
    return [z.a[0] + u * (z.b[0] - z.a[0]) - h * z.n[0], z.a[1] + u * (z.b[1] - z.a[1]) - h * z.n[1]];
  };
  const monsters: P2[] = [...p, ...zijde.flatMap((_, k) => (boog[k] ? [0.25, 0.5, 0.75].map((u) => opBoogVan(k, u)) : []))];
  // V395: hoe diep een inkeping (of een snede) vanuit q gaat voordat zij de flap van een ander deel van de rand raakt (de
  // middensnede: het punt dat even ver van de eigen rand ligt als van de rest van de rand). De punten van de omtrek
  // liggen op de vorm; een rechte zijde telt als lijn. De zijden waar q op ligt (`eigen`) tellen niet. `e` is de normaal
  // van de vorm zelf (niet die van de zijde): op een zijde van een boog tussen de normalen van haar einden in, anders telt
  // de veelhoek als vorm. `c`: de afstand tot de eigen rand per lengte langs e (1 voor een punt van een boog; bij een
  // hoek sin(de halve hoek), want de bissectrice ligt even ver van beide zijden)
  const middenDiepte = (q: P2, e: P2, eigen: readonly number[], c = 1): number => {
    let s = Infinity;
    // (bij een punt van een boog tellen de punten binnen de lengte van de eigen zijde niet: zo dichtbij geeft een kleine
    // afwijking van de boog een grote fout; de kromming volgt uit de punten verderop)
    const dichtbij = c < 1 ? 0 : Math.max(0, ...eigen.map((k) => zijde[k]!.l)) - 1e-9;
    for (const a of monsters) {
      const w: P2 = [a[0] - q[0], a[1] - q[1]];
      const we = w[0] * e[0] + w[1] * e[1];
      const ww = w[0] * w[0] + w[1] * w[1];
      if (we <= 1e-9 || ww <= 1e-18 || ww < dichtbij * dichtbij) continue;
      // |q + s·e − a| = c·s: (1 − c²)s² − 2(w·e)s + |w|² = 0, de kleinste wortel
      const k = 1 - c * c;
      if (k <= 1e-12) s = Math.min(s, ww / (2 * we));
      else {
        // (een punt op de lijn van een eigen zijde geeft een dubbele wortel: D is dan 0, op de afronding na)
        const D = we * we - k * ww;
        if (D >= -1e-9 * we * we) s = Math.min(s, (we - Math.sqrt(Math.max(0, D))) / k);
      }
    }
    zijde.forEach((z, k) => {
      if (boog[k] || eigen.includes(k)) return;
      const dq = (q[0] - z.a[0]) * z.n[0] + (q[1] - z.a[1]) * z.n[1];
      const noemer = c - (e[0] * z.n[0] + e[1] * z.n[1]);
      if (dq <= 1e-9 || noemer <= 1e-9) return;
      const d = dq / noemer;
      // het voetpunt op de zijde zelf (anders telt een eind, en dat is een punt van de omtrek)
      const u = ((q[0] + d * e[0] - z.a[0]) * (z.b[0] - z.a[0]) + (q[1] + d * e[1] - z.a[1]) * (z.b[1] - z.a[1])) / (z.l * z.l);
      if (u >= -1e-9 && u <= 1 + 1e-9) s = Math.min(s, d);
    });
    return s;
  };
  // V395: de afstand langs e van q tot de binnenrand (het snijpunt het dichtst bij de flap, ten hoogste 1 ervan)
  const opBinnenrand = (q: P2, e: P2): number | undefined => {
    const br = binnenrand;
    if (!br) return undefined;
    let beste: number | undefined;
    br.forEach((a, k) => {
      const b = br[(k + 1) % br.length]!;
      const d: P2 = [b[0] - a[0], b[1] - a[1]];
      const noemer = e[0] * d[1] - e[1] * d[0];
      if (Math.abs(noemer) < 1e-12) return;
      const w: P2 = [a[0] - q[0], a[1] - q[1]];
      const s = (w[0] * d[1] - w[1] * d[0]) / noemer;
      const u = (w[0] * e[1] - w[1] * e[0]) / noemer;
      if (u >= -1e-9 && u <= 1 + 1e-9 && Math.abs(s - f) <= VRIJE_OPENING.totRand && (beste === undefined || Math.abs(s - f) < Math.abs(beste - f))) beste = s;
    });
    return beste;
  };
  // V395: de marge van een boog uit zijden: de pijl van de zijden van een boog rond q (een zijde van l die δ draait:
  // l/2 · tan(δ/4)); binnen die marge raakt de inkeping de binnenrand nog. Een rechte zijde en een hoek hebben geen pijl
  const pijlBij = (eigen: readonly number[]) =>
    Math.max(0, ...eigen.filter((k) => boog[k]).map((k) => (zijde[k]!.l / 2) * Math.tan(Math.max(Math.abs(draai[k]!), Math.abs(draai[(k + 1) % n]!)) / 4))) + 1e-6;
  // VV3: loodrecht op de rand in punt i van een boog: de bissectrice; op de aansluiting op een rechte rand (een eind, glad)
  // de normaal van die rechte rand
  const normaalIn = (i: number): P2 => {
    if (soort[i] !== "eind") return bissectrice(i).e;
    return boog[i] ? zijde[(i - 1 + n) % n]!.n : zijde[i]!.n;
  };
  // VV3, V395: een inkeping loodrecht op de rand, van de binnenrand (zonder binnenrand: de diepte van de flap) tot 1 van de
  // rand; raakt zij de binnenrand niet (een boog scherper dan de flap), dan loopt zij tot de middensnede
  // (`e`: loodrecht op de boog, niet op de zijde: tussen de normalen van de einden van de zijde in, zodat de inkepingen van
  // een boog elkaar niet kruisen)
  const inkeping = (q: P2, e: P2, s: number, eigen: readonly number[], opBoog?: { k: number; u: number }) => {
    // (een punt midden op een zijde van een boog ligt de bolling binnen de boog: de middensnede rekent vanaf de boog)
    // (`m`: vanaf de boog; `h`: hoever de boog buiten q ligt)
    const h = opBoog ? 4 * bolling[opBoog.k]! * opBoog.u * (1 - opBoog.u) * (zijde[opBoog.k]!.n[0] * e[0] + zijde[opBoog.k]!.n[1] * e[1]) : 0;
    const mb = middenDiepte(opBoog ? opBoogVan(opBoog.k, opBoog.u) : q, e, eigen);
    const midden = mb < f - pijlBij(eigen);
    const m = mb - h;
    // V395: van de binnenrand: waar de inkeping de binnenrand snijdt (die is met de zijden gerekend; het verschil met f is
    // ten hoogste de pijl). Zonder binnenrand: de diepte van de flap
    const diep = midden ? m : (opBinnenrand(q, e) ?? f);
    if (diep <= VRIJE_OPENING.totRand + 1e-9) {
      // V395, V46: een boog met r ≤ 1 (de middensnede ligt niet verder dan 1 van de rand): geen inkeping, maar het eind
      // op de middensnede blijft, zodat de middensnede van het middelpunt van de boog naar de binnenrand loopt (zoals een
      // snede naar een hoek) en de flappen aan weerszijden loskomen
      if (midden) binnenEinden.push({ s, q: punt([q[0] + Math.max(0, m) * e[0], q[1] + Math.max(0, m) * e[1]]), midden });
      return;
    }
    const binnen = punt([q[0] + diep * e[0], q[1] + diep * e[1]]);
    const lijn: [P2, P2] = [binnen, punt([q[0] + VRIJE_OPENING.totRand * e[0], q[1] + VRIJE_OPENING.totRand * e[1]])];
    inkepingen.push(lijn);
    binnenEinden.push({ s, q: binnen, midden, lijn });
  };
  // de hoeken en de einden van een boog
  p.forEach((q, i) => {
    const s = soort[i]!;
    if (s === "eind") inkeping(q, normaalIn(i), plaats[i]!, [(i - 1 + n) % n, i]);
    if (s !== "hoek") return;
    const b = bissectrice(i);
    // V395: ook een snede gaat niet verder dan de middensnede (een boog of een zijde die de flap eerder raakt). Een hoek
    // kleiner dan 180°: de bissectrice ligt sin(halve hoek) × de lengte van de zijden; groter: q zelf is het dichtst
    const eigen = [(i - 1 + n) % n, i];
    const c = draai[i]! > 0 ? b.e[0] * zijde[i]!.n[0] + b.e[1] * zijde[i]!.n[1] : 1;
    const m = middenDiepte(q, b.e, eigen, c);
    const midden = m < b.diep(f) - 1e-6;
    const diep = midden ? m : b.diep(f);
    if (diep <= 1e-9) return;
    const binnen: P2 = [q[0] + diep * b.e[0], q[1] + diep * b.e[1]];
    let lijn: [P2, P2];
    // V46: een hoek kleiner dan 180° (gezien vanuit de opening): één snede van de binnenrand tot de hoek
    if (draai[i]! > 0) lijn = [punt(binnen), punt(q)];
    // H19.4: een hoek groter dan 180° (het karton steekt in de opening): een inkeping op de bissectrice tot t van het hoekpunt
    else if (diep > t + 1e-9) lijn = [punt(binnen), punt([q[0] + t * b.e[0], q[1] + t * b.e[1]])];
    else return;
    sneden.push(lijn);
    binnenEinden.push({ s: plaats[i]!, q: lijn[0], midden, lijn });
  });
  // VV3: de bogen: een rij zijden tussen twee punten die geen boogpunt zijn (of rondom: een gesloten boog)
  const opBoog = (begin: number, aantal: number, gesloten: boolean) => {
    const L = Array.from({ length: aantal }, (_, k) => zijde[(begin + k) % n]!.l).reduce((s, l) => s + l, 0);
    const k = Math.ceil(L / VRIJE_OPENING.inkeping - 1e-9);
    if (k < 1) return;
    for (let j = gesloten ? 0 : 1; j < k; j++) {
      // de plaats langs de boog: in een hoekpunt de bissectrice, anders de normaal van de zijde
      let s = (j * L) / k;
      for (let m = 0; m < aantal; m++) {
        const i = (begin + m) % n;
        const z = zijde[i]!;
        if (s <= 1e-9) {
          inkeping(z.a, normaalIn(i), plaats[i]!, [(i - 1 + n) % n, i]);
          break;
        }
        if (s < z.l - 1e-9 || m === aantal - 1) {
          // VV3, V395: loodrecht op de boog: de normaal tussen die van de einden van de zijde in
          const k = Math.min(1, s / z.l);
          const e0 = normaalIn(i);
          const e1 = normaalIn((i + 1) % n);
          const ne: P2 = [(1 - k) * e0[0] + k * e1[0], (1 - k) * e0[1] + k * e1[1]];
          const ln = Math.hypot(ne[0], ne[1]);
          inkeping([z.a[0] + ((z.b[0] - z.a[0]) * s) / z.l, z.a[1] + ((z.b[1] - z.a[1]) * s) / z.l], ln > 1e-9 ? [ne[0] / ln, ne[1] / ln] : z.n, plaats[i]! + s, [i], { k: i, u: k });
          break;
        }
        s -= z.l;
      }
    }
  };
  const breek = p.map((_, i) => soort[i] !== "boog");
  if (boog.every(Boolean) && !breek.some(Boolean)) opBoog(0, n, true);
  else
    for (let i = 0; i < n; i++) {
      if (!breek[i] || !boog[i]) continue;
      let aantal = 1;
      while (aantal < n && !breek[(i + aantal) % n]) aantal++;
      opBoog(i, aantal, false);
    }
  // V395: blijft er binnen de flappen geen papier over (geen binnenrand), dan verbindt de middensnede de binnenste einden, in
  // de volgorde langs de omtrek (bij een rechthoek van de halve kleinste zijde de middenas)
  const middensneden: [P2, P2][] = [];
  /** De punten zonder dubbele (ook het laatste op het eerste). */
  const zonderDubbel = (rij: readonly P2[], rond: boolean) => {
    const e: P2[] = [];
    for (const q of rij) {
      const w = e[e.length - 1];
      if (!w || Math.hypot(q[0] - w[0], q[1] - w[1]) > 1e-6) e.push(q);
    }
    while (rond && e.length > 1 && Math.hypot(e[0]![0] - e[e.length - 1]![0], e[0]![1] - e[e.length - 1]![1]) <= 1e-6) e.pop();
    return e;
  };
  const gesorteerd = [...binnenEinden].sort((a, b) => a.s - b.s);
  if (!binnenrand) {
    const e = zonderDubbel(gesorteerd.map((x) => x.q), true);
    if (e.length === 2) middensneden.push([e[0]!, e[1]!]);
    else if (e.length > 2) e.forEach((a, i) => middensneden.push([a, e[(i + 1) % e.length]!]));
  } else if (gesorteerd.some((x) => x.midden)) {
    // V395 (voorstel): met een binnenrand loopt de middensnede alleen waar de inkepingen de binnenrand niet raken: elke
    // rij opeenvolgende einden op de middensnede wordt verbonden, en het eind van die rij dat het dichtst bij de
    // binnenrand ligt met de dichtstbijzijnde hoek van de binnenrand (daar komen de flappen samen)
    const m = gesorteerd.length;
    // een rechte zijde tussen twee einden scheidt de rijen (de flap van die zijde ligt ertussen)
    const recht = zijde.map((_, k) => k).filter((k) => !boog[k]);
    const rechtTussen = (a: number, b: number) => recht.some((k) => (a <= b ? plaats[k]! >= a - 1e-9 && plaats[k]! < b - 1e-9 : plaats[k]! >= a - 1e-9 || plaats[k]! < b - 1e-9));
    const breekNa = gesorteerd.map((x, k) => !x.midden || rechtTussen(x.s, gesorteerd[(k + 1) % m]!.s));
    const start = breekNa.findIndex(Boolean);
    type Eind = (typeof gesorteerd)[number];
    const rijen: Eind[][] = [];
    if (start < 0) rijen.push(gesorteerd);
    else
      for (let k = 1, rij: Eind[] = []; k <= m; k++) {
        const x = gesorteerd[(start + k) % m]!;
        if (x.midden) rij.push(x);
        if ((breekNa[(start + k) % m] || k === m) && rij.length > 0) {
          rijen.push(rij);
          rij = [];
        }
      }
    for (const rij of rijen) {
      // V395: de einden van twee kanten van een boog vallen op de middensnede samen (gespiegeld, op de nauwkeurigheid van
      // de middensnede na): einden binnen MIDDEN_SAMEN worden één punt, en de inkeping of snede eindigt daar, zodat elke
      // middensnede één keer getekend wordt. Dat punt is het snijpunt van hun lijnen (het punt dat het dichtst bij alle
      // lijnen ligt), zodat een inkeping alleen langer of korter wordt en loodrecht op de rand blijft (VV3); zonder twee
      // lijnen die elkaar snijden: het gemiddelde
      const groepen: { som: P2; leden: Eind[] }[] = [];
      for (const x of rij) {
        const g = groepen.find((g) => Math.hypot(g.som[0] / g.leden.length - x.q[0], g.som[1] / g.leden.length - x.q[1]) <= MIDDEN_SAMEN);
        if (g) {
          g.som = [g.som[0] + x.q[0], g.som[1] + x.q[1]];
          g.leden.push(x);
        } else groepen.push({ som: [x.q[0], x.q[1]], leden: [x] });
      }
      const punten = groepen.map((g) => {
        const gem: P2 = [g.som[0] / g.leden.length, g.som[1] / g.leden.length];
        const lijnen = g.leden.flatMap((x) => (x.lijn ? [x.lijn] : []));
        let c: P2 = lijnen.length === 1 ? lijnen[0]![0] : gem;
        if (lijnen.length > 1) {
          // Σ (I − d·dᵀ) · c = Σ (I − d·dᵀ) · a, met d de richting en a het binnenste eind van elke lijn
          let [axx, axy, ayy, bx, by] = [0, 0, 0, 0, 0];
          for (const [a, z] of lijnen) {
            const l = Math.hypot(z[0] - a[0], z[1] - a[1]);
            const d: P2 = [(z[0] - a[0]) / l, (z[1] - a[1]) / l];
            const [mxx, mxy, myy] = [1 - d[0] * d[0], -d[0] * d[1], 1 - d[1] * d[1]];
            axx += mxx;
            axy += mxy;
            ayy += myy;
            bx += mxx * a[0] + mxy * a[1];
            by += mxy * a[0] + myy * a[1];
          }
          const det = axx * ayy - axy * axy;
          const s: P2 = [(ayy * bx - axy * by) / det, (axx * by - axy * bx) / det];
          if (Math.abs(det) > 1e-9 && Math.hypot(s[0] - gem[0], s[1] - gem[1]) <= MIDDEN_SAMEN) c = s;
        }
        const q = punt(c);
        for (const x of g.leden) if (x.lijn) x.lijn[0] = q;
        return q;
      });
      // het punt dat het dichtst bij een hoek van de binnenrand ligt (daar komen de flappen samen)
      let beste: { d: number; a: number; b: P2 } | undefined;
      punten.forEach((a, k) => {
        for (const b of binnenrand) {
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (!beste || d < beste.d - 1e-9) beste = { d, a: k, b };
        }
      });
      if (start < 0) {
        // rondom (geen rechte zijde, alle einden op de middensnede): in de volgorde langs de omtrek, gesloten
        if (punten.length === 2) middensneden.push([punten[0]!, punten[1]!]);
        else if (punten.length > 2) punten.forEach((a, k) => middensneden.push([a, punten[(k + 1) % punten.length]!]));
      } else {
        // één keten langs de middensnede: van het eind bij de binnenrand steeds naar het dichtstbijzijnde volgende eind
        const over = punten.map((_, k) => k).filter((k) => k !== (beste?.a ?? 0));
        for (let a = beste?.a ?? 0; over.length > 0; ) {
          const q = punten[a]!;
          const k = over.reduce((x, y) => (Math.hypot(punten[y]![0] - q[0], punten[y]![1] - q[1]) < Math.hypot(punten[x]![0] - q[0], punten[x]![1] - q[1]) ? y : x));
          middensneden.push([q, punten[k]!]);
          over.splice(over.indexOf(k), 1);
          a = k;
        }
      }
      const b = beste as { d: number; a: number; b: P2 } | undefined;
      if (b && b.d > MIDDEN_SAMEN) middensneden.push([punten[b.a]!, b.b]);
    }
    // (geen stukken korter dan MIDDEN_SAMEN)
    const lang = middensneden.filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > MIDDEN_SAMEN);
    middensneden.splice(0, middensneden.length, ...lang);
  }
  // een snede die er al is (ook omgekeerd), telt één keer
  const gezien = new Set<string>();
  const enkel = middensneden.filter(([a, b]) => {
    const k = [a, b].map((q) => `${q[0]},${q[1]}`).sort().join(";");
    return gezien.has(k) ? false : (gezien.add(k), true);
  });
  middensneden.splice(0, middensneden.length, ...enkel);
  const omtrek = p.map(punt);
  return {
    flap: f,
    omtrek,
    vouwlijnen: omtrek.map((a, i) => [a, omtrek[(i + 1) % n]!] as [P2, P2]),
    inkepingen,
    sneden,
    ...(binnenrand ? { binnenrand } : {}),
    middensneden,
  };
}

/**
 * VV3, OP6: de lijnen van een gat in het papier, met een vorm of een omtrek (Gat.vorm, Gat.omtrek; VV1, VV2): de vouwlijnen
 * en alles wat na het drogen gesneden wordt (de inkepingen, de sneden en de binnenrand). Een gat zonder vorm en zonder
 * omtrek (of een rechthoek zonder draai) houdt precies gatLijnen van OP6 (G22).
 */
export function vrijGatLijnen(gat: Gat, t: number, o: number, plaat?: PlaatRand): { vouwlijnen: [P2, P2][]; sneden: [P2, P2][] } {
  const vorm = gat.vorm;
  // V365, G22: zonder vorm en zonder omtrek, of een rechthoek langs de assen: OP6 (x, y, l, b zijn de omvattende rechthoek)
  if ((!vorm && !gat.omtrek) || rechthoekLangsAssen(vorm)) return gatLijnen(gat, gatFlappen(gat, t, o, plaat, gat.zonderFlap));
  // VV2: de echte snijlijn (Gat.omtrek) gaat voor de omtrek uit de vorm; V33 rekent met de vorm (vóór de draai)
  const bron = gat.omtrek ?? vorm!;
  const v = vrijeOpening(bron, t, o, { ...(plaat ? { plaat } : {}), kleinste: vorm ? Math.min(vorm.l, vorm.b) : Math.min(gat.l, gat.b), svg: uitPunten(vorm), rond: vorm?.vorm === "cirkel" || vorm?.vorm === "ovaal" });
  return { vouwlijnen: v.vouwlijnen, sneden: vrijeSneden(v) };
}

/** VV3, V47: alles wat na het drogen gesneden wordt: de inkepingen, de sneden, de middensneden en de binnenrand. */
export function vrijeSneden(v: VrijeOpening): [P2, P2][] {
  const br = v.binnenrand ?? [];
  return [...v.inkepingen, ...v.sneden, ...v.middensneden, ...br.map((a, i) => [a, br[(i + 1) % br.length]!] as [P2, P2])];
}

/**
 * De assen van een plaat in de ruimte: `u` = de wereldas langs de lengte (x van het gat), `v` = langs de breedte (y van
 * het gat). `uTegen`/`vTegen`: de plaat loopt tegen die as in (de linkerrand van de plaat ligt aan de +kant).
 */
export interface PlaatAssen {
  u: 0 | 1 | 2;
  v: 0 | 1 | 2;
  uTegen?: boolean;
  vTegen?: boolean;
}

function wereld(b: Blok3D, a: PlaatAssen) {
  const U = (x: number) => r6(a.uTegen ? b.max[a.u]! - x : b.min[a.u]! + x);
  const V = (y: number) => r6(a.vTegen ? b.max[a.v]! - y : b.min[a.v]! + y);
  const w = (3 - a.u - a.v) as 0 | 1 | 2;
  const doos = (xa: number, xb: number, ya: number, yb: number): { min: Vec3; max: Vec3 } => {
    const min: Vec3 = [0, 0, 0];
    const max: Vec3 = [0, 0, 0];
    min[a.u] = Math.min(U(xa), U(xb));
    max[a.u] = Math.max(U(xa), U(xb));
    min[a.v] = Math.min(V(ya), V(yb));
    max[a.v] = Math.max(V(ya), V(yb));
    min[w] = b.min[w]!;
    max[w] = b.max[w]!;
    return { min, max };
  };
  return { L: b.max[a.u]! - b.min[a.u]!, H: b.max[a.v]! - b.min[a.v]!, doos };
}

/**
 * H30, OP7 (stap H1, keuze: gesplitste blokken zonder naad): een plaat met gaten als blokken van een raster. De sneden
 * lopen langs elke rand van elk gat over de hele plaat; elke cel van het raster die niet in een gat ligt, is een blok.
 * Alle blokken hebben `stuk` = het id van de plaat: 3D (`stukRanden`) en de beelden (`stukNaden`) tekenen ze als één
 * plaat, zonder naad. Elke bestaande controle die met dozen rekent (botsing, overlap, contact, baan, BC2) ziet het gat
 * zonder wijziging. Geen gaten: het blok zelf.
 */
export function gatBlokken(b: Blok3D, gaten: readonly Gat[], a: PlaatAssen): Blok3D[] {
  if (gaten.length === 0) return [b];
  if (b.prisma || b.vorm) throw new Error(`H30, OP7: een gat in een veelhoek of een gedraaid blok kan niet (${b.id})`);
  const { L, H, doos } = wereld(b, a);
  const xs = [...new Set([0, L, ...gaten.flatMap((g) => [g.x, g.x + g.l])].map(r6))].sort((p, q) => p - q);
  // OP2, OP7 (stap M): een uitsparing (aan de rand) naast een echt gat: haar snede in de hoogte loopt alleen door haar
  // eigen kolom. Zo blijft het stuk naast het gat even hoog als het gat (het linnen van een deurtje ligt op één stuk,
  // DT4). Zonder echt gat (of zonder uitsparing) lopen alle sneden over de hele plaat, zoals eerder.
  const rand = (g: Gat) => g.y <= E || g.y + g.b >= H - E;
  const gemengd = gaten.some(rand) && gaten.some((g) => !rand(g));
  const ysVan = (x0: number, x1: number) =>
    [...new Set([0, H, ...gaten.filter((g) => !gemengd || !rand(g) || (g.x < x1 - E && g.x + g.l > x0 + E)).flatMap((g) => [g.y, g.y + g.b])].map(r6))].sort((p, q) => p - q);
  const inGat = (x: number, y: number) => gaten.some((g) => x > g.x + E && x < g.x + g.l - E && y > g.y + E && y < g.y + g.b - E);
  const cellen: [number, number, number, number][] = [];
  const kolommen = xs.slice(0, -1).map((x, i) => [x, xs[i + 1]!, ysVan(x, xs[i + 1]!)] as const);
  const rijen = [...new Set(kolommen.flatMap(([, , ys]) => ys))].sort((p, q) => p - q);
  // (de volgorde zoals eerder: rij voor rij, van links naar rechts)
  for (let j = 0; j + 1 < rijen.length; j++)
    for (const [x0, x1, ys] of kolommen) {
      const k = ys.indexOf(rijen[j]!);
      if (k < 0 || k + 1 >= ys.length) continue;
      const [y0, y1] = [ys[k]!, ys[k + 1]!];
      if (inGat((x0 + x1) / 2, (y0 + y1) / 2)) continue;
      cellen.push([x0, x1, y0, y1]);
    }
  return cellen.map(([x0, x1, y0, y1], i) => ({ ...b, id: `${b.id}-g${i + 1}`, ...doos(x0, x1, y0, y1), stuk: b.id }));
}

/**
 * H27.27, VV4, V386 (0.9.4): een plaat met vrije gaten (Gat.omtrek of Gat.vorm; anders de rechthoek) als bolle stukken
 * zonder naad rond de veelhoek van elk gat (`stukken` met `bol`, zoals het plateau van de inzet): elk stuk is een prisma
 * loodrecht op de plaat met `stuk` = het id van de plaat en het id `${id}-v${i}`. 3D (`stukRanden`), de beelden
 * (`stukNaden`) en BC2 zien één plaat met een gat; BC3 en de doorsnede rekenen met bolle lichamen. Geen gaten: het blok
 * zelf. Niet in een plaat met een eigen vorm (V379: gatVorm weigert dat vooraf).
 */
export function vrijGatBlokken(b: Blok3D, gaten: readonly Gat[], a: PlaatAssen): Blok3D[] {
  if (gaten.length === 0) return [b];
  if (b.prisma || b.vorm) throw new Error(`H27.27, V379: een vrij gat in een plaat met een eigen vorm kan niet (${b.id})`);
  const L = b.max[a.u]! - b.min[a.u]!;
  const H = b.max[a.v]! - b.min[a.v]!;
  const U = (x: number) => r6(a.uTegen ? b.max[a.u]! - x : b.min[a.u]! + x);
  const V = (y: number) => r6(a.vTegen ? b.max[a.v]! - y : b.min[a.v]! + y);
  const w = (3 - a.u - a.v) as 0 | 1 | 2;
  const [pa, pb] = vlakAssen(w);
  const omtrek = (g: Gat): Punt[] => (g.omtrek ? g.omtrek.map(([x, y]) => [x, y] as Punt) : g.vorm ? omtrekVan(g.vorm, BOOG_VV2) : [[g.x, g.y], [g.x + g.l, g.y], [g.x + g.l, g.y + g.b], [g.x, g.y + g.b]]);
  const delen = stukken([[0, 0], [L, 0], [L, H], [0, H]], gaten.map(omtrek), true);
  return delen.map((p, i) => {
    const punten = p.map(([x, y]): [number, number] => {
      const q: Vec3 = [0, 0, 0];
      q[a.u] = U(x);
      q[a.v] = V(y);
      return [q[pa], q[pb]];
    });
    const pr = prismaBlok(`${b.id}-v${i + 1}`, b.code, b.groep, w, punten, b.min[w]!, b.max[w]!);
    return { ...b, id: pr.id, min: pr.min, max: pr.max, prisma: pr.prisma!, stuk: b.id };
  });
}

/** H30, OP9: de ruimte van elk gat (de rechthoek over de hele dikte van de plaat), in de wereld. */
export function gatRuimte(b: Blok3D, gaten: readonly Gat[], a: PlaatAssen): { min: Vec3; max: Vec3 }[] {
  const { doos } = wereld(b, a);
  return gaten.map((g) => doos(g.x, g.x + g.l, g.y, g.y + g.b));
}

/** H30, OP9: een opening in de ruimte met de delen die erdoor bewegen (lade) of erin draaien (deurtje). */
export interface OpeningInRuimte {
  id: string;
  min: Vec3;
  max: Vec3;
  delen: { id: string; blokken: string[] }[];
}

/**
 * H30, OP9: invariant INV7. Elke opening heeft precies één deel dat erdoor beweegt of erin draait. In de dichte stand
 * ligt geen ander blok in de opening (overlap > 0,01 mm³). De blokken zijn de blokken in de dichte stand. Geldt zodra
 * een module een opening heeft (bouwplan 0.8.6, MT13); hier getest op een proefgeval.
 */
export function inv7(openingen: readonly OpeningInRuimte[], blokken: readonly Blok3D[]): string[] {
  const uit: string[] = [];
  for (const o of openingen) {
    if (o.delen.length !== 1) {
      uit.push(`opening ${o.id}: ${o.delen.length} delen bewegen erdoor of draaien erin (precies één)`);
      continue;
    }
    const eigen = new Set(o.delen[0]!.blokken);
    for (const b of blokken) {
      if (eigen.has(b.id)) continue;
      let v = 1;
      for (let i = 0; i < 3; i++) v *= Math.max(0, Math.min(b.max[i]!, o.max[i]!) - Math.max(b.min[i]!, o.min[i]!));
      if (v > 0.01) uit.push(`opening ${o.id}: ${b.id} ligt in de opening (${Math.round(v * 100) / 100} mm³)`);
    }
  }
  return uit;
}
