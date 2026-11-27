// H20, HL1 (plan 0.5, N1): de PDF van de bakkentoren verandert niet. Vangnet: de pagina's van 0.5 vóór Y12 als snapshot.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { maakHandleidingVan } from "../src/pdf/handleiding";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";

describe("HL1: bakkentoren behoudt zijn PDF", () => {
  for (const preset of [undefined, "d5"]) {
    it(`bakkentoren${preset ? ` ${preset}` : ""}: titels en inhoud van elke pagina gelijk`, () => {
      const o = nieuwOntwerpVan("bakkentoren", "nl", preset);
      const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: true, print: true });
      expect(h.paginas.map((p) => `${p.titel} · ${createHash("sha1").update(p.svg).digest("hex").slice(0, 12)}`)).toMatchSnapshot();
    });
  }
});
