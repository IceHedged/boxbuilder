// Plan 0.7.1, W0: de vier tekeningen van de referentie-HTML (object P) als patroonbestanden van maat 99.
// Eén keer gedraaid; schrijft tests/gedeeld/wikkel/data/<naam>-99.json.
import { writeFileSync } from "node:fs";
const D1 = 10.7, D2 = 5.6, R1 = [10, 36, 64, 89];
const P = {
  yotsume: { row2: [], extra: [] },
  asanoha: { row2: [23, 50, 77], extra: [[[10, D1], [23, D2], [36, D1]], [[36, D1], [50, D2], [64, D1]], [[64, D1], [77, D2], [89, D1]]] },
  kikko: { row2: [5, 15, 31, 41, 59, 69, 84, 94], extra: R1.flatMap((x) => [[[x, D1], [x - 5, D2]], [[x, D1], [x + 5, D2]]]) },
  koki: { row2: [5, 94], extra: [[[0, D2], [5, D2], [10, D1]], [[89, D1], [94, D2], [99, D2]]] },
};
for (const [naam, p] of Object.entries(P)) {
  const holes = {};
  const nr = new Map();
  const maak = (x, y) => { const k = `${x}|${y}`; if (!nr.has(k)) { nr.set(k, nr.size + 1); holes[nr.get(k)] = [x, y]; } return nr.get(k); };
  const lines = [], wraps = [];
  const r1 = R1.map((x) => maak(x, D1));
  const r2 = p.row2.map((x) => maak(x, D2));
  for (let i = 0; i + 1 < r1.length; i++) lines.push([r1[i], r1[i + 1]]);
  for (const seg of p.extra) {
    // een rand-eind (x = 0 of 99) is een omslag om de kop of staart; de rest zijn lijnen tussen gaten
    for (let i = 0; i + 1 < seg.length; i++) {
      const [a, b] = [seg[i], seg[i + 1]];
      const rand = (q) => q[0] === 0 ? "head" : q[0] === 99 ? "tail" : null;
      if (rand(a) || rand(b)) { const [h, e] = rand(a) ? [b, a] : [a, b]; wraps.push({ hole: maak(h[0], h[1]), kind: rand(e) }); }
      else lines.push([maak(a[0], a[1]), maak(b[0], b[1])]);
    }
  }
  for (const h of [...r1, ...r2]) wraps.push({ hole: h, kind: "spine" });
  wraps.push({ hole: r1[0], kind: "head" }, { hole: r1[r1.length - 1], kind: "tail" });
  const uit = { name: `${naam}-99`, title: `Wikkel ${naam} 99`, designer: "own design", status: "draft", spine: 99, grid: 0.1, block: 5, holes, lines, knot: r1[0], tie: [r1[0], r1[1]], wraps, studio: { grid: 0.1, depth: 11, zoom: null, reference: null, drill: 1.5 } };
  writeFileSync(`tests/gedeeld/wikkel/data/${naam}-99.json`, JSON.stringify(uit, null, 1) + "\n");
}
console.log("ok");
