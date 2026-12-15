// PN1–PN3 (F7, K4): pen en lus op de Magneetdoos 200 × 110 × 70. De doorsnede dicht en open (door een lus) en het
// vooraanzicht. K4 is lager (45 in plaats van 72): de lus ligt op de voorwand, onder de vrije rand van K4.
const { K, lijn, rect, pad, tekst, kader, kop, maatH, maatV, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
const BAND = "#8c5a2b";
function doorsnede(x, y, titel, open) {
  u.push(kop(x, y - 10, titel), kader(x, y, 300, 290));
  const s = 3;
  const [X0, Y0] = [x + (open ? 110 : 150), y + 262];
  const P = (z, h) => [X0 + z * s, Y0 - h * s];
  const R = (z0, h0, z1, h1, o) => rect(X0 + z0 * s, Y0 - h1 * s, (z1 - z0) * s, (h1 - h0) * s, o);
  // K1, de bodem A, de voorwand B, K3
  u.push(R(-32, -2, 2.5, 0, { fill: K.kartonD }), R(-32, 0, -2, 2, { fill: K.karton }), R(-2, 0, 0, 72, { fill: K.karton }), R(-32, 72.5, 2.5, 74.5, { fill: K.kartonD }));
  u.push(tekst(...P(-17, -8), "K1", { fs: 11, anchor: "middle", fill: "#444" }), tekst(...P(-17, 77), "K3", { fs: 11, anchor: "middle", fill: "#444" }), tekst(...P(-9, 40), "B", { fs: 12, vet: true, anchor: "middle", fill: "#444" }), tekst(...P(-17, 5.5), "A", { fs: 11, anchor: "middle", fill: "#444" }));
  // de lus: de band door de sneden op 10,5 en 20,5, de boog 4 hoog; de uiteinden op de binnenkant (15 en 8,5)
  const lus = [P(-2.6, 35.5), P(-2.6, 20.5), P(0, 20.5), P(4, 19), P(4, 12), P(0, 10.5), P(-2.6, 10.5), P(-2.6, 2)];
  u.push(pad(`M${lus.map(([a, b]) => `${a},${b}`).join(" L")}`, { stroke: BAND, sw: 2.2 }));
  if (!open) {
    u.push(R(0.5, 27.5, 2.5, 72.5, { fill: K.kartonD, stroke: K.actie, sw: 1.6 }), tekst(...P(8, 62), "K4", { fs: 12, vet: true, fill: "#444" }));
    // het lipje: 25 gelijmd op de binnenkant van K4, 12 naar het midden van de lus, om de pen
    const lip = [P(0.2, 52.5), P(0.2, 27.5), P(1.2, 19.6), P(3.6, 19.6), P(3.6, 11.4), P(0.4, 11.4), P(0.4, 19.6)];
    u.push(R(0.7, 12, 3.3, 19, { fill: K.been }), pad(`M${lip.map(([a, b]) => `${a},${b}`).join(" L")}`, { stroke: K.actie, sw: 1.8 }));
    u.push(maatV(X0 + 26 * s, Y0 - 72.5 * s, Y0 - 27.5 * s, "K4 = 45"), maatV(X0 + 26 * s, Y0 - 27.5 * s, Y0, "27,5"));
    u.push(maatV(X0 + 10 * s, Y0 - 27.5 * s, Y0 - 15.5 * s, "12", { fs: 11 }), maatV(X0 + 10 * s, Y0 - 15.5 * s, Y0, "15,5", { fs: 11 }));
    u.push(lijn(...P(4.5, 15.5), ...P(10, 15.5), { sw: 0.5, dash: "2 2" }), lijn(...P(3, 27.5), ...P(26, 27.5), { sw: 0.5, dash: "2 2" }));
    u.push(tekst(...P(-30, 46), "lijmvlak 25", { fs: 10.5, fill: K.actie }), tekst(...P(-30, 30), "uiteinde 15", { fs: 10.5, fill: BAND }), tekst(...P(-30, 13), "8,5", { fs: 10.5, fill: BAND }));
  } else {
    // open: K4 is 90° naar buiten gedraaid; het lipje hangt aan de vrije rand, met de pen
    u.push(R(0.5, 72.5, 45.5, 74.5, { fill: K.kartonD, stroke: K.actie, sw: 1.6 }), tekst(...P(24, 78), "K4 (90° open)", { fs: 11, anchor: "middle", fill: "#444" }));
    const lip = [P(20.5, 72.2), P(45.5, 72.2), P(45.5, 60.5)];
    u.push(pad(`M${lip.map(([a, b]) => `${a},${b}`).join(" L")}`, { stroke: K.actie, sw: 1.8 }), R(44, 53.5, 47, 60.5, { fill: K.been, stroke: K.actie, sw: 1.4 }));
    u.push(tekst(...P(49, 56), "pen", { fs: 10.5 }), tekst(...P(47.5, 66), "24 vrij", { fs: 10.5, fill: K.actie }), tekst(...P(7, 14), "lus, 4 hoog", { fs: 10.5, fill: BAND }));
    u.push(tekst(...P(7, 22.5), "sneden op 10,5 en 20,5", { fs: 10.5 }));
  }
}
doorsnede(30, 80, "Doorsnede, dicht", false);
doorsnede(350, 80, "Doorsnede, open (K4 opent eerst, MG16)", true);
// ---- het vooraanzicht, 1 mm = 2 eenheden
const [vx, vy, s] = [60, 430, 2];
u.push(kop(30, 410, "Vooraanzicht, dicht"));
u.push(rect(vx, vy - 5, 210.5 * s, 4, { fill: K.kartonD }), rect(vx, vy, 210.5 * s, 45 * s, { fill: K.kartonD, stroke: K.actie, sw: 1.6 }), tekst(vx + 210.5, vy + 50, "K4 210,5 × 45", { anchor: "middle", vet: true, fs: 13, fill: "#444" }));
u.push(rect(vx + 3.25 * s, vy + 45 * s, 204 * s, 27.5 * s, { fill: K.papier, op: 0.55 }), tekst(vx + 210.5, vy + 45 * s + 49, "voorwand B (204 × 72), met het papier van de bak", { anchor: "middle", fs: 11, fill: "#444" }));
u.push(rect(vx, vy + 72.5 * s, 210.5 * s, 4, { fill: K.kartonD }));
for (const c of [48.13, 162.37]) {
  const [cx, cy] = [vx + c * s, vy + (72.5 - 15.5) * s];
  u.push(rect(cx - 4 * s, vy + 45 * s, 8 * s, 12 * s, { fill: "#f3c9a8", stroke: K.actie, sw: 1.2 }));
  u.push(rect(cx - 15 * s, cy - 3.5 * s, 30 * s, 7 * s, { fill: K.been, rx: 3 }));
  u.push(rect(cx - 3 * s, cy - 5 * s, 6 * s, 10 * s, { fill: BAND, stroke: K.rand, sw: 0.8, op: 0.85 }));
}
u.push(maatV(vx - 12, vy, vy + 45 * s, "45", { links: true }), maatV(vx - 12, vy + 45 * s, vy + 72.5 * s, "27,5", { links: true }));
u.push(maatH(vx, vx + 48.13 * s, vy + 72.5 * s + 22, "48,13", { onder: true }), maatH(vx, vx + 162.37 * s, vy + 72.5 * s + 44, "162,37", { onder: true }));
// ---- de getallen
const T = 680;
u.push(tekst(T, 96, "Magneetdoos 200 × 110 × 70, pen en lus", { vet: true, fs: 13 }));
const regels = ["K4 = 72,2 − 0,5 − 27 = 44,7 → 45 (magneet: 72)", "27 = 10 + 5 + 12", "vrije rand K4: 72,5 − 45 = 27,5 boven de onderkant", "midden van de lus: 27,5 − 12 = 15,5", "sneden op 10,5 en 20,5: 10 uit elkaar, 7 lang (S5)", "lus 4 hoog; pen 30 × 7 × 3 (S1)", "lipje: 12 + 12 = 24 vrij (S4); 8 × 49", "S3 op de voorwand (204): 44,88 en 159,12", "in K4 (210,5): 48,13 en 162,37", "2 pennen, 2 lipjes, 2 lussen; 0 magneten"];
regels.forEach((r, i) => u.push(tekst(T, 120 + i * 20, r, { fs: 11.8 })));
u.push(blok(T, 336, "Botsing met het plan: K4 hangt over de hele voorwand (MG14). De lus moet onder de vrije rand van K4 liggen (S2). Voorstel V251: met pen en lus is K4 lager.", 46, { fs: 11.5, fill: K.rood }));
u.push(blok(T, 420, "Moment (PN3, S6, S10): de lus ná het buiten bekleden van de bak, het lipje ná het linnen van de kast; beide vóór het binnen bekleden. De bak ligt los in de kast.", 46, { fs: 11.5, fill: K.fijn }));
u.push(blok(T, 500, "Magneetdoos met lade (opening 0–29,5): K4 = 72,2 − 0,5 − 27 − 29,5 = 15,2 → 15,5: lager dan 30: melding \"Maak de opening lager of kies een magneet\".", 46, { fs: 11.5, fill: K.fijn }));
schrijf("pen-lus-magneetdoos.svg", svg(1000, 660, "Pen en lus op de Magneetdoos (PN1–PN3, F7): doorsnede dicht en open, vooraanzicht", ["Oranje: K4 en het lipje met de pen. Bruin: de lus (band 6) door twee sneden in de voorwand. H13 (S1–S10) geldt zonder wijziging. Geen nieuw teken in de handleiding (recept SU2a)."], u));
