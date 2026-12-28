// H16.1–H16.3: datamodel (soort papier/linnen, bekleding per vlak-id, papier null), migratie van 0.2.0
// en de standaardtoewijzing (W2).
import { describe, expect, it } from "vitest";
import { alleVlakken, laagVoor, migreerBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import { nieuwOntwerp, type Ontwerp, type TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenPapier } from "../src/boxbuilder/kern/papier";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { berekenUitslagen } from "../src/boxbuilder/kern/uitslag";

/** De papiersoorten van een nieuw ontwerp in 0.2.0 (vóór het palet van 0.5): Sierpapier en Binnenpapier, zonder soort. */
const PAPIER_020 = [
  { id: "p1", naam: "Sierpapier", kleur: "#7fb3d5", vellen: [] },
  { id: "p2", naam: "Binnenpapier", kleur: "#e8dcc8", vellen: [] },
];

/** Zoals 0.2.0 een kraagdoos opsloeg: oude laag-ids, geen soort. */
function kraagdoos020(): Ontwerp {
  const o = nieuwOntwerp("nl");
  return {
    ...o,
    papiersoorten: PAPIER_020.map((p) => ({ ...p, vellen: [{ breedte: 500, hoogte: 350, aantal: 1 }] })),
    bekleding: [
      { papier: "p1", vlakken: "buiten-bak", methode: "automatisch" },
      { papier: "p1", vlakken: "buiten-deksel", methode: "automatisch" },
      { papier: "p2", vlakken: "kraag", methode: "automatisch" },
      { papier: "p2", vlakken: "binnenbodem", methode: "automatisch" },
      { papier: "p2", vlakken: "binnen-deksel", methode: "automatisch" },
    ],
  };
}

/** Zoals 0.2.0 een nieuwe template opsloeg: papiersoorten p1, p2 en een lege bekleding. */
function template020(id: TemplateId): Ontwerp {
  const o = nieuwOntwerpVan(id, "nl");
  return { ...o, papiersoorten: PAPIER_020.map((p) => ({ ...p })), bekleding: [] };
}

const lees = (o: Ontwerp): Ontwerp => {
  const r = leesOntwerp(schrijfOntwerp(o));
  if (!r.ok) throw new Error(JSON.stringify(r.fouten));
  return r.ontwerp;
};

describe("H16.3: migratie van 0.2.0", () => {
  it("kraagdoos: oude laag-ids → vlak-ids, soort papier; dezelfde uitslagen en hetzelfde papier", () => {
    const oud = kraagdoos020();
    const nieuw = lees(oud);
    expect(nieuw.bekleding!.map((b) => b.vlakken)).toEqual(["bak.buiten", "deksel.buiten", "kraag", "bak.binnenbodem", "deksel.binnen"]);
    // de soorten van 0.2.0 krijgen soort papier; het palet van 0.5 voegt Linnen toe (PS1)
    expect(nieuw.papiersoorten!.filter((p) => ["p1", "p2"].includes(p.id)).every((p) => p.soort === "papier")).toBe(true);
    const m = berekenMaten(nieuw);
    expect(berekenUitslagen(m)).toEqual(berekenUitslagen(berekenMaten(oud)));
    // H16.6, PS7 (0.5): "Sierpapier" heet nu Sierpapier 1 en hoort bij het palet; verder is het papier gelijk
    const zonderSoort = (r: ReturnType<typeof berekenPapier>) => r.map((x) => ({ ...x, papier: { ...x.papier, soort: undefined, naam: x.papier.naam.replace(/ 1$/, ""), palet: undefined } }));
    expect(zonderSoort(berekenPapier(nieuw, m))).toEqual(zonderSoort(berekenPapier(oud, berekenMaten(oud))));
  });

  it("\"buitenkant\" en \"binnenkant\" blijven aliassen (H9.4)", () => {
    const o = { ...nieuwOntwerp("nl"), bekleding: [{ papier: "p1", vlakken: "buitenkant", methode: "automatisch" as const }, { papier: "p2", vlakken: "binnenkant", methode: "automatisch" as const }] };
    const n = lees(o);
    expect(n.bekleding!.map((b) => b.vlakken)).toEqual(["buitenkant", "binnenkant"]);
    expect(laagVoor(n, "deksel.buiten")?.papier).toBe("p1");
    expect(laagVoor(n, "bak.binnenbodem")?.papier).toBe("p2");
  });

  it("elk bestand van 0.2.0 opent; een lege bekleding krijgt de standaardtoewijzing met linnen voor kast.buiten", () => {
    for (const id of ["o1", "o2", "o3", "o4", "o5", "chitsu"] as const) {
      const n = lees(template020(id));
      const vlakken = alleVlakken(n);
      for (const v of vlakken) expect(laagVoor(n, v.id), `${id} ${v.id}`).toBeDefined();
      const kast = laagVoor(n, "kast.buiten");
      if (kast) expect(n.papiersoorten!.find((p) => p.id === kast.papier)?.soort).toBe("linnen");
    }
  });

  it("migratie verandert een bestand van 0.3 niet", () => {
    const o = nieuwOntwerpVan("o2", "nl");
    expect(migreerBekleding(o)).toEqual(o);
    // 27.33, OZ1–OZ3 (0.9.7, stap C3): openen zet O2 om naar de modulaire doos, met dezelfde papiersoorten en lagen; in de
    // vrije modus houdt het bestand de oude template (EK4) en verandert er niets
    expect(lees(o)).toEqual(zetOm(o));
    expect([lees(o).papiersoorten, lees(o).bekleding]).toEqual([o.papiersoorten, o.bekleding]);
    const vrij: Ontwerp = { ...o, modus: "vrij" };
    expect(lees(vrij)).toEqual(vrij);
  });
});

describe("H16.1: papier null = niet bekleden", () => {
  it("een laag zonder papier is geldig in het bestand", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    o.bekleding = o.bekleding!.map((b) => (b.vlakken === "schotten" ? { ...b, papier: null } : b));
    expect(laagVoor(lees(o), "schotten")?.papier).toBeNull();
  });
});

describe("H16.2: standaardtoewijzing", () => {
  it("een nieuwe O3 heeft een bekleding voor elk vlak uit H15.2", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    const ids = alleVlakken(o).map((v) => v.id);
    expect(o.bekleding!.map((b) => b.vlakken).sort()).toEqual([...ids].sort());
    const naam = (vlak: string) => o.papiersoorten!.find((p) => p.id === laagVoor(o, vlak)!.papier)!.naam;
    // H16.6 (0.5): de standaardrol heet Sierpapier 1 (PS1)
    expect(naam("dekselbak.buiten")).toBe("Sierpapier 1");
    expect(naam("lade.front")).toBe("Sierpapier 1");
    expect(naam("bak.binnen")).toBe("Binnenpapier");
    expect(naam("lade.binnen")).toBe("Binnenpapier");
    expect(naam("kast.buiten")).toBe("Linnen");
  });

  it("geen template krijgt nog een lege bekleding", () => {
    for (const id of ["kraagdoos", "o1", "o2", "o3", "o4", "o5", "chitsu"] as const) {
      expect(nieuwOntwerpVan(id, "nl").bekleding!.length, id).toBeGreaterThan(0);
    }
  });

  it("O2: kast.binnen = Binnenpapier; vrije delen standaard niet bekleed", () => {
    const o = nieuwOntwerpVan("o2", "nl");
    expect(o.papiersoorten!.find((p) => p.id === laagVoor(o, "kast.binnen")!.papier)!.naam).toBe("Binnenpapier");
    const r = berekenTemplate(o);
    expect(r.bekleding.some((v) => v.groep === "vrij")).toBe(false);
  });
});
