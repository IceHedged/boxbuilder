// H25.15, stap 8: de controle van het geschreven snijbestand (CR1, CR2, CR3, CR6, CR7).
import { describe, expect, it } from "vitest";
import { controleer } from "../../../src/boxbuilder/kern/cricut/controle";
import { schrijf } from "../../../src/boxbuilder/kern/cricut/schrijven";
import { snijlijnen } from "../../../src/boxbuilder/kern/cricut/snijlijnen";
import type { BewerktDeel, MatIndeling, Pad, Plaats, Punt } from "../../../src/boxbuilder/kern/cricut/soorten";

const D = 3.65;
const vak = (x: number, y: number, b: number, h: number): Pad => ({ groep: "snijden", punten: [{ x, y }, { x: x + b, y }, { x: x + b, y: y + h }, { x, y: y + h }], gesloten: true });
const lijn = (a: Punt, b: Punt, groep: Pad["groep"] = "snijden"): Pad => ({ groep, punten: [a, b], gesloten: false });
const ankersnede = lijn({ x: 0, y: 0 }, { x: 1.825, y: 1.825 });
type Mat = Pick<MatIndeling, "mat" | "stuk" | "rand" | "blok">;
const mat = (blok: { b: number; h: number }, extra: Partial<Mat> = {}): Mat => ({ mat: "klein", stuk: { breedte: 210, hoogte: 297 }, rand: 10, blok, ...extra });
const regels = (svg: string, m: Mat) => controleer(svg, m).fouten.map((f) => f.regel);

const blok = { b: D + 100, h: D + 50 };
const goed: Pad[] = [ankersnede, vak(D, D, 100, 50), lijn({ x: D, y: D + 25 }, { x: D + 100, y: D + 25 }, "rillen"), lijn({ x: 40, y: 20 }, { x: 44, y: 25 }, "schrijven")];

describe("stap 8: controle", () => {
  it("stap 8: een goed bestand is goed", () => {
    expect(controleer(schrijf(goed, blok, "proef"), mat(blok))).toEqual({ goed: true, fouten: [] });
  });
  it("stap 8: een goed bestand met rand 6,35 en zonder ankersnede is goed", () => {
    const b = { b: 100, h: 50 };
    expect(controleer(schrijf([vak(0, 0, 100, 50)], b, "proef"), mat(b, { rand: 6.35 })).goed).toBe(true);
  });
  it("stap 8, CR1: een met opzet verschoven deel buiten de rand wordt geweigerd", () => {
    // het stuk is 210 breed: de snijlijn mag tot 210 − 6,35 − 10 = 193,65
    const b = { b: 194, h: D + 50 };
    const uit = controleer(schrijf([ankersnede, vak(D, D, 100, 50), vak(D + 110, D, 194 - D - 110, 30)], b, "proef"), mat(b));
    expect(uit.goed).toBe(false);
    expect(uit.fouten.map((f) => f.regel)).toEqual(["CR1"]);
    // op de rand zelf is het goed
    const c = { b: 193.65, h: D + 50 };
    expect(controleer(schrijf([ankersnede, vak(D, D, 100, 50), vak(D + 110, D, 193.65 - D - 110, 30)], c, "proef"), mat(c)).goed).toBe(true);
  });
  it("CR1: een deel te dicht bij de linkerbovenhoek wordt geweigerd; de ankersnede zelf niet", () => {
    const b = { b: 100, h: 50 };
    expect(regels(schrijf([ankersnede, vak(2, 2, 98, 48)], b, "proef"), mat(b))).toEqual(["CR1"]);
    // een schuine lijn vanaf (0, 0) die niet het eerste pad is, is geen ankersnede
    expect(regels(schrijf([vak(D, D, 100, 50), ankersnede], blok, "proef"), mat(blok))).toEqual(["CR1"]);
  });
  it("stap 8, CR2: een dubbel lijnstuk wordt geweigerd", () => {
    const dubbel = [...goed, lijn({ x: D + 20, y: D }, { x: D + 60, y: D })];
    expect(regels(schrijf(dubbel, blok, "proef"), mat(blok))).toEqual(["CR2"]);
    // raken in het verlengde is geen dubbel lijnstuk
    const b = { b: D + 150, h: D + 50 };
    expect(controleer(schrijf([...goed, lijn({ x: D + 100, y: D }, { x: D + 150, y: D })], b, "proef"), mat(b)).goed).toBe(true);
  });
  it("stap 8, CR3: een te groot blok wordt geweigerd", () => {
    const b = { b: D + 290, h: D + 50 };
    const m = mat(b, { stuk: { breedte: 400, hoogte: 304.8 } });
    expect(regels(schrijf([ankersnede, vak(D, D, 290, 50)], b, "proef"), m)).toEqual(["CR3"]);
    // 292,1 × 400 past op de grote mat, niet op de kleine
    const lang = { b: 292.1, h: 400 };
    const stuk = { breedte: 320, hoogte: 450 };
    const svg = schrijf([ankersnede, vak(D, D, 292.1 - D, 400 - D)], lang, "proef");
    expect(regels(svg, mat(lang, { stuk }))).toEqual(["CR3"]);
    expect(controleer(svg, mat(lang, { stuk, mat: "groot" })).goed).toBe(true);
  });
  it("stap 8, CR7: een <text> wordt geweigerd", () => {
    const svg = schrijf(goed, blok, "proef").replace("</svg>", '<text x="10" y="10">A</text>\n</svg>');
    expect(regels(svg, mat(blok))).toEqual(["CR7"]);
    expect(regels(schrijf(goed, blok, "proef").replace(" Z", " l 1 1 Z"), mat(blok))).toContain("CR7");
  });
  it("CR6: het blok klopt niet met de paden, of de paden beginnen niet op (0, 0)", () => {
    const svg = schrijf(goed, blok, "proef");
    expect(regels(svg, mat({ b: blok.b + 1, h: blok.h }))).toEqual(["CR6", "CR6", "CR6"]);
    // zonder ankersnede beginnen de paden op (3,65; 3,65)
    expect(regels(schrijf(goed.slice(1), blok, "proef"), mat(blok))).toEqual(["CR6", "CR6"]);
    // de viewBox klopt niet met het blok
    expect(regels(svg.replace(/viewBox="0 0 [\d.]+/, 'viewBox="0 0 300.000'), mat(blok))).toEqual(["CR6"]);
    expect(regels(svg.replace(/width="[\d.]+mm"/, 'width="90mm"'), mat(blok))).toEqual(["CR6"]);
  });
  it("stap 8: de keten snijlijnen, schrijven, controle is goed voor delen tegen elkaar (CR1, CR2, CR6)", () => {
    const deel = (code: string, b: number, h: number): BewerktDeel => ({
      id: code, code, looprichting: null, b, h, verschuiving: { x: 0, y: 0 }, rillen: [{ van: { x: 0, y: h / 2 }, naar: { x: b, y: h / 2 } }], sneden: [], zonderOvermaat: false, losStuk: false,
      contour: [{ x: 0, y: 0 }, { x: b, y: 0 }, { x: b, y: h }, { x: 0, y: h }],
    });
    const zet = (d: BewerktDeel, x: number, y: number, gedraaid = false): Plaats => ({ deel: d, x, y, b: gedraaid ? d.h : d.b, h: gedraaid ? d.b : d.h, gedraaid });
    const plaatsen = [zet(deel("A", 50, 30), D, D), zet(deel("B", 40, 30), D + 50, D), zet(deel("C", 90, 20), D, D + 30), zet(deel("E", 60, 25), D + 90, D, true)];
    const m: MatIndeling = { mat: "klein", stuk: { breedte: 210, hoogte: 297 }, bron: "vel", rand: 10, smalleRand: false, plaatsen, blok: { b: D + 115, h: D + 60 } };
    expect(controleer(schrijf(snijlijnen(m), m.blok, "keten"), m)).toEqual({ goed: true, fouten: [] });
    // zonder samenvoegen (elke contour heel) weigert de controle het bestand met CR2
    const los = plaatsen.map((pl) => vak(pl.x, pl.y, pl.b, pl.h));
    expect(regels(schrijf([ankersnede, ...los], m.blok, "keten"), m)).toEqual(["CR2"]);
  });
  it("CR1, CR5: een korte schuine snede vanaf (0, 0) is alleen de ankersnede als zij bij de rand hoort", () => {
    // rand 10: a = 1,825; een snede naar (1, 1) is een gewone snijlijn te dicht bij de velrand
    const kort = lijn({ x: 0, y: 0 }, { x: 1, y: 1 });
    expect(regels(schrijf([kort, vak(D, D, 100, 50)], blok, "proef"), mat(blok))).toEqual(["CR1"]);
  });
  it("CR6, CR7: een viewBox die niet op (0, 0) begint, een gevuld pad en commentaar worden geweigerd", () => {
    const svg = schrijf(goed, blok, "proef");
    expect(regels(svg.replace('viewBox="0 0', 'viewBox="1 0'), mat(blok))).toEqual(["CR6"]);
    expect(regels(svg.replace('fill="none"', 'fill="#000000"'), mat(blok))).toEqual(["CR7"]);
    expect(regels(svg.replace("</svg>", "<!-- x -->\n</svg>"), mat(blok))).toEqual(["CR7"]);
    expect(regels(svg.replace('<g id="rillen">', "<g id=\"rillen\" transform='scale(2)'>"), mat(blok))).toEqual(["CR7"]);
  });
  it("stap 8: een leeg of kapot bestand is fout, zonder uitzondering", () => {
    expect(controleer("", mat(blok)).goed).toBe(false);
    expect(controleer(schrijf([], blok, "leeg"), mat(blok)).fouten.map((f) => f.regel)).toContain("CR6");
    expect(controleer(schrijf(goed, { b: NaN, h: Infinity }, "x"), mat(blok)).goed).toBe(false);
  });
});
