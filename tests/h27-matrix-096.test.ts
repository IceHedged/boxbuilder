// H27.31, MT53, V612 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap F): de matrixgroep `vorm-*` licht: de
// twee paarsgewijze reeksen zelf, de verboden paren met hun regel, geen weigering van het gereedschap, en de
// invarianten van een steekproef. De volledige proef (alle beeldcontroles, de hash) van elk ontwerp: `npm run test:matrix`.
import { describe, expect, it } from "vitest";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { paarsgewijs095, proefLicht, proefNieuw, telling } from "./helpers/composities";
import { MATRIX096_ASSEN, MATRIX096_DOOS_ASSEN, matrix096Dozen, matrix096Front, matrix096Klep, matrix096Rompen, matrix096Vormen, matrix096Zwenk, paarsgewijs096, paarsgewijs096Doos, verbodenDoos096, verbodenRomp096, type Combinatie096, type Combinatie096Doos } from "./helpers/matrix-096";

type Assen = Record<string, readonly string[]>;
const alleParen = (assen: Assen): string[] => {
  const n = Object.keys(assen);
  return n.flatMap((a, i) => n.slice(i + 1).flatMap((b) => assen[a]!.flatMap((x) => assen[b]!.map((y) => `${a}=${x} × ${b}=${y}`))));
};
const parenVan = (c: Record<string, string>): string[] => {
  const n = Object.keys(c);
  return n.flatMap((a, i) => n.slice(i + 1).map((b) => `${a}=${c[a]} × ${b}=${c[b]}`));
};
/** De paren die in geen enkele combinatie van de reeks staan. */
const mist = (assen: Assen, reeks: Record<string, string>[]) => {
  const er = new Set(reeks.flatMap(parenVan));
  return alleParen(assen).filter((p) => !er.has(p));
};
/** De paren die geen enkele geldige combinatie heeft (het product, met de regels). */
const onmogelijk = (assen: Assen, verboden: (c: never) => string | undefined): string[] => {
  let alle: Record<string, string>[] = [{}];
  for (const [a, w] of Object.entries(assen)) alle = alle.flatMap((c) => w.map((x) => ({ ...c, [a]: x })));
  return mist(assen, alle.filter((c) => !verboden(c as never)));
};

describe("MT53, V612 (ronde 0.9.5, versie 0.9.6): de matrixgroep vorm-* paarsgewijs", () => {
  const rompen = paarsgewijs096();
  const dozen = paarsgewijs096Doos();

  it("de assen: de drie nieuwe basissen, inhoud per romp, 4, 8 en 12 lades (LO3), de sierkeuzes en een eigen module", () => {
    expect(MATRIX096_ASSEN.basis).toEqual(["toren-dak", "toren-deksel", "ladetoren", "zwenk"]);
    for (const x of ["eigen", "lades-4", "lades-8", "lades-12"]) expect(MATRIX096_ASSEN.eerste).toContain(x);
    expect(MATRIX096_DOOS_ASSEN.lades).toEqual(["geen", "4", "8", "12"]);
    for (const a of [MATRIX096_ASSEN, MATRIX096_DOOS_ASSEN]) expect([a.vulling, a.voetjes, a.etiketvak]).toEqual([["geen", "ja"], ["geen", "blokjes", "gekocht"], ["geen", "wand", "frontplaat"]]);
  });

  it(`${rompen.length} + ${dozen.length} combinaties: geen verboden keuze, en elk mogelijk paar komt voor`, () => {
    expect(rompen.filter((c) => verbodenRomp096(c))).toEqual([]);
    expect(dozen.filter((c) => verbodenDoos096(c))).toEqual([]);
    expect(mist(MATRIX096_ASSEN, rompen)).toEqual(onmogelijk(MATRIX096_ASSEN, verbodenRomp096 as (c: never) => string | undefined));
    expect(mist(MATRIX096_DOOS_ASSEN, dozen)).toEqual(onmogelijk(MATRIX096_DOOS_ASSEN, verbodenDoos096 as (c: never) => string | undefined));
  });

  it("elke verboden keuze heeft een regel (TO2, ZN1, SI1–SI3, LO3, MR28, FP1)", () => {
    const r = (x: Partial<Combinatie096>) => verbodenRomp096({ maat: "standaard", basis: "zwenk", eerste: "leeg", tweede: "leeg", vulling: "geen", voetjes: "geen", etiketvak: "geen", ...x });
    expect(r({})).toBeUndefined();
    expect(r({ basis: "toren-dak", tweede: "klep" })).toMatch(/^TO2/);
    expect(r({ basis: "toren-dak", tweede: "bak" })).toMatch(/^TO2: torenVrijeHoogte/);
    expect(r({ basis: "toren-deksel", voetjes: "blokjes" })).toMatch(/^SI2/);
    expect(r({ basis: "ladetoren", etiketvak: "wand" })).toMatch(/^SI3/);
    expect(r({ eerste: "lade", etiketvak: "frontplaat" })).toMatch(/^ZN1, V567/);
    expect(r({ vulling: "ja" })).toMatch(/^SI1/);
    expect(r({ eerste: "lades-4" })).toMatch(/^LO3/);
    const d = (x: Partial<Combinatie096Doos>) => verbodenDoos096({ maat: "standaard", basis: "bak", lades: "geen", kant: "voor", vak2: "leeg", vulling: "geen", voetjes: "geen", etiketvak: "geen", ...x });
    expect(d({})).toBeUndefined();
    expect(d({ basis: "bak-deksel", lades: "4" })).toMatch(/^MR28/);
    expect(d({ basis: "magneet", lades: "4", etiketvak: "frontplaat" })).toMatch(/^FP1/);
  });

  it("eigen ids (modulair-vorm-NNN, modulair-vormdoos-NNN); de oudere reeksen zijn gelijk (G22)", () => {
    const ids = matrix096Vormen().map((c) => c.id);
    // V630 (stap G): drie vaste ontwerpen erbij (`modulair-vormzwenk-NNN`): een lade door de wand aan de naad van de zwenkbakken
    // V633 (stap G): twee erbij (`modulair-vormklep-NNN`): een klep onder de rand naar een wand, in de toren en de ladetoren
    // V863 (0.9.7, T13): één erbij, aan het eind (`modulair-vormfront-001`): een etiketvak op een frontplaat in een romp
    expect(ids[ids.length - 1]).toBe("modulair-vormfront-001@standaard");
    expect(new Set(ids).size).toBe(rompen.length + dozen.length + 3 + 2 + 1);
    for (const id of ids) expect(id).toMatch(/^modulair-vorm(doos|zwenk|klep|front)?-\d{3}@(standaard|klein|groot)$/);
    expect(matrix096Klep().map((c) => [c.id, c.combinatie.keuze])).toEqual([
      ["modulair-vormklep-001@standaard", "toren-klep-voor"],
      ["modulair-vormklep-002@standaard", "ladetoren-klep-links"],
    ]);
    expect(matrix096Zwenk().map((c) => [c.id, c.combinatie.keuze])).toEqual([
      ["modulair-vormzwenk-001@standaard", "naadlade-lusje"],
      ["modulair-vormzwenk-002@klein", "naadlade-maan"],
      ["modulair-vormzwenk-003@groot", "naadlade-beide"],
    ]);
    expect(paarsgewijs095()).toHaveLength(35);
  });

  // RS3: het gereedschap van elk ontwerp in delen van tien (elke test blijft ver onder 1 s)
  const alle = [...matrix096Rompen(), ...matrix096Dozen(), ...matrix096Zwenk(), ...matrix096Klep()];
  for (let i = 0; i < alle.length; i += 5)
    it(`het gereedschap weigert geen stap: ${alle[i]!.kaart} en de ${Math.min(5, alle.length - i) - 1} erna`, () => {
      expect(alle.slice(i, i + 5).filter((c) => c.maakMet().geweigerd.length).map((c) => `${c.id}: ${c.maakMet().geweigerd.join(", ")}`)).toEqual([]);
    });

  // V630 (5b): elk ontwerp van `modulair-vormzwenk` heeft een lade door de wand aan de naad, het gereedschap weigert
  // niets, de invarianten houden (INV5: de lade botst niet) en 6a: de bak of de inzet in de doos geeft de melding
  it.each(matrix096Zwenk().map((c) => [c.id, c] as const))("%s: een lade door de wand aan de naad, zonder fout", (_, c) => {
    const { o, geweigerd } = c.maakMet();
    expect(geweigerd).toEqual([]);
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.bakken.flatMap((b) => b.naadLades ?? []).length).toBe(c.combinatie.keuze === "naadlade-beide" ? 2 : 1);
    expect(r.meldingen.map((m) => m.code)).toEqual(c.combinatie.keuze === "naadlade-beide" ? [] : ["zwenk-zwenkLosseBak"]);
    expect(Object.entries(telling(proefLicht(c).fouten)).filter(([, n]) => n > 0)).toEqual([]);
  });

  // V863 (O-096-69 (2)): de frontplaat met het etiketvak staat op de lade rechts; het ontwerp is gebouwd, met alleen de melding
  // van V627, en telt 0 in elke controle (ook de beeldcontroles)
  it.each(matrix096Front().map((c) => [c.id, c] as const))("%s: een etiketvak op een frontplaat in een romp, zonder fout", (_, c) => {
    const r = berekenTemplate(c.maak());
    expect(r.meldingen.map((m) => m.code)).toEqual(["ladetoren-ladetorenFrontplaat"]);
    expect(r.blokken.map((b) => b.code).filter((x) => /^(LF|EV)/.test(x))).toEqual(["LF2R", "EV1R"]);
    expect(Object.entries(telling(proefNieuw(c).fouten)).filter(([, n]) => n > 0)).toEqual([]);
  });

  // V633 (O-096-61): elk ontwerp van `modulair-vormklep` heeft een klep onder de rand naar een wand; het gereedschap
  // weigert niets, de klep stopt vóór de wand (geen 100°), de invarianten houden (INV5) en de kern meldt `klep-wand`
  it.each(matrix096Klep().map((c) => [c.id, c] as const))("%s: een klep onder de rand naar een wand, zonder fout", (_, c) => {
    const { o, geweigerd } = c.maakMet();
    expect(geweigerd).toEqual([]);
    const r = berekenTemplate(o);
    const kleppen = r.scharnieren!.filter((s) => s.module);
    expect(kleppen.map((s) => Math.round((Math.abs(s.hoek) * 1800) / Math.PI) / 10)).toEqual([c.combinatie.keuze === "toren-klep-voor" ? 90 : 92]);
    expect(r.meldingen.map((m) => m.code)).toEqual(["klep-wand"]);
    expect(Object.entries(telling(proefLicht(c).fouten)).filter(([, n]) => n > 0)).toEqual([]);
  });

  // de invarianten van elk tiende ontwerp (de matrix doet ze alle)
  it.each(alle.filter((_, i) => i % 10 === 3).map((c) => [c.id, c] as const))("%s: rekent zonder fout en houdt de invarianten", (_, c) => {
    expect(Object.entries(telling(proefLicht(c).fouten)).filter(([, n]) => n > 0)).toEqual([]);
  });
});
