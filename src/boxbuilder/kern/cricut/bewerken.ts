// H25.15, stap 2: opschonen en bewerken (CI4, CI5, CI8, CI9, CI10, CI13, CI15). Zuiver: geen DOM, geen bijwerkingen, mm.
// Het deel van de kern verandert niet; de export maakt een eigen, bewerkt deel (CI7).
import { OVERMAAT, STROOK_OVERMAAT } from "../uitslag";
import { afstand, gelijk, inVeelhoek, omhullende, oppervlak, opStuk, schoonVeelhoek, snijpunt } from "./meetkunde";
import { TOL, type BewerktDeel, type CricutDeel, type Lijn, type Materiaalsoort, type Punt, type Snede } from "./soorten";

type As = "x" | "y";
/** CI8: een overmaatlijn ligt op `as` = `waarde`; teken 1: de strook ligt aan de kant met de grotere coördinaat. */
export interface Overmaatlijn {
  as: As;
  waarde: number;
  teken: 1 | -1;
}

/** H3: de breedste strook die nog overmaat is. */
const MAX_OVERMAAT = Math.max(OVERMAAT, STROOK_OVERMAAT);
/** CI5: een stuk rillijn korter dan dit vervalt. */
const KORTSTE_RIL = 0.01;
/** CI10: een snede die zo dicht bij een lijn eindigt, raakt haar (het mes snijdt het stuk dan los). */
const RAAK = 1e-3;
/** CI5: een rillijn zo dicht bij de rand ligt op de rand. */
const OP_RAND = 1e-4;
const RUIS = 1e9;

/** Alleen rekenruis weg (1e-9): geen afronding van een maat. */
const zonderRuis = (n: number): number => {
  const r = Math.round(n * RUIS) / RUIS;
  return r === 0 ? 0 : r;
};

/** Eén halfvlak (ook voor een contour die niet convex is): houdt teken · (p[as] − waarde) ≤ 0. Daarna opgeschoond. */
function knip(c: readonly Punt[], as: As, waarde: number, teken: 1 | -1): Punt[] {
  const d = (p: Punt) => teken * (p[as] - waarde);
  const uit: Punt[] = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[i]!;
    const b = c[(i + 1) % c.length]!;
    const da = d(a);
    const db = d(b);
    if (da <= TOL) uit.push(a);
    if ((da < -TOL && db > TOL) || (da > TOL && db < -TOL)) {
      const s = da / (da - db);
      const q = { x: a.x + s * (b.x - a.x), y: a.y + s * (b.y - a.y) };
      q[as] = waarde; // exact op de lijn
      uit.push(q);
    }
  }
  return uit.length < 3 ? [] : schoonVeelhoek(uit);
}

/**
 * CI8: is deze lijn uit `naDrogenSnijden` een overmaatlijn? null = nee (dan is zij een snede, CI9).
 * Toets altijd tegen de oorspronkelijke contour.
 */
export function overmaatlijn(d: Pick<CricutDeel, "contour" | "methode">, l: Lijn): Overmaatlijn | null {
  // CI8: een kruis heeft nooit overmaat; zijn lijnen zijn sneden (V93)
  if (d.methode === "kruis") return null;
  const dx = Math.abs(l.van.x - l.naar.x);
  const dy = Math.abs(l.van.y - l.naar.y);
  if ((dx > TOL && dy > TOL) || (dx <= TOL && dy <= TOL)) return null; // schuin of een punt
  const as: As = dx <= TOL ? "x" : "y";
  const langs: As = as === "x" ? "y" : "x";
  const waarde = l.van[as];
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of d.contour) {
    lo = Math.min(lo, p[as]);
    hi = Math.max(hi, p[as]);
  }
  // CI8: een strook van ten hoogste de overmaat breed (H3); op de rand zelf (breedte 0) is het een snede
  const kanten: { teken: 1 | -1; breed: number }[] = [
    { teken: 1, breed: hi - waarde },
    { teken: -1, breed: waarde - lo },
  ];
  const k = kanten.filter((x) => x.breed > TOL && x.breed <= MAX_OVERMAAT + TOL).sort((a, b) => a.breed - b.breed)[0];
  if (!k) return null;
  // CI8, van rand tot rand: elk punt van de contour voorbij de lijn ligt binnen de lengte van het lijnstuk
  const a = Math.min(l.van[langs], l.naar[langs]);
  const b = Math.max(l.van[langs], l.naar[langs]);
  if (d.contour.some((p) => k.teken * (p[as] - waarde) > TOL && (p[langs] < a - TOL || p[langs] > b + TOL))) return null;
  // CI8: een hoofddeel en een strook; het hoofddeel is het grootste
  const hoofd = knip(d.contour, as, waarde, k.teken);
  const strook = knip(d.contour, as, waarde, k.teken === 1 ? -1 : 1);
  if (hoofd.length < 3 || oppervlak(strook) < TOL || oppervlak(hoofd) <= oppervlak(strook)) return null;
  return { as, waarde, teken: k.teken };
}

/**
 * CI15: aansluitende stukjes als één pad, in de volgorde van de lijst: het eind van een stukje is het begin van het
 * volgende. Komt het pad terug op zijn begin, dan is het gesloten (eerste punt niet herhaald). Niets wordt omgedraaid.
 */
export function ketens(lijnen: readonly Lijn[]): Snede[] {
  const uit: Snede[] = [];
  let pad: Punt[] = [];
  const klaar = () => {
    if (pad.length > 1) uit.push({ punten: pad, gesloten: false });
    pad = [];
  };
  for (const l of lijnen) {
    if (gelijk(l.van, l.naar)) continue; // een punt is geen snede
    if (pad.length && !gelijk(pad.at(-1)!, l.van)) klaar();
    if (!pad.length) pad.push({ ...l.van });
    if (pad.length > 2 && gelijk(pad[0]!, l.naar)) {
      uit.push({ punten: pad, gesloten: true });
      pad = [];
    } else pad.push({ ...l.naar });
  }
  klaar();
  return uit;
}

const stukjes = (punten: readonly Punt[], gesloten: boolean): Lijn[] => {
  const uit: Lijn[] = [];
  const n = gesloten ? punten.length : punten.length - 1;
  for (let i = 0; i < n; i++) uit.push({ van: punten[i]!, naar: punten[(i + 1) % punten.length]! });
  return uit;
};

/** CI10: het aantal kringen (E − V + C) in de graaf van de lijnstukken, gesplitst op elk snij- en raakpunt. */
function kringen(lijnen: readonly Lijn[]): number {
  const knopen: Punt[] = [];
  const knoop = (p: Punt): number => {
    const i = knopen.findIndex((q) => gelijk(p, q, RAAK));
    return i >= 0 ? i : knopen.push(p) - 1;
  };
  // de punten op elk lijnstuk: zijn einden, elk eind van een ander lijnstuk dat erop ligt, en elk snijpunt
  const op: Punt[][] = lijnen.map((l) => [l.van, l.naar]);
  for (let i = 0; i < lijnen.length; i++) {
    const a = lijnen[i]!;
    for (let j = i + 1; j < lijnen.length; j++) {
      const b = lijnen[j]!;
      for (const p of [b.van, b.naar]) if (opStuk(p, a.van, a.naar, RAAK)) op[i]!.push(p);
      for (const p of [a.van, a.naar]) if (opStuk(p, b.van, b.naar, RAAK)) op[j]!.push(p);
      const s = snijpunt(a.van, a.naar, b.van, b.naar, RAAK);
      if (s) {
        op[i]!.push(s.punt);
        op[j]!.push(s.punt);
      }
    }
  }
  const randen = new Set<string>();
  lijnen.forEach((l, i) => {
    const langs = (p: Punt) => (p.x - l.van.x) * (l.naar.x - l.van.x) + (p.y - l.van.y) * (l.naar.y - l.van.y);
    const rij = op[i]!.map((p) => ({ k: knoop(p), s: langs(p) })).sort((a, b) => a.s - b.s);
    for (let n = 1; n < rij.length; n++) {
      const a = rij[n - 1]!.k;
      const b = rij[n]!.k;
      if (a !== b) randen.add(a < b ? `${a}-${b}` : `${b}-${a}`); // een snede op de contour telt één keer
    }
  });
  // het aantal samenhangende delen
  const ouder = knopen.map((_, i) => i);
  const wortel = (i: number): number => {
    while (ouder[i]! !== i) i = ouder[i] = ouder[ouder[i]!]!;
    return i;
  };
  for (const r of randen) {
    const [a, b] = r.split("-").map(Number) as [number, number];
    ouder[wortel(a)] = wortel(b);
  }
  const delen = new Set(knopen.map((_, i) => wortel(i))).size;
  return randen.size - knopen.length + delen;
}

/**
 * CI10: snijden de open sneden samen met de contour een stuk los? De graaf van contour en sneden heeft dan een extra
 * kring. Geteld tegen de contour alleen: een contour van de kern die zichzelf kruist, is geen los stuk.
 */
function snijdtLos(contour: readonly Punt[], open: readonly Snede[]): boolean {
  const rand = stukjes(contour, true);
  const sneden = open.flatMap((s) => stukjes(s.punten, false));
  // besluit bij CI10: een kring van alleen sneden is een bedoeld gat (een venster met ingekorte flappen); die telt niet mee
  return kringen([...rand, ...sneden]) - kringen(rand) > kringen(sneden);
}

/** CI5: de stukken van een rillijn die binnen de contour of op haar rand liggen. */
function binnenContour(l: Lijn, contour: readonly Punt[]): Lijn[] {
  const lengte = afstand(l.van, l.naar);
  if (lengte < KORTSTE_RIL) return [];
  const punt = (s: number): Punt => (s <= 0 ? l.van : s >= 1 ? l.naar : { x: l.van.x + s * (l.naar.x - l.van.x), y: l.van.y + s * (l.naar.y - l.van.y) });
  const plaatsen = [0, 1];
  const langs = (p: Punt) => ((p.x - l.van.x) * (l.naar.x - l.van.x) + (p.y - l.van.y) * (l.naar.y - l.van.y)) / (lengte * lengte);
  for (const r of stukjes(contour, true)) {
    const s = snijpunt(l.van, l.naar, r.van, r.naar);
    if (s) plaatsen.push(s.s);
    // een rand op dezelfde rechte: haar einden verdelen de rillijn
    for (const p of [r.van, r.naar]) if (opStuk(p, l.van, l.naar, OP_RAND)) plaatsen.push(langs(p));
  }
  // plaatsen die samenvallen (een hoekpunt van de contour op de lijn) tellen één keer: anders valt de lijn daar uiteen
  const rij: number[] = [];
  for (const s of plaatsen.map((s) => Math.max(0, Math.min(1, s))).sort((a, b) => a - b)) if (!rij.length || (s - rij.at(-1)!) * lengte > TOL) rij.push(s);
  if (rij.at(-1)! < 1) rij[rij.length - 1] = 1;
  const uit: { a: number; b: number }[] = [];
  for (let i = 1; i < rij.length; i++) {
    const a = rij[i - 1]!;
    const b = rij[i]!;
    if (!inVeelhoek(punt((a + b) / 2), contour, OP_RAND)) continue;
    const vorig = uit.at(-1);
    if (vorig && vorig.b === a) vorig.b = b;
    else uit.push({ a, b });
  }
  return uit.filter((u) => (u.b - u.a) * lengte >= KORTSTE_RIL).map((u) => ({ van: punt(u.a), naar: punt(u.b) }));
}

/**
 * Stap 2: van een deel van de kern naar een deel klaar voor de indeling. CI4: alleen opschonen, de overmaat afsnijden en
 * verschuiven; `naarUitslag` schuift terug.
 */
export function bewerk(d: CricutDeel, soort: Materiaalsoort, standen: { overmaten: boolean; bogen: boolean }): BewerktDeel {
  // CI8, CI9, CI10 gelden alleen voor papier en linnen
  const bekleding = soort === "papier" || soort === "linnen";
  const heel = schoonVeelhoek(d.contour);
  // CI8: eerst alle overmaatlijnen bepalen op de oorspronkelijke contour, dan pas afsnijden
  const lijnen = d.naDrogenSnijden.map((l) => (bekleding ? overmaatlijn({ contour: heel, methode: d.methode }, l) : null));
  let contour = heel;
  let zonderOvermaat = false;
  if (standen.overmaten) {
    for (const o of lijnen) {
      if (!o) continue;
      // CI8: de strook vervalt, de overmaatlijn wordt de rand
      contour = knip(contour, o.as, o.waarde, o.teken);
      zonderOvermaat = true;
    }
  }
  // CI9 (schakelaar bogen): de lijnen uit naDrogenSnijden die geen overmaatlijn zijn, dan die uit sneden; op hun plaats,
  // niet verlengd en niet verkort. CI13 (vouwkarton, grijsbord): de sneden altijd. CI15: paden per bron.
  let sneden: Snede[] = bekleding
    ? standen.bogen
      ? [...ketens(d.naDrogenSnijden.filter((_, i) => !lijnen[i])), ...ketens(d.sneden)]
      : []
    : ketens(d.sneden);
  // CI10: open sneden die met de contour een stuk lossnijden vervallen; een gesloten ring is een bedoeld gat en blijft
  let losStuk = false;
  if (bekleding) {
    const open = sneden.filter((s) => !s.gesloten);
    if (open.length && snijdtLos(contour, open)) {
      losStuk = true;
      sneden = sneden.filter((s) => s.gesloten);
    }
  }
  // CI5: rillen zijn alleen de vouwlijnen, ingekort tot binnen de (afgesneden) contour
  const rillen = d.vouwlijnen.flatMap((l) => binnenContour(l, contour));
  // CI4: verschuiven tot de omhullende op (0, 0) begint
  const vak = contour.length ? omhullende(contour) : { x0: 0, y0: 0, x1: 0, y1: 0 };
  const schuif = (p: Punt): Punt => ({ x: zonderRuis(p.x - vak.x0), y: zonderRuis(p.y - vak.y0) });
  return {
    id: d.id,
    code: d.code,
    looprichting: d.looprichting,
    b: zonderRuis(vak.x1 - vak.x0),
    h: zonderRuis(vak.y1 - vak.y0),
    contour: contour.map(schuif),
    verschuiving: { x: vak.x0, y: vak.y0 },
    rillen: rillen.map((l) => ({ van: schuif(l.van), naar: schuif(l.naar) })),
    sneden: sneden.map((s) => ({ punten: s.punten.map(schuif), gesloten: s.gesloten })),
    zonderOvermaat,
    losStuk,
  };
}

/** CI4: terugschuiven naar de assen van de uitslag. */
export function naarUitslag(p: Punt, d: Pick<BewerktDeel, "verschuiving">): Punt {
  return { x: p.x + d.verschuiving.x, y: p.y + d.verschuiving.y };
}
