// H24 (plan 0.6, Z8): grijsbord in vellen A5 en A4 met eigen formaten (GB1–GB5).
import { describe, expect, it } from "vitest";
import type { Plaat } from "../src/kern/bouwstenen/karton";
import { leesOntwerp, schrijfOntwerp } from "../src/kern/bestand";
import { grijsbordVellen, STANDAARD_FORMATEN } from "../src/kern/kartonindeling";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";
import { maakHandleidingVan } from "../src/pdf/handleiding";

const plaat = (code: string, lengte: number, breedte: number, aantal = 1): Plaat => ({ code, lengte, breedte, aantal, dikte: 2, rol: "overig" }) as unknown as Plaat;
const kraagdoos = () => berekenTemplate(nieuwOntwerpVan("kraagdoos", "nl")).karton;

describe("GB5: indeling over vellen", () => {
  it("kraagdoos standaard: aantal vellen en indeling (snapshot)", () => {
    const g = grijsbordVellen(kraagdoos());
    expect(g.meldingen).toEqual([]);
    expect(g.vellen.map((v) => `${v.naam}: ${v.aftekening.delen.map((d) => d.label).sort().join(" ")}`)).toMatchSnapshot();
    // GB1: standaard alleen A5 en A4; elk deel van de kraagdoos past op A5
    expect(g.vellen.every((v) => v.naam === "A5")).toBe(true);
  });

  it("een deel van 200 × 160 gaat op A4", () => {
    const g = grijsbordVellen([plaat("X", 200, 160), plaat("Y", 50, 40)]);
    expect(g.vellen.find((v) => v.aftekening.delen.some((d) => d.label === "X"))?.naam).toBe("A4");
    expect(g.meldingen).toEqual([]);
  });

  it("een deel van 320 × 220 geeft de melding en een vel op maat", () => {
    const g = grijsbordVellen([plaat("X", 320, 220)]);
    expect(g.meldingen).toEqual([{ code: "groter-vel", waarden: { code: "X" } }]);
    expect(g.vellen).toHaveLength(1);
    expect([g.vellen[0]!.breedte, g.vellen[0]!.hoogte]).toEqual([320, 220]);
  });

  it("met een eigen formaat 500 × 350 komt alles op één vel", () => {
    const g = grijsbordVellen(kraagdoos(), [{ naam: "eigen", breedte: 500, hoogte: 350 }]);
    expect(g.vellen).toHaveLength(1);
    expect(g.vellen[0]!.naam).toBe("eigen");
  });

  it("GB3: kleine vellen eerst; zo weinig mogelijk vellen (de kleine delen in de restruimte van A4)", () => {
    const g = grijsbordVellen([plaat("X", 200, 160), plaat("Y", 60, 60, 2)]);
    // X op A4 (210 × 297): daar is nog 210 × 135 vrij, genoeg voor de twee kleine delen
    expect(g.vellen.map((v) => v.naam)).toEqual(["A4"]);
    const h = grijsbordVellen([plaat("Y", 140, 200, 2), plaat("X", 200, 160)]);
    expect(h.vellen[0]!.naam).toBe("A5");
  });

  it("N21: de standaardvellen hebben de looprichting langs de lange zijde", () => {
    const g = grijsbordVellen([plaat("X", 100, 50)]);
    expect(g.vellen[0]!.aftekening.vel.looprichting).toBe("hoogte");
    expect(STANDAARD_FORMATEN.map((f) => `${f.naam} ${f.breedte} × ${f.hoogte}`)).toEqual(["A5 148 × 210", "A4 210 × 297"]);
  });
});

describe("GB2, GB4: bestand en PDF", () => {
  it("het ontwerp bewaart de gekozen lijst (een bestand opent met dezelfde indeling)", () => {
    const o = { ...nieuwOntwerpVan("o1", "nl"), grijsbord: { formaten: [{ naam: "eigen", breedte: 500, hoogte: 350, looprichting: "kort" as const, voorraad: 3 }] } };
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok && r.ontwerp.grijsbord).toEqual(o.grijsbord);
  });

  it("PDF: elk vel een eigen pagina met naam en maat; voorblad met de vellen; snijoverzicht met de kolom Vel", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: true, print: false });
    const titels = h.paginas.map((p) => p.titel);
    const vellen = titels.filter((t) => t.startsWith("Grijsbord – vel"));
    expect(vellen.length).toBeGreaterThan(0);
    expect(vellen[0]).toMatch(/^Grijsbord – vel 1 van \d+ \(A[45], (148 × 210|210 × 297)\)$/);
    expect(h.paginas[0]!.svg).toMatch(/Grijsbord: \d+ × A[45]/);
    expect(h.paginas[1]!.svg).toContain(">Vel<");
  });
});
