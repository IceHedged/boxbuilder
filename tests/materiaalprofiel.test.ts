// Bouwplan 0.8.4, hoofdstuk 8 (MP1–MP8): materiaalprofielen.
import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { nieuwOntwerp, standaardInstellingen } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { berekenMaten } from "../src/boxbuilder/kern/templates/kraagdoos";
import {
  PROFIELVELDEN,
  pasProfielToe,
  profielStatus,
  profielUit,
  standaardProfiel,
  type Materiaalprofiel,
} from "../src/boxbuilder/kern/materiaalprofiel";

const dik: Materiaalprofiel = { naam: "Grijsbord 2,5 · linnen 0,4", t: 2.5, l: 0.4, sk: 0.3, o: 16, f: 10, binnenbodem: "papier" };

describe("MP1, MP2: het profiel", () => {
  test("zes waarden; Standaard = de standaardinstellingen", () => {
    expect(PROFIELVELDEN).toEqual(["t", "l", "sk", "o", "f", "binnenbodem"]);
    const s = standaardProfiel("nl");
    expect(s.naam).toBe("Standaard");
    for (const v of PROFIELVELDEN) expect(s[v]).toBe(standaardInstellingen[v]);
    expect(standaardProfiel("en").naam).toBe("Standard");
  });
  test("profielUit: de zes waarden van een ontwerp onder een naam", () => {
    const o = pasProfielToe(nieuwOntwerp("nl"), dik);
    expect(profielUit(o, "Kopie")).toEqual({ ...dik, naam: "Kopie" });
  });
});

describe("MP8: profiel kiezen = dezelfde zes instellingen, dezelfde berekening", () => {
  for (const id of ["kraagdoos", "o1", "o3", "d2", "chitsu"] as const) {
    test(id, () => {
      const basis = id === "kraagdoos" ? nieuwOntwerp("nl") : nieuwOntwerpVan(id, "nl", id === "chitsu" ? "A" : undefined);
      const metProfiel = pasProfielToe(basis, dik);
      expect(metProfiel.materiaalprofiel).toBe(dik.naam);
      for (const v of PROFIELVELDEN) expect(metProfiel.instellingen[v]).toBe(dik[v]);
      const metHand = structuredClone(basis);
      metHand.instellingen = { ...metHand.instellingen, t: 2.5, l: 0.4, sk: 0.3, o: 16, f: 10, binnenbodem: "papier" };
      const r = (o: typeof basis) => (id === "kraagdoos" ? JSON.stringify(berekenMaten(o)) : JSON.stringify(berekenTemplate(o)));
      expect(r(metProfiel)).toBe(r(metHand));
      // het ontwerp zelf verandert niet
      expect(basis.materiaalprofiel).toBeUndefined();
    });
  }
});

describe("MP3, MP5, MP8: de stand van het profiel", () => {
  const lijst = [standaardProfiel("nl"), dik];
  test("gekozen, gewijzigd, eigen waarden", () => {
    const o = pasProfielToe(nieuwOntwerp("nl"), dik);
    expect(profielStatus(o, lijst)).toEqual({ soort: "profiel", profiel: dik, gewijzigd: false });
    o.instellingen.o = 18;
    expect(profielStatus(o, lijst)).toEqual({ soort: "profiel", profiel: dik, gewijzigd: true });
    expect(profielStatus(nieuwOntwerp("nl"), lijst)).toEqual({ soort: "eigen" });
    const weg = pasProfielToe(nieuwOntwerp("nl"), { ...dik, naam: "Bestaat niet meer" });
    expect(profielStatus(weg, lijst)).toEqual({ soort: "eigen", naam: "Bestaat niet meer" });
  });
  test("G2, MP3: het bestand bewaart de naam en de waarden; een oud bestand zonder profiel opent", () => {
    const o = pasProfielToe(nieuwOntwerp("nl"), dik);
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok).toBe(true);
    if (terug.ok) {
      expect(terug.ontwerp.materiaalprofiel).toBe(dik.naam);
      expect(terug.ontwerp.instellingen.t).toBe(2.5);
    }
    const oud = leesOntwerp(readFileSync("tests/fixtures/0.4/o3-dekselBakBinnen.boxbuilder", "utf8"));
    expect(oud.ok).toBe(true);
    if (oud.ok) {
      expect(oud.ontwerp.materiaalprofiel).toBeUndefined();
      expect(profielStatus(oud.ontwerp, lijst).soort).toBe("eigen");
    }
  });
});
