// H14: effectieve stuklijst na uitzonderingen en vrije delen (E1–E8, testgevallen ES1–ES6).
import { describe, expect, it } from "vitest";
import type { Ontwerp, Wijziging } from "../src/boxbuilder/kern/ontwerp";
import { grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe, pasToe, vertaalOntwerp } from "../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan as maakTemplateHandleiding } from "../src/boxbuilder/pdf/handleiding";
import { voorbeeldOntwerp } from "./voorbeeld";

const vlak = (onderdeel: string, zijde: string, as: "x" | "y" | "z", verschuiving: number): Wijziging => ({
  onderdeel,
  vlak: zijde,
  as,
  verschuiving,
  tijdstip: "2026-11-26T12:00:00Z",
});
const metLog = (o: Ontwerp, log: Wijziging[]): Ontwerp => ({ ...o, modus: "vrij", wijzigingslog: log });
const lijst = (o: Ontwerp) => effectieveStuklijst(o, berekenTemplate(o));
const regel = (o: Ontwerp, label: string) => lijst(o).karton.find((r) => r.label === label);
const maat = (r: { lengte: number; breedte: number; aantal: number } | undefined) => r && [r.lengte, r.breedte, r.aantal];

/** ES2: O3, dekselwand H1 3 hoger, als uitzondering. */
function es2(): Ontwerp {
  const o = metLog(nieuwOntwerpVan("o3", "nl"), [vlak("H1", "boven", "y", 3)]);
  return pasToe(o, vertaalOntwerp(o), { 0: "uitzondering" });
}

describe("H14, E1: zonder uitzonderingen is de stuklijst de parametrische stuklijst", () => {
  it("elke template: dezelfde codes, maten en aantallen; dikte t", () => {
    for (const id of ["kraagdoos", "o1", "o2", "o3", "o4", "o5", "chitsu"] as const) {
      const o = nieuwOntwerpVan(id, "nl");
      const r = berekenTemplate(o);
      const s = effectieveStuklijst(o, r);
      expect(s.karton.map((d) => [d.code, d.lengte, d.breedte, d.aantal])).toEqual(r.karton.map((d) => [d.code, d.lengte, d.breedte, d.aantal]));
      expect(s.karton.every((d) => d.label === d.code && d.dikte === 2 && !d.eigenMaat)).toBe(true);
      expect(s.vrij).toEqual([]);
    }
  });
});

describe("H14, testgevallen ES1–ES6", () => {
  it("ES1: kraagdoos, B-voor +5 als uitzondering → B 116 × 68 1×; B2 121 × 68 1× eigen maat (G1)", () => {
    const o = metLog(voorbeeldOntwerp(), [vlak("B2", "rechts", "x", 5)]);
    const n = pasToe(o, vertaalOntwerp(o), { 0: "uitzondering" });
    expect(maat(regel(n, "B"))).toEqual([116, 68, 1]);
    const b2 = regel(n, "B2")!;
    expect(maat(b2)).toEqual([121, 68, 1]);
    expect(b2.code).toBe("B");
    expect(b2.eigenMaat).toBe(true);
    expect(b2.parameter).toEqual({ lengte: 116, breedte: 68, dikte: 2 });
    // E3: de nieuwe regel staat direct na de regel waar hij uit komt
    const labels = lijst(n).karton.map((d) => d.label);
    expect(labels.indexOf("B2")).toBe(labels.indexOf("B") + 1);
  });

  it("ES2: O3, H1 3 hoger als uitzondering → H 150,5 × 97 1×; H1 150,5 × 100 1× eigen maat (parameter 97)", () => {
    const n = es2();
    expect(maat(regel(n, "H"))).toEqual([150.5, 97, 1]);
    const h1 = regel(n, "H1")!;
    expect(maat(h1)).toEqual([150.5, 100, 1]);
    expect(h1.eigenMaat).toBe(true);
    expect(h1.parameter?.breedte).toBe(97);
  });

  it("ES3: O1, nieuw los schot als uitzondering (testgeval 21) → groep Vrije delen: V1 met de maat uit het log", () => {
    const nieuw = { code: "SK", lengte: 2, breedte: 73.6, dikte: 33.5, positie: { x: 30, y: 2.2, z: -74.8 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" as const };
    const basis = nieuwOntwerpVan("o1", "nl");
    const o = metLog(basis, [{ ...vlak("V1", "", "x", 0), soort: "toegevoegd", nieuw }]);
    const n = pasToe(o, vertaalOntwerp(o), { 0: "uitzondering" });
    const s = lijst(n);
    expect(s.vrij).toHaveLength(1);
    const v1 = s.vrij[0]!;
    expect(v1.label).toBe("V1");
    expect(v1.vrij).toBe(true);
    // E2: de dunste maat is de dikte; de plaat is 73,6 × 33,5 (H1.1: schot ín → 73,5)
    expect([v1.lengte, v1.breedte, v1.dikte, v1.aantal]).toEqual([73.5, 33.5, 2, 1]);
    expect(v1.exact).toEqual({ lengte: 73.6, breedte: 33.5 });
    // de parametrische stuklijst blijft gelijk
    expect(s.karton.map((d) => [d.code, d.aantal])).toEqual(berekenTemplate(basis).karton.map((d) => [d.code, d.aantal]));
    // E7: ook in de grijsbordindeling
    const vellen = grijsbordPerDikte(s);
    expect(vellen.flatMap((v) => v.aftekeningen.flatMap((a) => a.delen.map((d) => d.deel.label)))).toContain("V1");
  });

  it("ES4: O5, diktegreep P3 → 3 → P 160 × 125 3× (t 2); P3 160 × 125 1× (t 3); een vel grijsbord van 3 mm", () => {
    const o = metLog(nieuwOntwerpVan("o5", "nl"), [{ ...vlak("P3", "", "y", 0), soort: "dikte", dikte: 3 }]);
    const n = pasToe(o, vertaalOntwerp(o), { 0: "uitzondering" });
    const p = regel(n, "P")!;
    expect([p.lengte, p.breedte, p.aantal, p.dikte]).toEqual([160, 125, 3, 2]);
    const p3 = regel(n, "P3")!;
    expect([p3.lengte, p3.breedte, p3.aantal, p3.dikte]).toEqual([160, 125, 1, 3]);
    const vellen = grijsbordPerDikte(lijst(n));
    expect(vellen.map((v) => v.dikte)).toEqual([2, 3]);
    expect(vellen[1]!.aftekeningen.flatMap((a) => a.delen.map((d) => d.deel.label))).toEqual(["P3"]);
  });

  it("ES5: uitzondering daarna opgeheven → stuklijst gelijk aan de parametrische stuklijst", () => {
    const n = es2();
    const zonder: Ontwerp = { ...n, onderdelen: {} };
    const r = berekenTemplate(zonder);
    expect(lijst(zonder).karton.map((d) => [d.label, d.lengte, d.breedte, d.aantal])).toEqual(r.karton.map((d) => [d.code, d.lengte, d.breedte, d.aantal]));
  });

  it("ES6: handleiding en grijsbordindeling na ES2 hebben dezelfde maten als de stuklijst in de app", () => {
    const n = es2();
    const s = lijst(n);
    const delen = grijsbordPerDikte(s).flatMap((v) => v.aftekeningen.flatMap((a) => a.delen));
    const h1 = delen.find((d) => d.deel.label === "H1")!;
    expect([h1.deel.b, h1.deel.h]).toEqual([150.5, 100]);
    expect(delen.filter((d) => d.deel.naam === "H")).toHaveLength(2);
    const svg = maakTemplateHandleiding(n, berekenTemplate(n), "nl").paginas.map((p) => p.svg).join("");
    expect(svg).toContain("150,5 × 100");
    expect(svg).toContain(">H1<");
  });
});

describe("H14, E6–E8", () => {
  it("E8: verwijderd deel telt één minder; bij 0 doorgestreept met een melding (H8.3, regel 5)", () => {
    const o = metLog(nieuwOntwerpVan("o3", "nl"), [{ ...vlak("G", "", "x", 0), soort: "verwijderd" }]);
    const n = pasToe(o, vertaalOntwerp(o));
    expect(n.onderdelen?.G?.status).toBe("verwijderd");
    const g = regel(n, "G")!;
    expect(g.aantal).toBe(0);
    expect(g.doorgestreept).toBe(true);
    expect(lijst(n).meldingen).toContainEqual({ code: "deel-verwijderd", waarden: { deel: "G" } });
    // B5: het verwijderde deel staat niet meer in 3D
    expect(pasOnderdelenToe(berekenTemplate(n).blokken, n.onderdelen).some((b) => b.id === "G")).toBe(false);
  });

  it("B3, E6: diktegreep op een wand: de dikte groeit langs de dikte-as van het blok, niet in de hoogte", () => {
    const o = metLog(voorbeeldOntwerp(), [{ ...vlak("B1", "", "y", 0), soort: "dikte", dikte: 3 }]);
    const n = pasToe(o, vertaalOntwerp(o), { 0: "uitzondering" });
    const b1 = regel(n, "B1")!;
    expect([b1.lengte, b1.breedte, b1.dikte]).toEqual([116, 68, 3]);
  });
});
