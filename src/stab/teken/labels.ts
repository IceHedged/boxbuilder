// Plan 0.7, S3: plaats van gatnummers en tekstvakken, en de overlapcontroles (port van jsb/labels.py).
// Alles in mm, patrooncoördinaten (x vanaf de kop, y omhoog vanaf de rugrand).
// K5: dezelfde regels en dezelfde uitkomst als de Python-versie, maar met een raster (ruimtelijke index) in
// plaats van "probeer alles": per kandidaat alleen de gaten, vakken en lijnen in de buurt (doel < 100 ms).
import { breedtePt, type Letter } from "../../gedeeld/lettertype/maten";
import { holesOf, type Instance, type Punt } from "../kern/patroon";
import { pyFixed, pyG } from "../kern/py";

export const CROSS = 2.5; // armlengte van het kruisje
export const HOLE_CLEAR = 3.2; // tekst zo ver van het midden van een gat
export const NUM_H = 2.6; // hoogte van een nummer (7 pt)

export const numW = (n: number, sizePt = 7.0): number => ((0.55 * sizePt) / 2.835) * String(n).length + 0.3;

export class Box {
  constructor(
    public x: number,
    public y: number,
    public w: number,
    public h: number,
    public tag = "",
  ) {}
  overlaps(o: Box, pad = 0.0): boolean {
    return !(this.x + this.w + pad <= o.x || o.x + o.w + pad <= this.x || this.y + this.h + pad <= o.y || o.y + o.h + pad <= this.y);
  }
  hitsCircle(cx: number, cy: number, r: number): boolean {
    const nx = Math.min(Math.max(cx, this.x), this.x + this.w);
    const ny = Math.min(Math.max(cy, this.y), this.y + this.h);
    return Math.hypot(cx - nx, cy - ny) < r;
  }
  hitsSegment(p: Punt, q: Punt, pad = 0.3): boolean {
    // snelle afwijzing: het omhullende vak van het stuk raakt het vak (met pad) niet
    if (Math.max(p[0], q[0]) < this.x - pad || Math.min(p[0], q[0]) > this.x + this.w + pad) return false;
    if (Math.max(p[1], q[1]) < this.y - pad || Math.min(p[1], q[1]) > this.y + this.h + pad) return false;
    // punten langs het stuk (zoals de Python-versie: elke 0,5 mm)
    const n = Math.max(2, Math.trunc(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = p[0] + t * (q[0] - p[0]);
      const y = p[1] + t * (q[1] - p[1]);
      if (this.x - pad <= x && x <= this.x + this.w + pad && this.y - pad <= y && y <= this.y + this.h + pad) return true;
    }
    return false;
  }
  centre(): Punt {
    return [this.x + this.w / 2, this.y + this.h / 2];
  }
  kopie(): Box {
    return new Box(this.x, this.y, this.w, this.h, this.tag);
  }
}

export type Gebied = [number, number, number, number];
export type Stuk = [Punt, Punt];

/** Raster over de gaten: alleen gaten binnen r van een punt. */
class GatenRaster {
  private cel = 10;
  private vakjes = new Map<string, [number, number, number][]>();
  constructor(H: Map<number, Punt>) {
    for (const [k, [x, y]] of H) {
      const s = `${Math.floor(x / this.cel)}|${Math.floor(y / this.cel)}`;
      if (!this.vakjes.has(s)) this.vakjes.set(s, []);
      this.vakjes.get(s)!.push([k, x, y]);
    }
  }
  /** Gaten waarvan het midden binnen het vak (x0..x1, y0..y1) uitgebreid met r ligt. */
  bij(x0: number, y0: number, x1: number, y1: number, r: number): [number, number, number][] {
    const uit: [number, number, number][] = [];
    for (let i = Math.floor((x0 - r) / this.cel); i <= Math.floor((x1 + r) / this.cel); i++)
      for (let j = Math.floor((y0 - r) / this.cel); j <= Math.floor((y1 + r) / this.cel); j++) for (const g of this.vakjes.get(`${i}|${j}`) ?? []) uit.push(g);
    return uit;
  }
}

const DIRS: [number, number][] = [
  [1, 0.5],
  [-1, 0.5],
  [1, -0.5],
  [-1, -0.5],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
  [1, 0],
  [-1, 0],
];

export interface PlaatsOpties {
  lines?: Stuk[];
  sizePt?: number;
  extraBoxes?: Box[];
  area?: Gebied | null;
  cross?: number;
  clear?: number;
}

/** {gat: vak} voor de gatnummers. `lines` = draadstukken om te vermijden; `area` = waar de nummers in moeten. */
export function placeNumbers(inst: Instance, o: PlaatsOpties = {}): Map<number, Box> {
  const H = holesOf(inst);
  const lines = o.lines ?? [];
  const sizePt = o.sizePt ?? 7.0;
  const extra = o.extraBoxes ?? [];
  const area = o.area ?? null;
  const cross = o.cross ?? CROSS;
  const clear = o.clear ?? HOLE_CLEAR;
  const raster = new GatenRaster(H);
  const placed = new Map<number, Box>();
  const rMax = Math.max(cross + 0.4, clear - 0.2, cross + 0.2);
  for (const h of [...H.keys()].sort((a, b) => a - b)) {
    const [hx, hy] = H.get(h)!;
    const w = numW(h, sizePt);
    const hh = (NUM_H * sizePt) / 7.0;
    let best: [number, Box] | null = null;
    for (const d of [3.6, 4.6, 5.8, 7.0]) {
      for (const [dx, dy] of DIRS) {
        const L = Math.hypot(dx, dy);
        const cx = hx + (dx / L) * d;
        const cy = hy + (dy / L) * d;
        const b = new Box(cx - w / 2, cy - hh / 2, w, hh, `n${h}`);
        let score = 0.0;
        const eigen = Math.hypot(cx - hx, cy - hy) + 0.3;
        // gaten in de buurt: raakt het vak een gat, of ligt het dichter bij een ander gat dan bij het eigen gat
        const straal = Math.max(rMax, eigen);
        for (const [k, ox, oy] of raster.bij(b.x, b.y, b.x + b.w, b.y + b.h, straal)) {
          const r = k !== h ? Math.max(cross + 0.4, clear - 0.2) : cross + 0.2;
          if (b.hitsCircle(ox, oy, r)) score += 10;
          if (k !== h && Math.hypot(cx - ox, cy - oy) <= eigen) score += 10; // dichter bij een ander gat
        }
        for (const ob of [...placed.values(), ...extra]) if (b.overlaps(ob, 0.4)) score += 10;
        for (const [p, q] of lines) if (b.hitsSegment(p, q)) score += 6; // een nummer op een draad leest als deel van de tekening
        if (area && !(area[0] + 2.2 <= b.x && b.x + b.w <= area[2] - 2.2 && area[1] + 2.2 <= b.y && b.y + b.h <= area[3] - 2.2)) score += 10;
        score += d * 0.1 + (dy < 0 ? 0.5 : 0); // liefst dichtbij en erboven
        if (best === null || score < best[0]) best = [score, b];
      }
      if (best![0] < 1) break;
    }
    placed.set(h, best![1]);
  }
  repair(placed, H, raster, lines, extra, area, 4, cross, clear);
  return placed;
}

const outside = (b: Box, area: Gebied | null, margin = 2.2): boolean =>
  !!area && !(area[0] + margin <= b.x && b.x + b.w <= area[2] - margin && area[1] + margin <= b.y && b.y + b.h <= area[3] - margin);

/** Zelfde regels als checkBoxes: vrij van andere gaten, het eigen kruisje en andere vakken, binnen het gebied. */
function conflicts(h: number, b: Box, placed: Map<number, Box>, raster: GatenRaster, extra: Box[], cross: number, clear: number, area: Gebied | null): number {
  let n = outside(b, area) ? 1 : 0;
  for (const [k, x, y] of raster.bij(b.x, b.y, b.x + b.w, b.y + b.h, Math.max(clear, cross + 0.05))) {
    if (k !== h && b.hitsCircle(x, y, clear - 0.15)) n += 1;
    else if (k === h && b.hitsCircle(x, y, cross + 0.05)) n += 1;
  }
  for (const [k, ob] of placed) if (k !== h && b.overlaps(ob, 0.2)) n += 1;
  for (const ob of extra) if (b.overlaps(ob, 0.2)) n += 1;
  return n;
}

/** Tweede ronde voor drukke patronen: een nummer dat nog een regel breekt gaat naar de dichtstbijzijnde plek die
 * geen regel breekt (fijner rondje van afstanden en richtingen); lijnen over het nummer kosten weinig. */
function repair(placed: Map<number, Box>, H: Map<number, Punt>, raster: GatenRaster, lines: Stuk[], extra: Box[], area: Gebied | null, rounds: number, cross: number, clear: number) {
  for (let r = 0; r < rounds; r++) {
    const bad = [...placed].filter(([h, b]) => conflicts(h, b, placed, raster, extra, cross, clear, area)).map(([h]) => h);
    if (!bad.length) return;
    for (const h of bad) {
      const [hx, hy] = H.get(h)!;
      const { w, h: hh } = placed.get(h)!;
      let best: [number, Box] | null = null;
      // Python: d = min(3.0, cross + 0.6); while d <= 9.0: ...; d += 0.3 (zelfde optelling, zelfde stappen)
      for (let d = Math.min(3.0, cross + 0.6); d <= 9.0; d += 0.3) {
        for (let i = 0; i < 24; i++) {
          const a = (2 * Math.PI * i) / 24;
          const cx = hx + d * Math.cos(a);
          const cy = hy + d * Math.sin(a);
          const b = new Box(cx - w / 2, cy - hh / 2, w, hh, `n${h}`);
          if (outside(b, area)) continue;
          let score = 100 * conflicts(h, b, placed, raster, extra, cross, clear, null);
          for (const [p, q] of lines) if (b.hitsSegment(p, q)) score += 6;
          if (raster.bij(cx, cy, cx, cy, d + 0.3).some(([k, ox, oy]) => k !== h && Math.hypot(cx - ox, cy - oy) <= d + 0.3)) score += 5; // leest als nummer van een ander gat
          score += d * 0.3;
          if (best === null || score < best[0]) best = [score, b];
        }
      }
      if (best && best[0] < 100) placed.set(h, best[1]);
    }
  }
}

/** Problemen: vakken die elkaar, een gat of de rand van het gebied raken. */
export function checkBoxes(boxes: Iterable<Box>, inst: Instance, area: Gebied | null = null, margin = 2.0, cross = CROSS, clear = HOLE_CLEAR): string[] {
  const H = holesOf(inst);
  const raster = new GatenRaster(H);
  const probs: string[] = [];
  const bl = [...boxes];
  bl.forEach((b, i) => {
    // in de volgorde van de gaten (zoals Python), alleen de gaten in de buurt
    const dichtbij = new Set(raster.bij(b.x, b.y, b.x + b.w, b.y + b.h, Math.max(clear, cross)).map(([k]) => k));
    for (const k of H.keys()) {
      if (!dichtbij.has(k)) continue;
      const [x, y] = H.get(k)!;
      if (b.tag !== `n${k}` && b.hitsCircle(x, y, clear - 0.2)) probs.push(`${b.tag} overlaps hole ${k}`);
      else if (b.tag === `n${k}` && b.hitsCircle(x, y, cross)) probs.push(`number ${k} overlaps its crosshair`);
    }
    for (const o of bl.slice(i + 1)) if (b.overlaps(o)) probs.push(`${b.tag} overlaps ${o.tag}`);
    if (area && (b.x < area[0] + margin || b.x + b.w > area[2] - margin || b.y < area[1] + margin || b.y + b.h > area[3] - margin))
      if (!b.tag.startsWith("edge")) probs.push(`${b.tag} leaves the template area`);
  });
  return probs;
}

/** Breedte in mm zoals labels.py (_str_w: pt × 25,4 / 72). */
export const strW = (s: string, font: Letter, size: number): number => (breedtePt(s, font, size) * 25.4) / 72;

/** Eén tekst in een breedte (mm): kleiner in stappen van 0,5 pt tot minSize; past hij dan nog niet, afbreken in
 * hoogstens maxLines regels. [grootte, regels, probleem]; probleem = null als het past. */
export function fitText(text: string, maxW: number, size: number, minSize: number, font: Letter = "Libron", maxLines = 2): [number, string[], string | null] {
  let sz = size;
  while (sz >= minSize - 1e-9) {
    if (strW(text, font, sz) <= maxW) return [sz, [text], null];
    sz -= 0.5;
  }
  sz = minSize;
  const lines: string[] = [];
  let cur = "";
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const t = (cur + " " + w).trim();
    if (cur && strW(t, font, sz) > maxW) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  if (lines.length <= maxLines && lines.every((ln) => strW(ln, font, sz) <= maxW)) return [sz, lines, null];
  return [sz, lines, `text does not fit in ${pyFixed(maxW, 0)} mm at ${pyG(sz)} pt: '${text}'`];
}

/** De eerste kandidaat (x, y) waar een vak w × h geen vak en geen gat raakt. */
export function freeSlot(w: number, h: number, candidates: Punt[], obstacles: Box[], inst: Instance | null = null, pad = 1.0): Box | null {
  const H = inst ? [...holesOf(inst).values()] : [];
  for (const [x, y] of candidates) {
    const b = new Box(x, y, w, h);
    if (obstacles.some((o) => b.overlaps(o, pad))) continue;
    if (H.some(([hx, hy]) => b.hitsCircle(hx, hy, HOLE_CLEAR + 0.5))) continue;
    return b;
  }
  return null;
}
