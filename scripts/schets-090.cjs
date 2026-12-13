// Bouwplan 0.9, ronde 0.9.0, stap B: de schetsen voor STOP 1 (docs/0.9.0/schets/). Schetsen voor de gebruiker, geen
// weergave van de app: de app tekent met één motor. Een nieuw teken wordt pas gebouwd na het akkoord (W17). De getallen
// komen uit de voorbeelden van het regeldocument (25.13, 28.12, 28.13); tests/h25-090.test.ts en tests/h28-090.test.ts
// rekenen ze na en controleren dat ze in de schetsen staan.
// Gebruik: node scripts/schets-090.cjs [doelmap]   (daarna: node scripts/svg-naar-png.cjs docs/0.9.0/schets docs/0.9.0/schets/png)
const fs = require("node:fs");
const path = require("node:path");

const doel = process.argv[2] ?? "docs/0.9.0/schets";
fs.mkdirSync(doel, { recursive: true });

const K = { karton: "#cfc6b4", kartonD: "#b3aa98", rand: "#3d3a35", actie: "#e8590c", lijm: "#2b8a3e", papier: "#7fb3d5", licht: "#d6e6f2", vouw: "#e9dcc0", fijn: "#8a8478", zw: "#222", rood: "#c92a2a", tafel: "#f4f2ee", linnen: "#9c8f7a", magneet: "#5a5a66", folie: "#3f4652", been: "#ece3cf" };
const n = (x) => (Math.round(x * 10) / 10).toString();

const rect = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${o.fill ?? "none"}" stroke="${o.stroke ?? K.rand}" stroke-width="${o.sw ?? 1.2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op ? ` fill-opacity="${o.op}"` : ""}${o.rx ? ` rx="${o.rx}"` : ""}/>`;
const lijn = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.stroke ?? K.zw}" stroke-width="${o.sw ?? 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.pijl ? ' marker-end="url(#punt)"' : ""}${o.maat ? ' marker-start="url(#maat)" marker-end="url(#maat)"' : ""} stroke-linecap="${o.cap ?? "round"}"/>`;
const pad = (d, o = {}) => `<path d="${d}" fill="${o.fill ?? "none"}" stroke="${o.stroke ?? K.rand}" stroke-width="${o.sw ?? 1.2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.pijl ? ' marker-end="url(#punt)"' : ""}${o.op ? ` fill-opacity="${o.op}"` : ""} stroke-linejoin="round" stroke-linecap="${o.cap ?? "round"}"/>`;
const poly = (pts, o = {}) => pad(`M${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" L")}${o.open ? "" : " Z"}`, o);
const tekst = (x, y, s, o = {}) => `<text x="${n(x)}" y="${n(y)}" font-size="${o.fs ?? 12}" text-anchor="${o.anchor ?? "start"}" fill="${o.fill ?? K.zw}"${o.vet ? ' font-weight="bold"' : ""}${o.rand ? ` stroke="#fff" stroke-width="${o.rand}" paint-order="stroke" stroke-linejoin="round"` : ""}${o.draai ? ` transform="rotate(${o.draai} ${n(x)} ${n(y)})"` : ""}>${s}</text>`;
const cirkel = (x, y, r, o = {}) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${o.fill ?? "none"}" stroke="${o.stroke ?? K.rand}" stroke-width="${o.sw ?? 1.2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
/** Een maatlijn met twee pijltjes en het getal erbij. */
const maatH = (x1, x2, y, s, o = {}) => lijn(x1, y, x2, y, { maat: true, sw: 0.8 }) + tekst((x1 + x2) / 2, y + (o.onder ? 14 : -5), s, { anchor: "middle", fs: o.fs ?? 12 });
const maatV = (x, y1, y2, s, o = {}) => lijn(x, y1, x, y2, { maat: true, sw: 0.8 }) + tekst(x + (o.links ? -5 : 5), (y1 + y2) / 2 + 4, s, { anchor: o.links ? "end" : "start", fs: o.fs ?? 12 });
/** Een arcering onder 45° binnen een rechthoek (de lijm, 25.2.1). */
const arcering = (id, x, y, w, h, kleur = K.lijm, stap = 6) =>
  `<clipPath id="${id}"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/></clipPath><g clip-path="url(#${id})">${Array.from({ length: Math.ceil((w + h) / stap) + 1 }, (_, i) => lijn(x + i * stap, y, x + i * stap - h, y + h, { stroke: kleur, sw: 1 })).join("")}</g>`;
/** Een kader van een beeld, met de letter linksboven. */
const kader = (x, y, w, h, letter) => rect(x, y, w, h, { stroke: "#bbb", rx: 6, fill: "#fff" }) + (letter ? tekst(x + 10, y + 24, letter, { fs: 17, vet: true }) : "");
/** "Nu" en "Voorstel" boven een paneel. */
const kop = (x, y, s, o = {}) => tekst(x, y, s, { fs: 14, vet: true, ...o });

/** Isometrie: (x, y, z) met y omhoog → het blad. */
const iso = (ox, oy, s) => (x, y, z) => [ox + (x - z) * 0.866 * s, oy + (x + z) * 0.5 * s - y * s];
/** Een doos in isometrie (boven, voor = +z, rechts = +x). */
function doos(p, [x0, y0, z0], [x1, y1, z1], o = {}) {
  const boven = poly([p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)], { fill: o.boven ?? K.karton, stroke: o.stroke ?? K.rand, sw: o.sw ?? 1, ...(o.op ? { op: o.op } : {}), ...(o.dash ? { dash: o.dash } : {}) });
  const voor = poly([p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)], { fill: o.voor ?? K.kartonD, stroke: o.stroke ?? K.rand, sw: o.sw ?? 1, ...(o.op ? { op: o.op } : {}), ...(o.dash ? { dash: o.dash } : {}) });
  const rechts = poly([p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0)], { fill: o.rechts ?? "#a39a88", stroke: o.stroke ?? K.rand, sw: o.sw ?? 1, ...(o.op ? { op: o.op } : {}), ...(o.dash ? { dash: o.dash } : {}) });
  return rechts + voor + boven;
}
/** Een punt van een pijl: een gevulde driehoek in `naar`, met de richting van `van` naar `naar`. */
function punt([x0, y0], [x1, y1], kleur = K.actie, maat = 9) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [ux, uy] = [(x1 - x0) / l, (y1 - y0) / l];
  const [bx, by] = [x1 - ux * maat, y1 - uy * maat];
  return poly([[x1, y1], [bx - uy * maat * 0.45, by + ux * maat * 0.45], [bx + uy * maat * 0.45, by - ux * maat * 0.45]], { fill: kleur, stroke: kleur, sw: 0.6 });
}
/** Een pijl langs punten (een boog als veellijn), met een witte rand eronder (BT6). */
function pijlLangs(pts, o = {}) {
  const kleur = o.stroke ?? K.actie;
  const d = `M${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" L")}`;
  const wit = o.wit === false ? "" : pad(d, { stroke: "#fff", sw: (o.sw ?? 2.4) + 2.6 });
  return wit + pad(d, { stroke: kleur, sw: o.sw ?? 2.4, ...(o.dash ? { dash: o.dash } : {}), cap: "butt" }) + (o.zonderPunt ? "" : punt(pts[pts.length - 2], pts[pts.length - 1], kleur, o.kop ?? 9));
}
/**
 * VT1 (voorstel): de vouwlijn. Variant A: streep-punt (het bouwplan); variant B: streep-punt-punt. In de actiekleur,
 * dikker dan de middenlijn (zwart, dun, 4 / 1 / 0,5 / 1; HS23).
 */
const VOUW = { A: "11 3 1.6 3", B: "11 3 1.6 3 1.6 3" };
const vouwlijn = (a, b, variant = "A", o = {}) => lijn(a[0], a[1], b[0], b[1], { stroke: o.stroke ?? K.actie, sw: o.sw ?? 1.5, dash: VOUW[variant], cap: "butt" });
/**
 * VT1 (voorstel): de pijl van het vouwsymbool: een boog om de vouwlijn, in het vlak haaks op de lijn. `as` = de richting
 * van de vouwlijn (x of z), `m` = het midden op de lijn, r = de straal, van hoek a0 naar a1 (graden; 0 = plat aan de kant
 * van de flap, 90 = recht omhoog, 180 = plat aan de overkant; een negatieve hoek ligt onder het vel: van je af).
 * `onder` = het deel van de boog onder het vel is gestreept (achter het vel).
 */
function vouwpijl(p, as, m, r, a0, a1, o = {}) {
  const stap = 6;
  const k = Math.max(2, Math.ceil(Math.abs(a1 - a0) / stap));
  const pts = [];
  for (let i = 0; i <= k; i++) {
    const a = ((a0 + ((a1 - a0) * i) / k) * Math.PI) / 180;
    const [u, v] = [Math.cos(a) * r, Math.sin(a) * r];
    pts.push(as === "x" ? p(m[0], m[1] + v, m[2] + u) : p(m[0] + u, m[1] + v, m[2]));
  }
  return pijlLangs(pts, o);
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
/** Tekst over meer regels (op woorden gebroken). */
const blok = (x, y, s, max, o = {}) => breek(s, max).map((r, i) => tekst(x, y + i * (o.stap ?? 15), r, o)).join("");

function svg(b, h, titel, onder, inhoud) {
  const defs =
    `<defs><marker id="maat" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9" fill="none" stroke="${K.zw}" stroke-width="1.4"/></marker>` +
    `<marker id="punt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="context-stroke"/></marker></defs>`;
  // Het blad heeft de verhouding van svg-naar-png.cjs (1188 × 840): de PNG is dan zonder witte rand en zonder afgesneden tekst.
  const H = Math.round((b * 840) / 1188);
  if (h > H) throw new Error(`${titel}: ${h} is hoger dan het blad (${H})`);
  const kopje = tekst(20, 30, titel, { fs: titel.length > 95 ? 14 : titel.length > 80 ? 15.5 : 17, vet: true });
  const regels = onder.flatMap((r) => breek(r, Math.floor((b - 40) / 6.9)));
  const voet = regels.map((r, i) => tekst(20, H - 14 - (regels.length - 1 - i) * 17, r, { fill: K.fijn })).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1188" height="840" viewBox="0 0 ${b} ${H}" font-family="DejaVu Sans, Libron, sans-serif"><rect width="${b}" height="${H}" fill="#fff"/>${defs}${kopje}${inhoud.join("")}${voet}</svg>\n`;
}

function schrijf(naam, inhoud) {
  fs.writeFileSync(path.join(doel, naam), inhoud);
  console.log(path.join(doel, naam));
}

module.exports = { K, n, rect, lijn, pad, poly, tekst, cirkel, maatH, maatV, arcering, kader, kop, iso, doos, punt, pijlLangs, VOUW, vouwlijn, vouwpijl, breek, blok, svg, schrijf, doel };
if (require.main === module) for (const f of fs.readdirSync(path.join(__dirname, "schets-090")).sort()) require(path.join(__dirname, "schets-090", f));
