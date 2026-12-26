// Plaatsing van maatlabels zonder overlap (H6: alle maten leesbaar, bij de juiste lijn).
// Zuivere meetkunde in paginacoördinaten (mm); geen DOM.
import { breedtePt } from "../../gedeeld/lettertype/maten";
import type { Punt } from "../kern/uitslag";

export interface Kader {
  x: number;
  y: number;
  b: number;
  h: number;
}

/** Geschatte maat van een tekstregel (sans-serif): breedte ≈ 0,56 em per teken, vet iets breder. */
export function tekstKader(cx: number, cy: number, tekst: string, grootte: number, vet = false, staand = false): Kader {
  const b = Math.max(1, tekst.length) * grootte * (vet ? 0.6 : 0.56);
  const h = grootte * 1.05;
  return staand ? { x: cx - h / 2, y: cy - b / 2, b: h, h: b } : { x: cx - b / 2, y: cy - h / 2, b, h };
}

/** De breedtes van de teksten in Libron, per mm letterhoogte. */
const libron = new Map<string, number>();

/**
 * V704 (0.9.7, stap C1; zoals V694 op een beeld): het kader van een tekst in de letter van de PDF. Een code is in Libron vet breder
 * dan de schatting van `tekstKader` ("ZA11"); de breedste van de twee telt.
 */
export function letterKader(cx: number, cy: number, tekst: string, grootte: number, vet = false, staand = false): Kader {
  const sleutel = `${vet ? "v" : "n"}${tekst}`;
  let em = libron.get(sleutel);
  if (em === undefined) libron.set(sleutel, (em = breedtePt(tekst, vet ? "Libron-Bold" : "Libron", 1)));
  const b = Math.max(Math.max(1, tekst.length) * (vet ? 0.6 : 0.56), em) * grootte;
  const h = grootte * 1.05;
  return staand ? { x: cx - h / 2, y: cy - b / 2, b: h, h: b } : { x: cx - b / 2, y: cy - h / 2, b, h };
}

export function overlappen(a: Kader, b: Kader, marge = 0): boolean {
  return a.x < b.x + b.b + marge && b.x < a.x + a.b + marge && a.y < b.y + b.h + marge && b.y < a.y + a.h + marge;
}

export function binnen(a: Kader, grens: Kader): boolean {
  return a.x >= grens.x - 1e-9 && a.y >= grens.y - 1e-9 && a.x + a.b <= grens.x + grens.b + 1e-9 && a.y + a.h <= grens.y + grens.h + 1e-9;
}

function snijdtLijn(p: Punt, q: Punt, a: Punt, b: Punt): boolean {
  const kant = (o: Punt, r: Punt, s: Punt) => (r.x - o.x) * (s.y - o.y) - (r.y - o.y) * (s.x - o.x);
  const d1 = kant(a, b, p);
  const d2 = kant(a, b, q);
  const d3 = kant(p, q, a);
  const d4 = kant(p, q, b);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

/** Raakt een lijnstuk het kader (ook als het er helemaal in ligt)? */
export function lijnRaaktKader(a: Punt, b: Punt, k: Kader): boolean {
  const binnenK = (p: Punt) => p.x > k.x && p.x < k.x + k.b && p.y > k.y && p.y < k.y + k.h;
  if (binnenK(a) || binnenK(b)) return true;
  const h = [
    { x: k.x, y: k.y },
    { x: k.x + k.b, y: k.y },
    { x: k.x + k.b, y: k.y + k.h },
    { x: k.x, y: k.y + k.h },
  ];
  return h.some((p, i) => snijdtLijn(a, b, p, h[(i + 1) % 4]!));
}

/** Dichtstbijzijnde punt van een kader bij een punt (voor de verwijslijn). */
export function dichtstePunt(k: Kader, p: Punt): Punt {
  return { x: Math.min(Math.max(p.x, k.x), k.x + k.b), y: Math.min(Math.max(p.y, k.y), k.y + k.h) };
}

export function afstandTotLijn(p: Punt, a: Punt, b: Punt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export interface GeplaatstLabel {
  kader: Kader;
  tekst: string;
  /** Punt op de lijn waar het label bij hoort. */
  anker: Punt;
  /** Verwijslijn van het anker naar het label, als het label niet direct naast de lijn staat. */
  leider?: { van: Punt; naar: Punt };
}

export interface Plaatser {
  /** Geplaatste maatlabels: geen label erover en geen verwijslijn erdoor. */
  bezet: Kader[];
  /** Overige tekst (namen van delen, detailnummers): geen label erover; een verwijslijn mag erlangs. */
  vast: Kader[];
  /** Lijnen waar geen label overheen mag (snijlijnen). */
  lijnen: [Punt, Punt][];
  /** Verwijslijnen die al getekend worden: daar mag geen label overheen. */
  leiders: [Punt, Punt][];
  grens: Kader;
  marge: number;
  /** HT6 d (0.9.0): lijnen waar een label ten minste `randMarge` vandaan blijft (de velrand). */
  randen?: [Punt, Punt][];
  randMarge?: number;
  /** HT6 d (0.9.0): de lucht tussen twee maatlabels (zonder: `marge`). */
  margeBezet?: number;
  /**
   * H27.23, LP2 (0.9.2, stap H): kaders waar geen label overheen en geen verwijslijn doorheen mag (de pijlen van de
   * looprichting). Leeg of ontbrekend: zoals 0.9.1.
   */
  hindernissen?: Kader[];
  /** V705 (0.9.7): lijnen waar een nieuwe verwijslijn niet doorheen loopt (andere verwijslijnen, sneden van andere delen). */
  nietKruisen?: [Punt, Punt][];
  /** V704 (0.9.7): het kader van een tekst; ontbreekt het, dan de schatting `tekstKader`. */
  kaderVan?: typeof tekstKader;
}

export function nieuwePlaatser(grens: Kader, lijnen: [Punt, Punt][] = [], marge = 0.35): Plaatser {
  return { bezet: [], vast: [], lijnen, leiders: [], grens, marge };
}

/** Kortste afstand tussen een kader en een lijnstuk (0 als ze elkaar raken). */
export function afstandKaderLijn(k: Kader, a: Punt, b: Punt): number {
  if (lijnRaaktKader(a, b, k)) return 0;
  const hoeken = [
    { x: k.x, y: k.y },
    { x: k.x + k.b, y: k.y },
    { x: k.x + k.b, y: k.y + k.h },
    { x: k.x, y: k.y + k.h },
  ];
  const randen: [Punt, Punt][] = hoeken.map((h, i) => [h, hoeken[(i + 1) % 4]!]);
  return Math.min(
    ...hoeken.map((h) => afstandTotLijn(h, a, b)),
    ...randen.flatMap(([p, q]) => [afstandTotLijn(a, p, q), afstandTotLijn(b, p, q)]),
  );
}

// Staat een label verder dan dit van zijn lijn, dan krijgt het een verwijslijn.
export const DIRECT = 1.2;

/** Vrije plek: binnen de grens, niet over een ander label, een snijlijn of een verwijslijn. */
function vrij(pl: Plaatser, k: Kader, leider?: { van: Punt; naar: Punt }): boolean {
  if (!binnen(k, pl.grens)) return false;
  if (pl.bezet.some((b) => overlappen(k, b, pl.margeBezet ?? pl.marge))) return false;
  if (pl.randen?.some(([a, b]) => afstandKaderLijn(k, a, b) < (pl.randMarge ?? 0) - 1e-9)) return false;
  if (pl.vast.some((b) => overlappen(k, b, pl.marge))) return false;
  if (pl.lijnen.some(([a, b]) => lijnRaaktKader(a, b, k))) return false;
  if (pl.leiders.some(([a, b]) => lijnRaaktKader(a, b, k))) return false;
  // De nieuwe verwijslijn mag niet door een ander label lopen. Uitzondering: een kader waar de lijn
  // onder begint (bijv. een detailnummer dat bij kleine schaal over een korte lijn ligt).
  const bevat = (b: Kader, p: Punt) => p.x >= b.x && p.x <= b.x + b.b && p.y >= b.y && p.y <= b.y + b.h;
  if (leider && pl.bezet.some((b) => !bevat(b, leider.van) && lijnRaaktKader(leider.van, leider.naar, b))) return false;
  if (pl.hindernissen?.some((b) => overlappen(k, b, pl.marge) || (leider && lijnRaaktKader(leider.van, leider.naar, b)))) return false;
  if (leider && pl.nietKruisen?.some(([a, b]) => snijdtLijn(leider.van, leider.naar, a, b))) return false;
  return true;
}

/**
 * Plaatst het maatlabel van een lijnstuk a–b. Eerst direct naast de lijn (buitenkant, dan binnenkant),
 * dan verder weg of verschoven langs de lijn, tot een vrije plek gevonden is. Staat het label niet direct
 * naast de lijn, dan wijst een verwijslijn van de lijn naar het label.
 */
export function plaatsBijLijn(
  pl: Plaatser,
  a: Punt,
  b: Punt,
  tekst: string,
  grootte: number,
  vet: boolean,
  /** Buitennormaal (eenheidsvector) van de lijn. */
  normaal: Punt,
  /** HT6 b (0.9.0): een plaats waar dit label niet mag liggen (het deel aan de andere kant van de snijlijn). */
  mag?: (k: Kader) => boolean,
): GeplaatstLabel {
  const gevonden = zoekBijLijn(pl, a, b, tekst, grootte, vet, normaal, mag);
  if (gevonden) return gevonden;
  // 4. geen vrije plek (komt in de praktijk niet voor): naast de lijn
  const m = { x: a.x + (b.x - a.x) * 0.5, y: a.y + (b.y - a.y) * 0.5 };
  const k0 = tekstKader(0, 0, tekst, grootte, vet);
  const d = 0.9 + Math.abs(normaal.x) * (k0.b / 2) + Math.abs(normaal.y) * (k0.h / 2);
  const k = tekstKader(m.x + normaal.x * d, m.y + normaal.y * d, tekst, grootte, vet);
  pl.bezet.push(k);
  return { kader: k, tekst, anker: m };
}

/**
 * De vrije plek van `plaatsBijLijn`, of null. `straal` (V705): 0 = alleen direct naast de lijn (geen verwijslijn);
 * anders zo ver als de spiraal gaat (mm).
 */
export function zoekBijLijn(
  pl: Plaatser,
  a: Punt,
  b: Punt,
  tekst: string,
  grootte: number,
  vet: boolean,
  normaal: Punt,
  mag?: (k: Kader) => boolean,
  straal = 120,
  /** V705: de tekst 90° gedraaid (langs een staande lijn). */
  staand = false,
): GeplaatstLabel | null {
  const proef = (cx: number, cy: number) => (pl.kaderVan ?? tekstKader)(cx, cy, tekst, grootte, vet, staand);
  const half = (k: Kader) => Math.abs(normaal.x) * (k.b / 2) + Math.abs(normaal.y) * (k.h / 2);
  const opLijn = (t: number): Punt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const leiderVoor = (k: Kader, anker: Punt) =>
    afstandKaderLijn(k, a, b) > DIRECT ? { van: anker, naar: dichtstePunt(k, anker) } : undefined;
  const probeer = (k: Kader, anker: Punt): GeplaatstLabel | null => {
    const leider = leiderVoor(k, anker);
    if (mag && !mag(k)) return null;
    if (!vrij(pl, k, leider)) return null;
    pl.bezet.push(k);
    if (leider) pl.leiders.push([leider.van, leider.naar]);
    return leider ? { kader: k, tekst, anker, leider } : { kader: k, tekst, anker };
  };
  const k0 = proef(0, 0);

  // 1. direct naast de lijn, 2. verder weg
  for (const afstand of straal ? [0.9, 3, 5, 7.5, 10, 13, 17] : [0.9]) {
    for (const kant of [1, -1]) {
      for (const t of [0.5, 0.35, 0.65, 0.2, 0.8]) {
        const m = opLijn(t);
        const d = afstand + half(k0);
        const gevonden = probeer(proef(m.x + kant * normaal.x * d, m.y + kant * normaal.y * d), m);
        if (gevonden) return gevonden;
      }
    }
  }
  // 3. spiraal rond het midden
  const m = opLijn(0.5);
  for (let r = 3; r <= straal; r += 1.5) {
    const stappen = Math.max(24, Math.ceil(r * 2));
    for (let i = 0; i < stappen; i++) {
      const hoek = (i / stappen) * Math.PI * 2;
      const gevonden = probeer(proef(m.x + Math.cos(hoek) * r, m.y + Math.sin(hoek) * r), m);
      if (gevonden) return gevonden;
    }
  }
  return null;
}

/**
 * Spreidt labels langs één as zonder overlap (linialen). Gewenste middens c, grootte s per label.
 * Groepen die elkaar raken schuiven samen, gecentreerd op hun gewenste plaats, binnen [min, max].
 */
export function spreid(c: number[], s: number[], tussen: number, min: number, max: number): number[] {
  const volgorde = c.map((_, i) => i).sort((i, j) => c[i]! - c[j]!);
  type Groep = { leden: number[]; begin: number; lengte: number };
  const groepen: Groep[] = [];
  const lengte = (leden: number[]) => leden.reduce((som, i) => som + s[i]!, 0) + tussen * (leden.length - 1);
  const plaats = (g: Groep) => {
    const gewenst = g.leden.reduce((som, i) => som + c[i]!, 0) / g.leden.length;
    g.begin = Math.min(Math.max(gewenst - g.lengte / 2, min), max - g.lengte);
  };
  for (const i of volgorde) {
    let g: Groep = { leden: [i], begin: 0, lengte: s[i]! };
    plaats(g);
    // samenvoegen zolang de vorige groep overlapt
    for (;;) {
      const vorige = groepen[groepen.length - 1];
      if (!vorige || vorige.begin + vorige.lengte + tussen <= g.begin + 1e-9) break;
      groepen.pop();
      const leden = [...vorige.leden, ...g.leden];
      g = { leden, begin: 0, lengte: lengte(leden) };
      plaats(g);
    }
    groepen.push(g);
  }
  const uit = new Array<number>(c.length);
  for (const g of groepen) {
    let p = g.begin;
    for (const i of g.leden) {
      uit[i] = p + s[i]! / 2;
      p += s[i]! + tussen;
    }
  }
  return uit;
}
