// LG1 (plan 0.9.8): het programma-icoon van Bound.
// Inkt op papier, marge 6 %; tot 24 px het silhouet, vanaf 32 px het volle logo.
// De iconen worden gemaakt met img/logo/maak-iconen.mjs (die test draait het script niet: te zwaar, W1).
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const hoofdmap = resolve(__dirname, "..", "..");
const pad = (...delen: string[]) => resolve(hoofdmap, ...delen);
const PNG_KOP = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

interface Laag {
  breedte: number;
  hoogte: number;
  grootte: number;
  plek: number;
  data: Buffer;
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

  it("icon.ico heeft de lagen 16, 24, 32, 48, 64 en 256 px", () => {
    expect(lagen.map((l) => l.breedte)).toEqual([16, 24, 32, 48, 64, 256]);
    for (const laag of lagen) expect(laag.hoogte).toBe(laag.breedte);
  });

  it("elke laag is een PNG van de juiste maat", () => {
    for (const laag of lagen) {
      expect([...laag.data.subarray(0, 8)]).toEqual(PNG_KOP);
      // IHDR: breedte en hoogte staan op byte 16 en 20
      expect(laag.data.readUInt32BE(16)).toBe(laag.breedte);
      expect(laag.data.readUInt32BE(20)).toBe(laag.hoogte);
      // het laatste blok is IEND: de laag is niet afgekapt
      expect(laag.data.subarray(laag.data.length - 8, laag.data.length - 4).toString("latin1")).toBe("IEND");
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
  });
});
