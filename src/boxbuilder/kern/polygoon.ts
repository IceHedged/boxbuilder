// H19: rekenen met convexe polygonen (deellijn, polygoonplaten, botsingscontrole). Zuiver, alle maten in mm.

export type P2 = [number, number];

/** Rechthoek als polygoon (linksom). */
export function rechthoekPoly(x0: number, y0: number, x1: number, y1: number): P2[] {
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
}

const kruis = (a: P2, b: P2, p: P2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

/**
 * H19.3: knip een convexe polygoon met de rechte a → b. `kant` = 1 houdt de linkerkant, −1 de rechterkant;
 * `marge` legt de knip zo ver (loodrecht) van de lijn af, naar de kant die blijft (naad j/2).
 */
export function knip(poly: P2[], a: P2, b: P2, kant: 1 | -1, marge = 0): P2[] {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const afstand = (p: P2) => (kant * kruis(a, b, p)) / l - marge;
  const uit: P2[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    const dp = afstand(p);
    const dq = afstand(q);
    if (dp >= -1e-9) uit.push(p);
    if ((dp > 1e-9 && dq < -1e-9) || (dp < -1e-9 && dq > 1e-9)) {
      const f = dp / (dp - dq);
      uit.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
    }
  }
  return zonderDubbel(uit);
}

/** Punten die (bijna) samenvallen weg; ook punten op een rechte tussen hun buren. */
export function zonderDubbel(poly: P2[]): P2[] {
  const r = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
  let pts = poly.map(([x, y]) => [r(x), r(y)] as P2).filter((p, i, a) => {
    const q = a[(i + 1) % a.length]!;
    return a.length < 2 || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6;
  });
  let verder = true;
  while (verder && pts.length > 3) {
    verder = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i + pts.length - 1) % pts.length]!;
      const p = pts[i]!;
      const b = pts[(i + 1) % pts.length]!;
      if (Math.abs(kruis(a, b, p)) < 1e-6) {
        pts = pts.filter((_, j) => j !== i);
        verder = true;
        break;
      }
    }
  }
  return pts;
}

/** Oppervlak (positief bij linksom). */
export function oppervlak(poly: P2[]): number {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    s += p[0] * q[1] - q[0] * p[1];
  }
  return s / 2;
}

/** Omvattende rechthoek. */
export function omvat(poly: P2[]): { x0: number; y0: number; x1: number; y1: number } {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

/** Spiegelen in x (x → −x) en de omloop herstellen. */
export function spiegelX(poly: P2[]): P2[] {
  return poly.map(([x, y]) => [-x + 0, y] as P2).reverse();
}

/** Draaien om de oorsprong over 180°. */
export function draai180(poly: P2[]): P2[] {
  return poly.map(([x, y]) => [-x + 0, -y + 0] as P2);
}

/**
 * GB7, N30, H19.1, SM3: is de contour een veelhoek (geen rechthoek die precies de omvattende rechthoek b × h vult)?
 * Eén functie voor de indeling van het grijsbord en het maken van paren (H5.1).
 */
export function isPolygoon(contour: { x: number; y: number }[], b: number, h: number): boolean {
  const op = (a: number, w: number) => Math.abs(a) < 1e-6 || Math.abs(a - w) < 1e-6;
  return contour.length !== 4 || !contour.every((q) => op(q.x, b) && op(q.y, h));
}

/** SM3, B6: is de veelhoek convex (alle hoeken naar dezelfde kant; punten op een rechte tellen niet)? */
export function isConvex(poly: P2[]): boolean {
  const n = poly.length;
  if (n < 3) return false;
  let teken = 0;
  for (let i = 0; i < n; i++) {
    const k = kruis(poly[i]!, poly[(i + 1) % n]!, poly[(i + 2) % n]!);
    if (Math.abs(k) < 1e-9) continue;
    const s = Math.sign(k);
    if (teken === 0) teken = s;
    else if (s !== teken) return false;
  }
  return teken !== 0;
}
