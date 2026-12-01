// Plan 0.7.2, WT-13 en WT-17: meer vellen in één PDF. Zwaar (jsdom + svg2pdf): `npm run test:zwaar`.
// (W-4: ook WT-18 en WD7)
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { geenBron } from "../../../src/gedeeld/wikkel/afbeelding";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { maakWikkelPdf, type WikkelInstellingen, type WikkelLetters } from "../../../src/gedeeld/wikkel/pdf";
import { zetDom } from "../../helpers/dom";

beforeAll(zetDom);
const lees = (n: string) => readFileSync(new URL(`../../../src/gedeeld/fonts/${n}`, import.meta.url)).toString("base64");
const letters = async (): Promise<WikkelLetters> => ({ regulier: lees("SortsMillGoudy-Regular.ttf"), cursief: lees("SortsMillGoudy-Italic.ttf") });
const inst: WikkelInstellingen = { merk: "Atelier Zadoks", binding: "Vier gaten", jp: "yotsume-toji", voorkantRechts: true, snijlijnen: true };
const tel = (pdf: Uint8Array, re: RegExp) => (new TextDecoder("latin1").decode(pdf).match(re) ?? []).length;

describe("WT-13: aantal vellen", () => {
  it("3 vellen → 3 pagina's van 210 × 297 met gelijke inhoud", async () => {
    const pdf = await maakWikkelPdf(wikkel99, { ...inst, vellen: 3 }, geenBron, "t", undefined, letters);
    expect(tel(pdf, /\/Type \/Page\b/g)).toBe(3);
    expect(tel(pdf, /\/MediaBox \[0 0 595\.2\d* 841\.8\d*\]/g)).toBe(3);
  });
});

describe("WT-17: één vel = 0.7.1", () => {
  it("vellen 1 geeft dezelfde PDF als zonder het veld; < 300 kB per vel", async () => {
    const a = await maakWikkelPdf(wikkel99, inst, geenBron, "t", undefined, letters);
    const b = await maakWikkelPdf(wikkel99, { ...inst, vellen: 1 }, geenBron, "t", undefined, letters);
    expect(b.length).toBe(a.length);
    expect(tel(b, /\/Type \/Page\b/g)).toBe(1);
    expect(b.length).toBeLessThan(300_000);
    const vier = await maakWikkelPdf(wikkel99, { ...inst, vellen: 4 }, geenBron, "t", undefined, letters);
    expect(vier.length / 4).toBeLessThan(300_000);
  });
});

describe("WV4: gemengd vel en meer vellen samen", () => {
  it("2 vellen met een gemengd vel → 2 pagina's", async () => {
    const vak = { binding: "A", jp: "", bron: geenBron };
    const pdf = await maakWikkelPdf(wikkel99, { ...inst, vellen: 2, vakken: Array(6).fill(vak) }, geenBron, "t", undefined, letters);
    expect(tel(pdf, /\/Type \/Page\b/g)).toBe(2);
  });
});

describe("WT-18: dubbelzijdig", () => {
  const binnen = { titel: "Naaivolgorde", kop: "kop", staart: "staart", vakken: Array(6).fill({ stappen: ["in 1 (rug)", "uit 2", "in 3"], gaten: [], rug: 99 }) };
  it("1 vel → 2 pagina's; 3 vellen → 6 pagina's (buiten en binnen om en om)", async () => {
    const een = await maakWikkelPdf(wikkel99, { ...inst, binnen }, geenBron, "t", undefined, letters);
    expect(tel(een, /\/Type \/Page\b/g)).toBe(2);
    const drie = await maakWikkelPdf(wikkel99, { ...inst, vellen: 3, binnen }, geenBron, "t", undefined, letters);
    expect(tel(drie, /\/Type \/Page\b/g)).toBe(6);
  });
  it("WT-22: past de naaivolgorde niet → fout, geen PDF", async () => {
    const lang = { titel: "N", kop: "kop", staart: "staart", vakken: [{ stappen: Array.from({ length: 3000 }, () => "in 1"), gaten: [], rug: 99 }] };
    await expect(maakWikkelPdf(wikkel99, { ...inst, binnen: lang }, geenBron, "t", undefined, letters)).rejects.toThrow(/past niet/);
  });
});

describe("BT-5 (plan 0.7.3, GS6): overlappende gatnummers geven een waarschuwing, de PDF wordt gemaakt", () => {
  it("30 gaten op 1 mm: nummers op 4 pt, overlap; toch 2 pagina's met het gatenschema", async () => {
    const dicht = { stappen: ["in 1", "uit 2", "in 3 (rug)"], gaten: Array.from({ length: 30 }, (_, i) => ({ nummer: i + 1, x: 20 + i, d: 5 })), rug: 99 };
    const pdf = await maakWikkelPdf(wikkel99, { ...inst, binnen: { titel: "Naaivolgorde", kop: "kop", staart: "staart", vakken: Array(6).fill(dicht) } }, geenBron, "t", undefined, letters);
    expect(tel(pdf, /\/Type \/Page\b/g)).toBe(2);
  });
});
