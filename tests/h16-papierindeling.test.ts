// H16.5: papierindeling met bekledingsvlakken voor alle templates; linnen als papiersoort (W5).
import { describe, expect, it } from "vitest";
import { berekenPapier, LINNENBAAN, nietBekleed } from "../src/boxbuilder/kern/bekleding/papier";
import { alleVlakken, wijsToe } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import type { Ontwerp, Papiersoort, Vel } from "../src/boxbuilder/kern/ontwerp";
import { berekenPapier as berekenPapier01 } from "../src/boxbuilder/kern/papier";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const vel = (breedte: number, hoogte: number): Vel => ({ breedte, hoogte, aantal: 1 });

/** O2 met papier 1 (bak buiten), 2 (bak binnen, schotten), 3 (kast binnen) en linnen (kast buiten). */
function o2(vellen: Vel[], linnen: Vel[] = vellen): Ontwerp {
  const basis = nieuwOntwerpVan("o2", "nl");
  const soorten: Papiersoort[] = [
    { id: "p1", naam: "Papier 1", kleur: "#7fb3d5", vellen, soort: "papier" },
    { id: "p2", naam: "Papier 2", kleur: "#c98b6b", vellen, soort: "papier" },
    { id: "p3", naam: "Papier 3", kleur: "#e8dcc8", vellen, soort: "papier" },
    { id: "l", naam: "Linnen", kleur: "#9c8f7a", vellen: linnen, soort: "linnen" },
  ];
  let o: Ontwerp = { ...basis, papiersoorten: soorten, bekleding: [] };
  o = wijsToe(o, ["bak.buiten"], "p1");
  o = wijsToe(o, ["bak.binnen", "schotten"], "p2");
  o = wijsToe(o, ["kast.binnen"], "p3");
  return wijsToe(o, ["kast.buiten"], "l");
}

const status = (o: Ontwerp) => Object.fromEntries(berekenPapier(o, berekenTemplate(o)).map((r) => [r.papier.id, r.status]));

describe("H16.5: O2 met 3 papieren en linnen", () => {
  it("vellen 500 × 350: alles past, met speling; elk vlak heeft de status van zijn soort", () => {
    const o = o2([vel(500, 350)]);
    expect(status(o)).toEqual({ p1: "past", p2: "past", p3: "past", l: "past" });
    const r = berekenPapier(o, berekenTemplate(o));
    expect(r.find((x) => x.papier.id === "p2")!.vlakken).toEqual([
      { vlak: "bak.binnen", status: "past" },
      { vlak: "schotten", status: "past" },
    ]);
    // H16.5: bak zonder bodem op K1: eerst de strook rondom
    expect(r.find((x) => x.papier.id === "p1")!.keuzes[0]!.optie.methode).toBe("strook");
  });

  it("linnenbaan 250 × 150: past niet, met reden (kast.buiten 266,5 × 175,5: 175,5 > 150) en alternatieven", () => {
    const o = o2([vel(500, 350)], [vel(250, 150)]);
    const l = berekenPapier(o, berekenTemplate(o)).find((x) => x.papier.id === "l")!;
    expect(l.status).toBe("past-niet");
    expect(l.redenen[0]).toMatchObject({ code: "te-groot", laag: "kast.buiten", nodig: 175.5, beschikbaar: 150 });
    expect(l.vlakken).toEqual([{ vlak: "kast.buiten", status: "past-niet" }]);
    expect(l.alternatieven.map((a) => a.code)).toContain("andere-papiersoort");
  });

  it("vellen 300 × 200: de strook (478 lang) past niet; de app kiest de volgende vorm en noemt het vlak (H2 punt 2)", () => {
    const o = o2([vel(300, 200)], [vel(500, 350)]);
    const p1 = berekenPapier(o, berekenTemplate(o)).find((x) => x.papier.id === "p1")!;
    expect(p1.keuzes[0]!.optie.methode).not.toBe("strook");
    expect(p1.redenen[0]).toMatchObject({ code: "te-groot", laag: "bak.buiten", methode: "strook" });
  });

  it("zonder velmaat: het kleinste vel per deel; linnen rekent met de standaardbaan 1000 × 700 (G2)", () => {
    const o = o2([], []);
    const r = berekenPapier(o, berekenTemplate(o));
    const p1 = r.find((x) => x.papier.id === "p1")!;
    expect(p1.status).toBe("geen-maat");
    expect(p1.kleinsteVellen.map((k) => [k.breedte, k.hoogte])).toEqual([[478, 45]]);
    const l = r.find((x) => x.papier.id === "l")!;
    expect(LINNENBAAN).toEqual({ breedte: 1000, hoogte: 700 });
    expect(l.status).toBe("past");
    expect(l.vellen[0]!.vel).toEqual(LINNENBAAN);
  });

  it("legenda P1, P2 … over alle papiersoorten", () => {
    const o = o2([vel(500, 350)]);
    const labels = berekenPapier(o, berekenTemplate(o)).flatMap((r) => r.keuzes.flatMap((k) => k.optie.delen.map((d) => d.label)));
    expect(labels[0]).toBe("P1");
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe("H16.5: kraagdoos gelijk aan 0.2", () => {
  it("dezelfde keuzes, status en vel-indeling als berekenPapier(ontwerp, maten)", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    o.papiersoorten = o.papiersoorten!.map((p) => ({ ...p, vellen: [vel(385, 245)] }));
    const nieuw = berekenPapier(o, berekenTemplate(o)).map(({ vlakken: _v, meldingen: _m, ...r }) => r);
    expect(nieuw).toEqual(berekenPapier01(o, berekenMaten(o)));
  });
});

describe("H16.4, punt 6: niet bekleed", () => {
  it("een zichtbaar vlak zonder papier wordt gemeld; vrije delen niet", () => {
    let o = nieuwOntwerpVan("o1", "nl");
    expect(nietBekleed(o, alleVlakken(o))).toEqual([]);
    o = wijsToe(o, ["schotten"], null);
    expect(nietBekleed(o, alleVlakken(o))).toEqual(["schotten"]);
  });
});
