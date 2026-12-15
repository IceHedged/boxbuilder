// HT1 (R1, HS27b, J-7): het gat onder een vel dat nog niet is ingesneden. De plaat als één vlak; het gat verschijnt in "insnijden".
const { K, lijn, poly, tekst, kader, kop, iso, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
const PAPIER = "#eadfc4";
// KL1 96 × 115 met een venster 56 × 75 (het dek − 20 rondom); het vel P10 126 × 145 (15 omslag rondom)
function beeld(x, y, titel, letter, soort, onder) {
  u.push(kop(x, y - 10, titel), kader(x, y, 300, 290, letter));
  const p = iso(x + 150, y + 78, 1.15);
  const vlak = (x0, z0, x1, z1, o) => poly([p(x0, 0, z0), p(x1, 0, z0), p(x1, 0, z1), p(x0, 0, z1)], o);
  if (soort === "f") {
    // 11f: omgedraaid; de plaat ligt boven, het papier is te zien in het gat; snijlijnen van hoek naar hoek
    u.push(vlak(-15, -15, 111, 130, { fill: PAPIER, stroke: K.fijn, sw: 0.8 }));
    u.push(vlak(0, 0, 96, 115, { fill: K.karton, stroke: K.rand, sw: 1.2 }));
    u.push(vlak(20, 20, 76, 95, { fill: PAPIER, stroke: K.actie, sw: 2 }));
    const hoek = [[20, 20], [76, 20], [76, 95], [20, 95]];
    const m = [48, 57.5];
    for (const [hx, hz] of hoek) {
      const d = Math.hypot(m[0] - hx, m[1] - hz);
      const [ex, ez] = [hx + ((m[0] - hx) * 24) / d, hz + ((m[1] - hz) * 24) / d];
      const [a, b] = [p(hx, 0, hz), p(ex, 0, ez)];
      u.push(lijn(a[0], a[1], b[0], b[1], { stroke: K.actie, sw: 1.6, dash: "5 3" }));
    }
    const [a, b] = [p(20, 0, 57.5), p(37, 0, 57.5)];
    u.push(lijn(a[0], a[1], b[0], b[1], { maat: true, sw: 0.8 }), tekst((a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 - 6, "17", { fs: 12 }));
    const [kx, ky] = p(88, 0, 104);
    u.push(tekst(kx, ky, "KL1", { anchor: "middle", vet: true, fs: 12, fill: "#444" }));
  } else {
    // 11c, 11d: het vel ligt op de plaat (tussen de kijker en de plaat); de plaat is doorzichtig getekend
    u.push(vlak(-15, -15, 111, 130, { fill: PAPIER, stroke: K.fijn, sw: 0.9, dash: "5 3", op: 0.45 }));
    u.push(vlak(0, 0, 96, 115, { fill: K.karton, stroke: K.fijn, sw: 0.9, dash: "5 3", op: 0.75 }));
    if (soort === "nu") u.push(vlak(20, 20, 76, 95, { fill: "#fbf8f1", stroke: "none", sw: 0 }));
    const [kx, ky] = p(48, 0, soort === "nu" ? 106 : 57.5);
    u.push(tekst(kx, ky + 4, "KL1", { anchor: "middle", vet: true, fs: 12, fill: "#444" }));
    const [vx, vy] = p(104, 0, -6);
    u.push(tekst(vx + 8, vy - 4, "P10", { vet: true, fs: 12, fill: "#444" }));
  }
  u.push(blok(x + 4, y + 310, onder, 46, { fs: 11.5, fill: K.fijn }));
}
beeld(30, 80, "Nu (0.8.8): 11c, 11d", "11c", "nu", "De randen van het gat zijn weg (HS27b), maar het gat is nog te zien als een lichter vlak: het leest als al ingesneden (J-7).");
beeld(350, 80, "Voorstel: 11c, 11d", "11c", "nieuw", "Het vel ligt tussen de kijker en de plaat: de plaat is 1 vlak van 96 × 115, zonder gat en zonder lichter deel.");
beeld(670, 80, "11f, insnijden (blijft)", "11f", "f", "Omgedraaid: de plaat ligt boven. Hier verschijnt het gat van 56 × 75: de snijlijnen van hoek naar hoek en de flap van 17.");
schrijf("gat-onder-vel.svg", svg(1000, 520, "Het gat onder een vel (HT1, R1): de plaat als één vlak tot het vel is ingesneden", ["Doos met venster, stap 11: de klep KL1 is 96 × 115 met een venster van 56 × 75; de plaat is 8 stukken met één code. Het vel P10 is 126 × 145.", "In 11a ligt de plaat naast het vel: daar blijft het gat te zien (het is er echt). Geen nieuw teken."], u));
