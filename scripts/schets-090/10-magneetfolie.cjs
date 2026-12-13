// MF1–MF3 (F7, K5): magneetfolie. De doorsnede onder het papier en op het papier (1 mm = 40 eenheden in de dikte) en de
// binnenkant van K4 met de omslag van het linnen (15) en de strook van 176,5 × 10.
const { K, lijn, rect, pad, tekst, kader, kop, maatH, maatV, arcering, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
function doorsnede(x, y, titel, opPapier) {
  u.push(kop(x, y - 10, titel), kader(x, y, 300, 250));
  const [xa, y0, y1] = [x + 100, y + 28, y + 190];
  const [f0, f1] = [y + 70, y + 150];
  u.push(rect(xa - 80, y0, 80, y1 - y0, { fill: K.karton }), tekst(xa - 40, y1 - 12, "voorwand", { anchor: "middle", fs: 10.5, fill: "#444" }));
  u.push(rect(xa + 60, y0, 80, y1 - y0, { fill: K.kartonD }), tekst(xa + 100, y1 - 12, "K4", { anchor: "middle", fs: 11, vet: true, fill: "#444" }));
  const band = (pts, kleur) => pad(`M${pts.map(([a, b]) => `${a},${b}`).join(" L")}`, { stroke: kleur, sw: 8, cap: "butt" });
  if (!opPapier) {
    u.push(rect(xa, f0, 20, f1 - f0, { fill: K.folie }), rect(xa + 40, f0, 20, f1 - f0, { fill: K.folie }));
    u.push(band([[xa + 4, y0], [xa + 4, f0 - 8], [xa + 24, f0 - 2], [xa + 24, f1 + 2], [xa + 4, f1 + 8], [xa + 4, y1]], K.papier));
    u.push(band([[xa + 56, y0], [xa + 56, f0 - 8], [xa + 36, f0 - 2], [xa + 36, f1 + 2], [xa + 56, f1 + 8], [xa + 56, y1]], "#c9b79a"));
    u.push(maatH(xa + 20, xa + 40, f1 + 34, "0,5", { onder: true }), lijn(xa + 20, f1 + 4, xa + 20, f1 + 38, { sw: 0.5, dash: "2 2" }), lijn(xa + 40, f1 + 4, xa + 40, f1 + 38, { sw: 0.5, dash: "2 2" }));
    u.push(tekst(x + 12, y + 238, "tussenlaag 0,2 + 0,2 + 0,1 = 0,5: geen melding", { fs: 11 }));
  } else {
    u.push(band([[xa + 4, y0], [xa + 4, y1]], K.papier), band([[xa + 56, y0], [xa + 56, y1]], "#c9b79a"));
    u.push(rect(xa + 8, f0, 20, f1 - f0, { fill: K.folie }), rect(xa + 32, f0, 20, f1 - f0, { fill: K.folie }));
    u.push(maatH(xa + 28, xa + 32, f1 + 34, "0,1", { onder: true }), lijn(xa + 28, f1 + 4, xa + 28, f1 + 38, { sw: 0.5, dash: "2 2" }), lijn(xa + 32, f1 + 4, xa + 32, f1 + 38, { sw: 0.5, dash: "2 2" }));
    u.push(tekst(x + 12, y + 238, "zelfklevende folie op het papier: tussenlaag 0,1", { fs: 11 }));
  }
  u.push(tekst(xa + 30, y0 - 8, "folie 0,5", { anchor: "middle", fs: 10.5, fill: K.folie }));
}
doorsnede(30, 80, "Doorsnede: onder het papier (MF1)", false);
doorsnede(350, 80, "Doorsnede: op het papier (remedie, MF2)", true);
u.push(rect(676, 92, 14, 8, { fill: K.papier, stroke: "none", sw: 0 }), tekst(696, 100, "papier van de bak 0,2", { fs: 11 }), rect(676, 110, 14, 8, { fill: "#c9b79a", stroke: "none", sw: 0 }), tekst(696, 118, "binnenvel van de kast 0,2", { fs: 11 }), rect(676, 128, 14, 8, { fill: K.folie, stroke: "none", sw: 0 }), tekst(696, 136, "magneetfolie 0,5", { fs: 11 }));
u.push(blok(676, 166, "Geen inkeping: de folie maakt de voorwand en K4 elk 0,5 dikker. De kast is daarom 2 × 0,5 dieper (MF1a): K1 = K3 = 210,5 × 119,5 (met magneet: 118,5).", 46, { fs: 11.5, fill: K.fijn }));
u.push(blok(676, 240, "Onder de omslag van het linnen is de tussenlaag 0,2 + 0,3 + 0,2 + 0,1 = 0,8: melding \"Leg de folie op het papier\". Met papier van 0,3: 0,7: melding.", 46, { fs: 11.5, fill: K.fijn }));
// ---- de binnenkant van K4, 1 mm = 2 eenheden
const [vx, vy, s] = [70, 400, 2];
u.push(kop(30, 378, "De binnenkant van K4 (210,5 × 72), met de omslag van het linnen (15)"));
u.push(rect(vx, vy, 210.5 * s, 72 * s, { fill: K.kartonD }));
// de omslag: links, rechts en langs de vrije rand (onder)
const OM = "#b8a88c";
u.push(rect(vx, vy, 15 * s, 72 * s, { fill: OM, stroke: "none", sw: 0 }), rect(vx + 195.5 * s, vy, 15 * s, 72 * s, { fill: OM, stroke: "none", sw: 0 }), rect(vx, vy + 57 * s, 210.5 * s, 15 * s, { fill: OM, stroke: "none", sw: 0 }));
u.push(arcering("om1", vx, vy + 57 * s, 210.5 * s, 15 * s, "#8f7f63", 6), arcering("om2", vx, vy, 15 * s, 57 * s, "#8f7f63", 6), arcering("om3", vx + 195.5 * s, vy, 15 * s, 57 * s, "#8f7f63", 6));
u.push(rect(vx, vy, 210.5 * s, 72 * s, {}));
u.push(rect(vx + 17 * s, vy + (72 - 27) * s, 176.5 * s, 10 * s, { fill: K.folie, stroke: K.actie, sw: 1.6 }), tekst(vx + 210.5, vy + (72 - 22) * s + 4, "magneetfolie 176,5 × 10", { anchor: "middle", fs: 11.5, vet: true, fill: "#fff" }));
u.push(tekst(vx + 210.5, vy + 30, "scharnier (naar K3)", { anchor: "middle", fs: 10.5, fill: "#444" }), tekst(vx + 210.5, vy + 72 * s + 14, "vrije rand", { anchor: "middle", fs: 10.5, fill: "#444" }));
u.push(maatH(vx, vx + 17 * s, vy + 60, "17"), maatH(vx + 17 * s, vx + 193.5 * s, vy + 60, "176,5"), maatH(vx + 193.5 * s, vx + 210.5 * s, vy + 60, "17"));
u.push(maatV(vx + 210.5 * s + 12, vy + 50 * s, vy + 72 * s, "22"), maatV(vx - 12, vy + 57 * s, vy + 72 * s, "15", { links: true }));
u.push(lijn(vx + 193.5 * s, vy + 50 * s, vx + 210.5 * s + 16, vy + 50 * s, { sw: 0.5, dash: "2 2" }));
// ---- de getallen
const T = 560;
u.push(tekst(T, 420, "Magneetdoos 200 × 110 × 70, magneetfolie", { vet: true, fs: 13 }));
const regels = ["lengte: 210,5 − 2 × (15 + 2) = 176,5", "midden: 15 + 10 ÷ 2 + 2 = 22 van de vrije rand", "in K4: van 17 tot 193,5; van 17 tot 27 van de rand", "op de voorwand (204): van 13,75 tot 190,25", "midden op 0,5 + 22 = 22,5 boven de onderkant", "stuklijst: 2 stroken magneetfolie 176,5 × 10", "0 magneten, 0 inkepingen, geen regel over veiligheid"];
regels.forEach((r, i) => u.push(tekst(T, 444 + i * 20, r, { fs: 11.8 })));
u.push(blok(T, 596, "Botsing met het plan: MF1 zegt − 2 × 10, langs de vrije rand. Daar ligt de omslag (H2.1): 0,8, dus altijd de melding van MF2. Voorstel V254: de strook buiten de omslag.", 60, { fs: 11.5, fill: K.rood }));
schrijf("magneetfolie.svg", svg(1000, 690, "Magneetfolie (MF1–MF3, F7): doorsnede onder en op het papier, de strook op K4", ["De dikte in de doorsneden is 40 keer vergroot; de hoogte niet op schaal. De strook op de voorwand ligt in de dichte stand recht tegenover de strook in K4 (MG2). Geen nieuw teken in de handleiding."], u));
