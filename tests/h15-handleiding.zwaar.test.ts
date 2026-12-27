// Het zware deel van h15-handleiding.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { alleVlakken, laagVoor, pasSjabloonToe } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp, TemplateId, Wijziging } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { pasToe, vertaalOntwerp } from "../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan as maakTemplateHandleiding } from "./helpers/eens";

const TEMPLATES: TemplateId[] = ["o2", "o3", "o4", "o5", "chitsu"];
const tekst = (svg: string) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!).join("\n");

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
