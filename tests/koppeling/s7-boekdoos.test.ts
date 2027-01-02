// Plan 0.7, S7, N6 (4.4): een doos voor het boek: van de steekbinding naar Boxbuilder.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bewaarBreedte, DOOSSOORTEN, doosVoorBoek, dikteVanPatroon, dikteVeranderd, leesBreedte, type Boek } from "../../src/koppeling/boekdoos";
import { berekenTemplate, nieuwOntwerpVan } from "../../src/boxbuilder/kern/templates";
import { effectieveStuklijst } from "../../src/boxbuilder/kern/stuklijst";
import { leesOntwerp, schrijfOntwerp } from "../../src/boxbuilder/kern/bestand";
import { leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { voegProefToe } from "../../src/stab/kern/naaiproef";

const lotusBoek: Boek = { patroon: "lotus", titel: "Lotus", maat: 210, breedte: 148, dikte: 5 };
const plaat = (o: ReturnType<typeof doosVoorBoek>, code: string) => {
  const r = effectieveStuklijst(o, berekenTemplate(o)).karton.find((x) => x.code === code)!;
  return [r.lengte, r.breedte].sort((a, b) => a - b);
};

describe("N6: boek naar doos", () => {
  it("BD5: lotus 210, breedte 148, dikte 5 → Chitsu met de binnenmaat volgens het regeldocument (H11.7); de maten in de stuklijst", () => {
    const o = doosVoorBoek(lotusBoek, "chitsu", "nl");
    expect(o.template).toBe("chitsu");
    expect(o.naam).toBe("Doos voor Lotus");
    expect([o.parameters.W?.waarde, o.parameters.H?.waarde, o.parameters.T?.waarde]).toEqual([148, 210, 5]);
    // H11.7: Wc = W + 2, Hc = H + 2: de bodem P2 is 150 × 212
    expect(plaat(o, "P2")).toEqual([150, 212]);
  });

  it("BD3: clamshell (O3a, H11.6); KC:KS11: de doos met kraag staat niet meer in de keuze", () => {
    const c = doosVoorBoek(lotusBoek, "clamshell", "en");
    expect(c.template).toBe("o3a");
    expect(c.naam).toBe("Box for Lotus");
    expect([c.parameters.L?.waarde, c.parameters.W?.waarde, c.parameters.T?.waarde]).toEqual([210, 148, 5]);
    // H11.6: bodem van de binnenbak Li × Wi = (L + 2) × (W + 1)
    expect(plaat(c, "A1")).toEqual([149, 212]);
    expect(DOOSSOORTEN).toEqual(["clamshell", "chitsu"]);
  });

  it("KC:KS11: een oud bestand met bron en een doos met kraag opent nog", () => {
    const o = { ...nieuwOntwerpVan("kraagdoos", "nl"), bron: { soort: "steekbinding" as const, ...lotusBoek } };
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok && [r.ontwerp.template, r.ontwerp.bron?.patroon]).toEqual(["kraagdoos", "lotus"]);
  });

  it("KC:KS5: de breedte per patroon en rugmaat; de oude breedte alleen bij een patroon met één rugmaat", () => {
    const m = new Map<string, string>([["bound.doos.breedte.een", "150"], ["bound.doos.breedte.twee", "150"]]);
    const opslag = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    const een = { name: "een", spine: 210, holes: { "1": [10, 10] } } as unknown as Patroon;
    const twee = { name: "twee", motifs: {}, layout: { count: { "210": 1, "297": 2 } } } as unknown as Patroon;
    expect([leesBreedte(een, 210, opslag), leesBreedte(twee, 210, opslag)]).toEqual([150, null]);
    bewaarBreedte("twee", 210, 161, opslag);
    expect([leesBreedte(twee, 210, opslag), leesBreedte(twee, 297, opslag)]).toEqual([161, null]);
  });

  it("BD4: het bestand bewaart de verwijzing naar het patroon; verandert de dikte, dan meldt Boxbuilder het", () => {
    const o = doosVoorBoek(lotusBoek, "chitsu", "nl");
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok).toBe(true);
    if (!terug.ok) return;
    expect(terug.ontwerp.bron).toEqual({ soort: "steekbinding", patroon: "lotus", titel: "Lotus", maat: 210, breedte: 148, dikte: 5 });
    const tekst = readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8");
    const p = (s: string) => {
      const r = leesPatroon(s);
      if (!r.ok) throw new Error();
      return r.patroon as Patroon;
    };
    // lotus heeft block 5: niets veranderd
    expect(dikteVanPatroon(p(tekst), 210)).toBe(5);
    expect(dikteVeranderd(terug.ontwerp.bron!, p(tekst))).toBeNull();
    // een naaiproef van 210 met een gemeten dikte van 6,5 gaat voor
    const met = voegProefToe(tekst, { date: "2026-11-28", size: 210, thickness: 6.5, cut: 300, left: 10, trimmed: 0, hidden_knot: false });
    expect(dikteVeranderd(terug.ontwerp.bron!, p(met))).toEqual({ was: 5, nu: 6.5 });
  });
});
