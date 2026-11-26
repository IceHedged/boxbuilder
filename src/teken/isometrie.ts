// Eigen isometrische projectie naar SVG (bouwplan H1): scherpe lijntekeningen, vaste kijkhoek (H6).
// Assen: x = lengte, y = omhoog, z = breedte. De kijker staat aan de kant van +x, +y, +z.
import type { Blok3D, Vec3 } from "../drie-d/blokken";
import { verschuif } from "../kern/ruimte";
import type { Punt } from "../kern/uitslag";
import type { Kader } from "./labels";

const COS30 = Math.cos(Math.PI / 6);

/** Isometrische projectie (mm in het model → mm op papier, vóór schalen). */
export function iso([x, y, z]: Vec3): Punt {
  return { x: (x - z) * COS30, y: (x + z) * 0.5 - y };
}

export interface Vlak {
  punten: Vec3[];
  vulling: string;
  rand?: string;
  /** H6: verborgen flappen als gestippelde lijn. */
  streep?: boolean;
  dekking?: number;
  diepte?: number;
}

export interface IsoBlok {
  min: Vec3;
  max: Vec3;
  kleur: string;
  /** H19.1: prisma (polygoon loodrecht op een as). */
  prisma?: Blok3D["prisma"];
}

/** H19.1: zichtbare vlakken van een prisma (kijker aan de kant van +x, +y, +z). */
function prismaVlakken(b: IsoBlok): Vlak[] {
  const { as, punten } = b.prisma!;
  const [a, c] = as === 0 ? [1, 2] : as === 1 ? [0, 2] : [0, 1];
  const punt = (u: number, v: number, w: number): Vec3 => {
    const p: Vec3 = [0, 0, 0];
    p[a] = u;
    p[c] = v;
    p[as] = w;
    return p;
  };
  const midden = punten.reduce((s, p) => [s[0] + p[0] / punten.length, s[1] + p[1] / punten.length], [0, 0]);
  const factor = (n: Vec3) => (n[1] > 0.5 ? 1.25 : Math.abs(n[0]) >= Math.abs(n[2]) ? 0.88 : 0.75);
  const uit: Vlak[] = [];
  // zijvlakken: buitennormaal in het vlak, zichtbaar als die naar de kijker wijst
  punten.forEach((p, i) => {
    const q = punten[(i + 1) % punten.length]!;
    let nu = q[1] - p[1];
    let nv = -(q[0] - p[0]);
    if (nu * ((p[0] + q[0]) / 2 - midden[0]!) + nv * ((p[1] + q[1]) / 2 - midden[1]!) < 0) [nu, nv] = [-nu, -nv];
    const n: Vec3 = punt(nu, nv, 0);
    const l = Math.hypot(...n) || 1;
    if (n[0] + n[1] + n[2] <= 1e-9) return;
    uit.push({
      punten: [punt(p[0], p[1], b.min[as]!), punt(q[0], q[1], b.min[as]!), punt(q[0], q[1], b.max[as]!), punt(p[0], p[1], b.max[as]!)],
      vulling: tint(b.kleur, factor([n[0] / l, n[1] / l, n[2] / l])),
    });
  });
  // kapvlak aan de kant van de kijker
  const kapNormaal: Vec3 = [0, 0, 0];
  kapNormaal[as] = 1;
  uit.push({ punten: punten.map((p) => punt(p[0], p[1], b.max[as]!)), vulling: tint(b.kleur, factor(kapNormaal)) });
  return uit;
}

/** Kleur lichter of donkerder maken (zichtbare vlakken van een blok: boven licht, zijkanten donkerder). */
export function tint(kleur: string, factor: number): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(kleur);
  if (!m) return kleur;
  const c = [m[1], m[2], m[3]].map((h) => parseInt(h!, 16));
  const nieuw = c.map((v) => Math.round(factor >= 1 ? v + (255 - v) * (factor - 1) : v * factor));
  return `#${nieuw.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("")}`;
}

/** De drie zichtbare vlakken van een blok (+y boven, +x en +z zijkanten). */
function blokVlakken(b: IsoBlok): Vlak[] {
  if (b.prisma) return prismaVlakken(b);
  const [x0, y0, z0] = b.min;
  const [x1, y1, z1] = b.max;
  return [
    { punten: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], vulling: tint(b.kleur, 1.25) },
    { punten: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], vulling: tint(b.kleur, 0.88) },
    { punten: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], vulling: tint(b.kleur, 0.75) },
  ];
}

/** Volgorde van tekenen: blokken achteraan eerst (gescheiden langs een as → het lagere blok staat achter). */
export function tekenvolgorde(blokken: IsoBlok[]): IsoBlok[] {
  const n = blokken.length;
  const achter = (a: IsoBlok, b: IsoBlok) => [0, 1, 2].some((k) => a.max[k]! <= b.min[k]! + 1e-9);
  const ingraad = new Array<number>(n).fill(0);
  const na: number[][] = blokken.map(() => []);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j && achter(blokken[i]!, blokken[j]!) && !achter(blokken[j]!, blokken[i]!)) {
        na[i]!.push(j);
        ingraad[j]!++;
      }
    }
  }
  const som = (b: IsoBlok) => b.min[0] + b.max[0] + b.min[1] + b.max[1] + b.min[2] + b.max[2];
  const klaar: IsoBlok[] = [];
  const gedaan = new Array<boolean>(n).fill(false);
  while (klaar.length < n) {
    // kies het blok zonder voorgangers dat het verst weg ligt; bij een kring het verste blok
    let beste = -1;
    for (let i = 0; i < n; i++) {
      if (gedaan[i] || ingraad[i]! > 0) continue;
      if (beste < 0 || som(blokken[i]!) < som(blokken[beste]!)) beste = i;
    }
    if (beste < 0) {
      for (let i = 0; i < n; i++) if (!gedaan[i] && (beste < 0 || som(blokken[i]!) < som(blokken[beste]!))) beste = i;
    }
    gedaan[beste] = true;
    klaar.push(blokken[beste]!);
    for (const j of na[beste]!) ingraad[j]!--;
  }
  return klaar;
}

export function vlakkenVanBlokken(blokken: IsoBlok[]): Vlak[] {
  return tekenvolgorde(blokken).flatMap(blokVlakken);
}

export function vanBlok3D(b: Blok3D, kleur: string, verschuiving: Vec3 = [0, 0, 0]): IsoBlok {
  return {
    min: [b.min[0] + verschuiving[0], b.min[1] + verschuiving[1], b.min[2] + verschuiving[2]],
    max: [b.max[0] + verschuiving[0], b.max[1] + verschuiving[1], b.max[2] + verschuiving[2]],
    kleur,
    ...(b.prisma ? { prisma: verschuif([b], verschuiving)[0]!.prisma! } : {}),
  };
}

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

/** Schaal en verschuiving zodat alle vlakken in het kader passen. */
export function pasIn(vlakken: Vlak[], kader: Kader, marge = 2): (p: Vec3) => Punt {
  const pts = vlakken.flatMap((v) => v.punten.map(iso));
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const s = Math.min((kader.b - 2 * marge) / Math.max(maxX - minX, 1e-6), (kader.h - 2 * marge) / Math.max(maxY - minY, 1e-6));
  const ox = kader.x + (kader.b - (maxX - minX) * s) / 2 - minX * s;
  const oy = kader.y + (kader.h - (maxY - minY) * s) / 2 - minY * s;
  return (p) => {
    const q = iso(p);
    return { x: ox + q.x * s, y: oy + q.y * s };
  };
}

export function vlakkenSvg(vlakken: Vlak[], P: (p: Vec3) => Punt): string {
  return vlakken
    .map((v) => {
      const d = v.punten.map((p, i) => `${i ? "L" : "M"}${n3(P(p).x)} ${n3(P(p).y)}`).join(" ") + " Z";
      const vul = v.streep ? "none" : v.vulling;
      const dek = v.dekking !== undefined ? ` fill-opacity="${v.dekking}"` : "";
      const streep = v.streep ? ' stroke-dasharray="1.2 0.8"' : "";
      return `<path d="${d}" fill="${vul}"${dek} stroke="${v.rand ?? "#333"}" stroke-width="${v.streep ? 0.3 : 0.25}"${streep} stroke-linejoin="round"/>`;
    })
    .join("\n");
}
