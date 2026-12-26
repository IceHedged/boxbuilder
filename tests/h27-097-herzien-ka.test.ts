// Ronde 0.9.6 (versie 0.9.7), stap C2 (HZ1–HZ3): de templates o3a, d3, d7, veelhoek, o2 en o1 in de lijst HERZIEN, met de
// herstelde beelden. "Telt" = 0 per kaart en maat meet tests/composities.zwaar.test.ts (ZWAAR=1) met `proefNieuw`; hier het
// gedrag van elke herstelling en laag 1 (de berekening is met en zonder de lijst gelijk, HZ2).
import { beforeAll, describe, expect, it } from "vitest";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { HERZIEN, herzien } from "../src/boxbuilder/kern/herzien";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { TREKKER } from "../src/boxbuilder/kern/templates/d7-middenklep";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";

const model = (id: TemplateId, preset?: string): Beeldmodel => {
  const o = nieuwOntwerpVan(id, "nl", preset);
  const { model: m, fouten } = maakBeeldmodel(o, berekenTemplate(o));
  expect(fouten).toEqual([]);
  return m;
};
/** De berekening met de template tijdelijk uit de lijst (laag 1 leest de lijst niet). */
const zonderLijst = <T>(id: string, f: () => T): T => {
  const lijst = HERZIEN as string[];
  const i = lijst.indexOf(id);
  lijst.splice(i, 1);
  try {
    return f();
  } finally {
    lijst.splice(i, 0, id);
  }
};
const laag1Gelijk = (id: TemplateId, preset?: string): void => {
  expect(herzien({ template: id })).toBe(true);
  const reken = () => JSON.stringify(berekenTemplate(nieuwOntwerpVan(id, "nl", preset)));
  expect(zonderLijst(id, reken)).toBe(reken());
  expect(herzien({ template: id })).toBe(true);
};

describe("HZ2: o3a (Foto-clamshell) herzien", () => {
  let m: Beeldmodel;
  beforeAll(() => (m = model("o3a")));
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("o3a"));
  it("TS3b, V726: noemt de zin C1a en C1b, dan staan die codes ook op de platen in het beeld", () => {
    const b = m.stappen.flatMap((s) => s.beelden).filter((x) => /C1a/.test(JSON.stringify(x.zin.waarden ?? {})) && x.delen.some((d) => d.blok.code.startsWith("C1") && d.code && !d.geest));
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) expect(x.delen.filter((d) => d.rol === "actie" && d.code).map((d) => d.code), x.id).not.toContain("C1");
  });
});

describe("HZ2: d3 (Kubus) herzien", () => {
  let m: Beeldmodel;
  beforeAll(() => (m = model("d3")));
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("d3"));
  it("VT1, V211: elk vouwbeeld heeft het vouwsymbool op zijn vouwlijn en geen losse boogpijl meer", () => {
    const vouw = m.stappen.flatMap((s) => s.beelden).filter((b) => b.soort === "vouwen" && b.vouwen?.length);
    expect(vouw.length).toBeGreaterThan(0);
    for (const b of vouw) expect(b.pijlen.filter((p) => p.soort === "boog"), b.id).toEqual([]);
  });
});

describe("HZ2, O-097-10: d7 (Middenklep) herzien, met een stap voor de trekker", () => {
  const o = nieuwOntwerpVan("d7", "nl");
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  let m: Beeldmodel;
  beforeAll(() => (m = model("d7")));
  const nr = (id: string) => stappen.find((s) => s.id === id)!.nummer;
  it("de template staat in de lijst; karton, papier en meldingen zijn gelijk aan die van de oude kaart", () => laag1Gelijk("d7"));
  it("Q6: de trekker is 40 × 10: 15 onder de klep, midden op de voorrand, en 25 vrij; de stuklijst houdt haar ene regel", () => {
    expect(r.band).toEqual([{ code: "trekker", lengte: 40, breedte: 10, aantal: 1 }]);
    const [klep, onder, rand, boven] = ["MK", "trekker.MK.onder", "trekker.MK.rand", "trekker.MK.boven"].map((id) => r.blokken.find((b) => b.id === id)!);
    expect([onder!.max[2] - onder!.min[2], onder!.max[2], onder!.max[1], onder!.min[0] + onder!.max[0]]).toEqual([TREKKER.lijm, klep!.max[2], klep!.min[1], 0]);
    // het vrije eind: om de rand omhoog (dikte van de klep en het papier) en verder plat op de klep; samen 25
    const p = boven!.min[1] - klep!.max[1];
    expect(boven!.max[2] - boven!.min[2] + (klep!.max[1] + p - klep!.min[1]) + (rand!.min[2] - klep!.max[2])).toBeCloseTo(TREKKER.vrij, 6);
  });
  it("de stap komt na het buitenpapier en vóór het binnenpapier van de klep; zij noemt het lint en de twee maten", () => {
    expect(nr("klep.lipje")).toBeGreaterThan(nr("binnendoos.buiten:doos.buiten"));
    expect(nr("klep.lipje")).toBeLessThan(nr("klep.binnen:middenklep.binnen"));
    const s = m.stappen.find((x) => x.nummer === nr("klep.lipje"))!;
    expect(s.nodig.onderdelen?.map((t) => t.waarden)).toEqual([{ n: "1", maat: "40 × 10" }]);
    expect(s.beelden).toHaveLength(1);
    expect(s.beelden[0]!.zin).toMatchObject({ sleutel: "beeld.trekkerLijm", waarden: { l: "15", v: "25" } });
    expect(s.beelden[0]!.maten.map((x) => x.waarde)).toEqual([15, 25]);
    for (const x of s.beelden[0]!.maten) expect(Math.hypot(...[0, 1, 2].map((i) => x.naar[i]! - x.van[i]!))).toBeCloseTo(x.waarde, 6);
  });
  it("vanaf het binnenpapier ligt het gelijmde eind onder het papier (in de dikte van de klep)", () => {
    const eind = m.stappen.at(-1)!.beelden[0]!;
    const [klep, onder] = ["MK", "trekker.MK.onder"].map((id) => eind.delen.find((d) => d.blok.id === id)!.blok);
    expect(onder!.min[1]).toBeGreaterThan(klep!.min[1]);
    expect(onder!.max[1]).toBeLessThan(klep!.max[1]);
  });
  it("de stap Klep bouwen heeft de tekst van één plaat (geen dekselwanden); ook met de hele bovenkant als klep is er een trekkerstap", () => {
    expect(stappen.find((s) => s.id === "klep.skelet")!.uitleg.sleutel).toBe("huitleg.skelet.klepPlaat");
    const h = { ...o, parameters: { ...o.parameters, heleKlep: { ...o.parameters.heleKlep!, waarde: 1 } } };
    expect(handleidingStappen(h, berekenTemplate(h)).filter((s) => s.id === "klep.lipje")).toHaveLength(1);
  });
});
