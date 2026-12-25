// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5): herstel na de controle van stap D en E (MT50: eerst rood; 14 van
// 18 rood vóór de code). Per punt van de controle een test:
// 1. B8: bij meer lades met een frontplaat is het lusje van lade 2 en 3 nog niet zichtbaar in "frontplaat passen"
//    (het lusje van lade 1 telde voor alle lades); het recept neemt alleen de plaat als actiedeel.
// 2. FP3: "Frontplaat bouwen" heeft een eigen uitleg (niet die van de middendriehoeken).
// 3. FP3, N10: de hoekmarge van de frontplaat volgt het vel: k = 2 × (12 − d), de knip d × √2 van de hoek.
// 4. LK1: de uitleg in de bediening: bij "tussen" ligt de ladeplank bóven de lade.
// 5. V443, LK1: in de handleiding heet de plank ladeplank (en de bovenplaat), één frontplaat "Frontplaat".
// 6. FP1, LT4: met een frontplaat geen gleuf in "Lade bouwen": één gleuf door plaat en front, na frontplaat passen.
// De zinnen van de beelden (punt 1 en 3) staan in tests/h27-095-handleiding.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import { handleidingStappen, handleidingVlakken, type HStap } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { metFrontplaat } from "./voorbeeld";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { lusjeBlokken } from "../src/boxbuilder/kern/sluiting3d";
import { werkstukStaat } from "../src/boxbuilder/kern/instructie/werkstuk";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const ontwerpen = nieuweOntwerpen095();
const cache = new Map<string, { r: TemplateResultaat; st: HStap[] }>();
const van = (naam: string) => {
  if (!cache.has(naam)) {
    const o = ontwerpen.find(([n]) => n === naam)![1];
    const r = berekenTemplate(o);
    cache.set(naam, { r, st: handleidingStappen(o, r) });
  }
  return cache.get(naam)!;
};
const stap = (naam: string, id: string) => {
  const s = van(naam).st.find((x) => x.id === id);
  expect(s, `${naam}: ${id}`).toBeDefined();
  return s!;
};
const onderdeel = (naam: string, id: string) => onderdelenVan(van(naam).r).onderdelen.find((d) => d.id === id)!;
const samen = (naam: string, id: string) => onderdelenVan(van(naam).r).samenvoegingen.find((s) => s.id === id)!;
const velden = (t: string) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("1. B8: het lusje van elke lade pas ná haar eigen frontplaat passen", () => {
  const naam = "lk 3 voor frontplaat";
  it.each([1, 2, 3])("lade %i: frontplaat passen toont haar lusje nog niet; de stap lusje erna maakt het", (n) => {
    const lusje = `lusje-0.0.${n - 1}`;
    expect(lusjeBlokken(van(naam).r).map((b) => b.id)).toContain(lusje);
    expect(stap(naam, `samen.frontplaatPassen.lade${n}`).zichtbaar).not.toContain(lusje);
    expect(stap(naam, `lade${n}.lusje`).nieuw).toEqual([lusje]);
  });
  it("WS2: in de staat bestaat na de stap lusje van lade 1 alleen haar eigen lusje (BC10)", () => {
    const o = ontwerpen.find(([n]) => n === naam)![1];
    const st = van(naam).st;
    const staat = werkstukStaat(o, van(naam).r, st);
    const na = (id: string) => staat[st.find((x) => x.id === id)!.nummer]!.blokken;
    expect([...na("lade1.lusje")].filter((id) => id.startsWith("lusje-"))).toEqual(["lusje-0.0.0"]);
    expect([...na("lade3.lusje")].filter((id) => id.startsWith("lusje-")).sort()).toEqual(["lusje-0.0.0", "lusje-0.0.1", "lusje-0.0.2"]);
  });
  it("G22: zonder frontplaat blijft het lusje zichtbaar zodra een lusje gemaakt is (lk 3 voor)", () => {
    expect(stap("lk 3 voor", "samen.ladePassen").zichtbaar).toContain("lusje-0.0.1");
  });
});

describe("2. FP3: de uitleg van Frontplaat bouwen", () => {
  it.each(["frontplaat lusje", "lk 3 voor frontplaat"])("%s: een eigen uitleg, niet die van de middendriehoeken", (naam) => {
    const st = van(naam).st.filter((s) => /^frontplaat\d*\.skelet$/.test(s.id));
    expect(st.length).toBeGreaterThan(0);
    for (const s of st) expect(s.uitleg.sleutel, s.id).toBe("huitleg.skelet.frontplaat");
    expect(NL["huitleg.skelet.frontplaat"]).toContain("frontplaat");
    expect(velden(NL["huitleg.skelet.frontplaat"]!)).toEqual(velden(EN["huitleg.skelet.frontplaat"]!));
  });
});

describe("3. FP3, N10: de hoekmarge van de frontplaat volgt haar dikte (k = 2 × (12 − d), knip d × √2 van de hoek)", () => {
  it.each([
    ["frontplaat dikte 1,5", 1.5],
    ["frontplaat lusje", 3],
    ["frontplaat dikte 4 knop", 4],
  ] as const)("%s: hm = %d × √2", (naam, d) => {
    const o = ontwerpen.find(([n]) => n === naam)![1];
    const v = handleidingVlakken(o, van(naam).r).find((x) => x.id === "lade.front")!;
    expect(v.extra?.front?.tf).toBe(d);
    expect(v.extra?.hm).toBeCloseTo(d * Math.SQRT2, 9);
  });
  it("G22: de LF van H11.5 (O5, in de opening) houdt haar hoekmarge (N10, geen eigen hm)", () => {
    const o = metFrontplaat(nieuwOntwerpVan("o5", "nl"));
    const v = handleidingVlakken(o, berekenTemplate(o)).find((x) => x.id === "lade.front");
    expect(v?.extra?.front?.tf).toBeGreaterThan(0);
    expect(v?.extra?.hm).toBeUndefined();
  });
});

describe("4. LK1: de uitleg van de ladeplank in de bediening", () => {
  it("tussen: de ladeplank ligt bóven deze lade (onder de volgende), in nl en en", () => {
    expect(NL["box.cel.plank.tussen"]).toContain("boven deze lade ligt een ladeplank");
    expect(NL["box.cel.plank.tussen"]).not.toContain("onder deze lade");
    expect(EN["box.cel.plank.tussen"]).toContain("above this drawer");
    expect(EN["box.cel.plank.tussen"]).not.toContain("below this drawer");
  });
});

describe("5. V443, LK1: de namen in de handleiding", () => {
  it("lk 3 voor: de plank heet ladeplank en bovenplaat (niet legplank)", () => {
    const x = onderdeel("lk 3 voor", "legplank");
    expect(x.naam).toBe("onderdeel.ladeplankBoven");
    expect(x.lid).toBe("lid.ladeplank");
    expect(NL["onderdeel.ladeplankBoven"]).toBe("Ladeplank en bovenplaat");
    expect(NL["lid.ladeplank"]).toBe("de ladeplank");
    const s = samen("lk 3 voor", "legplankenPlaatsen");
    expect(s.kop).toEqual({ sleutel: "samen.ladeplankenPlaatsen.kopBoven" });
    expect(s.uitleg!.sleutel).toBe("samen.ladeplankenPlaatsen.uitlegBoven");
    for (const k of ["samen.ladeplankenPlaatsen.kop", "samen.ladeplankenPlaatsen.kopBoven", "samen.ladeplankenPlaatsen.uitleg", "samen.ladeplankenPlaatsen.uitlegBoven", "onderdeel.ladeplank"]) {
      expect(NL[k], k).toBeTruthy();
      expect(NL[k]!.toLowerCase(), k).not.toContain("legplank");
      expect(velden(NL[k]!), k).toEqual(velden(EN[k]!));
    }
    expect(NL["samen.ladeplankenPlaatsen.uitlegBoven"]).toContain("bovenplaat");
  });
  it("G22: de legplank van O5 houdt haar naam", () => {
    expect(NL["onderdeel.legplank"]).toBe("Legplank");
    expect(NL["samen.legplankenPlaatsen.kop"]).toBe("Legplanken plaatsen");
  });
  it("één frontplaat heet Frontplaat (niet Frontplaten, de O5-sleutel)", () => {
    expect(onderdeel("frontplaat lusje", "frontplaat").naam).toBe("onderdeel.frontplaatLade");
    expect(NL["onderdeel.frontplaatLade"]).toBe("Frontplaat");
    expect(stap("frontplaat lusje", "frontplaat.skelet").kop.sleutels).toEqual({ onderdeel: "onderdeel.frontplaatLade" });
    // met meer lades het nummer (onderdeel.frontplaat#)
    expect(onderdeel("lk 3 voor frontplaat", "frontplaat2").naam).toBeUndefined();
  });
});

describe("6. FP1, LT4: één gleuf door plaat en front", () => {
  it.each(["frontplaat lusje", "lk 3 voor frontplaat"])("%s: Lade bouwen noemt geen gleuf in de voorwand", (naam) => {
    const st = van(naam).st.filter((s) => /^lade\d*\.skelet$/.test(s.id));
    expect(st.length).toBeGreaterThan(0);
    for (const s of st) expect(s.uitleg.sleutel, s.id).toBe("huitleg.skelet.ladeFrontplaat");
    expect(NL["huitleg.skelet.ladeFrontplaat"]).not.toContain("gleuf van 6 + 1");
    expect(NL["huitleg.skelet.ladeFrontplaat"]).toContain("door de frontplaat en het front");
    expect(velden(NL["huitleg.skelet.ladeFrontplaat"]!)).toEqual(velden(EN["huitleg.skelet.ladeFrontplaat"]!));
  });
  it("frontplaat knop: zonder lusje geen gleuf (de knop komt door plaat en front)", () => {
    expect(stap("frontplaat knop", "lade.skelet").uitleg.sleutel).toBe("huitleg.skelet.ladeFrontplaatKnop");
    expect(NL["huitleg.skelet.ladeFrontplaatKnop"]).not.toContain("gleuf");
  });
  it("G22: een lade zonder frontplaat houdt de gleuf van 7 in Lade bouwen", () => {
    expect(stap("ruimte bakje", "lade.skelet").uitleg.sleutel).toBe("huitleg.skelet.lade");
  });
});
