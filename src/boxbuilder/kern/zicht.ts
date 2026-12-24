// H20.5, AZ1–AZ2 (plan 0.6): kijkhoeken en zichtbaarheid. De tekeningen zijn isometrisch; een kijkhoek draait het
// model eerst (veelvoud van 90°), zodat de kijker altijd aan de kant van +x, +y, +z staat. De zichtbaarheid van een
// vlak telt de punten van een fijn raster die het vlak echt toont (met verdekking). Geen DOM.
import { blokzijden, type Bekledingsvlak, type Zijde6 } from "./bekleding/vlakken";
import { EENHEID, matPunt, matRichting, omhulling, vlakAssen, vormVan, type Blok3D, type Mat, type Vec3 } from "./ruimte";

export type Kijk = "boven-voor-rechts" | "boven-voor-links" | "boven-achter-rechts" | "boven-achter-links" | "onder-voor-rechts" | "onder-voor-links";
export const KIJKEN: readonly Kijk[] = ["boven-voor-rechts", "boven-voor-links", "boven-achter-rechts", "boven-achter-links", "onder-voor-rechts", "onder-voor-links"];

/** AZ1: draaiing van de wereld zodat de kijker van deze kijkhoek op (+1, +1, +1) staat. */
export const KIJK_MAT: Record<Kijk, Mat> = {
  "boven-voor-rechts": [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  "boven-voor-links": [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0],
  "boven-achter-rechts": [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0],
  "boven-achter-links": [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0],
  "onder-voor-rechts": [0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, 0],
  "onder-voor-links": [-1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0],
};

const COS30 = Math.cos(Math.PI / 6);

/** Isometrische projectie na de kijkdraaiing (mm op papier vóór schalen). */
export function projecteer(p: Vec3): { x: number; y: number } {
  return { x: (p[0] - p[2]) * COS30, y: (p[0] + p[2]) * 0.5 - p[1] };
}

/** Diepte naar de kijker toe (groter = dichterbij). */
export const diepte = (p: Vec3) => p[0] + p[1] + p[2];

export interface Vlak3 {
  blok: string;
  /** Volgnummer van het zijvlak in het blok (vast, ook als het blok draait). */
  index: number;
  /** Hoekpunten in de wereld, tegen de klok in van buiten gezien. */
  punten: Vec3[];
  /** Buitennormaal in de wereld. */
  normaal: Vec3;
  /** Buitennormaal in de eigen (gesloten) coördinaten van het blok: welke zijde het is (H15). */
  eigen: Vec3;
}

const RICHTING: Record<Zijde6, Vec3> = { links: [-1, 0, 0], rechts: [1, 0, 0], onder: [0, -1, 0], boven: [0, 1, 0], achter: [0, 0, -1], voor: [0, 0, 1] };

/** De zijden (H15) waar een vlak bij hoort, volgens zijn eigen normaal. */
export function zijdenVan(v: Pick<Vlak3, "eigen">): Zijde6[] {
  return (Object.keys(RICHTING) as Zijde6[]).filter((z) => {
    const d = RICHTING[z];
    return v.eigen[0] * d[0] + v.eigen[1] * d[1] + v.eigen[2] * d[2] > 0.7;
  });
}

function norm(a: Vec3): Vec3 {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

/** AZ7: alle zijvlakken van een blok (doos: 6; prisma: 2 kappen + de zijden), met de echte vorm. */
export function vlakkenVan(b: Blok3D): Vlak3[] {
  const v = vormVan(b);
  // RS5, V617 (0.9.6): een blok zonder draaiing staat al in de wereld; `+ 0` maakt van −0 een 0, zoals de matrix (G15)
  const vrij = v.matrix === EENHEID;
  const naar = (p: Vec3): Vec3 => (vrij ? [p[0] + 0, p[1] + 0, p[2] + 0] : matPunt(v.matrix, p));
  const uit: Vlak3[] = [];
  const voeg = (eigen: Vec3[], n: Vec3) => uit.push({ blok: b.id, index: uit.length, punten: eigen.map(naar), normaal: vrij && !v.prisma ? [n[0] + 0, n[1] + 0, n[2] + 0] : norm(matRichting(v.matrix, n)), eigen: n });
  if (v.prisma) {
    const { as, punten } = v.prisma;
    const [a, c] = vlakAssen(as);
    const p3 = (u: number, w: number, h: number): Vec3 => {
      const p: Vec3 = [0, 0, 0];
      p[a] = u;
      p[c] = w;
      p[as] = h;
      return p;
    };
    // oriëntatie van de polygoon (u, w): tegen de klok in?
    let opp = 0;
    punten.forEach((p, i) => {
      const q = punten[(i + 1) % punten.length]!;
      opp += p[0] * q[1] - q[0] * p[1];
    });
    const rij = opp >= 0 ? punten : [...punten].reverse();
    // (a, c, as) is rechtshandig voor as 1 niet: a = 0, c = 2 → x × z = −y
    const rechts = as === 1 ? -1 : 1;
    const nBoven: Vec3 = [0, 0, 0];
    nBoven[as] = 1;
    const nOnder: Vec3 = [0, 0, 0];
    nOnder[as] = -1;
    const boven = rij.map(([u, w]) => p3(u, w, v.max[as]!));
    const onder = rij.map(([u, w]) => p3(u, w, v.min[as]!));
    voeg(rechts > 0 ? boven : [...boven].reverse(), nBoven);
    voeg(rechts > 0 ? [...onder].reverse() : onder, nOnder);
    rij.forEach((p, i) => {
      const q = rij[(i + 1) % rij.length]!;
      // buitennormaal in het vlak (u, w) van een rand tegen de klok in: (dw, −du)
      const n = p3(q[1] - p[1], -(q[0] - p[0]), 0);
      voeg([p3(p[0], p[1], v.min[as]!), p3(q[0], q[1], v.min[as]!), p3(q[0], q[1], v.max[as]!), p3(p[0], p[1], v.max[as]!)], norm(n));
    });
    return uit;
  }
  const [x0, y0, z0] = v.min;
  const [x1, y1, z1] = v.max;
  voeg([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0]);
  voeg([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]);
  voeg([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [0, 1, 0]);
  voeg([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]);
  voeg([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]);
  voeg([[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], [0, 0, -1]);
  return uit;
}

/** Een vlak in de kijkhoek: punten en normaal gedraaid. */
export function inKijk(v: Vlak3, k: Kijk): Vlak3 {
  const m = KIJK_MAT[k];
  return { ...v, punten: v.punten.map((p) => matPunt(m, p)), normaal: matRichting(m, v.normaal) };
}

/** Is het vlak naar de kijker gekeerd (na de kijkdraaiing)? */
export const naarKijker = (v: Pick<Vlak3, "normaal">) => v.normaal[0] + v.normaal[1] + v.normaal[2] > 1e-6;

/** Oppervlak van een vlakke veelhoek in 3D. */
export function oppervlak(punten: Vec3[]): number {
  const s: Vec3 = [0, 0, 0];
  punten.forEach((p, i) => {
    const q = punten[(i + 1) % punten.length]!;
    s[0] += p[1] * q[2] - p[2] * q[1];
    s[1] += p[2] * q[0] - p[0] * q[2];
    s[2] += p[0] * q[1] - p[1] * q[0];
  });
  return Math.hypot(...s) / 2;
}

/**
 * De diepte van vlak `v` als functie van (x, y) op papier, uit drie punten: punt 0 en het eerste paar daarna dat in
 * beeld niet met punt 0 op één lijn ligt (V426). Een bol stuk (VV4) kan beginnen met drie punten op één rand; met de
 * eerste drie kreeg het hele vlak de diepte van punt 0 en lag het in een schuine kijkhoek vóór zijn buren. Liggen de
 * eerste drie niet op één lijn, dan is de uitkomst dezelfde als eerst.
 */
function diepteOpPapier(v: Vlak3, p2: { x: number; y: number }[]): (x: number, y: number) => number {
  const opLijn = (j: number) => Math.abs((p2[j]!.x - p2[0]!.x) * (p2[j + 1]!.y - p2[0]!.y) - (p2[j + 1]!.x - p2[0]!.x) * (p2[j]!.y - p2[0]!.y)) < 1e-12;
  let j0 = 1;
  while (j0 + 2 < p2.length && opLijn(j0)) j0++;
  const [a, b, c] = [0, j0, j0 + 1].map((j) => ({ ...p2[j]!, d: diepte(v.punten[j]!) }));
  const det = (b!.x - a!.x) * (c!.y - a!.y) - (c!.x - a!.x) * (b!.y - a!.y);
  return (x: number, y: number) => {
    if (Math.abs(det) < 1e-12) return diepte(v.punten[0]!);
    const u = ((x - a!.x) * (c!.y - a!.y) - (c!.x - a!.x) * (y - a!.y)) / det;
    const w = ((b!.x - a!.x) * (y - a!.y) - (x - a!.x) * (b!.y - a!.y)) / det;
    return a!.d + u * (b!.d - a!.d) + w * (c!.d - a!.d);
  };
}

/**
 * AZ1: welk deel van de doelvlakken zichtbaar is in een kijkhoek (0 … 1), met verdekking door alle andere vlakken.
 * 1 = elk doelvlak volledig zichtbaar zoals een vlak dat recht naar de isometrische kijker gekeerd is.
 */
export function zichtbaarheid(vlakken: Vlak3[], doel: (v: Vlak3) => boolean, k: Kijk, raster = 140): number {
  const alle = vlakken.map((v) => inKijk(v, k));
  const voor = alle.filter(naarKijker);
  const doelen = alle.filter(doel);
  const totaal = doelen.reduce((s, v) => s + oppervlak(v.punten), 0) / Math.sqrt(3);
  if (totaal <= 0) return 0;
  const pts = voor.flatMap((v) => v.punten.map(projecteer));
  if (pts.length === 0) return 0;
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const stap = Math.max(maxX - minX, maxY - minY, 1e-6) / raster;
  const nx = Math.ceil((maxX - minX) / stap) + 1;
  const ny = Math.ceil((maxY - minY) / stap) + 1;
  const best = new Float64Array(nx * ny).fill(-Infinity);
  const wie = new Int32Array(nx * ny).fill(-1);
  voor.forEach((v, i) => {
    const p2 = v.punten.map(projecteer);
    // diepte als vlakfunctie van (x, y) op papier: uit drie punten
    const dz = diepteOpPapier(v, p2);
    const x0 = Math.max(0, Math.floor((Math.min(...p2.map((p) => p.x)) - minX) / stap));
    const x1 = Math.min(nx - 1, Math.ceil((Math.max(...p2.map((p) => p.x)) - minX) / stap));
    const y0 = Math.max(0, Math.floor((Math.min(...p2.map((p) => p.y)) - minY) / stap));
    const y1 = Math.min(ny - 1, Math.ceil((Math.max(...p2.map((p) => p.y)) - minY) / stap));
    for (let gy = y0; gy <= y1; gy++) {
      for (let gx = x0; gx <= x1; gx++) {
        const x = minX + gx * stap;
        const y = minY + gy * stap;
        if (!binnen(p2, x, y)) continue;
        const d = dz(x, y);
        const k2 = gy * nx + gx;
        if (d > best[k2]! + 1e-6) {
          best[k2] = d;
          wie[k2] = i;
        }
      }
    }
  });
  let zichtbaar = 0;
  for (let k2 = 0; k2 < wie.length; k2++) if (wie[k2]! >= 0 && doel(voor[wie[k2]!]!)) zichtbaar++;
  return Math.min(1, (zichtbaar * stap * stap) / totaal);
}

function binnen(p: { x: number; y: number }[], x: number, y: number): boolean {
  let in_ = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i]!;
    const b = p[j]!;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
}

/** AZ1: de voorkeurshoek als het doel daar ≥ 40 % zichtbaar is, anders de hoek met de meeste zichtbaarheid. */
export function kiesKijk(vlakken: Vlak3[], doel: (v: Vlak3) => boolean, voorkeur: Kijk[] = ["boven-voor-rechts"]): { kijk: Kijk; zicht: number } {
  const pogingen = voorkeur.map((k) => ({ kijk: k, zicht: zichtbaarheid(vlakken, doel, k) }));
  const eerste = pogingen.find((p) => p.zicht >= 0.4);
  if (eerste) return eerste;
  // de beste voorkeurshoek als die nog een redelijk deel toont; anders de beste van alle hoeken
  const beste = [...pogingen].sort((a, b) => b.zicht - a.zicht)[0];
  const alle = KIJKEN.map((k) => ({ kijk: k, zicht: zichtbaarheid(vlakken, doel, k) })).sort((a, b) => b.zicht - a.zicht)[0]!;
  if (beste && beste.zicht >= 0.25 && beste.zicht >= alle.zicht * 0.6) return beste;
  return alle;
}

/** H15: per blok de zijvlakken (index uit vlakkenVan) die een bekledingsvlak bekleedt. */
export type VlakIndexen = Map<string, Set<number>>;

/**
 * H15: welke zijvlakken een bekledingsvlak bekleedt, uit de gesloten blokken. Een doos: de zijden van blokzijden. Een
 * prisma (veelhoek, schuine plaat): de grote zijde die van het midden van het vlak af wijst (buiten) of ernaartoe
 * (binnen), en de kappen volgens hun naam.
 */
export function vlakIndexen(v: Bekledingsvlak, blokken: Blok3D[]): VlakIndexen {
  const perId = new Map(blokken.map((b) => [b.id, b]));
  const leden = v.blokken.map((z) => perId.get(z.id)).filter((b): b is Blok3D => b !== undefined);
  const uit: VlakIndexen = new Map();
  if (leden.length === 0) return uit;
  // H15.7, BZ1: het midden per exemplaar (of van de referentieblokken), zoals blokzijden()
  const middenVan = (id: string): Vec3 => {
    const bron = v.blokken.find((x) => x.id === id);
    const ref = (bron?.ref ?? []).map((r) => perId.get(r)).filter((b): b is Blok3D => b !== undefined);
    const groep = ref.length ? ref : v.blokken.filter((x) => (x.exemplaar ?? "") === (bron?.exemplaar ?? "")).map((x) => perId.get(x.id)).filter((b): b is Blok3D => b !== undefined);
    const om = omhulling(groep.length ? groep : leden);
    return [0, 1, 2].map((i) => (om.min[i]! + om.max[i]!) / 2) as Vec3;
  };
  for (const z of blokzijden(v, blokken)) {
    const b = perId.get(z.id)!;
    const c = middenVan(z.id);
    const vlakken = vlakkenVan(b);
    const naam = (f: Vlak3) => zijdenVan(f).some((x) => z.zijden.includes(x));
    // een blok kan twee keer in een vlak staan (binnen en buiten, bijv. de kraag): de zijvlakken samen
    const eerder = uit.get(b.id) ?? new Set<number>();
    if (!b.prisma) {
      uit.set(b.id, new Set([...eerder, ...vlakken.filter(naam).map((f) => f.index)]));
      continue;
    }
    const as = b.prisma.as;
    const kap = (f: Vlak3) => Math.abs(f.eigen[as]!) > 0.99;
    const set = new Set([...eerder, ...vlakken.filter((f) => kap(f) && naam(f)).map((f) => f.index)]);
    const bron = { zijde: z.zijde };
    const zijden = vlakken.filter((f) => !kap(f));
    // de zijden van een prisma altijd geometrisch (een template noemt ze soms in zijn eigen assen, bijv. "rechts")
    if (zijden.length) {
      // de grote zijden; daarvan de zijde weg van (buiten) of naar (binnen) het midden van het vlak
      const opp = (f: Vlak3) => oppervlak(f.punten);
      const max = Math.max(...zijden.map(opp));
      // een platte prisma (dak, driehoek): de kappen zijn de grote zijden; de zijkanten zijn randen (blokzijden)
      const kapOpp = Math.max(0, ...vlakken.filter(kap).map(opp));
      const groot = max < kapOpp * 0.5 ? [] : zijden.filter((f) => opp(f) > max * 0.6);
      const midden = (f: Vlak3) => f.punten.reduce<Vec3>((s, p) => [s[0] + p[0] / f.punten.length, s[1] + p[1] / f.punten.length, s[2] + p[2] / f.punten.length], [0, 0, 0]);
      const weg = (f: Vlak3) => {
        const m = midden(f);
        return f.normaal[0] * (m[0] - c[0]) + f.normaal[1] * (m[1] - c[1]) + f.normaal[2] * (m[2] - c[2]);
      };
      const gesorteerd = [...groot].sort((a, b2) => weg(b2) - weg(a));
      const keuze = bron?.zijde === "binnen" ? gesorteerd.at(-1) : gesorteerd[0];
      if (keuze) set.add(keuze.index);
    }
    uit.set(b.id, set);
  }
  return uit;
}

/**
 * H16.6, PZ3 (plan 0.6.1, N26): per zijvlak het zichtbare deel in een kijkhoek (0 … 1, zoals `zichtbaarheid`: 1 = recht
 * naar de isometrische kijker gekeerd en niet verdekt). Eén raster voor alle vlakken. Sleutel: "blok#index".
 */
export function zichtPerZijvlak(vlakken: Vlak3[], k: Kijk, raster = 200): Map<string, number> {
  const alle = vlakken.map((v) => inKijk(v, k));
  const voor = alle.filter(naarKijker);
  const uit = new Map<string, number>();
  const pts = voor.flatMap((v) => v.punten.map(projecteer));
  if (pts.length === 0) return uit;
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const stap = Math.max(maxX - minX, maxY - minY, 1e-6) / raster;
  const nx = Math.ceil((maxX - minX) / stap) + 1;
  const ny = Math.ceil((maxY - minY) / stap) + 1;
  const best = new Float64Array(nx * ny).fill(-Infinity);
  const wie = new Int32Array(nx * ny).fill(-1);
  voor.forEach((v, i) => {
    const p2 = v.punten.map(projecteer);
    const dz = diepteOpPapier(v, p2);
    const x0 = Math.max(0, Math.floor((Math.min(...p2.map((p) => p.x)) - minX) / stap));
    const x1 = Math.min(nx - 1, Math.ceil((Math.max(...p2.map((p) => p.x)) - minX) / stap));
    const y0 = Math.max(0, Math.floor((Math.min(...p2.map((p) => p.y)) - minY) / stap));
    const y1 = Math.min(ny - 1, Math.ceil((Math.max(...p2.map((p) => p.y)) - minY) / stap));
    for (let gy = y0; gy <= y1; gy++) {
      for (let gx = x0; gx <= x1; gx++) {
        const x = minX + gx * stap;
        const y = minY + gy * stap;
        if (!binnen(p2, x, y)) continue;
        const d = dz(x, y);
        const k2 = gy * nx + gx;
        if (d > best[k2]! + 1e-6) {
          best[k2] = d;
          wie[k2] = i;
        }
      }
    }
  });
  const tel = new Map<number, number>();
  for (let k2 = 0; k2 < wie.length; k2++) if (wie[k2]! >= 0) tel.set(wie[k2]!, (tel.get(wie[k2]!) ?? 0) + 1);
  voor.forEach((v, i) => {
    const totaal = oppervlak(v.punten) / Math.sqrt(3);
    if (totaal > 0) uit.set(`${v.blok}#${v.index}`, Math.min(1, ((tel.get(i) ?? 0) * stap * stap) / totaal));
  });
  return uit;
}
