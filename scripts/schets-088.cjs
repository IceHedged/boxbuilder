// Bouwplan 0.8.8, stap B: de schetsen voor STOP 1 (docs/0.8.8/schets/). Schetsen voor de gebruiker, geen weergave van
// de app: de app tekent met één motor. Een nieuw teken wordt pas gebouwd na het akkoord (K8). De getallen komen uit de
// voorbeelden van het regeldocument (27.22 en 25.12); tests/h27-regeldocument-088.test.ts rekent ze na en controleert
// dat ze in de schetsen staan.
// Gebruik: node scripts/schets-088.cjs [doelmap]   (daarna: node scripts/svg-naar-png.cjs docs/0.8.8/schets docs/0.8.8/schets/png)
const fs = require("node:fs");
const path = require("node:path");

const doel = process.argv[2] ?? "docs/0.8.8/schets";
fs.mkdirSync(doel, { recursive: true });

const K = { karton: "#cfc6b4", rand: "#3d3a35", actie: "#e8590c", lijm: "#2b8a3e", papier: "#7fb3d5", licht: "#d6e6f2", vouw: "#e9dcc0", fijn: "#8a8478", zw: "#222", rood: "#c92a2a", tafel: "#f4f2ee" };
const n = (x) => (Math.round(x * 10) / 10).toString();

const rect = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${o.fill ?? "none"}" stroke="${o.stroke ?? K.rand}" stroke-width="${o.sw ?? 1.2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op ? ` fill-opacity="${o.op}"` : ""}${o.rx ? ` rx="${o.rx}"` : ""}/>`;
const lijn = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.stroke ?? K.zw}" stroke-width="${o.sw ?? 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.pijl ? ' marker-end="url(#punt)"' : ""}${o.maat ? ' marker-start="url(#maat)" marker-end="url(#maat)"' : ""} stroke-linecap="round"/>`;
const pad = (d, o = {}) => `<path d="${d}" fill="${o.fill ?? "none"}" stroke="${o.stroke ?? K.rand}" stroke-width="${o.sw ?? 1.2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.pijl ? ' marker-end="url(#punt)"' : ""}${o.op ? ` fill-opacity="${o.op}"` : ""} stroke-linejoin="round" stroke-linecap="round"/>`;
const poly = (pts, o = {}) => pad(`M${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" L")}${o.open ? "" : " Z"}`, o);
const tekst = (x, y, s, o = {}) => `<text x="${n(x)}" y="${n(y)}" font-size="${o.fs ?? 12}" text-anchor="${o.anchor ?? "start"}" fill="${o.fill ?? K.zw}"${o.vet ? ' font-weight="bold"' : ""}>${s}</text>`;
const cirkel = (x, y, r, o = {}) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${o.fill ?? "none"}" stroke="${o.stroke ?? K.rand}" stroke-width="${o.sw ?? 1.2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
/** Een maatlijn met twee pijltjes en het getal erbij. */
const maatH = (x1, x2, y, s, o = {}) => lijn(x1, y, x2, y, { maat: true, sw: 0.8 }) + tekst((x1 + x2) / 2, y + (o.onder ? 14 : -5), s, { anchor: "middle", fs: o.fs ?? 12 });
const maatV = (x, y1, y2, s, o = {}) => lijn(x, y1, x, y2, { maat: true, sw: 0.8 }) + tekst(x + (o.links ? -5 : 5), (y1 + y2) / 2 + 4, s, { anchor: o.links ? "end" : "start", fs: o.fs ?? 12 });
/** Een arcering onder 45° binnen een rechthoek (de lijm, 25.2.1). */
const arcering = (id, x, y, w, h, kleur = K.lijm) =>
  `<clipPath id="${id}"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/></clipPath><g clip-path="url(#${id})">${Array.from({ length: Math.ceil((w + h) / 6) + 1 }, (_, i) => lijn(x + i * 6, y, x + i * 6 - h, y + h, { stroke: kleur, sw: 1 })).join("")}</g>`;
/** Een nummer bij een pijl (HS28): een cijfer in een cirkel, in de actiekleur. */
const nummer = (x, y, c, r = 10) => cirkel(x, y, r, { fill: "#fff", stroke: K.actie, sw: 1.8 }) + tekst(x, y + r * 0.42, c, { anchor: "middle", fs: r * 1.25, fill: K.actie, vet: true });
/** Het oog: de kijkrichting van een beeld. */
const oog = (x, y, s = 1) => pad(`M${n(x - 9 * s)} ${n(y)} Q${n(x)} ${n(y - 7 * s)} ${n(x + 9 * s)} ${n(y)} Q${n(x)} ${n(y + 7 * s)} ${n(x - 9 * s)} ${n(y)} Z`, { stroke: K.fijn, sw: 1 }) + cirkel(x, y, 2.4 * s, { fill: K.fijn, stroke: "none" });

/** De symbolen, in een vierkant van s px met de linkerbovenhoek op (x, y) (zoals teken/symbolen.ts). */
function symbool(soort, x, y, s) {
  const X = (f) => x + f * s;
  const Y = (f) => y + f * s;
  const d = s * 0.07;
  if (soort === "controleer") return cirkel(X(0.5), Y(0.5), s * 0.4, { stroke: K.zw, sw: d }) + poly([[X(0.28), Y(0.52)], [X(0.44), Y(0.68)], [X(0.74), Y(0.32)]], { open: true, stroke: K.zw, sw: d * 1.4 });
  if (soort === "meetNa")
    return (
      rect(X(0.04), Y(0.56), s * 0.92, s * 0.34, { fill: "#f1dfc0", stroke: K.zw, sw: d * 0.8 }) +
      [0.2, 0.35, 0.5, 0.65, 0.8].map((f, i) => lijn(X(f), Y(0.56), X(f), Y(i % 2 ? 0.68 : 0.74), { sw: d * 0.6 })).join("") +
      poly([[X(0.3), Y(0.24)], [X(0.46), Y(0.42)], [X(0.78), Y(0.06)]], { open: true, stroke: K.zw, sw: d * 1.4 })
    );
  if (soort === "haaks") return poly([[X(0.15), Y(0.1)], [X(0.15), Y(0.85)], [X(0.9), Y(0.85)]], { open: true, stroke: K.zw, sw: d * 2.2 }) + poly([[X(0.15), Y(0.65)], [X(0.35), Y(0.65)], [X(0.35), Y(0.85)]], { open: true, stroke: K.zw, sw: d * 0.7 });
  // aandrukken: twee zigzagpijlen
  return [0.3, 0.72]
    .map((f) => poly([[X(0.04), Y(f)], [X(0.22), Y(f)], [X(0.33), Y(f - 0.08)], [X(0.45), Y(f + 0.08)], [X(0.57), Y(f - 0.08)], [X(0.68), Y(f)], [X(0.84), Y(f)]], { open: true, stroke: K.zw, sw: d }) + poly([[X(0.8), Y(f - 0.08)], [X(0.96), Y(f)], [X(0.8), Y(f + 0.08)]], { fill: K.zw, stroke: K.zw, sw: d * 0.5 }))
    .join("");
}

/** Breekt een regel op woorden, op ten hoogste `max` tekens. */
function breek(regel, max) {
  const uit = [];
  let nu = "";
  for (const woord of regel.split(" ")) {
    if (nu && (nu + " " + woord).length > max) {
      uit.push(nu);
      nu = woord;
    } else nu = nu ? nu + " " + woord : woord;
  }
  if (nu) uit.push(nu);
  return uit;
}

function svg(b, h, titel, onder, inhoud) {
  const defs =
    `<defs><marker id="maat" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9" fill="none" stroke="${K.zw}" stroke-width="1.4"/></marker>` +
    `<marker id="punt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="context-stroke"/></marker></defs>`;
  // Het blad heeft de verhouding van svg-naar-png.cjs (1188 × 840): de PNG is dan zonder witte rand en zonder afgesneden tekst.
  const H = Math.round((b * 840) / 1188);
  if (h > H) throw new Error(`${titel}: ${h} is hoger dan het blad (${H})`);
  const kop = tekst(20, 30, titel, { fs: 17, vet: true });
  const regels = onder.flatMap((r) => breek(r, Math.floor((b - 40) / 6.9)));
  const voet = regels.map((r, i) => tekst(20, H - 14 - (regels.length - 1 - i) * 17, r, { fill: K.fijn })).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1188" height="840" viewBox="0 0 ${b} ${H}" font-family="DejaVu Sans, Libron, sans-serif"><rect width="${b}" height="${H}" fill="#fff"/>${defs}${kop}${inhoud.join("")}${voet}</svg>\n`;
}

function schrijf(naam, inhoud) {
  fs.writeFileSync(path.join(doel, naam), inhoud);
  console.log(path.join(doel, naam));
}

// ---- 1. het symbool "controleer" (HS22, K8)
{
  const u = [];
  const s = 120;
  const rij = [
    ["controleer", "Controleer (nieuw)", "een vinkje in een cirkel"],
    ["meetNa", "Meet na (0.8.7)", "een liniaal met een vinkje"],
    ["haaks", "Haaks", "de winkelhaak blijft"],
    ["aandrukken", "Aandrukken", "stond bij de proef (K-3)"],
  ];
  rij.forEach(([soort, naam, uitleg], i) => {
    const x = 30 + i * 132;
    u.push(rect(x, 60, s, s, { stroke: i === 0 ? K.actie : "#bbb", sw: i === 0 ? 2 : 1, rx: 4 }), symbool(soort, x + 14, 74, s - 28), tekst(x + s / 2, 200, naam, { anchor: "middle", vet: i === 0 }), tekst(x + s / 2, 216, uitleg, { anchor: "middle", fs: 10, fill: K.fijn }));
  });
  u.push(tekst(30, 262, "Ware grootte in een beeld (5,6 mm), hier 4 keer vergroot:", { fill: K.fijn }));
  rij.slice(0, 3).forEach(([soort, naam], i) => u.push(symbool(soort, 30 + i * 170, 276, 22.4), tekst(60 + i * 170, 292, naam.replace(/ \(.*/, ""), { fs: 12 })));
  // het proefbeeld van de magneten: LA1 boven B, de magneet in B blijft te zien
  const bx = 580, by = 60, bw = 390, bh = 290;
  u.push(rect(bx, by, bw, bh, { stroke: "#bbb", rx: 6 }), tekst(bx + 10, by + 26, "2g", { fs: 18, vet: true }), rect(bx + bw - 50, by + 8, 40, 40, { stroke: "none" }), symbool("controleer", bx + bw - 48, by + 10, 34));
  u.push(poly([[bx + 30, by + 250], [bx + 210, by + 160], [bx + 370, by + 240], [bx + 190, by + 280]], { fill: K.tafel, stroke: "none" }));
  // B plat op de tafel, met de magneet in de inkeping
  u.push(poly([[bx + 70, by + 228], [bx + 220, by + 178], [bx + 330, by + 222], [bx + 180, by + 262]], { fill: K.karton }), tekst(bx + 96, by + 236, "B", { vet: true, fill: "#444" }));
  u.push(`<ellipse cx="${bx + 215}" cy="${by + 228}" rx="13" ry="6.5" fill="#5a5a66" stroke="${K.zw}"/>`, cirkel(bx + 215, by + 228, 2, { fill: "#fff", stroke: "none" }));
  // LA1 erboven: doorzichtig, zodat de magneet in B te zien blijft
  u.push(poly([[bx + 70, by + 150], [bx + 220, by + 100], [bx + 330, by + 144], [bx + 180, by + 184]], { fill: K.karton, op: 0.55, stroke: K.actie, sw: 3 }), tekst(bx + 96, by + 158, "LA1", { vet: true, fill: "#444" }));
  u.push(`<ellipse cx="${bx + 215}" cy="${by + 150}" rx="13" ry="6.5" fill="#5a5a66" fill-opacity="0.7" stroke="${K.zw}"/>`);
  for (const [x, y] of [[70, 150], [330, 144], [180, 184]]) u.push(lijn(bx + x, by + y, bx + x, by + y + 78, { stroke: K.actie, sw: 0.8, dash: "3 3" }));
  u.push(tekst(bx, by + bh + 20, "Leg LA1 op B, inkeping op inkeping, en controleer of de", { fs: 11.5 }), tekst(bx, by + bh + 36, "magneten aantrekken.", { fs: 11.5 }));
  u.push(tekst(bx, by + bh + 56, "De magneet in B blijft te zien (L-3): het deel erboven dekt hem niet af.", { fs: 11, fill: K.fijn }));
  schrijf(
    "symbool-controleer.svg",
    svg(1000, 520, "Het symbool \"controleer\" (HS22, K8): een vinkje in een cirkel, bij elke proef", [
      "Nu heeft een proefbeeld geen symbool en leest het als \"leg neer\" (blinde lezer L-3). Voorstel: het symbool rechtsboven in elk proefbeeld (BC36).",
      "Sieradendoos met ladevanger: 5 proefbeelden (2g, 3g, 25e, 27b, 28c). De winkelhaak blijft het symbool van \"haaks\"; de liniaal met het vinkje blijft \"meet na\".",
    ], u),
  );
}

// ---- 2. de middenlijn (HS23, K8): Sieradendoos met ladevanger 2a, "70,5 uit het midden"
{
  const u = [];
  const s = 1.45;
  const paneel = (x0, titel, nieuw) => {
    const L = 264 * s, H = 112 * s, y0 = 110;
    const mx = x0 + L / 2;
    u.push(tekst(x0, 76, titel, { vet: true, fs: 14, fill: nieuw ? K.actie : K.zw }));
    u.push(rect(x0, y0, L, H, { fill: K.karton }), tekst(x0 + 10, y0 + 22, "B", { vet: true, fill: "#444", fs: 15 }));
    for (const k of [-1, 1]) u.push(rect(mx + k * 70.5 * s - 7, y0 + H - 21.5 * s - 7, 14, 14, { fill: "#fff", stroke: K.actie, sw: 2 }));
    const ym = y0 + H - 21.5 * s;
    if (nieuw) {
      u.push(lijn(mx, y0 - 10, mx, y0 + H + 10, { sw: 1.1, dash: "14 4 2 4" }));
      u.push(maatH(mx, mx + 70.5 * s, ym - 26, "70,5"), maatH(mx - 70.5 * s, mx, ym - 26, "70,5"));
      for (const k of [-1, 1]) u.push(lijn(mx + k * 70.5 * s, ym - 30, mx + k * 70.5 * s, ym - 9, { sw: 0.6 }));
      u.push(tekst(mx + 6, y0 - 14, "middenlijn (streep-punt)", { fs: 11, fill: K.actie }));
    } else {
      u.push(maatH(mx, mx + 70.5 * s, ym - 26, "70,5"), maatH(mx - 70.5 * s, mx, ym - 26, "70,5"));
      u.push(tekst(mx, ym - 44, "?", { anchor: "middle", fs: 20, fill: K.rood, vet: true }), tekst(mx, y0 - 14, "het midden is niet getekend", { anchor: "middle", fs: 11, fill: K.rood }));
    }
    u.push(maatV(mx + 70.5 * s + 22, ym, y0 + H, "21,5"));
  };
  paneel(40, "Nu (0.8.7)", false);
  paneel(540, "Voorstel", true);
  schrijf(
    "middenlijn.svg",
    svg(1000, 400, "De middenlijn (HS23, K8): een maat \"uit het midden\" begint op een getekende lijn", [
      "Sieradendoos met ladevanger, beeld 2a: \"Teken op B en LA1 een inkeping: 70,5 uit het midden, 21,5 en 18,5 hoog.\" Blinde lezer H-2: de maat zit nergens aan vast.",
      "Voorstel: een streep-punt-lijn (4 / 1 / 0,5 / 1 mm, 0,15 mm, zwart) over het deel, 2 mm voorbij elke rand; elke maat loopt van de middenlijn tot het midden van de inkeping (BC37).",
    ], u),
  );
}

// ---- 3. nummers bij pijlen (HS28, K8): twee-openingen 3e, de overlap en de laatste wand
{
  const u = [];
  const s = 1.5;
  const x0 = 400, y0 = 110, L = 244 * s, B = 154 * s;
  u.push(tekst(x0 + L / 2, y0 - 34, "achter", { anchor: "middle", fill: K.fijn }), tekst(x0 + L / 2, y0 + B + 62, "voor (met de twee openingen)", { anchor: "middle", fill: K.fijn }));
  u.push(rect(x0, y0, L, B, { fill: "#fff", stroke: K.karton, sw: 7 }));
  // de openingen in de voorwand (van boven gezien: twee onderbrekingen)
  for (const [a, b] of [[85, 157], [167.5, 236]]) u.push(lijn(x0 + a * s, y0 + B, x0 + b * s, y0 + B, { stroke: "#fff", sw: 5 }));
  u.push(tekst(x0 + L - 22, y0 + B / 2, "C", { vet: true, fill: "#444" }), tekst(x0 + L / 2, y0 + 24, "B", { vet: true, fill: "#444" }), tekst(x0 + 14, y0 + B / 2, "C", { vet: true, fill: "#444" }), tekst(x0 + 40, y0 + B - 12, "WU1", { vet: true, fill: "#444" }));
  // het vel: al geplakt op rechts, achter en voor (blauw)
  u.push(poly([[x0 - 4, y0 - 6], [x0 + L + 6, y0 - 6], [x0 + L + 6, y0 + B + 6], [x0 - 4, y0 + B + 6]], { open: true, stroke: K.papier, sw: 4 }));
  // 1: de overlap van 5 aan het eind van de achterwand, om de hoek achter-links
  u.push(lijn(x0 - 4, y0 - 6, x0 - 30, y0 - 6, { stroke: K.actie, sw: 4 }), pad(`M${x0 - 24} ${y0 - 14} Q${x0 - 34} ${y0 + 14} ${x0 - 9} ${y0 + 22}`, { stroke: K.actie, sw: 2.2, pijl: true }), nummer(x0 - 30, y0 - 26, "1"));
  u.push(tekst(x0 - 44, y0 - 22, "overlap 5", { anchor: "end", fs: 11, fill: K.actie }));
  // 2: de laatste wand (links), nog plat in het verlengde van de voorwand
  u.push(lijn(x0 - 4, y0 + B + 6, x0 - 4 - 154 * s, y0 + B + 6, { stroke: K.actie, sw: 4 }));
  u.push(pad(`M${x0 - 150} ${y0 + B - 4} Q${x0 - 120} ${y0 + B / 2} ${x0 - 12} ${y0 + B / 2}`, { stroke: K.actie, sw: 2.2, pijl: true }), nummer(x0 - 150, y0 + B + 26, "2"));
  u.push(tekst(x0 - 4 - 154 * s, y0 + B + 50, "de laatste wand, 154 + 2", { fs: 11, fill: K.actie }));
  u.push(oog(x0 + L + 60, y0 + B + 40, 1.4), tekst(x0 + L + 60, y0 + B + 66, "van voor-rechts", { anchor: "middle", fs: 10, fill: K.fijn }));
  // het teken zelf, vergroot
  u.push(rect(30, 60, 150, 120, { stroke: "#bbb", rx: 4 }), nummer(75, 118, "1", 26), nummer(140, 118, "2", 26), tekst(30, 200, "cijfer 2,2 mm in een cirkel", { fs: 11, fill: K.fijn }), tekst(30, 215, "van 3,4 mm, in de actiekleur,", { fs: 11, fill: K.fijn }), tekst(30, 230, "aan het begin van de pijl", { fs: 11, fill: K.fijn }));
  schrijf(
    "pijlen-nummers.svg",
    svg(1000, 520, "Nummers bij pijlen met een volgorde (HS28, K8): de bak van boven", [
      "twee-openingen (240 × 150 × 100), beeld 3e van het voorstel voor V100 (HS19): pijl 1 de overlap van 5 om de hoek achter-links, pijl 2 de laatste wand erover.",
      "Een nummer staat er alleen als het ene deel van het vel over het andere komt (V211). Pijlen zonder volgorde, zoals de omslagen in 3f, hebben geen nummer (BC40).",
    ], u),
  );
}

// ---- 4. een loep op één lijmlip (HS24): Bak met inzet, de lijmlippen lijmen
{
  const u = [];
  const s = 2.1;
  const x0 = 80, y0 = 120, L = 198 * s, B = 128 * s;
  u.push(tekst(x0, 86, "De inzet ligt omgedraaid: de zijden staan omhoog (van boven gezien). In de loep: van binnen tegen de korte zijde.", { fill: K.fijn }));
  u.push(rect(x0, y0, L, B, { fill: K.vouw, stroke: K.rand, sw: 3 }), tekst(x0 + L / 2, y0 + B / 2 + 5, "VK1", { anchor: "middle", vet: true, fill: "#444", fs: 15 }));
  // de vier lijmlippen: aan de uiteinden van de lange zijden, binnen tegen de korte zijden (12 breed)
  const lip = 12 * s;
  for (const [x, y] of [[x0 + 3, y0 + 3], [x0 + L - 8, y0 + 3], [x0 + 3, y0 + B - 3 - lip], [x0 + L - 8, y0 + B - 3 - lip]]) u.push(rect(x, y, 5, lip, { fill: K.lijm, stroke: "none" }));
  // het vierkantje en de loep
  const vx = x0 + L - 36, vy = y0 + B - 40;
  u.push(rect(vx, vy, 40, 44, { stroke: K.zw, sw: 1 }));
  const cx = 780, cy = 300, r = 150;
  u.push(lijn(vx + 40, vy, cx - r * 0.82, cy - r * 0.57, { sw: 0.8 }), lijn(vx + 40, vy + 44, cx - r * 0.5, cy + r * 0.86, { sw: 0.8 }));
  u.push(`<clipPath id="loep"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`, cirkel(cx, cy, r, { fill: "#fff", stroke: K.zw, sw: 1.5 }));
  const g = [];
  const v = 6.3; // 3:1 van de schaal 2,1
  // In de loep: van binnen tegen de korte zijde gezien. De lange zijde komt rechts naar de lezer toe (de snede van 0,5);
  // de lijmlip zit aan de lange zijde en ligt, om de rillijn gevouwen, plat tegen de korte zijde.
  const hx = cx + 62, top = cy - 34 * v / 2 - 6, voet = top + 34 * v;
  g.push(rect(hx - 320, top, 320, 34 * v, { fill: K.vouw, stroke: K.rand, sw: 1.2 }));
  g.push(rect(hx - 320, voet, 400, 60, { fill: "#d9cba8", stroke: K.rand, sw: 1 }), tekst(cx - 80, voet + 20, "plateau", { fs: 11, fill: "#555" }));
  g.push(rect(hx, top, 4, 34 * v, { fill: "#b9a987", stroke: K.rand, sw: 1 }), tekst(hx + 10, cy - 20, "lange", { fs: 11, fill: "#555" }), tekst(hx + 10, cy - 6, "zijde", { fs: 11, fill: "#555" }));
  g.push(tekst(cx - 136, cy - 44, "korte zijde,", { fs: 11, fill: "#555" }), tekst(cx - 136, cy - 30, "34 hoog", { fs: 11, fill: "#555" }));
  // de lijmlip: 12 breed, 33 lang (de zijde − 1)
  const lx = hx - 12 * v, ly = voet - 33 * v;
  g.push(rect(lx, ly, 12 * v, 33 * v, { fill: "#fff", stroke: "none" }), arcering("lijmlip", lx, ly, 12 * v, 33 * v), rect(lx, ly, 12 * v, 33 * v, { stroke: K.actie, sw: 2.5 }));
  g.push(lijn(hx, ly, hx, voet, { dash: "6 4", stroke: K.rand, sw: 1 }));
  g.push(maatH(lx, hx, voet + 16, "12", { onder: true }), maatV(lx - 14, ly, voet, "33", { links: true }));
  u.push(tekst(cx, cy + r + 22, "lijmlip 12 × 33", { fill: K.actie, vet: true, anchor: "middle" }), tekst(cx, cy + r + 40, "arcering = lijm", { fill: K.lijm, fs: 11, anchor: "middle" }));
  u.push(`<g clip-path="url(#loep)">${g.join("")}</g>`, cirkel(cx, cy, r, { stroke: K.zw, sw: 1.5 }));
  u.push(tekst(cx, cy - r - 10, "loep 3:1", { anchor: "middle", vet: true }), tekst(cx + r - 6, cy - r + 6, "× 4", { anchor: "end", vet: true, fs: 16 }));
  u.push(maatH(x0, x0 + L, y0 + B + 30, "198,5", { onder: true }), maatV(x0 - 16, y0, y0 + B, "128,5", { links: true }));
  schrijf(
    "loep-lijmlip.svg",
    svg(1000, 520, "Een loep op één lijmlip (HS24): Bak met inzet, de lijmlippen lijmen", [
      "Nu: de lijm is een klein groen strookje in één hoek, zonder loep (blinde lezer D-1, L-4). Voorstel: een loep van ten minste 3:1 op één lijmlip, met de arcering en \"× 4\".",
      "De lijmlip is 12 × 33 (HS15). Op schaal 1:4 is dat 3 × 8,25 mm op papier; in de loep 3:1 is het 9 × 24,75 mm. Een loep kan op een punt van een vlak staan.",
    ], u),
  );
}

// ---- 5. het buitenvel bij een opening tot de bovenrand (HS16, K9, O1)
{
  const u = [];
  const s = 1.7;
  const paneel = (x0, titel, nieuw) => {
    const y0 = 110, o = 15 * s, H = 102 * s, L = 244 * s;
    const xa = x0 + 2 * s, xb = x0 + 242 * s; // het gat: tussen de zijwanden (t van elke hoek)
    const yo = y0 + o + 51.5 * s; // de onderkant van de opening (50,5 boven de onderrand)
    const f = 17 * s;
    u.push(tekst(x0, 76, titel, { vet: true, fs: 14, fill: nieuw ? K.actie : K.zw }));
    if (!nieuw) {
      u.push(rect(x0, y0, L, o + H + o, { fill: K.papier, stroke: K.rand }));
      u.push(rect(xa, y0 + o, xb - xa, yo - y0 - o, { fill: "#fff", stroke: K.rand, dash: "6 4" }));
      // de flappen: onder, links, rechts 17; boven 1
      u.push(poly([[xa, yo], [xb, yo], [xb - f, yo - f], [xa + f, yo - f]], { fill: K.licht, stroke: K.rood, sw: 1 }));
      u.push(poly([[xa, y0 + o], [xa + f, y0 + o + 2], [xa + f, yo - f], [xa, yo]], { fill: K.licht, stroke: K.rood, sw: 1 }), poly([[xb, y0 + o], [xb - f, y0 + o + 2], [xb - f, yo - f], [xb, yo]], { fill: K.licht, stroke: K.rood, sw: 1 }));
      u.push(rect(xa, y0 + o, xb - xa, 1 * s, { fill: K.rood, stroke: "none" }));
      u.push(tekst(x0 + L / 2, y0 + o + 22, "flap boven: 1 mm (t + 0 − 1)", { anchor: "middle", fill: K.rood, fs: 11.5 }), tekst(x0 + L / 2, y0 + o - 8, "de omslag van 15 loopt door boven het gat", { anchor: "middle", fs: 10.5, fill: "#234" }));
    } else {
      // de omtrek: de bovenrand is onderbroken; een verstek van 45° naar elke zijflap (V206)
      u.push(poly([[x0, y0], [xa, y0], [xa, y0 + o], [xa + f, y0 + o + f], [xa + f, yo - f], [xb - f, yo - f], [xb - f, y0 + o + f], [xb, y0 + o], [xb, y0], [x0 + L, y0], [x0 + L, y0 + o + H + o], [x0, y0 + o + H + o]], { fill: K.papier, stroke: K.rand }));
      u.push(poly([[xa, yo], [xb, yo], [xb - f, yo - f], [xa + f, yo - f]], { fill: K.licht, stroke: "none" }), poly([[xa, y0 + o], [xa + f, y0 + o + f], [xa + f, yo - f], [xa, yo]], { fill: K.licht, stroke: "none" }), poly([[xb, y0 + o], [xb - f, y0 + o + f], [xb - f, yo - f], [xb, yo]], { fill: K.licht, stroke: "none" }));
      u.push(lijn(xa, y0 + o, xa, yo, { dash: "6 4", stroke: K.rand }), lijn(xb, y0 + o, xb, yo, { dash: "6 4", stroke: K.rand }), lijn(xa, yo, xb, yo, { dash: "6 4", stroke: K.rand }));
      u.push(lijn(xa, yo, xa + f, yo - f, { stroke: K.rood }), lijn(xb, yo, xb - f, yo - f, { stroke: K.rood }));
      u.push(tekst(x0 + L / 2, y0 + o + 30, "het gat loopt tot de bovenrand van het vel", { anchor: "middle", fill: K.actie, fs: 11.5 }), tekst(x0 + L / 2, y0 + o + 46, "boven geen flap; verstek van 45° (V206)", { anchor: "middle", fill: K.actie, fs: 11.5 }));
    }
    u.push(lijn(x0, y0 + o, xa, y0 + o, { dash: "6 4", stroke: K.rand }), lijn(xb, y0 + o, x0 + L, y0 + o, { dash: "6 4", stroke: K.rand }), lijn(x0, y0 + o + H, x0 + L, y0 + o + H, { dash: "6 4", stroke: K.rand }));
    u.push(tekst(xa + f / 2, (y0 + o + yo) / 2 + 12, "17", { anchor: "middle", fs: 11 }), tekst(xb - f / 2, (y0 + o + yo) / 2 + 12, "17", { anchor: "middle", fs: 11 }), tekst(x0 + L / 2, yo - f / 2 + 4, "17 (t + o)", { anchor: "middle", fs: 11 }));
    u.push(maatH(xa, xb, y0 + o + H + o + 22, "240", { onder: true }), maatV(x0 + L + 12, y0 + o, yo, "51,5"), maatV(x0 + L + 12, yo, y0 + o + H, "50,5"), maatV(x0 - 10, y0, y0 + o, "15", { links: true }));
  };
  paneel(46, "Nu (0.8.7)", false);
  paneel(540, "Voorstel (K9)", true);
  schrijf(
    "buitenvel-o1.svg",
    svg(1000, 480, "Het buitenvel bij een opening tot de bovenrand (HS16, K9, O1): de voorwand van het vel", [
      "Lege basisdoos 240 × 150 × 100 met een tweede niveau en een lade voor op niveau 2: de opening loopt van 50,5 tot 102 (de bovenrand, HS4); het gat is 240 × 51,5.",
      "Nu: een gat met vier flappen; de flap boven is 1 mm. Voorstel: het gat loopt tot de bovenrand van het vel; het papier slaat om de twee zijden en de onderkant (17). Gestreept = vouwen, rood = snijden.",
    ], u),
  );
}

// ---- 6. V100 vóór en na (HS19, K6): twee-openingen, stap 3, de bak van boven
{
  const u = [];
  /** Eén beeld: de bak van boven; `klaar` en `actie` zijn wanden (R, A, V, L), `o` = de omslagen, `b` = de flappen onder de bodem. */
  const beeld = (x, y, w, letter, regels, st, nieuw) => {
    const h = 150;
    u.push(rect(x, y, w, h, { stroke: nieuw ? K.actie : "#bbb", sw: nieuw ? 2 : 1, rx: 5 }), tekst(x + 7, y + 18, letter, { vet: true, fs: 14 }));
    const s = 0.42, L = 244 * s, B = 154 * s;
    const bx = x + w - L - 14, by = y + 44;
    u.push(rect(bx, by, L, B, { fill: "#fff", stroke: K.karton, sw: 4 }));
    for (const [a, b] of [[85, 157], [167.5, 236]]) u.push(lijn(bx + a * s, by + B, bx + b * s, by + B, { stroke: "#fff", sw: 3 }));
    const wand = { R: [bx + L + 4, by - 4, bx + L + 4, by + B + 4], A: [bx - 4, by - 4, bx + L + 4, by - 4], V: [bx - 4, by + B + 4, bx + L + 4, by + B + 4], L: [bx - 4, by - 4, bx - 4, by + B + 4] };
    for (const k of st.klaar ?? []) u.push(lijn(...wand[k], { stroke: K.papier, sw: 3 }));
    for (const k of st.actie ?? []) u.push(lijn(...wand[k], { stroke: K.actie, sw: 3 }));
    // de laatste wand ligt nog plat, links in het verlengde van de voorwand
    if (st.plat) u.push(lijn(bx - 4, by + B + 4, bx - 4 - 34, by + B + 4, { stroke: K.papier, sw: 3, dash: "5 3" }));
    if ((st.actie ?? []).includes("L")) u.push(pad(`M${bx - 34} ${by + B - 2} Q${bx - 30} ${by + B / 2} ${bx - 8} ${by + B / 2}`, { stroke: K.actie, sw: 1.6, pijl: true }));
    if (st.overlap) u.push(pad(`M${bx - 16} ${by - 8} Q${bx - 18} ${by + 8} ${bx - 7} ${by + 12}`, { stroke: K.actie, sw: 1.6, pijl: true }));
    if (st.nummers) u.push(nummer(bx - 22, by - 12, "1", 6.5), nummer(bx - 38, by + B + 14, "2", 6.5));
    for (const k of st.o ?? []) {
      const [x1, y1, x2, y2] = wand[k];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const d = { R: [-1, 0], A: [0, 1], V: [0, -1], L: [1, 0] }[k];
      u.push(lijn(mx - d[0] * 2, my - d[1] * 2, mx + d[0] * 13, my + d[1] * 13, { stroke: K.actie, sw: 1.6, pijl: true }));
    }
    for (const k of st.b ?? []) {
      const [x1, y1, x2, y2] = wand[k];
      u.push(lijn(x1 + (x2 - x1) * 0.25, y1 + (y2 - y1) * 0.25, x1 + (x2 - x1) * 0.75, y1 + (y2 - y1) * 0.75, { stroke: K.actie, sw: 5, dash: "2 3" }));
    }
    u.push(oog(x + w - 14, y + h - 12, 0.8));
    regels.forEach((r, i) => u.push(tekst(x + 2, y + h + 15 + i * 13, r, { fs: 10.2 })));
  };
  const w = 152, g = 162;
  u.push(tekst(20, 66, "Nu (0.8.7): 8 beelden (3a–3h); in 3e vouwt de laatste wand mee met de omslagen (6 pijlen)", { vet: true, fs: 13 }));
  const y1 = 80;
  beeld(20, y1, w, "3b", ["Leg vel P1 op C, op de", "merktekens."], { actie: ["R"] });
  beeld(20 + g, y1, w, "3c", ["Vouw de lange wand", "omhoog (achter en voor)."], { klaar: ["R"], actie: ["A", "V"] });
  beeld(20 + 2 * g, y1, w, "3d", ["Vouw de flap om de hoek", "(onder de bodem)."], { klaar: ["R", "A", "V"], b: ["A", "V"], plat: true });
  beeld(20 + 3 * g, y1, w, "3e", ["Vouw alle omslagen naar", "binnen, ook om de", "openingen. + de overlap", "+ de laatste wand"], { klaar: ["R", "A", "V"], actie: ["L"], overlap: true, o: ["R", "A", "V"], b: ["R"] });
  beeld(20 + 4 * g, y1, w, "3f", ["Vouw de flappen van de", "omslag om de hoek."], { klaar: ["R", "A", "V", "L"], o: ["L"], b: ["L"] });
  u.push(tekst(20 + 5 * g, y1 + 60, "3a: lijm op het vel", { fs: 10.5, fill: K.fijn }), tekst(20 + 5 * g, y1 + 76, "3g, 3h: de bodem (P2)", { fs: 10.5, fill: K.fijn }));
  u.push(tekst(20, 370, "Voorstel (V100): 9 beelden; de laatste wand heeft een eigen ronde (3e), met dezelfde kijkrichting als 3d", { vet: true, fs: 13, fill: K.actie }));
  const y2 = 384;
  beeld(20, y2, w, "3b", ["Leg vel P1 op C, op de", "merktekens."], { actie: ["R"] });
  beeld(20 + g, y2, w, "3c", ["Vouw de lange wand", "omhoog (achter en voor)."], { klaar: ["R"], actie: ["A", "V"] });
  beeld(20 + 2 * g, y2, w, "3d", ["Vouw de flap om de hoek", "(onder de bodem)."], { klaar: ["R", "A", "V"], b: ["A", "V"], plat: true });
  beeld(20 + 3 * g, y2, w, "3e (nieuw)", ["Vouw de laatste wand om", "de hoek en wrijf aan.", "1 de overlap, 2 de wand"], { klaar: ["R", "A", "V"], actie: ["L"], overlap: true, nummers: true }, true);
  beeld(20 + 4 * g, y2, w, "3f", ["Vouw alle omslagen naar", "binnen, ook om de", "openingen."], { klaar: ["R", "A", "V", "L"], o: ["R", "A", "V"], b: ["R"] });
  beeld(20 + 5 * g, y2, w, "3g", ["Vouw de flappen van de", "omslag om de hoek."], { klaar: ["R", "A", "V", "L"], o: ["L"], b: ["L"] });
  schrijf(
    "v100-voor-na.svg",
    svg(1000, 700, "V100 vóór en na (HS19, K6): twee-openingen, stap 3 \"Bak buiten bekleden\", de bak van boven", [
      "Blauw = geplakt, oranje = deze handeling, gestippeld oranje = een flap onder de bodem, het oog = de kijkrichting (in elk beeld van voor-rechts). De voorwand (onder) heeft twee openingen.",
      "Eén poging (K6). In 0.8.6 veranderde de kijkrichting van alle beelden van de stap; nu houdt 3e de kijkrichting van 3d. Lukt het niet binnen W10, dan sluit het punt met de reden in HS19.",
    ], u),
  );
}

// ---- 7. het vel van een aanslag met uitstek (HS18, I-5): Doos met luikjes met magneet, AS1
{
  const u = [];
  const s = 4.2;
  const paneel = (x0, titel, nieuw) => {
    const y0 = 120;
    u.push(tekst(x0, 70, titel, { vet: true, fs: 14, fill: nieuw ? K.actie : K.zw }));
    // het vel plat: de plaat links (de rechte rand links), de vouw om de vrije rand, de achterkant rechts
    const X = (mm) => x0 + mm * s;
    const Y = (mm) => y0 + mm * s;
    const vel = nieuw
      ? [[0, 0], [18, 0], [18, 26], [52, 26], [52, 46], [18, 46], [18, 72], [0, 72]]
      : [[0, 0], [52, 0], [52, 72], [0, 72]];
    u.push(poly(vel.map(([a, b]) => [X(a), Y(b)]), { fill: K.papier, stroke: K.rand }));
    // de plaat AS1: 8 breed en 56 hoog, met een uitstek tot 25 over 20
    const plaat = [[0, 8], [8, 8], [8, 26], [25, 26], [25, 46], [8, 46], [8, 64], [0, 64]];
    u.push(poly(plaat.map(([a, b]) => [X(a), Y(b)]), { fill: K.karton, stroke: K.rand, sw: 1.5 }), tekst(X(4), Y(60), "AS1", { anchor: "middle", fs: 10, vet: true, fill: "#444" }));
    // de vouwen om de vrije rand (t = 2)
    for (const [a, y1, y2] of [[8, 8, 26], [25, 26, 46], [8, 46, 64]]) u.push(lijn(X(a), Y(y1), X(a), Y(y2), { dash: "5 3", stroke: K.rand }), lijn(X(a + 2), Y(y1), X(a + 2), Y(y2), { dash: "5 3", stroke: K.rand }));
    u.push(lijn(X(0), Y(8), X(nieuw ? 18 : 52), Y(8), { dash: "5 3", stroke: K.rand }), lijn(X(0), Y(64), X(nieuw ? 18 : 52), Y(64), { dash: "5 3", stroke: K.rand }));
    if (!nieuw) {
      u.push(rect(X(18), Y(8), 34 * s, 18 * s, { fill: "none", stroke: K.rood, dash: "3 3" }), rect(X(18), Y(46), 34 * s, 18 * s, { fill: "none", stroke: K.rood, dash: "3 3" }));
      u.push(tekst(X(35), Y(18), "papier zonder", { anchor: "middle", fs: 10, fill: K.rood }), tekst(X(35), Y(21.5), "karton eronder", { anchor: "middle", fs: 10, fill: K.rood }));
    } else {
      for (const [a, b] of [[18, 26], [18, 46]]) u.push(lijn(X(a), Y(b), X(a - 8), Y(b), { stroke: K.rood, sw: 1.6 }));
      u.push(tekst(X(30), Y(20), "snede tot de plaat", { fs: 10, fill: K.rood }));
    }
    u.push(maatH(X(0), X(52), Y(72) + 22, "52 (2 × 25 + 2)", { onder: true }), maatV(X(52) + 14, Y(0), Y(72), "72 (56 + 2 × 8)"));
    if (nieuw) u.push(maatH(X(0), X(18), Y(0) - 8, "18 (2 × 8 + 2)"));
    u.push(tekst(X(38.5), Y(37), "uitstek 20 hoog", { anchor: "middle", fs: 10, fill: "#234" }));
  };
  paneel(60, "Nu (0.8.7, V183): een rechthoek", false);
  paneel(540, "Voorstel: het vel volgt de plaat", true);
  schrijf(
    "vel-aanslag.svg",
    svg(1000, 560, "Het vel van een aanslag met uitstek (HS18, I-5): Doos met luikjes met magneet, AS1", [
      "De plaat AS1 is 56 hoog en 8 breed, met een uitstek van 20 hoog tot 25 breed (MG24: de magneet). Het vel gaat om de vrije rand en heeft boven en onder een flap van 8.",
      "Nu: een rechthoek van 72 × 52; naast het uitstek ligt papier zonder karton. Voorstel: 18 breed langs de strook, 52 breed over het uitstek, met een snede in elke binnenhoek (V208).",
    ], u),
  );
}
