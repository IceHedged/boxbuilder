// Bouwplan 0.8.8, stap G: de tekening, deel 1 (HS21, HS22, HS25), op de voorbeelden: een beeldmodel en een handleiding
// per ontwerp (> 1 s; daarom zwaar: `npm run test:zwaar:boxbuilder`). De lichte test: `h25-tekening-088.test.ts`.
import { describe, expect, it } from "vitest";
import { bc35, bc36, bc38 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { VOORBEELDEN, voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingDelen } from "../src/boxbuilder/pdf/handleiding";
import { maakHandleiding08 } from "../src/boxbuilder/pdf/handleiding08";

type Naam = Parameters<typeof voorbeeld>[0];
const modellen = new Map<string, Beeldmodel>();
const model = (naam: Naam): Beeldmodel => {
  let m = modellen.get(naam);
  if (!m) {
    const o = voorbeeld(naam);
    m = maakBeeldmodel(o, berekenTemplate(o), { camera: true }).model;
    modellen.set(naam, m);
  }
  return m;
};
const beeld = (naam: Naam, id: string): Beeld => model(naam).stappen.flatMap((s) => s.beelden).find((b) => b.id === id)!;
const paginas = new Map<string, string[]>();
const svgs = (naam: Naam): string[] => {
  let p = paginas.get(naam);
  if (!p) {
    const o = voorbeeld(naam);
    p = maakHandleiding08(o, berekenTemplate(o), "nl").paginas.map((x) => x.svg);
    paginas.set(naam, p);
  }
  return p;
};
/** De codes die de tekening van één beeld toont (data-code), van `data-beeld="id"` tot het volgende beeld. */
const codesIn = (naam: Naam, id: string): string[] => {
  const svg = svgs(naam).find((s) => s.includes(`data-beeld="${id}"`))!;
  const begin = svg.indexOf(`data-beeld="${id}"`);
  const rest = svg.slice(begin);
  const eind = rest.search(new RegExp(`data-beeld="(?!${id}")`));
  return [...(eind < 0 ? rest : rest.slice(0, eind)).matchAll(/data-code="([^"]*)"/g)].map((m) => m[1]!).sort();
};

describe("BC35, BC36, BC38: 0 op de voorbeelden", () => {
  for (const naam of Object.keys(VOORBEELDEN) as Naam[]) {
    it(naam, () => {
      const m = model(naam);
      expect(bc35(m), "BC35").toEqual([]);
      expect(bc36(m), "BC36").toEqual([]);
      expect(bc38(m), "BC38").toEqual([]);
    }, 60000);
  }
});

describe("HS22: de proefbeelden", () => {
  it("Sieradendoos met ladevanger: 5 proefbeelden; Magneetdoos met inzet: 3; elk met \"controleer\" rechtsboven", () => {
    const proef = (naam: Naam) => model(naam).stappen.flatMap((s) => s.beelden).filter((b) => b.symbolen[0]?.soort === "controleer").map((b) => b.id);
    expect(proef("sieradendoosVanger")).toEqual(["2g", "3g", "25e", "27b", "28c"]);
    expect(proef("magneetInzet")).toEqual(["3g", "7b", "10e"]);
    expect(svgs("sieradendoosVanger").find((s) => s.includes('data-beeld="2g"'))).toContain('data-symbool="controleer"');
  }, 60000);
  it("Theedoos met magneten 16g: DS1 is een geest boven MV1; MV1 blijft te zien, DS1 houdt zijn code (V222)", () => {
    const b = beeld("theedoosMagneet", "16g");
    const ds1 = b.delen.filter((d) => d.rol === "actie");
    expect(ds1.length).toBeGreaterThan(0);
    for (const d of ds1) expect(d.geest, d.blok.id).toBe(true);
    expect(b.codeNaast).toContain("DS1");
    expect(codesIn("theedoosMagneet", "16g")).toEqual(expect.arrayContaining(["DS1", "MV1"]));
  }, 60000);
});

describe("HS25: de code in het beeld", () => {
  it("Doos met venster 1a: elk exemplaar in het snijbeeld, elk met zijn code (J-6): 2 × G, 2 × H", () => {
    const c = codesIn("venster", "1a");
    expect(c.filter((x) => x === "G")).toHaveLength(2);
    expect(c.filter((x) => x === "H")).toHaveLength(2);
    expect(c.filter((x) => x === "B")).toHaveLength(2);
  }, 60000);
  it("Doos met venster 11f–11h: de klep houdt zijn code na het omdraaien", () => {
    for (const id of ["11f", "11g", "11h"]) {
      expect(beeld("venster", id).delen.some((d) => d.code === "KL1"), id).toBe(true);
      expect(codesIn("venster", id), id).toContain("KL1");
    }
  }, 60000);
  it("Doos met luikjes met magneet 21a: de losse aanslag AS1 (F-5); Doos met luikjes 13d: de wand WG1 achter de omslag", () => {
    expect(codesIn("luikjesMagneet", "21a")).toContain("AS1");
    expect(codesIn("luikjes", "13d")).toContain("WG1");
  }, 60000);
  it("Doos met luikjes 27c: KS1 en de gastheer B (B-11)", () => {
    expect(codesIn("luikjes", "27c")).toEqual(expect.arrayContaining(["KS1", "B"]));
  }, 60000);
});

describe("HS21: de legenda en de onderdelenlijst", () => {
  it("Doos met venster: de legenda heeft 4 stalen, met \"Folie: doorzichtig\"", () => {
    const legenda = svgs("venster").find((s) => s.includes("Folie: doorzichtig"));
    expect(legenda).toBeDefined();
    expect(legenda).toContain('data-symbool="controleer"');
  }, 60000);
  it("Kraagdoos: geen ⟲ in de onderdelenlijst; het getekende symbool \"meet na\"", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    const { paginas: p } = handleidingDelen(o, berekenTemplate(o), "nl", { aftekening: false, print: false, handleiding: { voorblad: true, snijoverzicht: false, uitleg: false } });
    const voorblad = p[0]!.maak();
    expect(voorblad).not.toContain("⟲");
    expect(voorblad).toContain('data-symbool="meetNa"');
  }, 60000);
});
