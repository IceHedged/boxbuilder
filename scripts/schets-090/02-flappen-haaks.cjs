// HT8 (F-1, J-4): "Vouw de flappen haaks naar buiten" las als "glad trekken". Voorstel (V243): het vouwsymbool van VT1
// met een kwartboog per vouwlijn; de rechte pijlen en het symbool "aandrukken" vervallen.
const { K, lijn, poly, tekst, kader, kop, iso, doos, vouwlijn, vouwpijl, pijlLangs, pad, blok, svg, schrijf } = require("../schets-090.cjs");
const u = [];
const PAPIER = "#eadfc4";
function beeld(x, y, titel, nieuw) {
  u.push(kop(x, y - 10, titel), kader(x, y, 440, 330, "20d"));
  const p = iso(x + 215, y + 185, 3.6);
  // AS1 25 × 56 staat rechtop (lengte langs x, hoogte 25, dikte 2); het papier ligt eromheen
  const flap = (z0, z1, y0, y1, o) => poly([p(-28, y0, z0), p(28, y0, z0), p(28, y1, z1), p(-28, y1, z1)], o);
  // de flappen vóór het vouwen: zij hangen in het vlak van de plaat, onder de onderrand
  u.push(flap(-1, -1, 0, -8, { fill: PAPIER, stroke: K.fijn, sw: 0.8, dash: "4 3", op: 0.25 }));
  u.push(flap(-1, -9, 0, 0, { fill: PAPIER, stroke: K.actie, sw: 2 }));
  u.push(doos(p, [-28, 0, -1], [28, 25, 1], { boven: PAPIER, voor: PAPIER, rechts: "#d8ccb0" }));
  u.push(flap(1, 9, 0, 0, { fill: PAPIER, stroke: K.actie, sw: 2 }));
  u.push(flap(1, 1, 0, -8, { fill: "none", stroke: K.fijn, sw: 1, dash: "4 3" }));
  const [ax, ay] = p(0, 14, 1);
  u.push(tekst(ax, ay, "AS1", { anchor: "middle", vet: true, fs: 13, fill: "#444" }));
  if (!nieuw) {
    // nu: zes rechte pijlen naar buiten en het symbool "aandrukken"
    for (const x0 of [-18, 0, 18]) {
      u.push(pijlLangs([p(x0, 0, 2), p(x0, 0, 12)], { sw: 2.2 }));
      u.push(pijlLangs([p(x0, 0, -2), p(x0, 0, -12)], { sw: 2.2 }));
    }
    const [sx, sy] = [x + 395, y + 26];
    for (const dy of [0, 9]) u.push(pad(`M${sx - 16},${sy + dy} l6,0 l3,-4 l4,8 l4,-8 l3,4 l8,0`, { stroke: K.zw, sw: 1.4 }), pad(`M${sx + 12},${sy + dy} l-5,-3 l0,6 Z`, { fill: K.zw, stroke: K.zw, sw: 0.5 }));
    u.push(tekst(x + 20, y + 312, "6 rechte pijlen, symbool aandrukken; de vouw is niet getekend", { fs: 11.5, fill: K.fijn }));
  } else {
    // voorstel: de vouwlijn langs de onderrand van de plaat en een kwartboog (90°) per vouwlijn
    u.push(vouwlijn(p(-31, 0, 1), p(31, 0, 1), "A", { sw: 1.8 }), vouwlijn(p(-31, 0, -1), p(31, 0, -1), "A", { sw: 1.8 }));
    u.push(vouwpijl(p, "x", [-33, 0, 1], 8, -84, -6), vouwpijl(p, "x", [33, 0, -1], 8, -96, -174));
    // de maat van de flap
    const [a, b] = [p(28, 0, 1), p(28, 0, 9)];
    u.push(lijn(a[0] + 12, a[1] + 7, b[0] + 12, b[1] + 7, { maat: true, sw: 0.8 }), tekst(b[0] + 22, (a[1] + b[1]) / 2 + 16, "8", { fs: 13 }));
    u.push(tekst(x + 20, y + 312, "2 vouwlijnen, elk met een kwartboog (90°); de maat 8 blijft", { fs: 11.5, fill: K.fijn }));
  }
}
beeld(30, 80, "Nu (0.8.8)", false);
beeld(520, 80, "Voorstel", true);
u.push(blok(30, 440, "Houd de aanslag rechtop. Vouw de flappen van 8 mm haaks naar buiten.", 120, { fs: 13 }));
u.push(blok(30, 470, "Doos met luikjes met magneet 20d: AS1 is 25 × 56. De flappen hangen eerst in het vlak van de plaat (gestreept) en komen 90° naar buiten.", 130, { fs: 11.5, fill: K.fijn }));
u.push(blok(30, 500, "In de 15 voorbeelden zijn er 37 beelden met flappen haaks (schot, steun, aanslag, magneetsteun, flappen plat): elk heeft nu 0 boogpijlen.", 130, { fs: 11.5, fill: K.fijn }));
schrijf("flappen-haaks.svg", svg(1000, 600, "Flappen haaks (HT8, F-1, J-4): het vouwsymbool met een kwartboog. Wacht op akkoord (W17)", ["De blinde lezer las de rechte pijlen en het symbool aandrukken als \"glad trekken\" (0.8.6: J-4; 0.8.8: F-1). Het vouwsymbool van VT1 toont de vouwlijn en de hoek van 90°."], u));
