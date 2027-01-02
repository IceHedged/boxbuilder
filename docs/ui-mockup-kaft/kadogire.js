/* Kadogire: de uitslag van één hoekje. Gelijk aan geometry() van kadogiregenerator.html (Atelier Zadoks / Generators).
   t dikte boekblok, L om de rug, D om de kop, ti omslag, tab zijlipje, pt speling. Alle maten in mm. */
const KADOGIRE = {
  STD: { ti: 3, tab: 3, pt: 0 },
  uitslag(s) {
    const T = s.t + s.pt, D = s.D, L = s.L, ti = s.ti;
    const tab = Math.min(s.tab, Math.max(0, D / 2 - 1), D);  // lipje mag niet langer dan het kopvlak
    const ch = ti > 0 ? Math.min(ti, T / 3) : 0;               // afschuining van de omslagen
    const x0 = D, x1 = D + T, W = 2 * D + T, yH = ti, y0 = ti + D, y1 = ti + D + L, H = y1 + ti, P = [];
    P.push([0, y0], [x0, y0]);
    if (tab > 0) P.push([x0 - tab, y0 - tab], [x0 - tab, yH + tab]);
    P.push([x0, yH]);
    if (ti > 0) P.push([x0 + ch, 0], [x1 - ch, 0]);
    P.push([x1, yH]);
    if (tab > 0) P.push([x1 + tab, yH + tab], [x1 + tab, y0 - tab]);
    P.push([x1, y0], [W, y0], [W, y1], [x1, y1]);
    if (ti > 0) P.push([x1 - ch, H], [x0 + ch, H]);
    P.push([x0, y1], [0, y1]);
    const vouw = [[x0, y0, x0, y1], [x1, y0, x1, y1], [x0, y0, x1, y0]];
    if (tab > 0) vouw.push([x0, yH, x0, y0], [x1, yH, x1, y0]);
    if (ti > 0) vouw.push([x0, yH, x1, yH], [x0, y1, x1, y1]);
    return { T, D, L, ti, tab, ch, x0, x1, W, H, yH, y0, y1, P, vouw };
  },
};
