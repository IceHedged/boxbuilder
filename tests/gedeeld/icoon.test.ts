// LG1 (plan 0.9.8): het programma-icoon van Bound.
// Inkt op papier, marge 6 %; tot 24 px het silhouet, vanaf 32 px het volle logo.
// K6 (0.9.8 stap F): icon.ico begint met 32 px; lagen tot en met 64 px zijn BMP, 256 px is PNG.
// De iconen worden gemaakt met img/logo/maak-iconen.mjs (die test draait het script niet: te zwaar, W1).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

const hoofdmap = resolve(__dirname, "..", "..");
const pad = (...delen: string[]) => resolve(hoofdmap, ...delen);
const PNG_KOP = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

interface Laag {
  breedte: number;
  hoogte: number;
  kleuren: number;
  gereserveerd: number;
  vlakken: number;
  bits: number;
  grootte: number;
  plek: number;
  data: Buffer;
}

interface Beeld {
  breedte: number;
  hoogte: number;
  /** RGBA, 8 bit per kanaal, van boven naar beneden. */
  rgba: Buffer;
}

/** De namen van de blokken van een PNG, in volgorde. */
function pngBlokken(buf: Buffer): string[] {
  const namen: string[] = [];
  for (let p = 8; p < buf.length; p += 12 + buf.readUInt32BE(p)) namen.push(buf.subarray(p + 4, p + 8).toString("latin1"));
  return namen;
}

/** PNG naar RGBA; alleen 8 bit RGBA, niet interlaced (los van maak-iconen.mjs geschreven). */
function leesPng(buf: Buffer): Beeld {
  expect([...buf.subarray(0, 8)]).toEqual(PNG_KOP);
  const breedte = buf.readUInt32BE(16);
  const hoogte = buf.readUInt32BE(20);
  expect([buf[24], buf[25], buf[28]]).toEqual([8, 6, 0]);
  const idat: Buffer[] = [];
  for (let p = 8; p < buf.length; p += 12 + buf.readUInt32BE(p)) {
    if (buf.subarray(p + 4, p + 8).toString("latin1") === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + buf.readUInt32BE(p)));
  }
  const ruw = inflateSync(Buffer.concat(idat));
  const rij = breedte * 4;
  expect(ruw.length).toBe((rij + 1) * hoogte);
  const rgba = Buffer.alloc(rij * hoogte);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < hoogte; y++) {
    const filter = ruw.readUInt8(y * (rij + 1));
    expect(filter).toBeLessThanOrEqual(4);
    for (let i = 0; i < rij; i++) {
      const links = i >= 4 ? rgba.readUInt8(y * rij + i - 4) : 0;
      const boven = y > 0 ? rgba.readUInt8((y - 1) * rij + i) : 0;
      const schuin = i >= 4 && y > 0 ? rgba.readUInt8((y - 1) * rij + i - 4) : 0;
      const erbij = [0, links, boven, (links + boven) >> 1, paeth(links, boven, schuin)][filter] ?? 0;
      rgba.writeUInt8((ruw.readUInt8(y * (rij + 1) + 1 + i) + erbij) & 255, y * rij + i);
    }
  }
  return { breedte, hoogte, rgba };
}

/** BMP-laag van een ICO (40 bytes kop, BGRA van onder naar boven) naar RGBA van boven naar beneden. */
function leesBmpLaag(d: Buffer): Beeld {
  const breedte = d.readInt32LE(4);
  const hoogte = d.readInt32LE(8) / 2;
  const rgba = Buffer.alloc(breedte * hoogte * 4);
  for (let y = 0; y < hoogte; y++) {
    for (let x = 0; x < breedte; x++) {
      const van = 40 + ((hoogte - 1 - y) * breedte + x) * 4;
      const naar = (y * breedte + x) * 4;
      rgba.writeUInt8(d.readUInt8(van + 2), naar);
      rgba.writeUInt8(d.readUInt8(van + 1), naar + 1);
      rgba.writeUInt8(d.readUInt8(van), naar + 2);
      rgba.writeUInt8(d.readUInt8(van + 3), naar + 3);
    }
  }
  return { breedte, hoogte, rgba };
}

/** ICO: kop van 6 bytes, per laag 16 bytes (b, h, kleuren, 0, vlakken, bits, grootte, plek). */
function leesIco(buf: Buffer): Laag[] {
  expect(buf.readUInt16LE(0)).toBe(0);
  expect(buf.readUInt16LE(2)).toBe(1); // 1 = icoon
  const aantal = buf.readUInt16LE(4);
  const lagen: Laag[] = [];
  for (let i = 0; i < aantal; i++) {
    const p = 6 + i * 16;
    const grootte = buf.readUInt32LE(p + 8);
    const plek = buf.readUInt32LE(p + 12);
    lagen.push({
      breedte: buf[p] || 256, // 0 betekent 256
      hoogte: buf[p + 1] || 256,
      kleuren: buf.readUInt8(p + 2),
      gereserveerd: buf.readUInt8(p + 3),
      vlakken: buf.readUInt16LE(p + 4),
      bits: buf.readUInt16LE(p + 6),
      grootte,
      plek,
      data: buf.subarray(plek, plek + grootte),
    });
  }
  return lagen;
}

describe("LG1: programma-icoon", () => {
  const ico = readFileSync(pad("src-tauri", "icons", "icon.ico"));
  const lagen = leesIco(ico);

  const icoonPng = (naam: string) => readFileSync(pad("src-tauri", "icons", naam));

  // K6 (0.9.8 stap F): het logo was in de taakbalk van Windows niet zichtbaar. Tauri haalt het
  // vensterpictogram met LoadImage uit de exe (rc.exe zet icon.ico erin). De zekerste vorm:
  // 32 px eerst, kleine lagen als BMP, alleen 256 px als PNG, vlakken 1 en bits 32.
  it("K6: icon.ico heeft de lagen 32, 16, 24, 48, 64 en 256 px, 32 px eerst", () => {
    expect(lagen.map((l) => l.breedte)).toEqual([32, 16, 24, 48, 64, 256]);
    for (const laag of lagen) expect(laag.hoogte).toBe(laag.breedte);
  });

  it("K6: in de inhoudsopgave heeft elke laag 1 vlak, 32 bits en geen palet", () => {
    for (const laag of lagen) {
      expect(laag.vlakken, `${laag.breedte} px`).toBe(1);
      expect(laag.bits, `${laag.breedte} px`).toBe(32);
      expect(laag.kleuren).toBe(0);
      expect(laag.gereserveerd).toBe(0);
    }
  });

  it("K6: de lagen tot en met 64 px zijn een 32-bits BMP met dubbele hoogte en een AND-masker", () => {
    const klein = lagen.filter((l) => l.breedte < 256);
    expect(klein).toHaveLength(5);
    for (const laag of klein) {
      const d = laag.data;
      const m = laag.breedte;
      const maskerRij = Math.ceil(m / 32) * 4;
      expect([...d.subarray(0, 8)]).not.toEqual(PNG_KOP);
      expect(d.readUInt32LE(0)).toBe(40); // BITMAPINFOHEADER
      expect(d.readInt32LE(4)).toBe(m);
      expect(d.readInt32LE(8)).toBe(2 * m); // beeld + masker
      expect(d.readUInt16LE(12)).toBe(1); // vlakken
      expect(d.readUInt16LE(14)).toBe(32); // bits per beeldpunt
      expect(d.readUInt32LE(16)).toBe(0); // BI_RGB: niet samengeperst
      expect(d.readUInt32LE(20)).toBe(m * m * 4 + maskerRij * m);
      expect(d.readUInt32LE(32)).toBe(0); // geen palet
      expect(d.length).toBe(40 + m * m * 4 + maskerRij * m);
      // masker: 1 = doorzichtig, precies waar alfa 0 is; de vulling van de rij is 0
      const { rgba } = leesBmpLaag(d);
      for (let y = 0; y < m; y++) {
        const rij = d.subarray(40 + m * m * 4 + (m - 1 - y) * maskerRij).subarray(0, maskerRij);
        for (let x = 0; x < maskerRij * 8; x++) {
          const bit = (rij.readUInt8(x >> 3) >> (7 - (x & 7))) & 1;
          expect(bit).toBe(x < m && rgba.readUInt8((y * m + x) * 4 + 3) === 0 ? 1 : 0);
        }
      }
    }
  });

  it("K6: de BMP-lagen van 32 en 64 px geven dezelfde beeldpunten als 32x32.png en 64x64.png", () => {
    for (const maat of [32, 64]) {
      const laag = lagen.find((l) => l.breedte === maat)!;
      const bron = leesPng(icoonPng(`${maat}x${maat}.png`));
      const terug = leesBmpLaag(laag.data);
      expect([terug.breedte, terug.hoogte]).toEqual([maat, maat]);
      expect([bron.breedte, bron.hoogte]).toEqual([maat, maat]);
      expect(terug.rgba.equals(bron.rgba), `${maat} px`).toBe(true);
    }
  });

  it("K6: alleen de laag van 256 px is een PNG, gelijk aan 128x128@2x.png", () => {
    const laag = lagen.find((l) => l.breedte === 256)!;
    expect([...laag.data.subarray(0, 8)]).toEqual(PNG_KOP);
    expect(laag.data.equals(icoonPng("128x128@2x.png"))).toBe(true);
    // het laatste blok is IEND: de laag is niet afgekapt
    expect(laag.data.subarray(laag.data.length - 8, laag.data.length - 4).toString("latin1")).toBe("IEND");
    expect(leesPng(laag.data).breedte).toBe(256);
  });

  it("K6: elke laag heeft beeld (niet leeg, niet één kleur) en de hoeken zijn papier", () => {
    for (const laag of lagen) {
      const { rgba } = laag.breedte < 256 ? leesBmpLaag(laag.data) : leesPng(laag.data);
      const kleuren = new Set<number>();
      for (let i = 0; i < rgba.length; i += 4) kleuren.add(rgba.readUInt32BE(i));
      expect(kleuren.size, `${laag.breedte} px`).toBeGreaterThan(2);
      expect(rgba.readUInt32BE(0)).toBe(0xfaf5eaff); // TH2: papier, dekkend
    }
  });

  it("K6: elke PNG in src-tauri/icons/ is RGBA van 8 bit, niet interlaced, zonder extra blokken", () => {
    const namen = readdirSync(pad("src-tauri", "icons")).filter((n) => n.endsWith(".png"));
    expect(namen.length).toBeGreaterThanOrEqual(15);
    for (const naam of namen) {
      const png = icoonPng(naam);
      expect([...png.subarray(0, 8)], naam).toEqual(PNG_KOP);
      expect(png[24], naam).toBe(8); // bitdiepte
      expect(png[25], naam).toBe(6); // kleurtype RGBA (niet grijs, niet geïndexeerd)
      expect(png[28], naam).toBe(0); // niet interlaced
      expect(new Set(pngBlokken(png)), naam).toEqual(new Set(["IHDR", "IDAT", "IEND"]));
    }
  });

  it("grootte en plek van de lagen sluiten op elkaar aan", () => {
    let plek = 6 + 16 * lagen.length;
    for (const laag of lagen) {
      expect(laag.plek).toBe(plek);
      plek += laag.grootte;
    }
    expect(plek).toBe(ico.length);
  });

  it("de bestanden van bundle.icon bestaan", () => {
    const conf = JSON.parse(readFileSync(pad("src-tauri", "tauri.conf.json"), "utf8")) as {
      bundle: { icon: string[] };
    };
    expect(conf.bundle.icon).toContain("icons/icon.ico");
    for (const naam of conf.bundle.icon) expect(existsSync(pad("src-tauri", naam)), naam).toBe(true);
  });

  it("32x32.png is een PNG van 32 px (het volle logo)", () => {
    const png = readFileSync(pad("src-tauri", "icons", "32x32.png"));
    expect([...png.subarray(0, 8)]).toEqual(PNG_KOP);
    expect(png.readUInt32BE(16)).toBe(32);
  });

  describe.each([
    ["bound-icoon.svg", "bound-logo.svg"],
    ["bound-icoon-klein.svg", "bound-logo-klein.svg"],
  ])("%s", (icoon, bron) => {
    const svg = readFileSync(pad("img", "logo", icoon), "utf8");

    it("bevat precies de twee kleuren van TH2: inkt op papier", () => {
      const kleuren = new Set((svg.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).map((k) => k.toLowerCase()));
      expect([...kleuren].sort()).toEqual(["#2a2620", "#faf5ea"]);
      expect(svg).toMatch(/<rect[^>]*fill="#faf5ea"/); // het vlak is papier
      expect(svg).toMatch(/<path[^>]*fill="#2a2620"/); // het logo is inkt
      expect(svg).not.toMatch(/rgb\(|hsl\(|<metadata/);
    });

    it(`is een vierkant omhulsel rond het pad van ${bron}`, () => {
      const vak = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
      expect(vak?.[1]).toBe(vak?.[2]);
      const padVan = (tekst: string) => /<path[^>]*\sd="([^"]+)"/.exec(tekst)?.[1];
      expect(padVan(svg)).toBeTruthy();
      expect(padVan(svg)).toBe(padVan(readFileSync(pad("img", "logo", bron), "utf8")));
    });

    it("heeft een marge van 6 %: de langste zijde van het logo vult 88 % van het vlak", () => {
      const vak = Number(/viewBox="0 0 (\d+) /.exec(svg)?.[1]);
      const schaal = Number(/scale\(([\d.]+)\)/.exec(svg)?.[1]);
      // kader van het pad in de bron (1400 x 1400): y 27 … 1340
      expect(((1340 - 27) * schaal) / vak).toBeCloseTo(0.88, 3);
    });
  });

  it("het script img/logo/maak-iconen.mjs bestaat en noemt beide bronnen", () => {
    const script = readFileSync(pad("img", "logo", "maak-iconen.mjs"), "utf8");
    expect(script).toContain("bound-icoon.svg");
    expect(script).toContain("bound-icoon-klein.svg");
    expect(script).toContain("node img/logo/maak-iconen.mjs");
    // K6: het script legt de volgorde en de vorm van de lagen vast
    expect(script).toContain("LAGEN = [32, 16, 24, 48, 64, 256]");
    expect(script).toContain("PNG_VANAF = 256");
  });
});
