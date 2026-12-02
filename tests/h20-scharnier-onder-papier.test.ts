// H20, N49 (plan 0.8.1, P1; besluit V4 en V16): bij D2, D3 en D4 komen de stroken van linnen op het kale karton, als de
// skeletten klaar zijn, vóór het buiten bekleden van beide delen (BB15, BB16, BB8, BV5). Schotten, kraag en legplanken
// komen daarna in de binnen beklede bak (N24, SC3, GV4 met de uitzondering van N49).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { bc20 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const kruis = { vakindeling: { richting: "lengte" as const, methode: "kruis" as const, rijen: [0, 1].map(() => ({ aandeel: 1, vakken: [0, 1].map(() => ({ aandeel: 1 })) })) } };
const met = (o: Ontwerp, segment: string): Ontwerp => vulBekleding({ ...o, segmenten: { ...(o.segmenten ?? {}), [segment]: kruis } });

const GEVALLEN: [string, () => Ontwerp, string, string[], string[]][] = [
  // naam, ontwerp, het scharnier, de onderdelen aan het scharnier, de inzetten die daarna komen
  ["d2", () => nieuwOntwerpVan("d2", "nl"), "deurenOpRomp", ["romp", "deur"], ["legplankenPlaatsen"]],
  ["d3", () => nieuwOntwerpVan("d3", "nl"), "klepScharnier", ["bak", "klep"], ["kraagPlaatsen"]],
  ["d3 met kruisschotten", () => met(nieuwOntwerpVan("d3", "nl"), "bak"), "klepScharnier", ["bak", "klep"], ["kraagPlaatsen", "schottenPlaatsen.bak"]],
  ["d4", () => nieuwOntwerpVan("d4", "nl"), "schalenScharnier", ["middenbak", "schaal"], []],
  ["d4 met kruisschotten", () => met(nieuwOntwerpVan("d4", "nl"), "middenbak"), "schalenScharnier", ["middenbak", "schaal"], ["schottenPlaatsen.middenbak"]],
];

describe("N49: scharnier onder het papier vóór de inzetten", () => {
  it.each(GEVALLEN)("%s: skeletten → stroken → buiten → binnen → inzetten", (_naam, maak, scharnier, delen, inzetten) => {
    const o = maak();
    const r = berekenTemplate(o);
    // (geen kring in de bouwvolgorde: handleidingStappen gooit niet)
    const stappen = handleidingStappen(o, r);
    const nr = (f: (s: (typeof stappen)[number]) => boolean) => stappen.find(f)?.nummer ?? -1;
    const strook = nr((s) => s.samenvoeging === scharnier);
    expect(strook).toBeGreaterThan(0);
    for (const d of delen) {
      expect(nr((s) => s.onderdeel === d && s.soort === "bouw"), `skelet ${d}`).toBeLessThan(strook);
      const buiten = nr((s) => s.onderdeel === d && s.fase === 3);
      expect(buiten, `buiten ${d}`).toBeGreaterThan(strook);
    }
    const binnen = nr((s) => s.onderdeel === delen[0] && s.fase === 6);
    for (const i of inzetten) expect(nr((s) => s.samenvoeging === i), i).toBeGreaterThan(Math.max(strook, binnen));
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
  });

  it.each(GEVALLEN)("%s: geen strook op een bekleed vlak (BC20), geen harde fout van een recept (HM2)", (_naam, maak) => {
    const o = maak();
    const r = berekenTemplate(o);
    const { model, staat, fouten } = maakBeeldmodel(o, r);
    expect(fouten).toEqual([]);
    expect(bc20(model, { r, staat })).toEqual([]);
  });
});
