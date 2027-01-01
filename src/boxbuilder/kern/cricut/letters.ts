// H25.15, stap 5b: de code van een kartondeel in lijnletters, voor de pen (CR7a). Geen DOM, geen bijwerkingen. Maten in mm.
import { afstandTotStuk, inVeelhoek, omhullende, opPlaats, snijpunt } from "./meetkunde";
import { CODE, KRUIS, type Materiaalgroep, type MatIndeling, type Pad, type Punt } from "./soorten";

/** CR7a: het raster van een letter en de afstand van letter tot letter, in eenheden van het raster. */
export const LETTERRASTER = { b: 4, h: 6, stap: 5.4 } as const;
/** CR7a: een kleine letter is de hoofdletter op 70%, onderaan uitgelijnd. */
const KLEIN = 0.7;

/**
 * CR7a: lijnletters van één lijn. Raster 4 breed, 6 hoog, y omlaag; elke letter is een lijst van polylijnen. De twintig
 * tekens van de bijlage van het plan (A B C I K L R S T Z en de cijfers) staan er letterlijk; de andere in dezelfde stijl.
 */
export const LIJNLETTERS: Record<string, [number, number][][]> = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.8, 3.8], [3.2, 3.8]]],
  B: [[[0, 0], [0, 6], [2.8, 6], [4, 5], [4, 4], [2.8, 3], [0, 3]], [[0, 0], [2.6, 0], [3.6, 1], [3.6, 2], [2.6, 3]]],
  C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
  D: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 1], [3, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3], [2, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]]],
  J: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5]]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.5]], [[1.4, 2.5], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  // de O is ronder dan de 0 van de bijlage, zodat de twee te onderscheiden zijn
  O: [[[1.5, 0], [2.5, 0], [4, 1.5], [4, 4.5], [2.5, 6], [1.5, 6], [0, 4.5], [0, 1.5], [1.5, 0]]],
  P: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]]],
  Q: [[[1.5, 0], [2.5, 0], [4, 1.5], [4, 4.5], [2.5, 6], [1.5, 6], [0, 4.5], [0, 1.5], [1.5, 0]], [[2.4, 4.2], [4, 6]]],
  R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]], [[2, 3], [4, 6]]],
  S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 2.5], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
  "0": [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]],
  "1": [[[1, 1], [2, 0], [2, 6]]],
  "2": [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 6], [4, 6]]],
  "3": [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1.5, 3]], [[3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  "4": [[[3, 6], [3, 0], [0, 4], [4, 4]]],
  "5": [[[4, 0], [0, 0], [0, 2.6], [3, 2.6], [4, 3.6], [4, 5], [3, 6], [1, 6], [0, 5]]],
  "6": [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]]],
  "7": [[[0, 0], [4, 0], [1.5, 6]]],
  "8": [[[1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 2], [0, 1], [1, 0]], [[1, 3], [0, 4], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3]]],
  "9": [[[0, 5], [1, 6], [3, 6], [4, 5], [4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [4, 3]]],
  ".": [[[1.6, 6], [2.4, 6]]],
};

/**
 * CR7a: een tekst in lijnletters van de gegeven hoogte, linksboven op (0, 0). Een onbekend teken wordt overgeslagen met
 * zijn breedte. Een kleine letter (de a in MC1a) is de hoofdletter op 70%, onderaan uitgelijnd.
 */
export function lijnletters(tekst: string, hoogte: number): { paden: Punt[][]; breedte: number; hoogte: number } {
  const s = hoogte / LETTERRASTER.h;
  const paden: Punt[][] = [];
  let x = 0;
  let breedte = 0;
  for (const teken of tekst) {
    const groot = teken.toUpperCase();
    const klein = teken !== groot && LIJNLETTERS[groot] !== undefined;
    const f = klein ? KLEIN : 1;
    for (const lijn of LIJNLETTERS[klein ? groot : teken] ?? []) {
      paden.push(lijn.map(([px, py]) => ({ x: x + px * s * f, y: (LETTERRASTER.h - (LETTERRASTER.h - py) * f) * s })));
    }
    breedte = x + LETTERRASTER.b * s * f;
    x += LETTERRASTER.stap * s * f;
  }
  return { paden, breedte, hoogte };
}

/** De kleinste afstand tussen de lijnstukken a–b en c–d; 0 als zij elkaar snijden. */
function afstandStukken(a: Punt, b: Punt, c: Punt, d: Punt): number {
  if (snijpunt(a, b, c, d)) return 0;
  return Math.min(afstandTotStuk(a, c, d), afstandTotStuk(b, c, d), afstandTotStuk(c, a, b), afstandTotStuk(d, a, b));
}

/** CR7a: de hoogten die geprobeerd worden, de grootste eerst. */
const HOOGTEN: number[] = [];
for (let h = CODE.hoogte; h >= CODE.kleinste - 1e-9; h -= 0.5) HOOGTEN.push(h);
/** CR7a: het vaste raster waarop een andere plaats gezocht wordt: ten hoogste zoveel stappen per richting. */
const STAPPEN = 24;

interface Snijlijn {
  a: Punt;
  b: Punt;
}

/** Ligt het vak (midden cx, cy; maat b × h) binnen de contour, buiten elk gat en ten minste CODE.vrij van elke snijlijn? */
function vakPast(cx: number, cy: number, b: number, h: number, contour: readonly Punt[], gaten: readonly Punt[][], lijnen: readonly Snijlijn[]): boolean {
  const [x0, y0, x1, y1] = [cx - b / 2, cy - h / 2, cx + b / 2, cy + h / 2];
  const hoeken: Punt[] = [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
  if (hoeken.some((p) => !inVeelhoek(p, contour) || gaten.some((g) => inVeelhoek(p, g)))) return false;
  const vrij = CODE.vrij - 1e-9;
  for (const l of lijnen) {
    // een snijlijn in het vak (een snede of een gat onder de code)
    if (l.a.x > x0 && l.a.x < x1 && l.a.y > y0 && l.a.y < y1) return false;
    if (Math.min(l.a.x, l.b.x) > x1 + CODE.vrij || Math.max(l.a.x, l.b.x) < x0 - CODE.vrij) continue;
    if (Math.min(l.a.y, l.b.y) > y1 + CODE.vrij || Math.max(l.a.y, l.b.y) < y0 - CODE.vrij) continue;
    for (let i = 0; i < 4; i++) if (afstandStukken(hoeken[i]!, hoeken[(i + 1) % 4]!, l.a, l.b) < vrij) return false;
  }
  return true;
}

/** De plaatsen om te proberen: eerst het midden van de omhullende, dan een vast raster, het dichtst bij het midden eerst. */
function plaatsen(x0: number, x1: number, y0: number, y1: number): Punt[] {
  const midden = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  const rij = (van: number, tot: number): number[] => {
    const n = Math.max(1, Math.min(STAPPEN, Math.ceil(tot - van)));
    return Array.from({ length: n + 1 }, (_, i) => van + ((tot - van) * i) / n);
  };
  const raster = rij(y0, y1).flatMap((y) => rij(x0, x1).map((x) => ({ x, y })));
  const ver = (p: Punt) => Math.hypot(p.x - midden.x, p.y - midden.y);
  raster.sort((p, q) => ver(p) - ver(q) || p.y - q.y || p.x - q.x);
  return [midden, ...raster];
}

/**
 * 27.35, BO9, BO10: de kruisjes van de boorgaten van de delen op de mat, in de groep "schrijven": per boorgat twee paden
 * van één lijn van 5 mm, haaks, met het midden op het gat. Een deel draait hooguit een kwartslag: de lijnen blijven
 * evenwijdig aan zijn randen. `boorgaten`: per deel (`id`) de middens in de assen van de contour (`Materiaalgroep`).
 */
export function kruisPaden(m: MatIndeling, boorgaten: Materiaalgroep["boorgaten"] = {}): Pad[] {
  const paden: Pad[] = [];
  const half = KRUIS / 2;
  for (const pl of m.plaatsen)
    for (const g of boorgaten[pl.deel.id] ?? []) {
      // CI4: het bewerkte deel begint op (0, 0)
      const c = opPlaats({ x: g.x - pl.deel.verschuiving.x, y: g.y - pl.deel.verschuiving.y }, pl, pl.deel.h);
      paden.push({ groep: "schrijven", punten: [{ x: c.x - half, y: c.y }, { x: c.x + half, y: c.y }], gesloten: false });
      paden.push({ groep: "schrijven", punten: [{ x: c.x, y: c.y - half }, { x: c.x, y: c.y + half }], gesloten: false });
    }
  return paden;
}

/**
 * Stap 5b, CR7a: de code van elk deel van de mat in de groep "schrijven". Past de code niet (deel smaller dan 8 mm, of
 * geen plaats binnen de contour op 2 mm van elke snijlijn), dan staat de code in `zonderCode`: alleen op de legkaart.
 * 27.35, BO10: de code blijft ook ten minste 2 mm van elk kruisje (`kruisen`, de paden van `kruisPaden`).
 */
export function codePaden(m: MatIndeling, kruisen: readonly Pad[] = []): { paden: Pad[]; zonderCode: string[] } {
  const paden: Pad[] = [];
  const zonderCode: string[] = [];
  for (const pl of m.plaatsen) {
    const zet = (p: Punt) => opPlaats(p, pl, pl.deel.h);
    const contour = pl.deel.contour.map(zet);
    const sneden = pl.deel.sneden.map((s) => ({ punten: s.punten.map(zet), gesloten: s.gesloten }));
    // CR7a: de snijlijnen van het deel: de contour en de sneden (een gat, een sleuf)
    const lijnen: Snijlijn[] = [];
    for (const r of [{ punten: contour, gesloten: true }, ...sneden]) {
      const n = r.gesloten ? r.punten.length : r.punten.length - 1;
      for (let i = 0; i < n; i++) lijnen.push({ a: r.punten[i]!, b: r.punten[(i + 1) % r.punten.length]! });
    }
    for (const k of kruisen) lijnen.push({ a: k.punten[0]!, b: k.punten[1]! });
    const gaten = sneden.filter((s) => s.gesloten && s.punten.length >= 3).map((s) => s.punten);
    const vak = omhullende(contour);
    const [b, h] = [vak.x1 - vak.x0, vak.y1 - vak.y0];
    // CR7a: een kwartslag gedraaid als het deel, zoals het op de mat ligt, hoger is dan breed
    const gedraaid = h > b + 1e-9;

    let gevonden: Punt[][] | null = null;
    // CR7a: een deel smaller dan 8 mm krijgt geen code in het bestand
    for (const hoogte of Math.min(b, h) < CODE.smalste ? [] : HOOGTEN) {
      const t = lijnletters(pl.deel.code, hoogte);
      if (!t.paden.length) break;
      const [tb, th] = gedraaid ? [t.hoogte, t.breedte] : [t.breedte, t.hoogte];
      const [rx, ry] = [b - tb - 2 * CODE.vrij, h - th - 2 * CODE.vrij];
      if (rx < -1e-9 || ry < -1e-9) continue;
      const [x0, y0] = [vak.x0 + CODE.vrij + tb / 2, vak.y0 + CODE.vrij + th / 2];
      const plek = plaatsen(x0, x0 + Math.max(0, rx), y0, y0 + Math.max(0, ry)).find((p) => vakPast(p.x, p.y, tb, th, contour, gaten, lijnen));
      if (!plek) continue;
      // de tekst op zijn plaats; gedraaid: (u, v) → (hoogte − v, u), met de klok mee
      gevonden = t.paden.map((lijn) =>
        lijn.map((p) => ({ x: plek.x - tb / 2 + (gedraaid ? hoogte - p.y : p.x), y: plek.y - th / 2 + (gedraaid ? p.x : p.y) })),
      );
      break;
    }
    if (gevonden) for (const punten of gevonden) paden.push({ groep: "schrijven", punten, gesloten: false });
    else zonderCode.push(pl.deel.code);
  }
  return { paden, zonderCode };
}
