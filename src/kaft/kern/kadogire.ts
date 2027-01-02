// KaftCraft, KC:KR6: de uitslag van één hoekje kadogire. De formules zijn van de gebruiker (kadogiregenerator.html) en
// letterlijk overgenomen. Alle maten in mm.

export interface KadogireInvoer {
  /** De dikte van het boekblok. */
  t: number;
  /** Om de rug. */
  L: number;
  /** Om de kop. */
  D: number;
  /** De omslag. */
  ti: number;
  /** Het zijlipje. */
  tab: number;
  /** De speling. */
  pt: number;
}
/** KC:KR6: omslag 3, zijlipje 3, speling 0. */
export const KADOGIRE = { ti: 3, tab: 3, pt: 0 } as const;

export interface KadogireUitslag {
  T: number;
  D: number;
  L: number;
  ti: number;
  tab: number;
  ch: number;
  x0: number;
  x1: number;
  W: number;
  H: number;
  yH: number;
  y0: number;
  y1: number;
  P: [number, number][];
  vouw: [number, number, number, number][];
}

export function kadogireUitslag(s: KadogireInvoer): KadogireUitslag {
  const T = s.t + s.pt;
  const { D, L, ti } = s;
  // het lipje mag niet langer dan het kopvlak
  const tab = Math.min(s.tab, Math.max(0, D / 2 - 1), D);
  // de afschuining van de omslagen
  const ch = ti > 0 ? Math.min(ti, T / 3) : 0;
  const x0 = D;
  const x1 = D + T;
  const W = 2 * D + T;
  const yH = ti;
  const y0 = ti + D;
  const y1 = ti + D + L;
  const H = y1 + ti;
  const P: [number, number][] = [[0, y0], [x0, y0]];
  if (tab > 0) P.push([x0 - tab, y0 - tab], [x0 - tab, yH + tab]);
  P.push([x0, yH]);
  if (ti > 0) P.push([x0 + ch, 0], [x1 - ch, 0]);
  P.push([x1, yH]);
  if (tab > 0) P.push([x1 + tab, yH + tab], [x1 + tab, y0 - tab]);
  P.push([x1, y0], [W, y0], [W, y1], [x1, y1]);
  if (ti > 0) P.push([x1 - ch, H], [x0 + ch, H]);
  P.push([x0, y1], [0, y1]);
  const vouw: [number, number, number, number][] = [[x0, y0, x0, y1], [x1, y0, x1, y1], [x0, y0, x1, y0]];
  if (tab > 0) vouw.push([x0, yH, x0, y0], [x1, yH, x1, y0]);
  if (ti > 0) vouw.push([x0, yH, x1, yH], [x0, y1, x1, y1]);
  return { T, D, L, ti, tab, ch, x0, x1, W, H, yH, y0, y1, P, vouw };
}
