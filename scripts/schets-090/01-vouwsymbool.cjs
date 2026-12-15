// VT1 (W17): het vouwsymbool. De vouwlijn als streep-punt in de actiekleur en een boogpijl om de lijn, in de richting van
// de vouw. "Naar je toe": de boog ligt boven het vel. "Van je af": de boog gaat onder het vel door (daar gestreept).
const { K, rect, lijn, poly, tekst, kader, kop, iso, doos, vouwlijn, vouwpijl, blok, svg, schrijf, VOUW } = require("../schets-090.cjs");

const u = [];

// ---- links: het teken, groot, in beide richtingen
/** Een flap om de vouwlijn (de x-as door z = 0), `hoek` graden boven (of onder) het vlak; zonder lijn op de vouw. */
const flap = (p, x0, x1, b, hoek, y0 = 0) => {
  const a = (hoek * Math.PI) / 180;
  const [z, y] = [Math.cos(a) * b, y0 + Math.sin(a) * b];
  return [p(x0, y0, 0), p(x0, y, z), p(x1, y, z), p(x1, y0, 0)];
};
function teken(x, y, titel, richting, variant = "A") {
  u.push(kader(x, y, 190, 190), tekst(x + 95, y + 208, titel, { anchor: "middle", vet: true }));
  const p = iso(x + (richting === "toe" ? 104 : 88), y + (richting === "toe" ? 104 : 70), richting === "toe" ? 1.45 : 1.3);
  const vast = [p(-36, 0, -34), p(36, 0, -34), p(36, 0, 0), p(-36, 0, 0)];
  if (richting === "toe") {
    // de flap komt omhoog, naar de lezer toe, en gaat plat om: de boog is een halve cirkel boven het vel
    u.push(poly(vast, { fill: K.vouw, stroke: K.rand, sw: 1 }));
    u.push(poly(flap(p, -26, 26, 30, 0), { fill: K.vouw, stroke: K.fijn, sw: 0.8, dash: "4 3", op: 0.3, open: true }));
    u.push(poly(flap(p, -26, 26, 30, 100), { fill: "#f4ead2", stroke: K.actie, sw: 2.2, open: true }));
    u.push(vouwlijn(p(-33, 0, 0), p(33, 0, 0), variant, { sw: 1.8 }));
    u.push(vouwpijl(p, "x", [38, 0, 0], 20, 4, 172));
  } else {
    // de flap gaat omlaag, van de lezer af, om de rand van een plaat: de boog begint boven het vel en eindigt eronder
    u.push(doos(p, [-36, -24, -34], [36, -0.5, 0], { boven: K.karton }));
    u.push(poly(vast, { fill: K.vouw, stroke: K.rand, sw: 1 }));
    u.push(poly(flap(p, -26, 26, 22, 0), { fill: K.vouw, stroke: K.fijn, sw: 0.8, dash: "4 3", op: 0.3, open: true }));
    u.push(poly(flap(p, -26, 26, 22, -78), { fill: "#eadfc4", stroke: K.actie, sw: 2.2, open: true }));
    u.push(vouwlijn(p(-33, 0, 0), p(33, 0, 0), variant, { sw: 1.8 }));
    u.push(vouwpijl(p, "x", [38, 0, 0], 20, 40, -86));
  }
}
u.push(kop(30, 62, "Het teken (4 keer vergroot)"));
teken(30, 74, "Vouw naar je toe", "toe");
teken(240, 74, "Vouw van je af", "af");
u.push(blok(30, 304, "Naar je toe: de flap komt omhoog; de boog ligt boven het vel.", 62, { fs: 11.5, fill: K.fijn }));
u.push(blok(30, 326, "Van je af: de flap gaat om de rand omlaag; de boog begint boven het vel en eindigt eronder.", 62, { fs: 11.5, fill: K.fijn }));
u.push(blok(30, 366, "Voorstel bij HT8: de boog toont de echte hoek. Een halve cirkel voor 180° (plat om en aanwrijven), een kwart voor 90° (haaks). Zie de schets flappen-haaks.", 62, { fs: 11.5, fill: K.fijn }));

// ---- midden: in een beeld
{
  const x = 470, y = 60;
  u.push(kop(x, 62, "In een beeld"));
  // 6d: twee lippen van de uitsnede haaks om (naar je toe)
  u.push(kader(x, y + 14, 250, 170, "6d"));
  const p = iso(x + 125, y + 86, 1.05);
  u.push(poly([p(-70, 0, -48), p(70, 0, -48), p(70, 0, 48), p(-70, 0, 48)], { fill: "#f6f1e4", stroke: K.rand, sw: 1 }));
  // de uitsnede (het gat) en de twee lippen rechtop
  u.push(poly([p(-40, 0, -9), p(40, 0, -9), p(40, 0, 9), p(-40, 0, 9)], { fill: K.tafel, stroke: K.rand, sw: 0.8 }));
  for (const z of [-9, 9]) {
    u.push(poly([p(-40, 0, z), p(-40, 16, z), p(40, 16, z), p(40, 0, z)], { fill: "#e3dcc9", stroke: K.actie, sw: 2, open: true }));
    u.push(vouwlijn(p(-47, 0, z), p(47, 0, z), "A", { sw: 1.4 }));
  }
  u.push(vouwpijl(p, "x", [-18, 0, -9], 17, 174, 96, { sw: 2, kop: 7 }));
  u.push(vouwpijl(p, "x", [22, 0, 9], 17, 6, 84, { sw: 2, kop: 7 }));
  u.push(tekst(x + 205, y + 172, "VK1", { vet: true, fill: "#444" }));
  u.push(blok(x, y + 200, "Vouw de 2 lippen haaks om, naar dezelfde kant als de zijden.", 44, { fs: 11.5 }));
  u.push(blok(x, y + 232, "2 vouwlijnen, 2 tekens (was: 1 boogpijl, geen lijn; E-3).", 46, { fs: 11, fill: K.fijn }));

  // 11c: de lange zijden van het vel om de plaat (van je af)
  const y2 = y + 262;
  u.push(kader(x, y2, 250, 170, "11c"));
  const q = iso(x + 138, y2 + 66, 1.0);
  u.push(doos(q, [-60, -16, -36], [60, 0, 36], {}));
  u.push(poly([q(-60, 0.4, -36), q(60, 0.4, -36), q(60, 0.4, 36), q(-60, 0.4, 36)], { fill: K.vouw, stroke: K.rand, sw: 0.8 }));
  // de omslag aan de voorkant: plat (gestreept) en om de rand omlaag
  u.push(poly([q(-60, 0.4, 36), q(-60, 0.4, 50), q(60, 0.4, 50), q(60, 0.4, 36)], { fill: K.vouw, stroke: K.fijn, sw: 0.8, dash: "4 3", op: 0.3, open: true }));
  u.push(poly([q(-60, 0.4, 36.4), q(-60, -11, 38), q(60, -11, 38), q(60, 0.4, 36.4)], { fill: "#eadfc4", stroke: K.actie, sw: 2, open: true }));
  u.push(vouwlijn(q(-67, 0.4, 36), q(67, 0.4, 36), "A", { sw: 1.4 }));
  u.push(vouwpijl(q, "x", [22, 0.4, 36], 16, 40, -86, { sw: 2, kop: 7 }));
  u.push(tekst(...q(-20, 0.4, 4), "P10", { vet: true, fill: "#444" }), tekst(...q(66, -14, 10), "KL1", { vet: true, fill: "#444", fs: 11 }));
  u.push(blok(x, y2 + 186, "Vouw de lange zijden om en wrijf aan. De boog eindigt onder het vel: van je af.", 44, { fs: 11.5 }));
}

// ---- rechts: de legenda en de lijnen die er al zijn
{
  const x = 742, y = 60;
  u.push(kop(x, 62, "In de legenda"));
  u.push(rect(x, y + 14, 240, 64, { stroke: "#bbb", rx: 6 }));
  const p = iso(x + 34, y + 44, 0.9);
  u.push(poly([p(-18, 0, -14), p(18, 0, -14), p(18, 0, 0), p(-18, 0, 0)], { fill: K.vouw, stroke: K.rand, sw: 0.8 }));
  u.push(poly([p(-18, 0, 0), p(18, 0, 0), p(18, 13, 0), p(-18, 13, 0)], { fill: "#f4ead2", stroke: K.rand, sw: 0.8 }));
  u.push(vouwlijn(p(-23, 0, 0), p(23, 0, 0), "A", { sw: 1.2 }), vouwpijl(p, "x", [6, 0, 0], 10, 8, 82, { sw: 1.6, kop: 5.5 }));
  u.push(tekst(x + 70, y + 42, "Vouw: om de streep-punt-", { fs: 11.5 }), tekst(x + 70, y + 57, "lijn, zoals de pijl wijst", { fs: 11.5 }));

  u.push(kop(x, y + 112, "De lijnen in een beeld", { fs: 13 }));
  const rij = (i, naam, o, nieuw) => {
    const yy = y + 136 + i * 30;
    u.push(lijn(x, yy, x + 70, yy, { ...o, cap: "butt" }), tekst(x + 80, yy + 4, naam, { fs: 11.5, vet: !!nieuw, fill: nieuw ? K.zw : "#444" }));
  };
  rij(0, "vouwlijn, variant A (nieuw)", { stroke: K.actie, sw: 1.5, dash: VOUW.A }, true);
  rij(1, "vouwlijn, variant B", { stroke: K.actie, sw: 1.5, dash: VOUW.B }, true);
  rij(2, "middenlijn (HS23)", { stroke: "#111", sw: 0.7, dash: "14 3.5 1.8 3.5" });
  rij(3, "rillijn (IZ9)", { stroke: K.rand, sw: 1.2, dash: "9 4.3" });
  rij(4, "snijlijn in een gat", { stroke: K.actie, sw: 1.8, dash: "4.3 2.9" });
  rij(5, "richtlijn (BT7)", { stroke: K.actie, sw: 0.6, dash: "3.6 3.6" });
  rij(6, "rand van een vel dat nog", { stroke: "#9a8f74", sw: 0.6, dash: "3.2 2.2" });
  u.push(tekst(x + 80, y + 136 + 6 * 30 + 19, "omgevouwen wordt (0.8.8)", { fs: 11.5, fill: "#444" }));
  u.push(blok(x, y + 368, "Botsing: streep-punt is al de middenlijn (zwart, 0,15 mm). Voorstel: de vouwlijn in de actiekleur en 0,35 mm dik (variant A, zoals het bouwplan). Variant B (streep-punt-punt) wijkt meer af.", 36, { fs: 11, fill: K.rood }));
}

schrijf(
  "vouwsymbool.svg",
  svg(1000, 600, "Het vouwsymbool (VT1, E-3): één teken in elk beeld met een vouw. Nieuw teken: wacht op akkoord (W17)", [
    "Nu: een vouwbeeld heeft een boogpijl van het begin naar het eind van de flap; de lijn waar het vel om vouwt, is niet getekend (dun gestreept alleen bij een vel dat plat ligt). Voorstel: de vouwlijn als streep-punt (3 / 0,8 / 0,4 / 0,8 mm, 0,35 mm, actiekleur) en één boogpijl om het midden van elke vouwlijn (straal 4 mm op papier).",
    "VT2 (BC41): elk vouwbeeld heeft ten minste één vouwsymbool per vouwlijn die in die stap vouwt. De boogpijl van \"klappen\" (een klep om haar scharnier, BT6) blijft zoals hij is.",
  ], u),
);
