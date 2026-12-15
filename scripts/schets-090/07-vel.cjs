// HT6 (R6, PC-3 … PC-6): de vellen. Paginavoet en schaal; de lengte van een snijlijn aan de kant van het eigen deel;
// ST1a; een maat vrij van de velrand. Doos met venster, vel 1 grijsbord: F 205,5 × 125,5 en G 209,5 × 22.
const { K, lijn, rect, tekst, kader, kop, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
function vel(x, y, titel, nieuw) {
  u.push(kop(x, y - 10, titel));
  u.push(rect(x, y, 440, 300, { fill: "#fff", stroke: "#bbb" }));
  const s = 1.25;
  const [vx, vy] = [x + 30, y + 40];
  // het vel grijsbord (een deel): links de rand van het vel
  u.push(rect(vx, vy, 290 * s, 185, { fill: "#f1ede4", stroke: K.rand, sw: nieuw ? 1.2 : 0.6 }));
  // F 205,5 × 125,5 (onder) en G 209,5 × 22 (boven), met een snijlijn ertussen
  const [fw, fh, gw, gh] = [205.5 * s, 125.5 * s * 0.8, 209.5 * s, 44];
  u.push(rect(vx, vy, gw, gh, { fill: K.karton, stroke: K.actie, sw: nieuw ? 1.6 : 1 }), tekst(vx + 24, vy + gh / 2 + 5, "G", { anchor: "middle", vet: true, fs: 13 }));
  u.push(rect(vx, vy + gh, fw, fh, { fill: K.karton, stroke: K.actie, sw: nieuw ? 1.6 : 1 }), tekst(vx + fw / 2, vy + gh + fh / 2, "F", { anchor: "middle", vet: true, fs: 14 }));
  // de lengtes aan de snijlijn tussen F en G
  u.push(tekst(vx + fw / 2, vy + gh - 5, nieuw ? "209,5" : "205,5", { anchor: "middle", fs: 11.5, fill: nieuw ? K.zw : K.rood }));
  u.push(tekst(vx + fw / 2, vy + gh + 14, nieuw ? "205,5" : "209,5", { anchor: "middle", fs: 11.5, fill: nieuw ? K.zw : K.rood }));
  // een maat langs de velrand: nu op de rand, nieuw 2 mm ernaast
  u.push(tekst(nieuw ? vx + 12 : vx + 2, vy + gh + fh / 2 + 30, "125,5", { fs: 11.5, fill: nieuw ? K.zw : K.rood, draai: -90 }));
  // een stuk van een steun
  u.push(rect(vx + fw + 8, vy + gh + 10, 60, 90, { fill: K.karton, stroke: K.actie, sw: 1 }), tekst(vx + fw + 38, vy + gh + 60, nieuw ? "ST1a" : "ST1.1", { anchor: "middle", vet: true, fs: 12, fill: nieuw ? K.zw : K.rood }));
  // de voet en de schaal
  if (nieuw) u.push(tekst(x + 14, y + 288, "Doos met venster · Boxbuilder · pagina 35 van 58", { fs: 10.5, fill: K.fijn }), tekst(x + 426, y + 288, "Schaal 1:3", { fs: 11, vet: true, anchor: "end" }));
  else u.push(tekst(x + 14, y + 288, "(geen paginavoet, geen schaal)", { fs: 10.5, fill: K.rood }));
}
vel(30, 80, "Nu (0.8.8): vel 1 grijsbord", false);
vel(520, 80, "Voorstel", true);
u.push(blok(30, 410, "a. Elk vel heeft de paginavoet van de handleiding en de schaal. Doos met venster: de vellen zijn pagina 35 tot en met 58: 24 vellen (was 0 met een voet).", 135, { fs: 12 }));
u.push(blok(30, 440, "b. Aan een snijlijn tussen twee delen staat de lengte van elk deel aan de kant van dat deel: \"205,5\" bij F (205,5 × 125,5) en \"209,5\" bij G (209,5 × 22). Was andersom (PC-4).", 135, { fs: 12 }));
u.push(blok(30, 470, "c. Eén schrijfwijze: \"ST1a\" op het vel en in de zin (was \"ST1.1\" op het vel, PC-5).", 135, { fs: 12 }));
u.push(blok(30, 490, "d. Een maat ligt ten minste 2 mm van de velrand en van een andere maat; een snijlijn op de velrand is 0,5 mm dik in de actiekleur (PC-6).", 135, { fs: 12 }));
schrijf("vel.svg", svg(1000, 600, "De vellen (HT6, R6): paginavoet, schaal, lengtes aan de eigen kant, één schrijfwijze", ["Rood: wat nu fout is. De schets toont een deel van het vel; de plaats van de delen is die van de kartonindeling (ongewijzigd). Geen nieuw teken."], u));
