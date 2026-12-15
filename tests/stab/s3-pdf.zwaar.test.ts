// Plan 0.7, S3, K6: de template als PDF: twee pagina's A4 liggend, Libron ingebed, het patroon als bijlage
// (en terug te lezen, ook uit een template van de Python-versie).
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { expand, leesPatroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { calc } from "../../src/stab/kern/draad";
import { maakTemplate } from "../../src/stab/teken/template";
import { maakStappenblad } from "../../src/stab/teken/stappenblad";
import { leesSvg, maakStabPdf } from "../../src/stab/pdf/pdf";
import { maakHandleiding } from "../../src/stab/teken/handleiding";
import { leesBijlage } from "../../src/stab/pdf/bijlage";
import { testLetters } from "../helpers/letters";
import { zetDom } from "../helpers/dom";
import { grens } from "../helpers/snelheid";

const REF = "tests/stab/referentie";
beforeAll(zetDom);

describe("K6: patroon in de PDF en eruit", () => {
  it("leest het patroon uit een template van de Python-versie", () => {
    const tekst = leesBijlage(new Uint8Array(readFileSync(`${REF}/lotus_template_210.pdf`)));
    expect(JSON.parse(tekst!)).toEqual(JSON.parse(readFileSync(`${REF}/patronen/lotus.json`, "utf8")));
  });

  it("lotus 210: template-PDF met 2 pagina's, Libron, bijlage terug te lezen", async () => {
    const bron = readFileSync(`${REF}/patronen/lotus.json`, "utf8");
    const r = leesPatroon(bron);
    if (!r.ok) throw new Error();
    const inst = expand(r.patroon, 210);
    const t = maakTemplate(inst, calc(inst, write(inst)), "en");
    expect(t.problemen).toEqual([]);
    const pdf = await maakStabPdf(t.paginas.map((svg) => ({ svg, formaat: "liggend" as const })), t.titel, bron, testLetters);
    const tekst = new TextDecoder("latin1").decode(pdf);
    expect((tekst.match(/\/Type \/Page\b/g) ?? []).length).toBe(2);
    expect(tekst).toContain("/FontFile2");
    expect(tekst).toContain("Libron");
    expect(leesBijlage(pdf)).toBe(bron);
    // K4-achtig: klein bestand
    expect(pdf.length).toBeLessThan(400_000);
  }, 20_000);
});

describe("K4: stappenblad als PDF", () => {
  // 3.4: lotus < 1 MB (StabApp: 8,0 MB); dom-tower, het uiterste geval met 181 vakjes: < 1,2 MB (StabApp: 11,6 MB)
  for (const [naam, max] of [["lotus", 1_000_000], ["dom-tower_pattern", 1_200_000]] as const)
    it(`${naam} 210: < ${max / 1e6} MB en < 1 s voor de tekening`, async () => {
      const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
      if (!r.ok) throw new Error();
      const inst = expand(r.patroon, 210);
      const steps = write(inst);
      const begin = performance.now();
      const s = maakStappenblad(inst, steps, calc(inst, steps), 2, false);
      expect(performance.now() - begin).toBeLessThan(grens(1000));
      const pdf = await maakStabPdf(s.paginas.map((svg) => ({ svg, formaat: "staand" as const })), s.titel, null, testLetters);
      const tekst = new TextDecoder("latin1").decode(pdf);
      expect((tekst.match(/\/Type \/Page\b/g) ?? []).length).toBe(s.paginas.length);
      expect(pdf.length).toBeLessThan(max);
    }, 120_000);

  // P1: svg2pdf knipt een formulierobject af op zijn kader; een plat kader (breedte of hoogte 0) laat de draad verdwijnen.
  it("tortoise 99: geen formulierobject met een plat kader", async () => {
    const r = leesPatroon(readFileSync(`${REF}/patronen/tortoise-99.json`, "utf8"));
    if (!r.ok) throw new Error();
    const inst = expand(r.patroon, 99);
    const steps = write(inst);
    const s = maakStappenblad(inst, steps, calc(inst, steps), 2, false);
    const pdf = await maakStabPdf(s.paginas.map((svg) => ({ svg, formaat: "staand" as const })), s.titel, null, testLetters);
    const kaders = [...new TextDecoder("latin1").decode(pdf).matchAll(/\/BBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/g)];
    expect(kaders.length).toBeGreaterThan(0);
    for (const m of kaders) {
      expect(Math.abs(Number(m[3]) - Number(m[1]))).toBeGreaterThan(0);
      expect(Math.abs(Number(m[4]) - Number(m[2]))).toBeGreaterThan(0);
    }
  }, 60_000);
});

// Bouwplan 0.9, O7-1 (ronde 0.9.0): de PDF-laag sneller; de tekening blijft gelijk.
describe("O7-1: de PDF-laag", () => {
  /** De inhoud van de pagina's (de stromen uitgepakt). */
  const stromen = (pdf: Uint8Array): string => {
    const buf = Buffer.from(pdf);
    const uit: string[] = [];
    let i = 0;
    for (;;) {
      const a = buf.indexOf("stream\n", i);
      if (a < 0) break;
      const b = buf.indexOf("\nendstream", a);
      try {
        const t = inflateSync(buf.subarray(a + 7, b)).toString("latin1");
        if (/^[\n\r\t -~]*$/.test(t) && !t.includes("begincmap")) uit.push(t); // alleen tekeningen: geen lettertype, geen tekentabel
      } catch {
        /* geen ingepakte stroom (een lettertype is anders ingepakt, of een bijlage) */
      }
      i = b + 10;
    }
    return uit.join("\n");
  };
  const pagina = (inhoud: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" width="297mm" height="210mm">${inhoud}</svg>`;

  it("een getal van 1 of meer krijgt hoogstens 5 decimalen; een factor onder 1 houdt zijn decimalen", async () => {
    const pdf = await maakStabPdf([{ svg: pagina(`<path d="M10.123456789 20.5L100.3333333333 40.25" fill="none" stroke="#000000" stroke-width="0.35"/>`), formaat: "liggend" }], "t", null, testLetters);
    const inhoud = stromen(pdf);
    const getallen = inhoud.match(/-?\d+\.\d+/g) ?? [];
    expect(getallen.length).toBeGreaterThan(8);
    const groot = getallen.filter((g) => Math.abs(Number(g)) >= 1);
    expect(groot.length).toBeGreaterThan(3);
    for (const g of groot) expect(g.split(".")[1]!.length, g).toBeLessThanOrEqual(5);
    // de pagina rekent in mm (één matrix: 2,83465 pt per mm, afgerond van 2,8346457); de lijn zelf op 0,00001 mm.
    // De grootste afwijking is die van de matrix: 0,0000043 pt per mm, op 297 mm 0,0013 pt = 0,0005 mm.
    expect(inhoud).toContain("2.83465 0. 0. -2.83465 0. 595.28 cm");
    expect(inhoud).toContain("10.12346 20.5 m\n100.33333 40.25 l");
    expect(getallen.some((g) => Math.abs(Number(g)) < 1 && g.split(".")[1]!.length > 5)).toBe(true);
  }, 20_000);

  it("een kleur in een style-attribuut werkt nog, naast een element zonder style; alles staat daarna terug", async () => {
    const gewoon = document.createElement;
    const stijl = Object.getOwnPropertyDescriptor(SVGElement.prototype, "style");
    const svg = pagina(`<rect x="10" y="10" width="20" height="20" style="fill:#ff0000"/><rect x="40" y="10" width="20" height="20" fill="#0000ff"/><text x="10" y="50" font-family="Libron" font-size="5">abc</text><text x="10" y="60" font-family="Libron" font-size="5">abc</text>`);
    const pdf = await maakStabPdf([{ svg, formaat: "liggend" }, { svg, formaat: "liggend" }], "t", null, testLetters);
    const inhoud = stromen(pdf);
    expect(inhoud).toMatch(/\b1\.? 0\.? 0\.? rg/); // rood, uit style
    expect(inhoud).toMatch(/\b0\.? 0\.? 1\.? rg/); // blauw, uit het attribuut
    expect(document.createElement).toBe(gewoon);
    expect(Object.getOwnPropertyDescriptor(SVGElement.prototype, "style")).toEqual(stijl);
    expect((new TextDecoder("latin1").decode(pdf).match(/\/Type \/Page\b/g) ?? []).length).toBe(2);
  }, 20_000);
  it("een pagina ingelezen via het sjabloon is dezelfde boom als via de XML-lezer (lotus 210: sjabloon, handleiding, stappenblad)", () => {
    const r = leesPatroon(readFileSync(`${REF}/patronen/lotus.json`, "utf8"));
    if (!r.ok) throw new Error();
    const inst = expand(r.patroon, 210);
    const steps = write(inst);
    const draad = calc(inst, steps);
    const paginas = [...maakTemplate(inst, draad, "en").paginas, ...maakHandleiding(inst, steps, draad, "nl").paginas.map((p) => p.svg), ...maakStappenblad(inst, steps, draad, 2, false).paginas.slice(0, 3)];
    expect(paginas.length).toBeGreaterThanOrEqual(7);
    const plat = (e: Element): string => {
      const uit: string[] = [];
      const loop = (k: Element) => {
        uit.push(`<${k.namespaceURI}|${k.localName}|${[...k.attributes].map((a) => `${a.name}=${a.value}`).sort().join("|")}>`);
        for (const c of Array.from(k.childNodes)) {
          if (c.nodeType === 1) loop(c as Element);
          else if (c.nodeType === 3) uit.push((c as Text).data);
        }
        uit.push("</>");
      };
      loop(e);
      return uit.join("");
    };
    let elementen = 0;
    for (const svg of paginas) {
      const snel = leesSvg(svg);
      const xml = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
      expect(snel.ownerDocument).not.toBe(xml.ownerDocument); // het sjabloon is gebruikt
      expect(snel.localName).toBe("svg");
      const a = plat(snel);
      expect(a === plat(xml)).toBe(true);
      elementen += snel.querySelectorAll("*").length;
      // de kenmerken die svg2pdf met hun hoofdletters of naamruimte leest
      expect(snel.getAttribute("viewBox")).toBe(xml.getAttribute("viewBox"));
    }
    expect(elementen).toBeGreaterThan(3000);
    const metTekst = leesSvg(paginas[0]!).querySelector("text[*|space]") ?? leesSvg(paginas[0]!).querySelector("text");
    expect(metTekst?.getAttribute("xml:space") ?? "preserve").toBe("preserve");
    // geen <svg> als enige kind: de XML-lezer, zoals voorheen
    expect(leesSvg(`<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><g/></svg>`).localName).toBe("svg");
  }, 60_000);
});
