// Bouwplan 0.8.6, stap C: de doorsneden voor STOP 1 (docs/0.8.6/schets/). Schetsen voor de gebruiker, geen weergave
// van de app: de app tekent met één motor (G8). De maten komen uit de voorbeelden van het regeldocument (27.3 DR,
// 27.14 t/m 27.17); tests/h27-h30-regeldocument.test.ts rekent ze na en controleert dat ze in de schetsen staan.
// Gebruik: node scripts/schets-086.cjs [doelmap]   (daarna: node scripts/svg-naar-png.cjs docs/0.8.6/schets docs/0.8.6/schets/png)
const fs = require("node:fs");
const path = require("node:path");

const doel = process.argv[2] ?? "docs/0.8.6/schets";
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
  return { r, lijn, tekst, maatV, maatH, wijs, delen, X, Z };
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

/** De doorsnede van de Naaidoos, vak 1 (achter → voor): wanden, bodem en de vloer op 0. */
function naaidoosVak(v, { hoog = 99.8 } = {}) {
  const b = 149.6;
  v.r(-2.4, -2.4, b + 4.8, 2.4); // bodem (bekleed)
  v.r(-2.4, 0, 2.4, hoog); // achterwand
  v.r(b, 0, 2.4, hoog); // voorwand
  v.tekst(-1.2, hoog, "achter", { anchor: "middle", dy: -6, fill: KLEUR.fijn });
  v.tekst(b + 1.2, hoog, "voor", { anchor: "middle", dy: -6, fill: KLEUR.fijn });
  return b;
}
/** De losse bak (bekleed 116,4 × 147,4 × 50,7), met de speling 1,1, op de vloer `z`. */
function losseBak(v, z, b = 149.6) {
  const s = (b - 147.4) / 2;
  v.r(s, z, 147.4, 50.7, { fill: KLEUR.bak });
  v.r(s + ts, z + ts, 147.4 - 2 * ts, 50.7 - ts, { fill: "#fff" });
  v.tekst(b / 2, z + 30, "losse bak", { anchor: "middle", fill: KLEUR.fijn });
}

// ---- 1. steun (MR2, MR17, DR1, DR12)
{
  const v = vlak(-10, -5, 4.2, 120, 520);
  const b = naaidoosVak(v);
  v.r(0, 0, ts, 47.7);
  v.r(b - ts, 0, ts, 47.7);
  losseBak(v, 47.7, b);
  v.maatV(0, 0, 47.5, "47,5", -24);
  v.lijn(-6, 47.7, b + 6, 47.7, { stroke: KLEUR.accent, dash: "5 3" });
  v.tekst(b + 6, 47.7, "47,7 vloer van niveau 2", { dy: 4, dx: 26, fill: KLEUR.accent });
  v.wijs(b - ts + 0.6, 47.7, 40, -60, "1,3 draagvlak (2,4 − 1,1)");
  v.wijs(b - 1.1 / 2, 52, 40, -20, "1,1 speling");
  v.tekst(b / 2, 20, "cel niveau 1: 144,8 breed (149,6 − 2 × 2,4)", { anchor: "middle" });
  v.maatH(ts, b - ts, 8, "144,8", 0, true);
  schrijf(
    "steun.svg",
    svg(1000, 640, "Steun (MR2, DR1, DR12): Naaidoos, vak 1, niveau 1 van 48", ["Doorsnede van achter naar voor. Steun karton 118,5 × 47,5, bekleed 2,4 dik; bovenkant 47,5 + 0,2 = 47,7 = de vloer van niveau 2.", "Losse bak bekleed 116,4 × 147,4 × 50,7; speling 1,1 per zijde; draagvlak per steun 2,4 − 1,1 = 1,3."], v),
  );
}

// ---- 2. richel met mal (DR2, DR3, DR4)
{
  const v = vlak(-10, -5, 4.2, 120, 520);
  const b = naaidoosVak(v);
  for (const x of [0, b - ts]) {
    v.r(x, 35.5, ts, 12.2); // richel: karton 35,5 – 47,5, papier op de bovenkant
    v.r(x === 0 ? 0 : b - t, 0, t, 35.5, { fill: KLEUR.mal, op: 0.25, stroke: KLEUR.mal, dash: "5 3" }); // mal
  }
  losseBak(v, 47.7, b);
  v.maatV(0, 0, 35.5, "35,5", -24);
  v.maatV(b, 35.5, 47.5, "12", 30, "rechts");
  v.wijs(t / 2, 18, 60, -30, "mal (uit de rest, onbekleed); daarna weg", { fill: KLEUR.mal });
  v.lijn(-6, 47.7, b + 6, 47.7, { stroke: KLEUR.accent, dash: "5 3" });
  v.tekst(b + 6, 47.7, "47,7 vloer van niveau 2", { dy: -6, dx: 26, fill: KLEUR.accent });
  v.maatH(0, b, 8, "149,6: de cel onder de richels houdt de volle breedte (DR3)", 0, true);
  schrijf(
    "richel-met-mal.svg",
    svg(1000, 640, "Richel met mal (DR2–DR4): Naaidoos, vak 1, niveau 1 van 48", ["Richel karton 118,5 × 12, bekleed als een schot; bovenkant op 47,5 (karton), 47,7 bekleed: dezelfde hoogte als de steun (DR1).", "Mal = 47,5 − 12 = 35,5 (118,5 × 35,5). De maker zet de mal op de vloer tegen de wand en legt de richel erop."], v),
  );
}

// ---- 3. vakken als steun (DR6, DR7)
{
  const v = vlak(-10, -5, 4.2, 120, 520);
  const b = naaidoosVak(v);
  v.r(0, 0, ts, 47.7);
  v.r(b - ts, 0, ts, 47.7);
  const x = ts + 71.2;
  v.r(x, 0, ts, 47.7); // dragend schot
  v.r(x + 8, 0, ts, 46.7, { fill: "none", stroke: KLEUR.fijn, dash: "4 3" }); // een gewoon schot, ter vergelijking
  losseBak(v, 47.7, b);
  v.maatV(x, 0, 47.5, "47,5", -14);
  v.maatV(x + 8 + ts, 0, 46.5, "46,5", 16, "rechts");
  v.wijs(x + 8 + ts / 2, 40, 50, 40, "zo hoog zou een gewoon schot zijn (H11.2)", { fill: KLEUR.fijn });
  v.wijs(x + ts / 2, 47.7, -50, -70, "het dragende schot draagt de bak (DR6)");
  v.maatH(ts, x, 8, "71,2", 0, true);
  v.maatH(x + ts, b - ts, 8, "71,2", 0, true);
  schrijf(
    "vakken-als-steun.svg",
    svg(1000, 640, "Vakken als steun (DR6, DR7, K10): Naaidoos, vak 1, niveau 1 met 2 vakken", ["Het schot (118,5 × 47,5) heeft de hoogte van de steun, niet de schothoogte van H11.2 (46,5). De steunen aan de wand blijven (standaard).", "Zijden 'geen': alleen de schotten dragen. Omvatten ze de middelste helft van de bak niet, dan meldt de app 'De bak kan kantelen' (DR7)."], v),
  );
}

// ---- 4. plaat op een drager (DK3, DK5)
{
  const links = vlak(-10, -5, 3.2, 60, 470);
  const b = naaidoosVak(links);
  links.r(0, 0, ts, 45.2);
  links.r(b - ts, 0, ts, 45.2);
  links.r(0.6, 45.2, b - 1.2, ts, { fill: "#b9b2a2" }); // tussenbodem 117 × 148, bekleed
  links.maatV(0, 0, 45, "45", -20);
  links.lijn(-6, 47.6, b + 6, 47.6, { stroke: KLEUR.accent, dash: "5 3" });
  links.tekst(b / 2, 47.6, "47,6", { anchor: "middle", dy: -6, fill: KLEUR.accent });
  links.tekst(b / 2, 47.6, "tussenbodem 117 × 148", { anchor: "middle", dy: -22 });
  links.tekst(b / 2, 20, "zonder tussenbodem: steun 47,5, vloer 47,7", { anchor: "middle", fill: KLEUR.fijn });
  const rechts = vlak(-10, -5, 3.2, 620, 470);
  const b2 = naaidoosVak(rechts);
  rechts.r(0, 0, ts, 96.7);
  rechts.r(b2 - ts, 0, ts, 96.7);
  rechts.r(0.6, 96.7, b2 - 1.2, ts, { fill: "#b9b2a2" }); // dichte bovenkant
  rechts.maatV(0, 0, 96.5, "96,5", -20);
  rechts.maatV(b2 + 2.4, 99.1, 99.8, "0,7", 18, "rechts");
  rechts.tekst(b2 / 2, 99.1, "dichte bovenkant 117 × 148", { anchor: "middle", dy: -22 });
  rechts.tekst(b2 / 2, 50, "cel niveau 1 (niet bereikbaar: DK7)", { anchor: "middle", fill: KLEUR.fijn });
  schrijf(
    "plaat-op-drager.svg",
    svg(1180, 560, "Plaat op een drager (DK3, DK5, DK6): Naaidoos", ["Links vak 1: tussenbodem op steunen van 48 − 0,2 − 2,4 = 45,4 → 45; vloer 45 + 0,2 + 2,4 = 47,6.", "Rechts vak 2: dichte bovenkant; deksteun 99,8 − 0,5 − 2,4 − 0,2 = 96,7 → 96,5; het dek ligt 0,7 onder de wandrand (MS6: ten minste 0,5)."], links, rechts),
  );
}

// ---- 5. lade in een cel (LC2–LC4)
{
  const paneel = (oy, richels) => {
    const v = vlak(-6, -4, 2.3, 140, oy);
    const b = 259.6;
    v.r(-2.4, -2.4, b + 4.8, 2.4); // bodem
    v.r(-2.4, 0, 2.4, 50);
    v.r(b, 0, 2.4, 50);
    const hoog = richels ? 27 : 39.2;
    if (richels) {
      v.r(0, 27, ts, 12.2);
      v.r(b - ts, 27, ts, 12.2);
    } else {
      v.r(0, 0, ts, 39.2);
      v.r(b - ts, 0, ts, 39.2);
    }
    v.r(0.6, 39.2, b - 1.2, ts, { fill: "#b9b2a2" }); // tussenbodem 258 × 158
    const lb = richels ? 258.4 : 253.4;
    const lh = richels ? 25.9 : 37.9;
    v.r((b - lb) / 2, 0.5, lb, lh, { fill: KLEUR.bak });
    v.tekst(b / 2, lh / 2, richels ? "258" : "253", { anchor: "middle", dy: 4, vet: true });
    v.tekst(b / 2, lh / 2, richels ? "lade 258 × 25,5 (karton)" : "lade 253 × 37,5 (karton)", { anchor: "middle", dy: 20, fill: KLEUR.fijn });
    v.maatV(0, 0, hoog, richels ? "27" : "39,2", -22);
    v.tekst(b + 3, 40.4, "tussenbodem", { dx: 6, dy: 4, fill: KLEUR.fijn });
    v.tekst(-2.4, 52, richels ? "Met richels: ladevak 259,6 × 27 (de lade houdt de volle breedte, onder de richels; mal 27)" : "Met steunen: ladevak 254,8 × 39,2 (tussen de steunen; de steunen zijn de geleiders)", { dy: -6 });
    return v;
  };
  schrijf(
    "lade-in-cel.svg",
    svg(1000, 470, "Lade in een cel (LC2–LC4, K3): Sieradendoos, niveau 1 van 42, vooraanzicht", ["Steun = 42 − 0,2 − 2,4 = 39,4 → 39; tussenbodem 258 × 158 op 39,2. Lade = ladevak − sl − 2p (H11.5, met het vak = ladevak + 2p); diepte 160.", "De opening in de voorwand is vol (één vak): strook boven 264 × 70,5 (met richels 264 × 82,5); geen strook onder (LC4)."], paneel(215, false), paneel(390, true)),
  );
}

// ---- 6. klep met scharniersteun (KP3–KP5)
{
  const v = vlak(-6, 56, 6.5, 80, 330);
  v.r(-2.4, 56, 2.4, 13.8); // achterwand tot de rand 69,8
  v.r(89.6, 56, 2.4, 13.8); // voorwand
  v.r(0, 56, ts, 10.7); // scharniersteun 73 × 66,5 (bovenkant 66,7)
  v.r(3, 66.7, 85.4, ts, { fill: "#b9b2a2" }); // klep 75,5 × 85, bekleed
  v.r(89.6 - 0.6 - ts, 56, ts, 10.7, { fill: "none", stroke: KLEUR.fijn, dash: "4 3" }); // deksteun links/rechts (achter het vlak)
  // linnen: 10 op de onderkant van de klep, 0,6 spleet, 10 op de binnenkant van de scharniersteun
  v.lijn(13, 66.6, 2.4, 66.6, { stroke: KLEUR.linnen, sw: 3 });
  v.lijn(2.5, 66.6, 2.5, 56.6, { stroke: KLEUR.linnen, sw: 3 });
  v.wijs(8, 66.6, 120, 70, "20,6 × 71,5 linnen: 10 op de klep, 0,6 spleet, 10 op de steun", { fill: KLEUR.linnen });
  v.maatH(0, 3, 69.1, "3", -18, true);
  v.tekst(-1.2, 69.8, "spleet g = t + 1", { dy: -40, anchor: "start", fill: KLEUR.fijn });
  v.tekst(45, 67.9, "75,5 × 85 (klep, karton)", { anchor: "middle", dy: 4 });
  v.maatV(91.5, 69.1, 69.8, "0,7", 22, "rechts");
  v.wijs(1.2, 57, 40, 70, "scharniersteun 73 × 66,5");
  v.tekst(60, 60, "deksteunen 89,5 × 66,5 links en rechts (haaks op het scharnier, KP5)", { anchor: "middle", fill: KLEUR.fijn });
  schrijf(
    "klep-met-scharniersteun.svg",
    svg(780, 470, "Klep met scharniersteun (KP3–KP5): Doos met luikjes, vak 1", ["Doorsnede van achter naar voor, alleen de bovenste 14 mm. De klep draait om de bovenkant van de scharniersteun, van 0 tot 100° (KP7).", "Klep: 89,6 − 3 − 1,0 = 85,6 en 78,27 − 2,0 = 76,27, min 2p, naar beneden: 75,5 × 85. Op tafel: klep en scharniersteun vlak aan het linnen (KP4)."], v),
  );
}

// ---- 7. deurtje met aanslag (DT2–DT5, OP5)
{
  const voor = vlak(-4, -4, 3.1, 50, 330);
  voor.r(0, 0, 244, 72); // voorwand B, 244 × 72
  voor.r(166, 8, 70, 56, { fill: "#fff" }); // gat 70 × 56
  voor.r(169.2, 9.2, 65.4, 53.4, { fill: "#b9b2a2" }); // deurtje 65 × 53, bekleed
  voor.r(231, 8, 8, 56, { fill: "none", stroke: KLEUR.mal, dash: "5 3" }); // aanslag (binnen)
  for (const x of [163.53, 239.4]) voor.r(x, 2.2, ts, 66.7, { fill: "none", stroke: KLEUR.fijn, dash: "3 3" }); // steunen (binnen)
  voor.lijn(167.6, 11.2, 167.6, 60.2, { stroke: KLEUR.linnen, sw: 3 });
  voor.maatH(0, 166, 0, "166", 18);
  voor.maatV(0, 0, 8, "8", -12);
  voor.tekst(201, 64, "70 × 56 (gat)", { anchor: "middle", dy: -6 });
  voor.tekst(201.9, 36, "65 × 53", { anchor: "middle", vet: true });
  voor.tekst(201.9, 36, "(deurtje, karton)", { anchor: "middle", dy: 15, fill: KLEUR.fijn });
  voor.wijs(235, 20, -40, 90, "aanslag 8 × 56 (binnen): 5 voor de opening, 3 tot de steun", { fill: KLEUR.mal });
  voor.wijs(167.6, 50, -70, -100, "scharnier links: linnen 23 × 49 (buiten en binnen)", { fill: KLEUR.linnen });
  voor.tekst(80, 36, "vak 1 en vak 2 (achter de wand)", { anchor: "middle", fill: KLEUR.fijn });
  // bovenaanzicht van de rechterrand: wand, deurtje, aanslag en steun
  const boven = vlak(150, -12, 5, 230, 520);
  boven.r(150, 0, 16, 2.4);
  boven.r(236, 0, 8, 2.4);
  boven.r(169.2, 0, 65.4, 2.4, { fill: "#b9b2a2" });
  boven.r(231, -2.4, 8.4, 2.4, { fill: KLEUR.mal, op: 0.35, stroke: KLEUR.mal });
  boven.r(239.4, -12, ts, 9.6, { fill: KLEUR.karton });
  boven.r(163.53, -12, ts, 9.6, { fill: KLEUR.karton });
  boven.tekst(150, 2.4, "bovenaanzicht op de hoogte van het deurtje (buiten is boven)", { dy: -10, fill: KLEUR.fijn });
  boven.maatH(234.6, 236, 0, "1,2", 26);
  boven.tekst(241, -8, "steun", { dx: 14, fill: KLEUR.fijn });
  schrijf(
    "deurtje-met-aanslag.svg",
    svg(1000, 640, "Deurtje met aanslag (DT2–DT5, OP5): Doos met luikjes, vak 3, voorwand B 244 × 72", ["Opening = de doorsnede van de cel (165,93–239,4 × 2,2–68,9) met 8 wand rondom, naar binnen op 0,5. Drempel 8 − 2,2 = 5,8 boven de vloer.", "Deurtje: 70 − 0,4 − 1,0 − 3 = 65,6 en 56 − 0,4 − 2,0 = 53,6, min 2p, naar beneden: 65 × 53. Spleet 3 aan het scharnier (DT3, voorstel)."], voor, boven),
  );
}
