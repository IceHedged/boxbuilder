// W8: handleiding per template: bekleedstappen per vlak (H15.4), stuklijst per papiersoort, eigen maten (E4).
import { describe, expect, it } from "vitest";
import { alleVlakken, laagVoor, pasSjabloonToe } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp, TemplateId, Wijziging } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingStappen, vlakkenMetPapier } from "../src/boxbuilder/kern/handleiding";
import { pasToe, vertaalOntwerp } from "../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan as maakTemplateHandleiding } from "../src/boxbuilder/pdf/handleiding";

const TEMPLATES: TemplateId[] = ["o1", "o2", "o3", "o4", "o5", "chitsu"];
const tekst = (svg: string) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!).join("\n");

describe("H15.4, BV2: bekleedstappen per vlak (plan 0.6: per onderdeel)", () => {
  const stappenVan = (id: TemplateId) => {
    const o = nieuwOntwerpVan(id, "nl");
    return handleidingStappen(o, berekenTemplate(o));
  };
  it("elk vlak met papier staat in precies één stap", () => {
    for (const id of TEMPLATES) {
      const o = nieuwOntwerpVan(id, "nl");
      const r = berekenTemplate(o);
      const inStappen = handleidingStappen(o, r).flatMap((s) => (s.vlak ? [s.vlak] : []));
      expect([...inStappen].sort(), id).toEqual(vlakkenMetPapier(o, r).map((v) => v.id).sort());
    }
  });

  it("volgorde: bak buiten → bak binnen → schotten; lade buiten → lusje → binnen → front; kast buiten → sluiting → kast binnen", () => {
    const plek = (id: TemplateId, vlak: string) => stappenVan(id).findIndex((s) => s.vlak === vlak);
    expect(plek("o1", "bak.buiten")).toBeLessThan(plek("o1", "bak.binnen"));
    expect(plek("o1", "bak.binnen")).toBeLessThan(plek("o1", "schotten"));
    expect(stappenVan("o3").filter((s) => s.onderdeel === "lade").map((s) => s.vlak ?? s.soort)).toEqual(["bouw", "lade.buiten", "lusje", "lade.binnen"]);
    for (const id of ["o4", "chitsu"] as const) {
      const s = stappenVan(id);
      expect(s.findIndex((x) => x.vlak === "kast.binnen"), id).toBeGreaterThan(s.findIndex((x) => x.soort === "sluiting"));
      expect(s.findIndex((x) => x.soort === "sluiting"), id).toBeGreaterThan(s.findIndex((x) => x.vlak === "kast.buiten"));
    }
  });

  // N51 (plan 0.8.1, besluit V17): de dekselbak heeft geen bodem; binnen bekleden komt ná "dekselbak op K3"
  it("O3: de dekselbak buiten vóór hij op K3 komt, binnen erna (N51); geen stap \"kast binnen\" (verborgen)", () => {
    const s = stappenVan("o3");
    expect(s.filter((x) => x.onderdeel === "dekselbak" && x.vlak).map((x) => x.vlak)).toEqual(["dekselbak.buiten", "dekselbak.binnen"]);
    expect(s.findIndex((x) => x.vlak === "dekselbak.buiten")).toBeLessThan(s.findIndex((x) => x.samenvoeging === "dekselbakOpK3"));
    expect(s.findIndex((x) => x.vlak === "dekselbak.binnen")).toBeGreaterThan(s.findIndex((x) => x.samenvoeging === "dekselbakOpK3"));
    expect(s.some((x) => x.vlak === "kast.binnen")).toBe(false);
  });
});

describe("W8: PDF per template", () => {
  for (const id of TEMPLATES) {
    it(`${id}: elke bekleedstap noemt een papier; stuklijst per papiersoort (de PDF zelf: h9-handleiding-template)`, () => {
      const o = nieuwOntwerpVan(id, "nl");
      const r = berekenTemplate(o);
      const h = maakTemplateHandleiding(o, r, "nl");
      // H20, HL5: één bekleedstap per vlak (vanaf 0.6 ook de bakkentoren, N16)
      const stappen = handleidingStappen(o, r).map((s) => ({ ...s, vlakken: s.vlak ? [s.vlak] : [] }));
      for (const s of stappen.filter((x) => x.vlakken?.length)) {
        const pagina = h.paginas.find((p) => p.titel.startsWith(`${s.nummer}. `))!;
        for (const vlak of s.vlakken!) {
          const papier = o.papiersoorten!.find((p) => p.id === laagVoor(o, vlak)?.papier);
          if (papier) expect(tekst(pagina.svg), `${id} ${s.id} ${vlak}`).toContain(papier.naam);
        }
      }
      // titelpagina: stuklijst per papiersoort
      const titel = tekst(h.paginas[0]!.svg);
      expect(titel).toContain("Papier");
      for (const p of o.papiersoorten!.filter((x) => alleVlakken(o, r).some((v) => laagVoor(o, v.id)?.papier === x.id))) expect(titel, `${id} ${p.naam}`).toContain(p.naam);
    });
  }

  it("de stap \"Kast binnen bekleden\" staat na \"Kast: sluiting\" (chitsu A)", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    const titels = maakTemplateHandleiding(o, berekenTemplate(o), "nl").paginas.map((p) => p.titel);
    expect(titels.findIndex((x) => x.endsWith("Kast binnen bekleden"))).toBeGreaterThan(titels.findIndex((x) => x.endsWith("Kast: sluiting")));
  });

  it("sjabloon Deksel / bak / binnen op O3: elke stap noemt het papier van het sjabloon", () => {
    // H16.6 (0.5): het sjabloon gebruikt de rollen van het palet: deksel Sierpapier 1, binnen Binnenpapier
    const o = pasSjabloonToe(nieuwOntwerpVan("o3", "nl"), "dekselBakBinnen");
    const h = maakTemplateHandleiding(o, berekenTemplate(o), "nl");
    // H20, HL5: één bekleedstap per vlak; de pagina's van de dekselbak noemen beide papieren
    const stap = h.paginas.filter((p) => p.titel.includes("Dekselbak")).map((p) => tekst(p.svg)).join(" | ");
    // W9: de kolom "Nodig" noemt het papier van de stap
    expect(stap).toContain("Sierpapier 1");
    expect(stap).toContain("Binnenpapier");
  });

  it("E4: een eigen maat staat in de stuklijst van de handleiding, met icoon en parametrische maat", () => {
    const log: Wijziging[] = [{ onderdeel: "H1", vlak: "boven", as: "y", verschuiving: 3, tijdstip: "2026-11-26T12:00:00Z" }];
    const basis: Ontwerp = { ...nieuwOntwerpVan("o3", "nl"), modus: "vrij", wijzigingslog: log };
    const o = pasToe(basis, vertaalOntwerp(basis), { 0: "uitzondering" });
    const titel = tekst(maakTemplateHandleiding(o, berekenTemplate(o), "nl").paginas[0]!.svg);
    expect(titel).toContain("◆");
    expect(titel).toContain("parameter: 150,5 × 97");
  });
});
