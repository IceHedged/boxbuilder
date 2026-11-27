// W8: handleiding per template: bekleedstappen per vlak (H15.4), stuklijst per papiersoort, eigen maten (E4).
import { describe, expect, it } from "vitest";
import { alleVlakken, laagVoor, pasSjabloonToe } from "../src/kern/bekleding/toewijzing";
import type { Ontwerp, TemplateId, Wijziging } from "../src/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";
import { handleidingStappen } from "../src/kern/handleiding";
import { templateStappen } from "../src/kern/templates/stappen";
import { pasToe, vertaalOntwerp } from "../src/kern/vrij/vertaal";
import { maakHandleidingVan as maakTemplateHandleiding } from "../src/pdf/handleiding";

const TEMPLATES: TemplateId[] = ["o1", "o2", "o3", "o4", "o5", "chitsu"];
const tekst = (svg: string) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!).join("\n");

describe("H15.4: bekleedstappen per vlak", () => {
  it("elk vlak (behalve vrije delen) staat in precies één stap", () => {
    for (const id of TEMPLATES) {
      const o = nieuwOntwerpVan(id, "nl");
      const r = berekenTemplate(o);
      const inStappen = templateStappen(r).flatMap((s) => s.vlakken ?? []);
      expect([...inStappen].sort(), id).toEqual(alleVlakken(o, r).map((v) => v.id).sort());
    }
  });

  it("volgorde: bak buiten → bak binnen → schotten; lade buiten → binnen → front; kast buiten → sluiting → kast binnen", () => {
    const plek = (id: TemplateId, vlak: string) => templateStappen(berekenTemplate(nieuwOntwerpVan(id, "nl"))).findIndex((s) => s.vlakken?.includes(vlak));
    expect(plek("o1", "bak.buiten")).toBeLessThan(plek("o1", "bak.binnen"));
    expect(plek("o1", "bak.binnen")).toBeLessThan(plek("o1", "schotten"));
    const lade = templateStappen(berekenTemplate(nieuwOntwerpVan("o3", "nl"))).find((s) => s.id === "ladeBekleden")!.vlakken;
    expect(lade).toEqual(["lade.buiten", "lade.binnen", "lade.front"]);
    for (const id of ["o4", "chitsu"] as const) {
      const ids = templateStappen(berekenTemplate(nieuwOntwerpVan(id, "nl"))).map((s) => s.id);
      expect(ids.indexOf("kastBinnen"), id).toBeGreaterThan(ids.indexOf("sluiting"));
      expect(ids.indexOf("sluiting"), id).toBeGreaterThan(ids.indexOf("kastBekleden"));
    }
  });

  it("O3: de dekselbak (buiten en binnen) vóór het vastlijmen; geen stap \"kast binnen\" (verborgen)", () => {
    const stappen = templateStappen(berekenTemplate(nieuwOntwerpVan("o3", "nl")));
    const ids = stappen.map((s) => s.id);
    expect(stappen.find((s) => s.id === "dekselbakBouwen")!.vlakken).toEqual(["dekselbak.buiten", "dekselbak.binnen"]);
    expect(ids.indexOf("dekselbakBouwen")).toBeLessThan(ids.indexOf("rompVastlijmen"));
    expect(ids).not.toContain("kastBinnen");
  });
});

describe("W8: PDF per template", () => {
  for (const id of TEMPLATES) {
    it(`${id}: elke bekleedstap noemt een papier; stuklijst per papiersoort (de PDF zelf: h9-handleiding-template)`, () => {
      const o = nieuwOntwerpVan(id, "nl");
      const r = berekenTemplate(o);
      const h = maakTemplateHandleiding(o, r, "nl");
      // H20, HL5 (0.5): één bekleedstap per vlak; de bakkentoren houdt zijn stappen van 0.4 (HL1)
      const stappen = id === "bakkentoren" ? templateStappen(r) : handleidingStappen(o, r).map((s) => ({ ...s, vlakken: s.vlak ? [s.vlak] : [] }));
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

  it("de stap \"Binnenbekleding\" staat na \"Sluiting maken\" (chitsu A)", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    const titels = maakTemplateHandleiding(o, berekenTemplate(o), "nl").paginas.map((p) => p.titel);
    expect(titels.findIndex((x) => x.endsWith("Binnenbekleding"))).toBeGreaterThan(titels.findIndex((x) => x.endsWith("Sluiting maken")));
  });

  it("sjabloon Deksel / bak / binnen op O3: elke stap noemt het papier van het sjabloon", () => {
    // H16.6 (0.5): het sjabloon gebruikt de rollen van het palet: deksel Sierpapier 1, binnen Binnenpapier
    const o = pasSjabloonToe(nieuwOntwerpVan("o3", "nl"), "dekselBakBinnen");
    const h = maakTemplateHandleiding(o, berekenTemplate(o), "nl");
    // H20, HL5: één bekleedstap per vlak; samen noemen de pagina's van "Dekselbak lijmen" beide papieren
    const stap = h.paginas.filter((p) => p.titel.endsWith("Dekselbak lijmen")).map((p) => tekst(p.svg)).join(" | ");
    expect(stap).toContain("Dekselbak buiten: Sierpapier 1");
    expect(stap).toContain("Dekselbak binnen: Binnenpapier");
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
