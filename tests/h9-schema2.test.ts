// H9.1, plan 0.2 (2.2, T1): datamodel schema 2, migratie van schema 1.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { SCHEMAVERSIE, type Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { voorbeeldOntwerp } from "./voorbeeld";

/** Het voorbeeld van 0.1.0, zoals 0.1.0 het opsloeg (schema 1). */
function bestandVan010(): string {
  const o = voorbeeldOntwerp() as unknown as Record<string, unknown>;
  return JSON.stringify({ ...o, schema: 1 }, null, 2);
}

describe("H9, plan 0.2 2.2: schema 2", () => {
  it("de huidige schemaversie is 2", () => {
    expect(SCHEMAVERSIE).toBe(2);
  });

  it("schema 1 (voorbeeld 0.1.0) opent als schema 2, template kraagdoos, met dezelfde maten", () => {
    const gelezen = leesOntwerp(bestandVan010());
    if (!gelezen.ok) throw new Error(JSON.stringify(gelezen.fouten));
    expect(gelezen.ontwerp.schema).toBe(2);
    expect(gelezen.ontwerp.template).toBe("kraagdoos");
    expect(berekenMaten(gelezen.ontwerp)).toEqual(berekenMaten(voorbeeldOntwerp()));
    // opslaan geeft schema 2; opnieuw openen geeft hetzelfde ontwerp
    const tekst = schrijfOntwerp(gelezen.ontwerp);
    expect(JSON.parse(tekst).schema).toBe(2);
    expect(leesOntwerp(tekst)).toEqual({ ok: true, ontwerp: gelezen.ontwerp });
  });

  it("segmenten, sluiting, wijzigingslog en onderdelen blijven bewaard", () => {
    const o: Ontwerp = {
      ...voorbeeldOntwerp(),
      template: "o1",
      segmenten: {
        bak: {
          vakindeling: {
            richting: "lengte",
            methode: "doorlopend",
            rijen: [
              { aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1, vastMm: 80 }] },
              { aandeel: 1, vastMm: 60, vakken: [{ aandeel: 1 }] },
            ],
          },
          schotHoogte: { waarde: 30, bron: "gebruiker", status: "vastgezet" },
        },
      },
      sluiting: { aantal: "auto", penLengte: 30, lusPositie: { waarde: 12, bron: "nagemeten", status: "vastgezet" } },
      wijzigingslog: [{ onderdeel: "B-voor", vlak: "rechts", as: "x", verschuiving: 5, tijdstip: "2026-11-26T10:00:00Z" }],
      onderdelen: {
        "schot-1": {
          code: "schot",
          lengte: 100,
          breedte: 30,
          dikte: 2,
          positie: { x: 0, y: 0, z: 0 },
          rotatie: { x: 0, y: 0, z: 0 },
          status: "vrij",
        },
      },
    };
    expect(leesOntwerp(schrijfOntwerp(o))).toEqual({ ok: true, ontwerp: o });
  });

  it("alle templates zijn geldig; een onbekende niet", () => {
    for (const template of ["kraagdoos", "o1", "o2", "o3", "o4", "o5", "chitsu"] as const) {
      const v = voorbeeldOntwerp();
      const g = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
      const o: Ontwerp = {
        ...v,
        template,
        parameters: { ...v.parameters, Hb: g(45), Hk: g(45), Bi: g(160), D: g(125), n: g(3), W: g(148), H: g(210), T: g(15) },
      };
      expect(leesOntwerp(schrijfOntwerp(o)).ok, template).toBe(true);
    }
    const fout = leesOntwerp(JSON.stringify({ ...voorbeeldOntwerp(), template: "o9" }));
    expect(fout).toEqual({ ok: false, fouten: [{ code: "onbekende-waarde", pad: "template" }] });
  });

  it("fout in een vakindeling geeft een melding met de plaats", () => {
    const data = JSON.parse(schrijfOntwerp(voorbeeldOntwerp())) as Record<string, unknown>;
    data.segmenten = { bak: { vakindeling: { richting: "schuin", methode: "doorlopend", rijen: [] } } };
    expect(leesOntwerp(JSON.stringify(data))).toEqual({
      ok: false,
      fouten: [{ code: "onbekende-waarde", pad: "segmenten.bak.vakindeling.richting" }],
    });
  });

  it("verplichte invoer per template: Li ontbreekt bij kraagdoos", () => {
    const data = JSON.parse(schrijfOntwerp(voorbeeldOntwerp())) as { parameters: Record<string, unknown> };
    delete data.parameters.Li;
    expect(leesOntwerp(JSON.stringify(data))).toEqual({ ok: false, fouten: [{ code: "ontbreekt", pad: "parameters.Li" }] });
  });
});
