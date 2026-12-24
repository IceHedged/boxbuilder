// H27.31, MT53, V612 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap F): de matrixgroep `vorm-*` licht: de
// twee paarsgewijze reeksen zelf, de verboden paren met hun regel, geen weigering van het gereedschap, en de
// invarianten van een steekproef. De volledige proef (alle beeldcontroles, de hash) van elk ontwerp: `npm run test:matrix`.
import { describe, expect, it } from "vitest";
import { paarsgewijs095, proefLicht, telling } from "./helpers/composities";
import { MATRIX096_ASSEN, MATRIX096_DOOS_ASSEN, matrix096Dozen, matrix096Rompen, matrix096Vormen, paarsgewijs096, paarsgewijs096Doos, verbodenDoos096, verbodenRomp096, type Combinatie096, type Combinatie096Doos } from "./helpers/matrix-096";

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
    expect(new Set(ids).size).toBe(rompen.length + dozen.length);
    for (const id of ids) expect(id).toMatch(/^modulair-vorm(doos)?-\d{3}@(standaard|klein|groot)$/);
    expect(paarsgewijs095()).toHaveLength(35);
  });

  // RS3: het gereedschap van elk ontwerp in delen van tien (elke test blijft ver onder 1 s)
  const alle = [...matrix096Rompen(), ...matrix096Dozen()];
  for (let i = 0; i < alle.length; i += 5)
    it(`het gereedschap weigert geen stap: ${alle[i]!.kaart} en de ${Math.min(5, alle.length - i) - 1} erna`, () => {
      expect(alle.slice(i, i + 5).filter((c) => c.maakMet().geweigerd.length).map((c) => `${c.id}: ${c.maakMet().geweigerd.join(", ")}`)).toEqual([]);
    });

  // de invarianten van elk tiende ontwerp (de matrix doet ze alle)
  it.each(alle.filter((_, i) => i % 10 === 3).map((c) => [c.id, c] as const))("%s: rekent zonder fout en houdt de invarianten", (_, c) => {
    expect(Object.entries(telling(proefLicht(c).fouten)).filter(([, n]) => n > 0)).toEqual([]);
  });
});
