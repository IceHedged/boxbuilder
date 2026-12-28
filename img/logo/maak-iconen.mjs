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
// 4. In icon.ico worden de lagen 16 en 24 px het silhouet (LG1: tot 24 px geen binnenlijnen);
//    vanaf 32 px blijft het volle logo. 32x32.png blijft dus ook het volle logo.
//
// Let op: src-tauri/app-icon.png is niet de bron. Een kale "npm run tauri icon" zet het oude icoon terug.
// Geen bibliotheek (W7): alleen Node en de tauri-CLI die al in het project zit.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const hier = path.dirname(fileURLToPath(import.meta.url));
const hoofdmap = path.resolve(hier, "..", "..");
const doelmap = path.join(hoofdmap, "src-tauri", "icons");
const PNG_KOP = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const KLEINE_MATEN = [16, 24];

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

    // LG1: de lagen 16 en 24 px van icon.ico worden het silhouet.
    const lagen = leesIco(fs.readFileSync(path.join(vol, "icon.ico")));
    for (const maat of KLEINE_MATEN) {
      const laag = lagen.find((l) => l.maat === maat);
      if (!laag) throw new Error(`icon.ico heeft geen laag van ${maat} px`);
      const png = fs.readFileSync(path.join(klein, `${maat}x${maat}.png`));
      if (!png.subarray(0, 8).equals(PNG_KOP)) throw new Error(`${maat}x${maat}.png is geen PNG`);
      laag.data = png;
      laag.vlakken = 1;
      laag.bits = 32;
    }
    fs.writeFileSync(path.join(doelmap, "icon.ico"), schrijfIco(lagen));
    console.log(`${namen.length} bestanden in src-tauri/icons/ gemaakt; icon.ico: ${lagen.map((l) => l.maat).join(", ")} px`);
  } finally {
    fs.rmSync(tijdelijk, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) maak();
