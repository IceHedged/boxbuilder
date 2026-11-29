// Plan 0.7.2, deel H (MI1–MI9): een motief uit de motiefbibliotheek invoegen in een ontwerp. Geen DOM, geen bijwerkingen
// op het motiefbestand (MI5). Nieuw bestand naast ontwerp.ts (SP4): `ontwerp.ts` zelf blijft zoals het is.
//
// De methode: het motief wordt uitgebreid als één plaatsing in een klein patroon (zoals de layout dat doet: expand),
// op x = 0 (de middellijn van het motief). Het resultaat wordt op het raster van het patroon gezet (MI7) en daarna met
// een verschuiving dx langs de rug neergezet (MI3). Eén gedeelde plek voor het voorbeeld en het neerzetten, zodat het
// spook precies toont wat er gebeurt.
import { kloonJson } from "./json";
import { tinyPattern } from "./motief";
import { Ontwerp, OntwerpFout, type Klembord, type P } from "./ontwerp";
import { expand, itemKey, type Omslag, type Patroon, type Weef, type WeefRef } from "./patroon";

type Obj = Record<string, unknown>;

/** Een motief, klaar om in te voegen in een ontwerp met een bepaald raster en rugmaat. */
export interface MotiefInvoeg {
  /** MI4: de naam van de module (de titel van het motief). */
  naam: string;
  /** De gaten (op het raster van het patroon), lijnen en omslagen met rug, kop, staart en schuin; middellijn = x 0. */
  clip: Klembord;
  /** Brugomslagen (het klembord van Kopiëren slaat die over; hier gaan ze mee). */
  bruggen: Omslag[];
  /** Weefregels (kruisingen zonder gat), met de gatnummers van `clip`. */
  weef: Weef[];
  /** De knoop en afhechtlijn van het motief (gatnummers van `clip`). */
  knoop: number | null;
  tie: [number, number] | null;
  /** MI7: de grootste verplaatsing (mm) van een gat door het raster van het patroon. 0 = geen afwijking. */
  afwijking: number;
  /** MI8: het motief heeft omslagen "only first / last / …": in een ontwerp zonder layout zijn het gewone omslagen. */
  metOnly: boolean;
}

const EPS = 1e-6;
const schoon = (v: number) => Number((v + 0).toFixed(6)) + 0;
const opRaster = (v: number, g: number) => schoon(Math.round(v / g) * g);

/** MI3: de beginplaats van het spook: het midden van de rug, op het raster. */
export function standaardX(d: Ontwerp, _mi?: MotiefInvoeg): number {
  return opRaster(d.spine / 2, d.grid);
}

/** Maakt het motief klaar voor invoegen (MI4, MI7, MI8). Verandert `mf` niet. */
export function motiefInvoeg(mf: Obj, grid: number, spine: number): MotiefInvoeg {
  const tiny = tinyPattern(mf, 1, spine);
  tiny.layout = { placements: { [String(spine)]: [{ motif: "m", x: 0 }] } };
  const inst = expand(tiny as Patroon, spine);
  // MI7: heeft het motief een ander raster dan het patroon, dan komen de gaten op het raster van het patroon; de afwijking is
  // de grootste verplaatsing. Zijn de rasters gelijk, dan blijven de gaten waar het motief ze zet (ook als het motief zelf
  // een gat naast zijn raster heeft: dat meldt de controle van het motief, niet het invoegen).
  const gelijk = Math.abs(Number(mf.grid ?? grid) - grid) < EPS;
  let afwijking = 0;
  const holes = new Map<number, P>();
  for (const [h, [x, y]] of Object.entries(inst.holes)) {
    const p: P = gelijk ? [Number(x), Number(y)] : [opRaster(Number(x), grid), opRaster(Number(y), grid)];
    afwijking = Math.max(afwijking, Math.hypot(p[0] - Number(x), p[1] - Number(y)));
    holes.set(Number(h), p);
  }
  const wraps = inst.wraps ?? [];
  const m = (mf.motif ?? {}) as { wraps?: Obj[]; lead?: { wraps?: Obj[] } };
  const metOnly = [...(m.wraps ?? []), ...(m.lead?.wraps ?? [])].some((w) => "only" in w);
  return {
    naam: String(mf.title ?? mf.name ?? "motief"),
    clip: {
      holes,
      lines: inst.lines.map((l) => [l[0], l[1]] as [number, number]),
      wraps: wraps.filter((w) => w.kind !== "bridge").map((w) => ({ ...w })),
      skipped: 0,
    },
    bruggen: wraps.filter((w) => w.kind === "bridge").map((w) => ({ ...w })),
    weef: kloonJson(inst.weave ?? []),
    knoop: holes.has(inst.knot) ? inst.knot : null,
    tie: inst.tie && holes.has(inst.tie[0]) && holes.has(inst.tie[1]) ? [inst.tie[0], inst.tie[1]] : null,
    afwijking: schoon(afwijking),
    metOnly,
  };
}

/** MI6: wat neerzetten bij verschuiving `dx` zou doen, zonder iets te veranderen; `rood` = de gaten die niet kunnen. */
export function motiefVoorbeeld(d: Ontwerp, mi: MotiefInvoeg, dx: number) {
  const pv = d.voorbeeldPlakken(mi.clip, dx, 0);
  const rood = new Set<number>(pv.outside);
  for (const [h, [x, y]] of pv.pos) {
    if (pv.outside.includes(h) || pv.merge.has(h)) continue;
    if (d.randVan(x, y) && !pv.edge.has(h)) {
      rood.add(h); // een gat met meer lijnen op een rand
      continue;
    }
    if (pv.edge.has(h)) continue;
    // te dicht bij een bestaand gat (dichter dan één rasterstap, maar niet precies hetzelfde punt)
    for (const [, [ox, oy]] of d.holes)
      if (Math.hypot(ox - x, oy - y) < d.grid - EPS) {
        rood.add(h);
        break;
      }
  }
  // een schuin omslagpunt buiten de rug maakt het gat van die omslag rood
  for (const w of mi.clip.wraps)
    if (w.kind === "angled" && !(-0.01 <= Number(w.point) + dx && Number(w.point) + dx <= d.spine + 0.01)) rood.add(Math.trunc(w.hole));
  return { ...pv, rood };
}

/** MI4, MI5: zet het motief neer op verschuiving `dx`. Eén bewerking (de aanroeper maakt er één stap ongedaan maken van). */
export function plaatsMotief(d: Ontwerp, mi: MotiefInvoeg, dx: number): { nieuw: number[]; samengevoegd: number; module: string } {
  const pv = d.voorbeeldPlakken(mi.clip, dx, 0);
  if (pv.blocked.length) throw new OntwerpFout(pv.blocked[0]![0], pv.blocked[0]![1]);
  const voor = d.momentopname();
  try {
    const map = new Map<number, number | null>();
    const nieuw: number[] = [];
    for (const [h, p] of pv.pos) {
      if (pv.merge.has(h)) map.set(h, pv.merge.get(h)!);
      else if (pv.edge.has(h)) map.set(h, null);
      else {
        const id = d.volgendId();
        d.holes.set(id, p);
        map.set(h, id);
        nieuw.push(id);
      }
    }
    // lijnen; een lijn naar een gat op een rand wordt een omslag (zoals bij kopiëren)
    for (const [a, b] of mi.clip.lines) {
      const [ma, mb] = [map.get(a)!, map.get(b)!];
      if (ma === null || mb === null) {
        const [ander, e] = ma === null ? [mb, pv.edge.get(a)!] : [ma, pv.edge.get(b)!];
        if (ander !== null) bewaarOmslag(() => d.voegOmslagToe(ander, e));
        continue;
      }
      if (ma !== mb && !d.heeftLijn(ma, mb)) d.lines.push([ma, mb]);
    }
    // omslagen, met hun haken en andere velden (MI4); de plaats van elk schuin punt voor de weefregels
    const punt = new Map<string, number>();
    const zonderBasis = (w: Omslag) => {
      const { hole: _h, kind: _k, point: _p, to: _t, point_name, ...rest } = w;
      return point_name === "m point" ? rest : { ...rest, point_name }; // "m point" is de hulpnaam van het kleine patroon
    };
    for (const w of mi.clip.wraps) {
      const hoek = map.get(Math.trunc(w.hole));
      if (hoek === null || hoek === undefined) continue;
      const lokaal = w.kind === "angled" ? Number(w.point) : null;
      const doel = lokaal === null ? null : Math.min(Math.max(lokaal + dx, 0), d.spine);
      const i = bewaarOmslag(() => d.voegOmslagToe(hoek, w.kind, doel));
      if (i === null) {
        if (lokaal !== null) punt.set(`${w.hole}|${lokaal}`, Number(d.wraps.find((x) => Math.trunc(x.hole) === hoek && x.kind === "angled" && Math.abs(Number(x.point) - doel!) < 0.06)?.point ?? doel));
        continue;
      }
      Object.assign(d.wraps[i]!, zonderBasis(w));
      if (lokaal !== null) punt.set(`${w.hole}|${lokaal}`, Number(d.wraps[i]!.point));
    }
    for (const w of mi.bruggen) {
      const a = map.get(Math.trunc(w.hole));
      const b = map.get(Math.trunc(Number(w.to)));
      if (a === null || a === undefined || b === null || b === undefined) continue;
      const p = w.point === undefined || w.point === null ? undefined : Number(w.point) + dx;
      d.wraps.push({ ...zonderBasis(w), hole: a, kind: "bridge", to: b, ...(p === undefined ? {} : { point: p }) } as Omslag);
    }
    // kruisingen: de weefregels met de nummers en punten van het ontwerp
    const ref = (r: WeefRef): WeefRef | null => {
      if (Array.isArray(r)) {
        const [a, b] = [map.get(r[0]), map.get(r[1])];
        return a == null || b == null ? null : [a, b];
      }
      if ("wrap" in r) {
        const h = map.get(Math.trunc(r.wrap[0]));
        return h == null ? null : { wrap: [h, punt.get(`${r.wrap[0]}|${r.wrap[1]}`) ?? schoon(r.wrap[1] + dx)] };
      }
      if ("spine_wrap" in r) {
        const h = map.get(Math.trunc(r.spine_wrap));
        return h == null ? null : { spine_wrap: h };
      }
      const [a, b] = [map.get(r.bridge[0]), map.get(r.bridge[1])];
      return a == null || b == null ? null : { bridge: [a, b] };
    };
    for (const wv of mi.weef) {
      const over = ref(wv.over);
      const under = ref(wv.under);
      if (!over || !under) continue;
      const back = (wv.back as "same" | "swap") ?? "same";
      if ("bridge" in over || "bridge" in under) {
        // bruggen kent de weefregel van het ontwerp niet (zie Ontwerp.refVan): rechtstreeks in de lijst
        const lijst = (d.pattern.weave as Obj[]) ?? [];
        lijst.push({ over, under, back });
        d.pattern.weave = lijst;
        continue;
      }
      d.zetWeef(itemKey(over) as never, itemKey(under) as never, back);
    }
    // de knoop en de afhechtlijn van het motief, alleen als het ontwerp ze nog niet heeft (nooit een bestaande overschrijven)
    if (d.knot === null && mi.knoop !== null && typeof map.get(mi.knoop) === "number") d.knot = map.get(mi.knoop)!;
    if (d.tie === null && mi.tie) {
      const [a, b] = [map.get(mi.tie[0]), map.get(mi.tie[1])];
      if (typeof a === "number" && typeof b === "number") d.tie = [a, b];
    }
    // MI4: een module met de naam van het motief ("<motief>", "<motief> 2" …)
    const naam = moduleNaam(d, mi.naam);
    if (nieuw.length) d.voegModuleToe(naam, nieuw);
    return { nieuw, samengevoegd: pv.merge.size, module: naam };
  } catch (e) {
    d.herstel(voor);
    throw e;
  }
}

/** Een omslag die er al is, is geen fout (zoals bij plakken). */
function bewaarOmslag(f: () => number): number | null {
  try {
    return f();
  } catch (e) {
    if (e instanceof OntwerpFout && e.code === "omslagBestaat") return null;
    throw e;
  }
}

/** "<motief>", dan "<motief> 2", "<motief> 3" … */
function moduleNaam(d: Ontwerp, basis: string): string {
  let hoogste = 0;
  for (const m of d.modules()) {
    if (m.name === basis) hoogste = Math.max(hoogste, 1);
    const g = /^(.*\S)\s+(\d+)$/.exec(m.name);
    if (g && g[1] === basis) hoogste = Math.max(hoogste, Number(g[2]));
  }
  return hoogste === 0 ? basis : `${basis} ${hoogste + 1}`;
}
