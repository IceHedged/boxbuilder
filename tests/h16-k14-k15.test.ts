// X10 (plan 0.4): K14 "Alle lades" / "Per lade" (vervangt G2 voor lades) en K15 linnen op rol (vervangt G2
// voor linnen). K13 staat in h15-uitslagen.test.ts.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { alleLades, alleVlakken, laagVoor, perLade } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

function o5PerLadeMetDriePapieren(): Ontwerp {
  const o = perLade(nieuwOntwerpVan("o5", "nl"));
  const papiersoorten = [...o.papiersoorten!, ...[1, 2, 3].map((i) => ({ id: `q${i}`, naam: `Papier ${i}`, kleur: "#123456", vellen: [], soort: "papier" as const }))];
  const bekleding = [...o.bekleding!, ...[1, 2, 3].map((i) => ({ papier: `q${i}`, vlakken: `lade${i}.buiten`, methode: "automatisch" as const }))];
  return { ...o, papiersoorten, bekleding };
}

describe("K14: Alle lades / Per lade", () => {
  it("standaard één toewijzing voor alle lades (lade.buiten, lade.binnen, lade.front)", () => {
    const o = nieuwOntwerpVan("o5", "nl");
    const ids = alleVlakken(o).map((v) => v.id).filter((id) => id.startsWith("lade"));
    expect(ids).toEqual(["lade.buiten", "lade.binnen", "lade.front"]);
  });

  it("\"Per lade\": elke lade een eigen toewijzing, eerst met hetzelfde papier", () => {
    const o0 = nieuwOntwerpVan("o5", "nl");
    const o = perLade(o0);
    const ids = alleVlakken(o).map((v) => v.id).filter((id) => id.startsWith("lade"));
    expect(ids).toEqual(["lade1.buiten", "lade2.buiten", "lade3.buiten", "lade1.binnen", "lade2.binnen", "lade3.binnen", "lade1.front", "lade2.front", "lade3.front"]);
    expect(laagVoor(o, "lade2.buiten")!.papier).toBe(laagVoor(o0, "lade.buiten")!.papier);
    // elke lade heeft de blokzijden van zijn eigen lade
    const v = alleVlakken(o).find((x) => x.id === "lade2.buiten")!;
    expect(v.blokken.every((b) => /2[ab]?$/.test(b.id))).toBe(true);
  });

  it("O5 \"Per lade\" → 3 papiersoorten op de lades", () => {
    const o = o5PerLadeMetDriePapieren();
    const p = berekenPapier(o, berekenTemplate(o));
    for (const i of [1, 2, 3]) {
      const r = p.find((x) => x.papier.id === `q${i}`)!;
      expect(r.vlakken.map((v) => v.vlak)).toEqual([`lade${i}.buiten`]);
      expect(r.keuzes.length).toBe(1);
    }
  });

  it("terug naar \"Alle lades\": het papier van lade 1 geldt voor alle lades", () => {
    const o = alleLades(o5PerLadeMetDriePapieren());
    expect(o.ladesApart).toBeUndefined();
    expect(laagVoor(o, "lade.buiten")!.papier).toBe("q1");
    expect(alleVlakken(o).some((v) => v.id.startsWith("lade1."))).toBe(false);
  });

  it("D6: 4 lades per lade; D2: 3 lades", () => {
    expect(alleVlakken(perLade(nieuwOntwerpVan("d6", "nl"))).filter((v) => v.id.endsWith(".front")).length).toBe(4);
    expect(alleVlakken(perLade(nieuwOntwerpVan("d2", "nl"))).filter((v) => v.id.endsWith(".buiten") && v.id.startsWith("lade")).length).toBe(3);
  });

  it("bestand: \"Per lade\" blijft bewaard", () => {
    const o = o5PerLadeMetDriePapieren();
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok && terug.ontwerp.ladesApart).toBe(true);
  });
});

describe("K15: linnen op rol", () => {
  it("nieuw linnen: rol 1000 breed; de app geeft de lengte in cm, naar boven op 5 cm", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    const linnen = o.papiersoorten!.find((p) => p.soort === "linnen")!;
    expect(linnen.rol).toBe(1000);
    const r = berekenPapier(o, berekenTemplate(o)).find((x) => x.papier.id === linnen.id)!;
    expect(r.rol!.breedte).toBe(1000);
    expect(r.rol!.lengteCm % 5).toBe(0);
    const onder = Math.max(...r.vellen[0]!.plaatsingen.map((p) => p.y + p.h));
    expect(r.rol!.lengteCm).toBe(Math.ceil(onder / 50) * 5);
    expect(r.status).not.toBe("past-niet");
  });

  it("keuze \"vel\" met een eigen maat blijft mogelijk", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    const linnen = o.papiersoorten!.find((p) => p.soort === "linnen")!;
    delete linnen.rol;
    linnen.vellen = [{ breedte: 1400, hoogte: 1000, aantal: 1 }];
    const r = berekenPapier(o, berekenTemplate(o)).find((x) => x.papier.id === linnen.id)!;
    expect(r.rol).toBeUndefined();
    expect(r.vellen[0]!.vel).toMatchObject({ breedte: 1400, hoogte: 1000 });
  });

  it("een bestaand bestand met linnen zonder rol blijft \"vel\" 1000 × 700 (G2)", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    delete o.papiersoorten!.find((p) => p.soort === "linnen")!.rol;
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok).toBe(true);
    const oud = terug.ok ? terug.ontwerp : o;
    const r = berekenPapier(oud, berekenTemplate(oud)).find((x) => x.papier.soort === "linnen")!;
    expect(r.rol).toBeUndefined();
    expect(r.vellen[0]!.vel).toMatchObject({ breedte: 1000, hoogte: 700 });
  });
});
