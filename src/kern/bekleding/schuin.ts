// H19.4, BK4: uitslag van een polygoonplaat. Per rand een omslag (o, 10 bij een open rand K8, 0 = geen);
// op een hoek tussen twee randen met omslag een inkeping op de bissectrice tot t van het hoekpunt; een
// uitsparing (D7, halve cirkel) is een reeks korte randen: inkepingen om de 10°, tot t van de boog.
// Een negatieve omslag krimpt de plaat (spiegel − 2 rondom, H2.1). Zuiver, geen DOM. Maten in mm.
import type { P2 } from "../polygoon";
import { normaliseer, type Laag, type Lijn, type Punt, type Uitslagdeel } from "../uitslag";

/** H19.4: een deel van een polygoonvlak: de plaat (in mm, y omhoog) en de omslag per rand (rand i = punt i → i + 1). */
export interface PolyDeel {
  naam: string;
  punten: P2[];
  omslag: number[];
  aantal: number;
}

const oppervlak = (p: P2[]) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1], 0) / 2;

/** Snijpunt van twee lijnen (punt + richting); null als ze (bijna) evenwijdig zijn. */
function snijpunt(p: P2, r: P2, q: P2, s: P2): P2 | null {
  const d = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(d) < 1e-9) return null;
  const u = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / d;
  return [p[0] + r[0] * u, p[1] + r[1] * u];
}

/** H19.4, BK4: uitslag van één polygoonplaat met omslag per rand. */
export function polygoonUitslag(laag: Laag, deel: PolyDeel, t: number): Uitslagdeel {
  let pts = deel.punten;
  let w = deel.omslag;
  const n = pts.length;
  // linksom (y omhoog), zodat de buitennormaal van rand (dx, dy) gelijk is aan (dy, −dx)
  if (oppervlak(pts) < 0) {
    pts = [...pts].reverse();
    w = pts.map((_, i) => deel.omslag[(2 * n - 2 - i) % n]!);
  }
  const rand = (i: number) => {
    const a = pts[i]!;
    const b = pts[(i + 1) % n]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { a, b, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P2, n: [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as P2 };
  };
  const verschoven = (p: P2, nn: P2, m: number): P2 => [p[0] + nn[0] * m, p[1] + nn[1] * m];
  const contour: P2[] = [];
  const sneden: [P2, P2][] = [];
  for (let i = 0; i < n; i++) {
    const voor = rand((i + n - 1) % n);
    const na = rand(i);
    const wa = w[(i + n - 1) % n] ?? 0;
    const wb = w[i] ?? 0;
    const p = pts[i]!;
    if (wa !== 0 && wb !== 0) {
      const M = snijpunt(verschoven(p, voor.n, wa), voor.d, verschoven(p, na.n, wb), na.d) ?? verschoven(p, na.n, wb);
      contour.push(M);
      // BK4: inkeping op de bissectrice van de hoek, tot t van het hoekpunt (alleen bij een echte omslag)
      const l = Math.hypot(M[0] - p[0], M[1] - p[1]);
      if (wa > 0 && wb > 0 && l > t + 1e-9) sneden.push([M, [p[0] + ((M[0] - p[0]) * t) / l, p[1] + ((M[1] - p[1]) * t) / l]]);
    } else if (wa !== 0) {
      contour.push(verschoven(p, voor.n, wa), p);
    } else if (wb !== 0) {
      contour.push(p, verschoven(p, na.n, wb));
    } else {
      contour.push(p);
    }
  }
  const vouwlijnen: [P2, P2][] = [];
  for (let i = 0; i < n; i++) if ((w[i] ?? 0) > 0) vouwlijnen.push([rand(i).a, rand(i).b]);
  // naar de assen van een uitslag: x naar rechts, y naar beneden, oorsprong linksboven
  const minX = Math.min(...contour.map((q) => q[0]));
  const maxY = Math.max(...contour.map((q) => q[1]));
  const naar = (q: P2): Punt => ({ x: q[0] - minX, y: maxY - q[1] });
  const lijn = ([a, b]: [P2, P2]): Lijn => ({ van: naar(a), naar: naar(b) });
  const u = normaliseer({
    naam: deel.naam,
    laag,
    methode: "stuk",
    contour: contour.map(naar),
    vouwlijnen: vouwlijnen.map(lijn),
    naDrogenSnijden: [],
    flappen: [],
    looprichting: null,
  });
  const r = (x: number) => Math.round(x * 1000) / 1000 + 0;
  return sneden.length ? { ...u, sneden: sneden.map(lijn).map((s) => ({ van: { x: r(s.van.x), y: r(s.van.y) }, naar: { x: r(s.naar.x), y: r(s.naar.y) } })) } : u;
}

/** Een rechthoek als polygoondeel (b × h) met omslag onder, rechts, boven, links. */
export function rechthoekDeel(naam: string, b: number, h: number, omslag: [number, number, number, number], aantal = 1): PolyDeel {
  return {
    naam,
    punten: [
      [0, 0],
      [b, 0],
      [b, h],
      [0, h],
    ],
    omslag,
    aantal,
  };
}
