// Plan 0.7.1, WT-11 (WP1–WP4): de wikkel als PDF: één pagina A4 staand, lettertype ingebouwd, klein en snel.
// Zwaar (jsdom + svg2pdf, > 1 s): draait met `npm run test:zwaar`. WT-10 (beeld) staat in tests/ui/wikkel.spec.ts.
import { readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { eigenBron, leesAfbeelding } from "../../../src/gedeeld/wikkel/afbeelding";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { geenBron } from "../../../src/gedeeld/wikkel/afbeelding";
import { maakWikkelPdf, type WikkelInstellingen, type WikkelLetters } from "../../../src/gedeeld/wikkel/pdf";
import { expand, leesPatroon, type Patroon } from "../../../src/stab/kern/patroon";
import { patroonBron } from "../../../src/stab/wikkel/bron-patroon";
import { zetDom } from "../../helpers/dom";
import { grens } from "../../helpers/snelheid";

beforeAll(zetDom);
const lees = (n: string) => readFileSync(new URL(`../../../src/gedeeld/fonts/${n}`, import.meta.url)).toString("base64");
const letters = async (): Promise<WikkelLetters> => ({ regulier: lees("SortsMillGoudy-Regular.ttf"), cursief: lees("SortsMillGoudy-Italic.ttf") });
const inst: WikkelInstellingen = { merk: "Atelier Zadoks", binding: "Schildpadschil", jp: "kikko-toji", voorkantRechts: true, snijlijnen: true };
const patroon = () => {
  const r = leesPatroon(readFileSync("tests/gedeeld/wikkel/data/kikko-99.json", "utf8"));
  if (!r.ok) throw new Error("ongeldig");
  return expand(r.patroon as Patroon, 99);
};

/** Een PNG van b × h: linkerhelft rood, rechterhelft blauw (zodat de draaiing te zien is). */
function tweeKleurenPng(b: number, h: number): Uint8Array {
  const crcT = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf: Buffer) => {
    let c = 0xffffffff;
    for (const x of buf) c = crcT[(c ^ x) & 0xff]! ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const stuk = (soort: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(soort, "ascii"), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const kop = Buffer.alloc(13);
  kop.writeUInt32BE(b, 0);
  kop.writeUInt32BE(h, 4);
  kop[8] = 8;
  kop[9] = 2;
  const rij = Buffer.alloc(1 + 3 * b);
  for (let x = 0; x < b; x++) [rij[1 + 3 * x], rij[2 + 3 * x], rij[3 + 3 * x]] = x < b / 2 ? [255, 0, 0] : [0, 0, 255];
  const data = Buffer.concat(Array.from({ length: h }, () => rij));
  return new Uint8Array(Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), stuk("IHDR", kop), stuk("IDAT", deflateSync(data)), stuk("IEND", Buffer.alloc(0))]));
}

describe("WT-11: PDF", () => {
  it("één pagina A4 staand, Sorts Mill Goudy ingebed, < 300 kB, < 300 ms", async () => {
    const bron = patroonBron(patroon());
    await maakWikkelPdf(wikkel99, inst, bron, "t", undefined, letters); // opwarmen
    const t0 = performance.now();
    const pdf = await maakWikkelPdf(wikkel99, inst, bron, "Wikkel", "Afdrukken op 100 %", letters);
    const duur = performance.now() - t0;
    const tekst = new TextDecoder("latin1").decode(pdf);
    expect((tekst.match(/\/Type \/Page\b/g) ?? []).length).toBe(1);
    expect(tekst).toMatch(/\/MediaBox \[0 0 595\.2\d* 841\.8\d*\]/);
    expect(tekst).toContain("/FontFile2");
    expect(tekst).toContain("Sorts#20Mill#20Goudy");
    expect(tekst).toContain("Afdrukken op 100 %");
    expect(pdf.length).toBeLessThan(300_000);
    expect(duur).toBeLessThan(grens(300));
  });
  it("zonder afbeelding en met een eigen PNG: ook één pagina", async () => {
    const zonder = await maakWikkelPdf(wikkel99, inst, geenBron, "t", undefined, letters);
    expect(zonder.length).toBeGreaterThan(1000);
    const img = leesAfbeelding(tweeKleurenPng(200, 100))!;
    const met = await maakWikkelPdf(wikkel99, inst, eigenBron(img, "onder"), "t", undefined, letters);
    expect((new TextDecoder("latin1").decode(met).match(/\/Type \/Page\b/g) ?? []).length).toBe(1);
    expect(met.length).toBeGreaterThan(zonder.length);
  });
});
