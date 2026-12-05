// Bouwplan 0.8.4, X1 (zwaar): elke pagina van maakHandleidingVan voor alle 19 templatekaarten is geldige XML,
// met aftekentekening en print 1:1.
import { describe, expect, it } from "vitest";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";
import { geenDubbeleAttributen } from "./helpers/xml";

describe("X1: geldige XML op elke pagina", () => {
  it.each(KAARTEN.map((k) => [k.template, k.preset ?? ""] as const))("%s %s", (id, preset) => {
    const o = nieuwOntwerpVan(id, "nl", preset || undefined);
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: true, print: true });
    const fout = h.paginas.flatMap((p, i) => geenDubbeleAttributen(p.svg).map((f) => `pagina ${i + 1}: ${f}`));
    expect(fout).toEqual([]);
  });
});
