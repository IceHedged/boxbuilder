// HT7 (R7, PC-7): de silhouetten in de kolom NODIG op schaal en compleet. 1 mm op papier = 4 eenheden.
// Sieradendoos met ladevanger, stap 4: A 260 × 160, B 264 × 112, C 160 × 112 (2×), WB1 264 × 70,5.
const { K, lijn, rect, tekst, kop, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
const S = 4;
function kolom(x, y, titel, platen, balk) {
  u.push(kop(x, y - 10, titel));
  u.push(rect(x, y, 58 * S, 420, { fill: "#f6f4ef", stroke: "none", sw: 0 }));
  u.push(tekst(x + 10, y + 22, "NODIG", { vet: true, fs: 13 }), tekst(x + 10, y + 46, "Karton", { vet: true, fs: 12, fill: "#555" }));
  let yy = y + 66;
  for (const [naam, b, h, fout] of platen) {
    u.push(tekst(x + 10, yy, naam, { fs: 11.5 }));
    yy += 8;
    if (b) {
      u.push(rect(x + 14, yy, b * S, h * S, { fill: K.karton, stroke: fout ? K.rood : "#999", sw: fout ? 1.6 : 0.8 }));
      if (fout) u.push(tekst(x + 18 + b * S, yy + (h * S) / 2 + 4, fout, { fs: 10.5, fill: K.rood }));
      yy += h * S + 18;
    } else {
      u.push(tekst(x + 14, yy + 8, "(geen silhouet)", { fs: 10.5, fill: K.rood }));
      yy += 26;
    }
  }
  u.push(lijn(x + 14, yy + 2, x + 14 + 10 * S, yy + 2, { sw: 1 }), lijn(x + 14, yy - 2, x + 14, yy + 6, { sw: 1 }), lijn(x + 14 + 10 * S, yy - 2, x + 14 + 10 * S, yy + 6, { sw: 1 }), tekst(x + 22 + 10 * S, yy + 6, balk, { fs: 11, fill: "#555" }));
}
kolom(30, 80, "Nu (0.8.8): 1:5, hoogte afgekapt", [["A Bodem 1× 260 × 160", 52, 14, ""], ["B Lange wand 1× 264 × 112", 0, 0], ["C Korte wand 2× 160 × 112", 32, 14, ""], ["WB1 Strook 1× 264 × 70,5", 0, 0]], "50 mm · 1:5");
u.push(tekst(30 + 14 + 52 * S + 6, 80 + 104, "52 × 14", { fs: 10.5, fill: K.rood }), tekst(30 + 14 + 32 * S + 6, 80 + 222, "32 × 14", { fs: 10.5, fill: K.rood }));
kolom(330, 80, "Voorstel: één schaal, 1:10", [["A Bodem 1× 260 × 160", 26, 16], ["B Lange wand 1× 264 × 112", 26.4, 11.2], ["C Korte wand 2× 160 × 112", 16, 11.2], ["WB1 Strook 1× 264 × 70,5", 26.4, 7.05]], "100 mm · 1:10");
const T = 600;
u.push(tekst(T, 100, "De schaal van de kolom", { vet: true, fs: 13 }));
u.push(blok(T, 124, "De grootste schaal uit 1:5, 1:10 en 1:20 waarbij de langste plaat ten hoogste 52 mm lang is. Elke plaat heeft een silhouet, op de ware verhouding.", 54, { fs: 12 }));
u.push(tekst(T, 196, "Sieradendoos met ladevanger, stap 4", { vet: true, fs: 12.5 }));
u.push(tekst(T, 218, "1:5: B is 264 ÷ 5 = 52,8 mm: te lang", { fs: 12 }));
u.push(tekst(T, 238, "1:10: A 26 × 16 mm", { fs: 12 }));
u.push(tekst(T, 258, "1:10: B 26,4 × 11,2 mm", { fs: 12 }));
u.push(tekst(T, 278, "1:10: C 16 × 11,2 mm", { fs: 12 }));
u.push(tekst(T, 298, "1:10: WB1 26,4 × 7,05 mm", { fs: 12 }));
u.push(tekst(T, 318, "4 silhouetten (was 2)", { fs: 12 }));
u.push(tekst(T, 356, "Doos met venster, stap 11 (blijft 1:5)", { vet: true, fs: 12.5 }));
u.push(tekst(T, 378, "KL1 96 × 115 → 19,2 × 23 mm", { fs: 12 }));
u.push(tekst(T, 398, "KS1 93,5 × 56,5 → 18,7 × 11,3 mm", { fs: 12 }));
u.push(blok(T, 436, "Nu: de hoogte van een silhouet is afgekapt op 14 mm (A: 52 × 14 in plaats van 52 × 32) en een plaat langer dan 260 heeft geen silhouet (PC-7). De schaalbalk is altijd 10 mm op het papier: 50, 100 of 200 mm.", 54, { fs: 11.5, fill: K.fijn }));
schrijf("nodig-silhouet.svg", svg(1000, 600, "De kolom NODIG (HT7, R7): de silhouetten op schaal en compleet", ["Rood: wat nu fout is. De kolom is 58 mm breed (LY2). Geen nieuw teken."], u));
