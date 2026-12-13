// H30 (vanaf 0.8.6, bouwplan 0.8.6 6.2, stap H): de opening in een plaat. Een opening is vol (stroken, H11.4) of
// gedeeltelijk: een uitsparing (aan de rand, als veelhoek in Plaat.vorm) of een gat (binnen de omtrek, Plaat.gaten).
// Hier: de soort (OP2), de randen (OP3), de toevoeging in de stuklijst (OP4), de flappen en lijnen in het papier (OP6),
// de plaat met een gat als blokken zonder naad (OP7) en de invariant INV7 (OP9). Zuiver, geen DOM. Alle maten in mm.
import type { Tekst } from "../instructie/handeling";
import type { Blok3D, Vec3 } from "../ruimte";
import type { Gat, Plaat, Rechthoek } from "./karton";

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

/** H30, OP4: de toevoeging in de stuklijst: "met gat l × b" (meer gaten: "met n gaten") of "met uitsparing". */
export function plaatToevoeging(p: Pick<Plaat, "gaten" | "uitsparingen">): Tekst | undefined {
  const gaten = p.gaten ?? [];
  if (gaten.length === 1) return { sleutel: "stuklijst.metGat", waarden: { l: gaten[0]!.l, b: gaten[0]!.b } };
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
