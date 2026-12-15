// HT3 (R3, LH-3, LH-4, PC-1): BC39 strenger. Lijnen als hindernis, 1 mm lucht tussen labels, een witte rand op een arcering,
// één code per plaat. 1 mm op papier = 10 eenheden in deze schets.
const { K, lijn, rect, tekst, kader, kop, arcering, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
const S = 10;
const label = (x, y, s, o = {}) => tekst(x, y, s, { vet: true, fs: 2.8 * S * 0.72, fill: "#333", ...o });
function paar(x, y, letter, titel, nu, nieuw, onder) {
  u.push(kop(x, y - 8, `${letter}. ${titel}`, { fs: 13 }));
  u.push(kader(x, y, 215, 130), tekst(x + 8, y + 16, "nu", { fs: 11, fill: K.fijn }));
  u.push(kader(x + 225, y, 215, 130), tekst(x + 233, y + 16, "voorstel", { fs: 11, fill: K.fijn }));
  nu(x, y);
  nieuw(x + 225, y);
  u.push(blok(x, y + 148, onder, 70, { fs: 11.5, fill: K.fijn }));
}
// a. een label op een middenlijn
const plaatA = (x, y) => rect(x + 30, y + 30, 160, 80, { fill: K.karton }) + lijn(x + 110, y + 12, x + 110, y + 124, { stroke: K.zw, sw: 1.5, dash: "16 5 3 5" });
paar(30, 78, "a", "Een lijn is een hindernis", (x, y) => u.push(plaatA(x, y), label(x + 110, y + 78, "B", { anchor: "middle" })), (x, y) => u.push(plaatA(x, y), label(x + 136, y + 78, "B", { anchor: "middle" })), "Magneetdoos met inzet 3a: \"B\" ligt op de middenlijn. Nieuw: ook randen, maatlijnen en middenlijnen zijn een hindernis.");
// b. lucht tussen twee labels
const platenB = (x, y) => rect(x + 20, y + 34, 86, 76, { fill: K.karton }) + rect(x + 106, y + 34, 90, 76, { fill: K.kartonD });
paar(520, 78, "b", "Ten minste 1 mm lucht tussen twee labels", (x, y) => u.push(platenB(x, y), label(x + 104.5, y + 78, "KL1", { anchor: "end" }), label(x + 105.6, y + 78, "KS1")), (x, y) => u.push(platenB(x, y), label(x + 96, y + 78, "KL1", { anchor: "end" }), label(x + 116, y + 78, "KS1"), lijn(x + 96, y + 92, x + 116, y + 92, { maat: true, sw: 0.8 }), tekst(x + 106, y + 106, "≥ 1", { anchor: "middle", fs: 11 })), "Doos met luikjes 27c: \"KL1\" en \"KS1\" liggen 0,11 mm van elkaar (\"KL1KS1\", LH-4). Nieuw: ten minste 1 mm.");
// c. een witte rand op een arcering
const vlakC = (x, y, id) => rect(x + 30, y + 30, 160, 80, { fill: "#dfeede" }) + arcering(id, x + 30, y + 30, 160, 80, K.lijm, 7) + rect(x + 30, y + 30, 160, 80, {});
paar(30, 318, "c", "Een witte rand op een arcering", (x, y) => u.push(vlakC(x, y, "c1"), label(x + 110, y + 78, "op A", { anchor: "middle" })), (x, y) => u.push(vlakC(x, y, "c2"), label(x + 110, y + 78, "op A", { anchor: "middle", rand: 0.8 * S })), "Een label op de arcering van de lijm krijgt een witte rand van 0,4 mm rondom (PC-1).");
// d. één code per plaat
const bak = (x, y) => rect(x + 40, y + 34, 140, 76, { fill: K.karton }) + rect(x + 52, y + 46, 116, 52, { fill: "#e6dfd0" });
const codes = (x, y) => label(x + 110, y + 44, "B", { anchor: "middle", fs: 15 }) + label(x + 110, y + 109, "B", { anchor: "middle", fs: 15 }) + label(x + 46, y + 78, "C", { anchor: "middle", fs: 15 }) + label(x + 174, y + 78, "C", { anchor: "middle", fs: 15 }) + label(x + 110, y + 78, "A", { anchor: "middle", fs: 15 });
paar(520, 318, "d", "Eén code per plaat (HS25 gaat voor)", (x, y) => u.push(bak(x, y), codes(x, y)), (x, y) => u.push(bak(x, y), codes(x, y), tekst(x + 110, y + 126, "blijft: 5 platen, 5 codes", { anchor: "middle", fs: 10.5, fill: K.fijn })), "Magneetdoos met inzet 7b: B, C, A, B, C zijn 5 platen (B voor en B achter). HS25 vraagt een code op elke plaat: dat blijft. Geen plaat heeft 2 codes (nulmeting: 0).");
u.push(blok(30, 540, "Nulmeting (stap B): in de 15 voorbeelden liggen 171 paren van labels dichter dan 1 mm bij elkaar, in 142 van de 1279 beelden. Twee regels van één label (de naam van een vel met \"op B\" eronder) tellen als één label.", 135, { fs: 12 }));
schrijf("labels.svg", svg(1000, 600, "Een label ligt vrij, strenger (HT3, R3): BC39 met lijnen als hindernis en 1 mm lucht", ["Past een label niet, dan staat het naast het deel met een korte lijn (BT12); een code vervalt niet. Geen nieuw teken."], u));
