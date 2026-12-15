// HT2 (R2, LH-1, LH-2, K-2): het label "magneet" in een proefbeeld; de stip in de loep ten minste 3 mm met het label "stip".
const { K, lijn, rect, poly, tekst, cirkel, kader, kop, iso, doos, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
function proef(x, y, titel, nieuw) {
  u.push(kop(x, y - 10, titel), kader(x, y, 300, 230, "2g"));
  const p = iso(x + 150, y + 120, 0.95);
  // B ligt plat; LA1 ligt erop, doorzichtig; de magneet in de inkeping is te zien
  u.push(doos(p, [-110, 0, -40], [110, 4, 40], {}));
  u.push(doos(p, [60, 4, -8], [72, 5, 4], { boven: K.magneet, voor: K.magneet, rechts: K.magneet }));
  u.push(doos(p, [-100, 4, -18], [100, 8, 18], { boven: K.licht, voor: K.licht, rechts: K.licht, op: 0.45, stroke: K.actie, sw: 2 }));
  const [bx, by] = p(-80, 4, 34);
  u.push(tekst(bx, by, "B", { vet: true, fs: 12, fill: "#444" }));
  const [lx, ly] = p(-40, 8, 0);
  u.push(tekst(lx, ly, "LA1", { vet: true, fs: 12, fill: "#444" }));
  // het symbool controleer rechtsboven
  u.push(cirkel(x + 275, y + 24, 11, { stroke: K.zw, sw: 1.4 }), poly([[x + 269, y + 24], [x + 273, y + 29], [x + 282, y + 18]], { open: true, stroke: K.zw, sw: 2.2 }));
  if (nieuw) {
    const [mx, my] = p(66, 8, -2);
    u.push(lijn(mx, my, mx + 26, my - 44, { stroke: K.zw, sw: 0.8 }), tekst(mx + 28, my - 48, "magneet", { fs: 12.5, vet: true }));
  }
}
proef(30, 80, "Nu (0.8.8): proefbeeld", false);
proef(350, 80, "Voorstel: label \"magneet\"", true);
u.push(blok(30, 330, "Leg LA1 op B, inkeping op inkeping, en controleer of de magneten aantrekken.", 90, { fs: 13 }));
u.push(blok(30, 352, "De lezer zag \"een donker blokje\" (LH-1). Voorstel: per paar één label \"magneet\" met een korte lijn. Magneetdoos met inzet 3g: 2 paren, 2 labels.", 100, { fs: 11.5, fill: K.fijn }));
// de loep: de stip op de magneet; 1 mm op papier = 8 eenheden
function loep(x, y, titel, stip, label) {
  const S = 8;
  u.push(kop(x - 62, y - 82, titel));
  u.push(cirkel(x, y, 66, { fill: "#fff", stroke: K.zw, sw: 2 }));
  // de magneet 10 × 10 op schaal 0,25 in een loep 3 : 1 = 7,5 mm
  const m = 7.5 * S;
  u.push(rect(x - m / 2, y - m / 2, m, m, { fill: K.magneet, stroke: K.actie, sw: 2 }));
  u.push(cirkel(x, y, (stip * S) / 2, { fill: "#111", stroke: "#fff", sw: 1 }));
  u.push(rect(x + 30, y + 50, 44, 20, { fill: "#fff", stroke: K.zw, rx: 5 }), tekst(x + 52, y + 65, "3:1", { anchor: "middle", vet: true, fs: 12 }));
  if (label) u.push(lijn(x + (stip * S) / 2 - 1, y - 4, x + 44, y - 40, { stroke: K.zw, sw: 0.8 }), tekst(x + 46, y - 44, "stip", { fs: 12.5, vet: true, rand: 3 }));
  u.push(tekst(x, y + 92, `stip ${String(stip).replace(".", ",")} mm op papier`, { anchor: "middle", fs: 12 }));
}
loep(770, 170, "Nu: 2c, de stip", 2.25, false);
loep(770, 400, "Voorstel: 3 mm, label \"stip\"", 3, true);
u.push(blok(30, 420, "De stip is Ø 3. In de loep: schaal × vergroting × 3.", 80, { fs: 12.5, vet: true }));
u.push(tekst(30, 444, "Sieradendoos met ladevanger 2c: 3 × 0,25 × 3 = 2,25 → 3 mm", { fs: 12 }));
u.push(tekst(30, 464, "Magneetdoos met inzet 3c: 3 × 0,22 × 4 = 2,64 → 3 mm", { fs: 12 }));
u.push(tekst(30, 484, "Theedoos met magneten 16c: 3 × 0,4 × 2 = 2,4 → 3 mm", { fs: 12 }));
u.push(tekst(30, 504, "Doos met luikjes met magneet 11c: 3 × 0,5 × 2 = 3,0 mm (blijft)", { fs: 12 }));
u.push(blok(30, 534, "De stip wordt ten minste 3 mm getekend (was 2, HS24); de vergroting van de loep verandert niet.", 80, { fs: 11.5, fill: K.fijn }));
schrijf("magneet-stip.svg", svg(1000, 620, "De magneet in een proefbeeld en de stip in de loep (HT2, R2). Nieuwe labels: wacht op akkoord (W17)", ["De labels \"magneet\" en \"stip\" zijn tekst met een korte lijn, zoals de naam van een deel (BT12). Geen nieuw symbool."], u));
