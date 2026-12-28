// LG1: maakt de programma-iconen van Bound in src-tauri/icons/ uit de twee bronnen in deze map.
//
// Aanroep (vanuit de hoofdmap van het project, geen build):
//
//     node img/logo/maak-iconen.mjs
//
// Wat het doet:
// 1. "npx tauri icon img/logo/bound-icoon.svg" maakt alle maten met het volle logo.
// 2. "npx tauri icon img/logo/bound-icoon-klein.svg -p 16 -p 24" maakt het silhouet op 16 en 24 px.
// 3. De bestanden die al in src-tauri/icons/ staan, worden vervangen (dezelfde namen;
//    de mappen android/ en ios/ van tauri worden niet overgenomen).
// 4. icon.ico wordt opnieuw opgebouwd (K6, 0.9.8 stap F: het logo was in de taakbalk niet zichtbaar):
//    - volgorde van de lagen: 32 px eerst, dan 16, 24, 48, 64 en 256 px;
//    - de lagen tot en met 64 px zijn een 32-bits BMP (BITMAPINFOHEADER met dubbele hoogte, BGRA van
//      onder naar boven, daarna het AND-masker); alleen de laag van 256 px is een PNG;
//    - in elke regel van de inhoudsopgave: vlakken 1, bits 32.
//    Dat is de vorm die rc.exe, LoadImage en de schil van Windows altijd lezen.
//    LG1 blijft: de lagen 16 en 24 px zijn het silhouet (tot 24 px geen binnenlijnen);
//    vanaf 32 px het volle logo. 32x32.png blijft dus ook het volle logo.
//
// Let op: src-tauri/app-icon.png is niet de bron. Een kale "npm run tauri icon" zet het oude icoon terug.
// Geen bibliotheek (W7): alleen Node en de tauri-CLI die al in het project zit.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const hier = path.dirname(fileURLToPath(import.meta.url));
const hoofdmap = path.resolve(hier, "..", "..");
const doelmap = path.join(hoofdmap, "src-tauri", "icons");
const PNG_KOP = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const KLEINE_MATEN = [16, 24];
/** Volgorde van de lagen in icon.ico: 32 px eerst (K6). */
export const LAGEN = [32, 16, 24, 48, 64, 256];
/** Vanaf deze maat is een laag een PNG; kleinere lagen zijn een BMP. */
export const PNG_VANAF = 256;

function tauriIcon(bron, map, extra = []) {
  execFileSync("npx", ["tauri", "icon", path.join(hier, bron), ...extra, "-o", map], {
    cwd: hoofdmap,
    stdio: ["ignore", "ignore", "inherit"],
    shell: process.platform === "win32",
  });
}

/** Leest een ICO: kop van 6 bytes, per laag 16 bytes (b, h, kleuren, 0, vlakken, bits, grootte, plek). */
export function leesIco(buf) {
  if (buf.readUInt16LE(0) !== 0 || buf.readUInt16LE(2) !== 1) throw new Error("geen ICO-bestand");
  const aantal = buf.readUInt16LE(4);
  const lagen = [];
  for (let i = 0; i < aantal; i++) {
    const p = 6 + i * 16;
    const grootte = buf.readUInt32LE(p + 8);
    const plek = buf.readUInt32LE(p + 12);
    lagen.push({
      maat: buf[p] || 256, // 0 betekent 256
      vlakken: buf.readUInt16LE(p + 4),
      bits: buf.readUInt16LE(p + 6),
      data: buf.subarray(plek, plek + grootte),
    });
  }
  return lagen;
}

/** Schrijft een ICO; grootte en plek van elke laag worden opnieuw uitgerekend. */
export function schrijfIco(lagen) {
  const kop = Buffer.alloc(6 + lagen.length * 16);
  kop.writeUInt16LE(0, 0);
  kop.writeUInt16LE(1, 2);
  kop.writeUInt16LE(lagen.length, 4);
  let plek = kop.length;
  lagen.forEach((laag, i) => {
    const p = 6 + i * 16;
    kop[p] = laag.maat >= 256 ? 0 : laag.maat;
    kop[p + 1] = laag.maat >= 256 ? 0 : laag.maat;
    kop[p + 2] = 0;
    kop[p + 3] = 0;
    kop.writeUInt16LE(laag.vlakken, p + 4);
    kop.writeUInt16LE(laag.bits, p + 6);
    kop.writeUInt32LE(laag.data.length, p + 8);
    kop.writeUInt32LE(plek, p + 12);
    plek += laag.data.length;
  });
  return Buffer.concat([kop, ...lagen.map((laag) => laag.data)]);
}

/**
 * Leest een PNG naar RGBA (8 bit per kanaal, van boven naar beneden).
 * Alleen wat "tauri icon" schrijft: 8 bit, kleurtype 6 (RGBA) of 2 (RGB), niet interlaced.
 */
export function leesPng(buf) {
  if (!buf.subarray(0, 8).equals(PNG_KOP)) throw new Error("geen PNG");
  let breedte = 0;
  let hoogte = 0;
  let kanalen = 0;
  const idat = [];
  for (let p = 8; p < buf.length; ) {
    const lengte = buf.readUInt32BE(p);
    const soort = buf.subarray(p + 4, p + 8).toString("latin1");
    const data = buf.subarray(p + 8, p + 8 + lengte);
    if (soort === "IHDR") {
      breedte = data.readUInt32BE(0);
      hoogte = data.readUInt32BE(4);
      const [diepte, kleurtype, , , interlace] = data.subarray(8);
      if (diepte !== 8 || (kleurtype !== 6 && kleurtype !== 2) || interlace !== 0) {
        throw new Error(`PNG niet ondersteund: ${diepte} bit, kleurtype ${kleurtype}, interlace ${interlace}`);
      }
      kanalen = kleurtype === 6 ? 4 : 3;
    } else if (soort === "IDAT") idat.push(data);
    else if (soort === "IEND") break;
    p += 12 + lengte;
  }
  if (!kanalen) throw new Error("PNG zonder IHDR");
  const ruw = zlib.inflateSync(Buffer.concat(idat));
  const rij = breedte * kanalen;
  if (ruw.length !== (rij + 1) * hoogte) throw new Error("PNG: verkeerde hoeveelheid beelddata");
  const beeld = Buffer.alloc(rij * hoogte);
  for (let y = 0; y < hoogte; y++) {
    const filter = ruw[y * (rij + 1)];
    if (filter > 4) throw new Error(`PNG: onbekend filter ${filter}`);
    for (let i = 0; i < rij; i++) {
      const a = i >= kanalen ? beeld[y * rij + i - kanalen] : 0; // links
      const b = y > 0 ? beeld[(y - 1) * rij + i] : 0; // boven
      const c = i >= kanalen && y > 0 ? beeld[(y - 1) * rij + i - kanalen] : 0; // linksboven
      let erbij = 0;
      if (filter === 1) erbij = a;
      else if (filter === 2) erbij = b;
      else if (filter === 3) erbij = (a + b) >> 1;
      else if (filter === 4) {
        const pa = Math.abs(b - c);
        const pb = Math.abs(a - c);
        const pc = Math.abs(a + b - 2 * c);
        erbij = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      beeld[y * rij + i] = (ruw[y * (rij + 1) + 1 + i] + erbij) & 255;
    }
  }
  if (kanalen === 4) return { breedte, hoogte, rgba: beeld };
  const rgba = Buffer.alloc(breedte * hoogte * 4, 255);
  for (let i = 0; i < breedte * hoogte; i++) beeld.copy(rgba, i * 4, i * 3, i * 3 + 3);
  return { breedte, hoogte, rgba };
}

/**
 * Maakt van RGBA de BMP-vorm van een laag in een ICO:
 * BITMAPINFOHEADER (40 bytes, hoogte dubbel: beeld + masker), BGRA van onder naar boven (alfa niet
 * voorvermenigvuldigd), dan het AND-masker van 1 bit per beeldpunt (1 = doorzichtig), ook van onder
 * naar boven, elke rij aangevuld tot 32 bits.
 */
export function bmpLaag({ breedte, hoogte, rgba }) {
  const maskerRij = Math.ceil(breedte / 32) * 4;
  const kleur = breedte * hoogte * 4;
  const uit = Buffer.alloc(40 + kleur + maskerRij * hoogte);
  uit.writeUInt32LE(40, 0); // biSize
  uit.writeInt32LE(breedte, 4);
  uit.writeInt32LE(hoogte * 2, 8);
  uit.writeUInt16LE(1, 12); // biPlanes
  uit.writeUInt16LE(32, 14); // biBitCount
  uit.writeUInt32LE(0, 16); // BI_RGB
  uit.writeUInt32LE(kleur + maskerRij * hoogte, 20); // biSizeImage
  for (let y = 0; y < hoogte; y++) {
    const onder = hoogte - 1 - y; // rij in het bestand
    for (let x = 0; x < breedte; x++) {
      const van = (y * breedte + x) * 4;
      const naar = 40 + (onder * breedte + x) * 4;
      uit[naar] = rgba[van + 2];
      uit[naar + 1] = rgba[van + 1];
      uit[naar + 2] = rgba[van];
      uit[naar + 3] = rgba[van + 3];
      if (rgba[van + 3] === 0) uit[40 + kleur + onder * maskerRij + (x >> 3)] |= 0x80 >> (x & 7);
    }
  }
  return uit;
}

/** Bouwt icon.ico uit een PNG per maat (K6): volgorde LAGEN, BMP tot PNG_VANAF, daarna PNG. */
export function bouwIco(pngPerMaat) {
  return schrijfIco(
    LAGEN.map((maat) => {
      const png = pngPerMaat.get(maat);
      if (!png) throw new Error(`geen bron voor de laag van ${maat} px`);
      const beeld = leesPng(png); // ook voor de PNG-laag: controleert 8 bit, RGB(A), niet interlaced
      if (beeld.breedte !== maat || beeld.hoogte !== maat) throw new Error(`de bron van ${maat} px is ${beeld.breedte} x ${beeld.hoogte}`);
      return { maat, vlakken: 1, bits: 32, data: maat >= PNG_VANAF ? png : bmpLaag(beeld) };
    }),
  );
}

function maak() {
  const tijdelijk = fs.mkdtempSync(path.join(os.tmpdir(), "bound-iconen-"));
  const vol = path.join(tijdelijk, "vol");
  const klein = path.join(tijdelijk, "klein");
  try {
    tauriIcon("bound-icoon.svg", vol);
    tauriIcon("bound-icoon-klein.svg", klein, KLEINE_MATEN.flatMap((m) => ["-p", String(m)]));

    // Alleen de bestanden die al in src-tauri/icons/ staan (geen android/ en ios/).
    const namen = fs.readdirSync(doelmap).filter((n) => fs.statSync(path.join(doelmap, n)).isFile());
    for (const naam of namen) {
      const bron = path.join(vol, naam);
      if (!fs.existsSync(bron)) throw new Error(`tauri icon maakte ${naam} niet`);
      if (naam !== "icon.ico") fs.copyFileSync(bron, path.join(doelmap, naam));
    }

    // De lagen van "tauri icon" (PNG) zijn de bron; LG1: 16 en 24 px komen van het silhouet.
    const bronnen = new Map(leesIco(fs.readFileSync(path.join(vol, "icon.ico"))).map((l) => [l.maat, Buffer.from(l.data)]));
    for (const maat of KLEINE_MATEN) bronnen.set(maat, fs.readFileSync(path.join(klein, `${maat}x${maat}.png`)));
    // De laag van 32 en van 64 px zijn hetzelfde beeld als 32x32.png en 64x64.png, de laag van 256 px
    // is 128x128@2x.png (de test vergelijkt ze).
    bronnen.set(32, fs.readFileSync(path.join(vol, "32x32.png")));
    bronnen.set(64, fs.readFileSync(path.join(vol, "64x64.png")));
    bronnen.set(256, fs.readFileSync(path.join(vol, "128x128@2x.png")));
    const ico = bouwIco(bronnen);
    fs.writeFileSync(path.join(doelmap, "icon.ico"), ico);
    const lagen = leesIco(ico);
    console.log(`${namen.length} bestanden in src-tauri/icons/ gemaakt; icon.ico: ${lagen.map((l) => l.maat).join(", ")} px`);
  } finally {
    fs.rmSync(tijdelijk, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) maak();
