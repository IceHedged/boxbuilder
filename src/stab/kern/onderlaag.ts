// Plan 0.7, S7, N5 (4.6): een foto als onderlaag onder het canvas van de Studio.
// Een pixel (u, v) van de foto (v omlaag) ligt in het ontwerp (mm, y omhoog vanaf de rugkant) op
//   X = x + s·cos(a)·u + s·sin(a)·v
//   Y = y + s·sin(a)·u − s·cos(a)·v
// met s = mm per pixel, a = de hoek (graden, tegen de klok in) en (x, y) = de plaats van pixel (0, 0).
// De foto gaat niet in het patroonbestand (FO6); het raster blijft de maat (FO5).

export interface Onderlaag {
  /** De kopie naast het patroon, bijv. `lotus_foto.jpg`. */
  bestand: string;
  breedtePx: number;
  hoogtePx: number;
  /** mm per pixel. */
  s: number;
  /** Graden, tegen de klok in. */
  hoek: number;
  /** De plaats van pixel (0, 0) in het ontwerp (mm). */
  x: number;
  y: number;
  /** 0–1 (FO4). */
  dekking: number;
  zichtbaar: boolean;
  vergrendeld: boolean;
}

type P = [number, number];
const rad = (g: number) => (g * Math.PI) / 180;

/** FO1: een nieuwe foto: zo breed als de rug, met de onderkant op de rugkant, half doorzichtig. */
export function nieuweOnderlaag(bestand: string, breedtePx: number, hoogtePx: number, rug: number): Onderlaag {
  const s = rug / breedtePx;
  return { bestand, breedtePx, hoogtePx, s, hoek: 0, x: 0, y: s * hoogtePx, dekking: 0.5, zichtbaar: true, vergrendeld: false };
}

/** De matrix (a b c d e f) van pixel naar ontwerp: X = a·u + c·v + e, Y = b·u + d·v + f (ook voor SVG). */
export function svgMatrix(o: Onderlaag): [number, number, number, number, number, number] {
  const c = Math.cos(rad(o.hoek)) * o.s;
  const s = Math.sin(rad(o.hoek)) * o.s;
  return [c, s, s, -c, o.x, o.y];
}

export function fotoNaarOntwerp(o: Onderlaag, [u, v]: P): P {
  const [a, b, c, d, e, f] = svgMatrix(o);
  return [a * u + c * v + e, b * u + d * v + f];
}

export function ontwerpNaarFoto(o: Onderlaag, [X, Y]: P): P {
  const [a, b, c, d, e, f] = svgMatrix(o);
  const det = a * d - b * c;
  const [x, y] = [X - e, Y - f];
  return [(d * x - c * y) / det, (-b * x + a * y) / det];
}

/** FO2/FO3: schalen met twee punten op de foto en hun afstand in mm. Met `alsRug` zijn A en B kop en staart van de
 * rugkant: A komt op (0, 0) en B op (mm, 0), dus ook draaien en verschuiven. Zonder: punt A blijft waar hij was. */
export function tweePunten(o: Onderlaag, A: P, B: P, mm: number, alsRug: boolean): Onderlaag {
  const px = Math.hypot(B[0] - A[0], B[1] - A[1]);
  if (!(px > 0) || !(mm > 0)) return o;
  const s = mm / px;
  const hoek = alsRug ? (-Math.atan2(-(B[1] - A[1]), B[0] - A[0]) * 180) / Math.PI : o.hoek;
  const doel: P = alsRug ? [0, 0] : fotoNaarOntwerp(o, A);
  const nieuw = { ...o, s, hoek, x: 0, y: 0 };
  const [ax, ay] = fotoNaarOntwerp(nieuw, A);
  return { ...nieuw, x: doel[0] - ax, y: doel[1] - ay };
}

/** FO3: verschuiven over (dx, dy) mm. */
export const verschuif = (o: Onderlaag, dx: number, dy: number): Onderlaag => ({ ...o, x: o.x + dx, y: o.y + dy });

/** FO3: draaien om het midden van de foto (graden). */
export function draai(o: Onderlaag, hoek: number): Onderlaag {
  const m = fotoNaarOntwerp(o, [o.breedtePx / 2, o.hoogtePx / 2]);
  const nieuw = { ...o, hoek };
  const [mx, my] = fotoNaarOntwerp(nieuw, [o.breedtePx / 2, o.hoogtePx / 2]);
  return { ...nieuw, x: nieuw.x + m[0] - mx, y: nieuw.y + m[1] - my };
}
