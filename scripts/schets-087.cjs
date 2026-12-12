// Bouwplan 0.8.7, stap C: de doorsneden en schetsen voor STOP 1 (docs/0.8.7/schets/). Schetsen voor de gebruiker, geen
// weergave van de app: de app tekent met één motor. De maten komen uit de voorbeelden van het regeldocument (H29, 28.11,
// 30.3); tests/h29-regeldocument.test.ts rekent ze na en controleert dat ze in de schetsen staan.
// Gebruik: node scripts/schets-087.cjs [doelmap]   (daarna: node scripts/svg-naar-png.cjs docs/0.8.7/schets docs/0.8.7/schets/png)
const fs = require("node:fs");
const path = require("node:path");

const doel = process.argv[2] ?? "docs/0.8.7/schets";
fs.mkdirSync(doel, { recursive: true });

// t = 2, p = 0,2, ts = t + 2p
const t = 2;
const p = 0.2;
const ts = t + 2 * p;
const g = (x) => String(Math.round(x * 100) / 100).replace(".", ",");

const KLEUR = { karton: "#cfc6b4", rand: "#3d3a35", bak: "#efe9dc", mal: "#b4642a", linnen: "#2f6f9f", maat: "#222", fijn: "#8a8478", accent: "#d2462b" };

/** Een tekenvlak in mm: x naar rechts, z naar boven; (x0, z0) linksonder, s = px per mm. */
function vlak(x0, z0, s, ox, oy) {
  const X = (x) => ox + (x - x0) * s;
  const Z = (z) => oy - (z - z0) * s;
  const delen = [];
  const r = (x, z, l, h, stijl = {}) =>
    delen.push(`<rect x="${X(x).toFixed(1)}" y="${Z(z + h).toFixed(1)}" width="${(l * s).toFixed(1)}" height="${(h * s).toFixed(1)}" fill="${stijl.fill ?? KLEUR.karton}" stroke="${stijl.stroke ?? KLEUR.rand}" stroke-width="${stijl.sw ?? 1}"${stijl.dash ? ` stroke-dasharray="${stijl.dash}"` : ""}${stijl.op ? ` fill-opacity="${stijl.op}"` : ""}/>`);
  const lijn = (xa, za, xb, zb, stijl = {}) =>
    delen.push(`<line x1="${X(xa).toFixed(1)}" y1="${Z(za).toFixed(1)}" x2="${X(xb).toFixed(1)}" y2="${Z(zb).toFixed(1)}" stroke="${stijl.stroke ?? KLEUR.maat}" stroke-width="${stijl.sw ?? 1}"${stijl.dash ? ` stroke-dasharray="${stijl.dash}"` : ""}/>`);
  const tekst = (x, z, s2, stijl = {}) =>
    delen.push(`<text x="${(X(x) + (stijl.dx ?? 0)).toFixed(1)}" y="${(Z(z) + (stijl.dy ?? 0)).toFixed(1)}" font-size="${stijl.fs ?? 12}" text-anchor="${stijl.anchor ?? "start"}" fill="${stijl.fill ?? KLEUR.maat}"${stijl.vet ? ' font-weight="bold"' : ""}>${s2}</text>`);
  /** Maatlijn met pijltjes en de maat in het midden; `af` = afstand van de lijn tot het gemeten ding, in px. */
  const maatV = (x, za, zb, s2, af = -14, kant = "links") => {
    const px = X(x) + af;
    delen.push(`<line x1="${px}" y1="${Z(za)}" x2="${px}" y2="${Z(zb)}" stroke="${KLEUR.maat}" marker-start="url(#pijl)" marker-end="url(#pijl)"/>`);
    delen.push(`<text x="${px + (kant === "links" ? -4 : 4)}" y="${(Z(za) + Z(zb)) / 2 + 4}" font-size="12" text-anchor="${kant === "links" ? "end" : "start"}">${s2}</text>`);
  };
  const maatH = (xa, xb, z, s2, af = 14, boven = false) => {
    const py = Z(z) + af;
    delen.push(`<line x1="${X(xa)}" y1="${py}" x2="${X(xb)}" y2="${py}" stroke="${KLEUR.maat}" marker-start="url(#pijl)" marker-end="url(#pijl)"/>`);
    delen.push(`<text x="${(X(xa) + X(xb)) / 2}" y="${py + (boven ? -4 : 13)}" font-size="12" text-anchor="middle">${s2}</text>`);
  };
  /** Een aanwijzer: lijntje van een punt naar een tekst. */
  const wijs = (x, z, dxp, dyp, s2, stijl = {}) => {
    delen.push(`<line x1="${X(x)}" y1="${Z(z)}" x2="${X(x) + dxp}" y2="${Z(z) + dyp}" stroke="${KLEUR.fijn}"/>`);
    delen.push(`<circle cx="${X(x)}" cy="${Z(z)}" r="1.8" fill="${KLEUR.fijn}"/>`);
    delen.push(`<text x="${X(x) + dxp + (dxp < 0 ? -3 : 3)}" y="${Z(z) + dyp + 4}" font-size="12" text-anchor="${dxp < 0 ? "end" : "start"}" fill="${stijl.fill ?? KLEUR.maat}">${s2}</text>`);
  };
  /** Een veelhoek (of een open lijn) in mm. */
  const poly = (pts, stijl = {}) =>
    delen.push(`<path d="M${pts.map(([x, z]) => `${X(x).toFixed(1)},${Z(z).toFixed(1)}`).join(" L")}${stijl.open ? "" : " Z"}" fill="${stijl.fill ?? "none"}" stroke="${stijl.stroke ?? KLEUR.rand}" stroke-width="${stijl.sw ?? 1.4}"${stijl.dash ? ` stroke-dasharray="${stijl.dash}"` : ""}${stijl.op ? ` fill-opacity="${stijl.op}"` : ""}/>`);
  const cirkel = (x, z, r, stijl = {}) =>
    delen.push(`<circle cx="${X(x).toFixed(1)}" cy="${Z(z).toFixed(1)}" r="${(r * s).toFixed(1)}" fill="${stijl.fill ?? "none"}" stroke="${stijl.stroke ?? KLEUR.rand}" stroke-width="${stijl.sw ?? 1.4}"${stijl.dash ? ` stroke-dasharray="${stijl.dash}"` : ""}/>`);
  return { r, lijn, tekst, maatV, maatH, wijs, poly, cirkel, delen, X, Z };
}

function svg(b, h, titel, onder, ...vlakken) {
  const defs = `<defs><marker id="pijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9" fill="none" stroke="${KLEUR.maat}" stroke-width="1.4"/></marker></defs>`;
  const kop = `<text x="20" y="30" font-size="17" font-weight="bold">${titel}</text>`;
  const voet = onder.map((r, i) => `<text x="20" y="${h - 14 - (onder.length - 1 - i) * 17}" font-size="12" fill="${KLEUR.fijn}">${r}</text>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="0 0 ${b} ${h}" font-family="DejaVu Sans, Libron, sans-serif"><rect width="${b}" height="${h}" fill="#fff"/>${defs}${kop}${vlakken.flatMap((v) => v.delen).join("")}${voet}</svg>\n`;
}

function schrijf(naam, inhoud) {
  fs.writeFileSync(path.join(doel, naam), inhoud);
  console.log(path.join(doel, naam));
}

const RIL = "7 4"; // rillijn: gestreept (IZ9)
const KLEUR2 = { vouw: "#e9dcc0", magneet: "#5a5a66", folie: "#9fd3e6", papier: "#d9b38c" };

// ---- 1. de uitslag van een inzet (IZ3, V142, V143): Lege basisdoos
{
  const L = 198, B = 128, z = 34.25;
  const v = vlak(-34.25, -34.25, 2.5, 150, 640);
  const omtrek = [
    [-12, -z], [L + 12, -z], [L + 12, -13], [L, -1], [L, 0], [L + z, 0], [L + z, B], [L, B], [L, B + 1], [L + 12, B + 13], [L + 12, B + z],
    [-12, B + z], [-12, B + 13], [0, B + 1], [0, B], [-z, B], [-z, 0], [0, 0], [0, -1], [-12, -13],
  ];
  v.poly(omtrek, { fill: KLEUR2.vouw });
  v.r(0, 0, L, B, { fill: "none", stroke: KLEUR.rand, dash: RIL });
  for (const x of [0, L]) for (const [a, b] of [[-z, -1], [B + 1, B + z]]) v.lijn(x, a, x, b, { stroke: KLEUR.rand, dash: RIL });
  v.tekst(L / 2, B / 2 + 6, "198 × 128 tussen de rillijnen (plateau 198,5 × 128,5 buiten)", { anchor: "middle" });
  v.tekst(L / 2, B / 2 - 12, "plateau", { anchor: "middle", fill: KLEUR.fijn });
  v.tekst(L / 2, -z / 2, "zijde", { anchor: "middle", fill: KLEUR.fijn, dy: 4 });
  v.tekst(-z / 2, B / 2, "zijde", { anchor: "middle", fill: KLEUR.fijn });
  v.maatV(L + z, 0, B, "128", 16, "rechts");
  v.maatV(L / 2 + 40, -z, 0, "34,25", 0, "rechts");
  v.maatH(0, L, B + z, "198", -14, true);
  v.maatH(-12, 0, -z, "12", 16);
  v.maatV(-12, -z, -1, "33,25", -14);
  v.wijs(-6, -20, 120, 18, "lijmlip, 45° schuin bij het plateau", { fill: KLEUR.mal });
  v.maatH(-z, L + z, -z, "266,5 × 196,5 uitslag (vouwkarton 0,5)", 44);
  v.tekst(-z, B + z, "vol = snijden, gestreept = rillen", { dy: -40, fill: KLEUR.fijn });
  schrijf(
    "inzet-uitslag.svg",
    svg(1000, 760, "Uitslag van een inzet (IZ3): Lege basisdoos 200 × 130 × 70, cel 199,6 × 129,6 × 69,8", [
      "Plateau 198,5 × 128,5 (cel − 2 × 0,5, naar beneden op 0,5); hoogte 34,5 (69,8 ÷ 2). Voorstel V142: de rillijn in het midden van de vouw;",
      "tussen de rillijnen 198 × 128 (− d), zijde 34,25 (− d ÷ 2). Voorstel V143: 4 lijmlippen 12 × 33,25 aan de lange zijden, gelijmd binnen de korte zijden.",
    ], v),
  );
}

// ---- 2. uitsnede met lippen (IZ5, IZ6, IZ8, K10): rechthoek (H-snede) en cirkel (stersnede)
{
  const v = vlak(-10, -10, 3.4, 60, 560);
  const L = 198, B = 108;
  v.r(0, 0, L, B, { fill: KLEUR2.vouw, dash: RIL });
  const x0 = 38, x1 = 160, z0 = 33, z1 = 75, zm = 54;
  v.lijn(x0, z0, x1, z0, { stroke: KLEUR.rand, dash: RIL, sw: 1.4 });
  v.lijn(x0, z1, x1, z1, { stroke: KLEUR.rand, dash: RIL, sw: 1.4 });
  v.lijn(x0, z0, x0, z1, { stroke: KLEUR.accent, sw: 2 });
  v.lijn(x1, z0, x1, z1, { stroke: KLEUR.accent, sw: 2 });
  v.lijn(x0, zm, x1, zm, { stroke: KLEUR.accent, sw: 2 });
  v.poly(Array.from({ length: 19 }, (_, i) => [x1 + 7.5 * Math.sin((i * Math.PI) / 18), zm - 7.5 * Math.cos((i * Math.PI) / 18)]), { open: true, stroke: KLEUR.accent, sw: 2 });
  v.maatH(x0, x1, z1, "122 × 42 (flesje 120 × 40 + 2 × 1,0)", -14, true);
  v.maatV(x0, zm, z1, "21", -14);
  v.maatH(0, x0, 88, "38", 0, true);
  v.maatV(20, 0, z0, "33", 0, "rechts");
  v.wijs(x1 + 5, zm - 4, -10, 90, "vingeruitsparing Ø 15", { fill: KLEUR.accent });
  v.tekst((x0 + x1) / 2, zm + 8, "lip", { anchor: "middle", fill: KLEUR.fijn });
  v.tekst((x0 + x1) / 2, zm - 13, "lip", { anchor: "middle", fill: KLEUR.fijn });
  v.tekst(0, B, "Magneetdoos met inzet: plateau tussen de rillijnen 198 × 108, H-snede", { dy: -10, fill: KLEUR.fijn });
  const c = vlak(-20, -20, 4.2, 790, 420);
  c.r(-22, -22, 44, 44, { fill: KLEUR2.vouw, stroke: "none" });
  c.cirkel(0, 0, 16, { dash: RIL, fill: "#fff" });
  for (let i = 0; i < 8; i++) c.lijn(0, 0, 16 * Math.cos((i * Math.PI) / 4), 16 * Math.sin((i * Math.PI) / 4), { stroke: KLEUR.accent, sw: 2 });
  c.tekst(0, 22, "Ø 32 (Ø 30 + 2 × 1,0)", { anchor: "middle", dy: -8 });
  c.maatH(0, 16, -16, "16", 10);
  c.tekst(0, -22, "stersnede: 8 lippen", { anchor: "middle", dy: 34, fill: KLEUR.fijn });
  schrijf(
    "uitsnede-lippen.svg",
    svg(1000, 640, "Uitsnede met lippen (IZ6, K10): rechthoek met H-snede en cirkel met stersnede", [
      "Rood = snijden, gestreept = rillen. Rechthoek en afgerond: een snede in het midden en de korte zijden; 2 lippen van 122 × 21 vouwen omlaag.",
      "Cirkel en ovaal: 8 sneden om de 45°, lippen van 16. Een lip is ten hoogste de hoogte van het plateau − 2 (voorstel; hier 52,5 en 32,5).",
    ], v, c),
  );
}

// ---- 3. de inzet in een cel met een voorwerp (IZ7, V144): Magneetdoos met inzet
{
  const v = vlak(-70, -8, 4.2, 200, 560);
  const b = 109.6 / 2;
  v.r(-b - 2.4, -2.4, 2 * b + 4.8, 2.4); // bodem bekleed
  v.r(-b - 2.4, 0, 2.4, 69.8);
  v.r(b, 0, 2.4, 69.8);
  v.r(-b - 6, 72.2, 2 * b + 12, 2.6, { fill: KLEUR.linnen, op: 0.25 }); // deksel K3 (schets)
  v.tekst(0, 74.8, "deksel K3", { anchor: "middle", dy: -6, fill: KLEUR.fijn });
  const P = 108.5 / 2, H = 54.5;
  v.poly([[-P, 0], [-P, H], [-21, H], [-21, H - 21]], { open: true, stroke: KLEUR.mal, sw: 2.2 });
  v.poly([[P, 0], [P, H], [21, H], [21, H - 21]], { open: true, stroke: KLEUR.mal, sw: 2.2 });
  v.r(-20, H - 12, 40, 24, { fill: "#cfe3d4" });
  v.tekst(0, H, "flesje", { anchor: "middle", dy: 4 });
  v.maatV(-b, 0, 69.8, "69,8", -26);
  v.maatV(-P, 0, H, "54,5", 18, "rechts");
  v.maatV(20, H - 12, H + 12, "24", 80, "rechts");
  v.maatV(-20, H, H + 12, "12", -10);
  v.maatV(b, H + 12, 69.8, "3,3", -10);
  v.wijs(21, H - 12, 40, 30, "lip 21 (ten hoogste 52,5)", { fill: KLEUR.mal });
  v.wijs(P, 20, 40, 0, "zijde (vouwkarton 0,5)", { fill: KLEUR.mal });
  schrijf(
    "inzet-in-cel.svg",
    svg(1000, 640, "Inzet in een cel met een voorwerp (IZ7): Magneetdoos met inzet, doorsnede van voor naar achter", [
      "Cel 199,6 × 109,6 × 69,8. Flesje 120 × 40 × 24 op zijn kant, met lippen. Voorstel V144: het flesje hangt half in het plateau (12 boven).",
      "Hoogte = 69,8 − 12 − 3 = 54,8 → 54,5 (naar beneden op 0,5). De bovenkant van het flesje ligt 3,3 onder de rand. Plateau 108,5 breed (speling 0,5).",
    ], v),
  );
}

// ---- 4. de ladevanger (MG22, V150): Magneetdoos met lade
{
  const v = vlak(-4, -6, 5.6, 50, 470);
  v.r(-2, -2.4, 118, 2.4); // vloer (schets)
  v.r(0, 0, 2, 28); // front van de lade
  v.r(109.4, 0, 2, 28); // achterwand van de lade (karton): 111 diep
  v.r(112, -2.4, 2, 34, { fill: KLEUR.karton }); // achterwand van de doos
  v.r(2, 0, 107.4, 2, { fill: KLEUR.karton }); // bodem van de lade
  v.r(106, 6, 10, 18, { fill: "none", stroke: KLEUR.accent, dash: "4 3" });
  v.maatH(0, 111, 28, "111 diepte van de lade (zonder vanger 110)", -16, true);
  v.maatH(-0.2, 112, -2.4, "112 = D (Wi + t)", 22);
  v.tekst(55, 14, "lade (geen stopstrook)", { anchor: "middle", fill: KLEUR.fijn });
  // detail: de tussenlaag
  const d = vlak(108.6, 6, 20, 800, 520);
  d.r(109.4, 6, 2, 18, { fill: KLEUR.karton });
  d.r(111.4, 6, 0.2, 18, { fill: KLEUR2.papier, stroke: "none" });
  d.r(111.8, 6, 0.2, 18, { fill: KLEUR2.papier, stroke: "none" });
  d.r(112, 6, 2, 18, { fill: KLEUR.karton });
  d.r(109.9, 10, 1.5, 10.5, { fill: KLEUR2.magneet, stroke: "none" });
  d.r(112, 10, 1.5, 10.5, { fill: KLEUR2.magneet, stroke: "none" });
  d.maatH(111.4, 112, 24, "0,6 tussenlaag", -30, true);
  d.tekst(110.4, 6, "lade", { anchor: "middle", dy: 18, fill: KLEUR.fijn });
  d.tekst(113, 6, "doos", { anchor: "middle", dy: 18, fill: KLEUR.fijn });
  d.tekst(108.6, 24, "detail (rood kader)", { dy: -56, fill: KLEUR.accent });
  d.tekst(108.6, 6, "papier 0,2 + lucht 0,2 + papier 0,2", { dy: 40, fill: KLEUR.fijn });
  d.tekst(108.6, 6, "magneet 1,5 in een inkeping (MG5)", { dy: 58, fill: KLEUR2.magneet });
  schrijf(
    "ladevanger.svg",
    svg(1000, 720, "Ladevanger (MG22): Magneetdoos met lade, doorsnede van voor (links) naar achter", [
      "Voorstel V150: diepte = D − 4p − 0,1 = 112 − 0,8 − 0,1 = 111,1 → 111 (naar beneden op 0,5); de stopstrook vervalt; tussenlaag 0,5 tot 1,0.",
      "2 paren (S3): 54,5 links en rechts van de middenlijn, in de achterwand van de lade en van de doos. Inkeping 10,5 × 10,5 × 1,5 (MG5).",
    ], v, d),
  );
}

// ---- 5. het magneetvlak onder een klep (MG23, V151): Doos met luikjes, KL1
{
  const v = vlak(-50, 50, 12, 140, 500);
  const w = 0; // de beklede binnenkant van de voorwand; het vak ligt links (z naar achter = x naar links)
  v.r(w, 50, 2.4, 22.2, { fill: KLEUR.karton }); // voorwand (bekleed, schets)
  v.r(w - 2.4, 50, 2.4, 14.2, { fill: KLEUR.karton }); // steun tegen de wand, tot 64,2
  v.r(w - 21.7, 64.2, 21.7, 2.4, { fill: KLEUR.karton }); // magneetvlak 21,5 (bekleed)
  v.r(w - 45, 66.7, 45 - 1.2, 2.4, { fill: KLEUR.linnen, op: 0.25 }); // klep KL1 (bekleed, schets)
  v.r(-11.2 - 5.25, 66.6 - 1.5, 10.5, 1.5, { fill: KLEUR2.magneet, stroke: "none" });
  v.r(-11.2 - 5.25, 66.7, 10.5, 1.5, { fill: KLEUR2.magneet, stroke: "none" });
  v.maatH(-21.5, 0, 64.2, "21,5 magneetvlak (10 + 10 + 1,2 = 21,2 → 21,5)", 40);
  v.maatV(-2.4, 50, 64, "64 (de steun vanaf de vloer, onderbroken getekend)", -14);
  v.maatH(-1.2, 0, 69.1, "1,2", -30, true);
  v.maatH(-11.2, -1.2, 69.1, "10", -52, true);
  v.tekst(-36, 68, "klep KL1 (75,5 × 85)", { anchor: "middle", dy: -24 });
  v.tekst(1.2, 56, "voorwand", { dx: 24, fill: KLEUR.fijn });
  v.tekst(-2.4, 50, "steun 73 × 64", { anchor: "end", dx: -24, dy: 20, fill: KLEUR.fijn });
  schrijf(
    "magneetvlak-klep.svg",
    svg(1000, 640, "Magneetvlak onder de vrije rand van een klep (MG23): Doos met luikjes, vak 1", [
      "Bouwplan K8: 20 breed. Voorstel V151: 10 + 10 + de spleet 1,2 = 21,2 → 21,5, zodat de magneet ook in de klep 10 van de rand ligt (MG6).",
      "Magneetvlak 73 × 21,5 op een steun van 73 × 64 (deksteun 66,5 − 2,4 = 64,1 → 64). 1 paar in het midden. Doorsnede; de wand rechts.",
    ], v),
  );
}

// ---- 6. de aanslag met magneet (MG24, V152): Doos met luikjes, deurtje DE1
{
  const v = vlak(84, -12, 18, 120, 420);
  v.r(114, 0, 10, 2.4, { fill: KLEUR.karton }); // voorwand naast de opening
  v.r(86, 0, 26.4, 2, { fill: "#b9b2a2" }); // deurtje (karton) tot 112,4
  v.r(109, -2.4, 8, 2.4, { fill: "none", stroke: KLEUR.mal, dash: "4 3" }); // de gewone aanslag
  v.r(92, -2.4, 25, 2.4, { fill: KLEUR.mal, op: 0.35, stroke: KLEUR.mal }); // de aanslag op de plaats van de magneet
  v.r(102.4 - 5.25, -1.5, 10.5, 1.5, { fill: KLEUR2.magneet, stroke: "#fff", sw: 2 });
  v.r(102.4 - 5.25, 0, 10.5, 1.5, { fill: KLEUR2.magneet, stroke: "#fff", sw: 2 });
  v.maatH(92, 114, -2.4, "22 voor de opening (1,6 + 10 + 10 = 21,6 → 22)", 34);
  v.maatH(92, 117, -2.4, "25 breed (22 + 3 achter de wand)", 74);
  v.maatH(112.4, 114, 2.4, "1,6", -40, true);
  v.maatH(102.4, 112.4, 2.4, "10", -16, true);
  v.tekst(98, 2, "deurtje DE1 (65 × 53)", { anchor: "middle", dy: -46 });
  v.tekst(119, 2.4, "voorwand", { anchor: "middle", dy: -10, fill: KLEUR.fijn });
  v.tekst(113, -2.4, "gewone aanslag 8 (5 voor, 3 achter)", { dx: 60, dy: 14, fill: KLEUR.mal });
  const f = vlak(160, 0, 4, 610, 590);
  f.r(166, 8, 70, 56, { fill: "#fff", stroke: KLEUR.rand });
  f.r(169.2, 9.5, 65, 53, { fill: "#b9b2a2", op: 0.5 });
  f.r(231, 8, 8, 56, { fill: "none", stroke: KLEUR.mal, dash: "4 3" });
  f.r(214, 26, 25, 20, { fill: KLEUR.mal, op: 0.35, stroke: KLEUR.mal });
  f.tekst(201, 8, "vooraanzicht van binnen: het uitstek 20 hoog, in het midden van het deurtje", { anchor: "middle", dy: 22, fill: KLEUR.fijn });
  schrijf(
    "aanslag-magneet.svg",
    svg(1000, 640, "Aanslag met magneet (MG24): Doos met luikjes, vak 3, deurtje DE1 (scharnier links)", [
      "Bouwplan K8: 20 breed, 15 voor de opening. Voorstel V152: de spleet 1,6 + 10 + 10 → 22 voor de opening, zodat de magneet ook in het deurtje",
      "10 van de rand ligt (MG6). De aanslag is één plaat: 8 breed, met een uitstek van 25 × 20 op de plaats van de magneet. Bovenaanzicht; buiten is boven.",
    ], v, f),
  );
}

// ---- 7. venster met folie (VN2–VN4, V153): Doos met luikjes, klep KL1
{
  const v = vlak(-6, -8, 9, 110, 380);
  const L = 75.5, a = 20, e = 1.2; // e: de dikte van een papierlaag, vergroot getekend
  v.r(0, 0, a, 2, { fill: KLEUR.karton });
  v.r(L - a, 0, a, 2, { fill: KLEUR.karton });
  v.r(-e, 2, a + e, e, { fill: KLEUR2.papier, stroke: "none" }); // bovenvel, het gat ingesneden en omgevouwen
  v.r(L - a, 2, a + e, e, { fill: KLEUR2.papier, stroke: "none" });
  v.poly([[a, 2 + e], [a + e, 2 + e], [a + e, -e], [a - 17 + 2, -e], [a - 17 + 2, 0], [a, 0]], { fill: KLEUR2.papier, stroke: "none" });
  v.poly([[L - a, 2 + e], [L - a - e, 2 + e], [L - a - e, -e], [L - a + 17 - 2, -e], [L - a + 17 - 2, 0], [L - a, 0]], { fill: KLEUR2.papier, stroke: "none" });
  v.r(a - 10, -e - 0.6, L - 2 * a + 20, 0.6, { fill: KLEUR2.folie, stroke: "#4b9bb8" }); // folie
  v.r(-e, -2 * e - 0.6, a - 1 + e, e, { fill: KLEUR2.papier, stroke: "none" }); // spiegel
  v.r(L - a + 1, -2 * e - 0.6, a - 1 + e, e, { fill: KLEUR2.papier, stroke: "none" });
  v.maatH(a, L - a, 2 + e, "35,5 × 45 venster (KL1 75,5 × 85 − 2 × 20)", -26, true);
  v.maatH(a - 1, L - a + 1, -2 * e - 0.6, "37,5 × 47 gat in de spiegel (1 per zijde groter)", 30);
  v.maatH(a - 10, L - a + 10, -e - 0.6, "55,5 × 65 folie (venster + 2 × 10)", 62);
  v.maatH(a - 15, a, -e, "17", -32, true);
  v.maatH(0, a, 2, "20", -60, true);
  v.wijs(a + 0.5, 0.5, 40, -120, "flap 17 = t + o (OP6), om de rand van het gat", { fill: KLEUR.mal });
  schrijf(
    "venster-folie.svg",
    svg(1000, 640, "Venster met folie (VN2–VN4): klep KL1 van de Doos met luikjes, doorsnede", [
      "Rondom ten minste 15 dek (voorstel), standaard 20: venster 35,5 × 45. Het bovenvel vouwt om de randen van het gat (flap 17, OP6).",
      "De folie ligt op de flappen, de spiegel eronder met een gat van 37,5 × 47. Zonder folie: een open gat (K9). Papier en folie dikker getekend.",
    ], v),
  );
}
