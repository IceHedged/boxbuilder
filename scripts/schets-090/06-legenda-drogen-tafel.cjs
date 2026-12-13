// HT4 (het staal vouwkarton), HT5 (de tijd naast het symbool drogen), HT7b (de zin over de tafel). 1 mm op papier = 12 eenheden.
const { K, lijn, rect, pad, poly, tekst, cirkel, kader, kop, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
// ---- HT4: het staal vouwkarton
u.push(kop(30, 70, "HT4: het staal vouwkarton in de legenda"));
function staal(x, y, kleur, tekstje, streepjes) {
  u.push(poly([[x + 60, y], [x + 120, y + 34], [x + 60, y + 68], [x, y + 34]], { fill: kleur }));
  if (streepjes) for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const [a, b] = [10 + c * 9 + (r % 2 ? 4.5 : 0), 8 + r * 7];
    const px = x + 60 + (a - b) * 0.866, py = y + 4 + (a + b) * 0.5;
    if (Math.abs(px - (x + 60)) / 60 + Math.abs(py - (y + 34)) / 34 < 0.86) u.push(lijn(px - 3, py - 1.7, px + 3, py + 1.7, { stroke: "#8a7f66", sw: 1 }));
  }
  u.push(blok(x - 6, y + 90, tekstje, 26, { fs: 11.5 }));
}
staal(40, 90, K.karton, "Grijsbord (karton)");
staal(190, 90, K.papier, "Papier: de kleur van je papier");
staal(340, 90, K.linnen, "Linnen: met weefsel");
staal(490, 90, "#f6f1e2", "Vouwkarton (de inzet): met streepjes; niet bekleed", true);
u.push(rect(476, 80, 190, 140, { stroke: K.actie, sw: 1.5, dash: "5 4", rx: 6 }));
u.push(blok(690, 100, "Het staal bestaat sinds 0.8.8 (HS21). De lezer vond het niet (LH-5). Nieuw: de tekst noemt de streepjes, en BC35 controleert dat het staal het patroon van de beelden heeft.", 42, { fs: 11.5, fill: K.fijn }));
// ---- HT5: de tijd naast het symbool drogen
u.push(kop(30, 270, "HT5: de tijd naast het symbool drogen"));
function drogen(x, y, s, naast) {
  const X = (f) => x + f * s, Y = (f) => y + f * s;
  u.push(rect(x, y, s, s, { stroke: "#ddd", sw: 0.8, dash: "3 3" }));
  u.push(cirkel(X(0.3), Y(0.32), s * 0.24, { stroke: K.zw, sw: 2 }), pad(`M${X(0.3)},${Y(0.32) - s * 0.17} L${X(0.3)},${Y(0.32)} L${X(0.3) + s * 0.13},${Y(0.32)}`, { stroke: K.zw, sw: 2 }));
  u.push(poly([[X(0.58), Y(0.55)], [X(0.92), Y(0.55)], [X(1), Y(0.72)], [X(0.5), Y(0.72)]], { fill: K.zw, stroke: K.zw, sw: 0.5 }));
  const fs = (2.8 / 6) * s;
  if (naast) u.push(tekst(X(1) + s / 6, Y(0.5) + fs * 0.36, "10 min", { fs }));
  else u.push(tekst(X(0.5), Y(1.02), "10 min", { fs, anchor: "middle" }));
}
u.push(tekst(40, 296, "nu", { fs: 11, fill: K.fijn }), tekst(300, 296, "voorstel", { fs: 11, fill: K.fijn }));
drogen(60, 306, 72, false);
drogen(320, 306, 72, true);
u.push(lijn(320, 392, 392, 392, { maat: true, sw: 0.8 }), tekst(356, 406, "6", { anchor: "middle", fs: 11 }), lijn(392, 392, 404, 392, { maat: true, sw: 0.8 }), tekst(398, 406, "1", { anchor: "middle", fs: 11 }));
u.push(blok(560, 300, "Het symbool is 6 mm. Het gewicht ligt van 3,3 tot 4,3 mm. Nu staat de tekst (2,8 mm hoog, de basislijn op 6,1 mm) eronder: zij begint op 4,1 mm en ligt 0,2 mm over het gewicht (PC-2).", 58, { fs: 11.5, fill: K.fijn }));
u.push(blok(560, 376, "Nieuw: de tekst begint 6 + 1 = 7 mm van de linkerkant van het symbool, met het midden op het midden van het symbool. Overlap 0. Het vak voor BC39 is het symbool met de tekst.", 58, { fs: 11.5, fill: K.fijn }));
// ---- HT7b: de zin over de tafel
u.push(kop(30, 456, "HT7: de zin over de tafel onder de symbolen"));
u.push(tekst(40, 482, "nu", { fs: 11, fill: K.fijn }), blok(110, 482, "De tafel; de kubus linksonder toont waar voor (V) en boven (B) is. L en R achter een code: links en rechts, van voren gezien.", 110, { fs: 12 }));
u.push(tekst(40, 522, "voorstel", { fs: 11, fill: K.fijn }), poly([[110, 520], [128, 510], [146, 520], [128, 530]], { fill: K.tafel, stroke: "#d8d4cc", sw: 1 }), blok(156, 522, "Grijs vlak: de tafel. De kubus linksonder toont waar voor (V) en boven (B) is. L en R achter een code: links en rechts, van voren gezien.", 108, { fs: 12 }));
schrijf("legenda-drogen-tafel.svg", svg(1000, 600, "De legenda (HT4, HT5, HT7): het staal vouwkarton, de tijd bij drogen, de zin over de tafel", ["Geen nieuw teken. De teksten krijgen nieuwe sleutels in nl.json en en.json (SP4); de 19 oude kaarten houden hun legenda (G22)."], u));
