// Plan 0.2, hoofdstuk 9 (T11): de PDF per template opent. O-093-8 (herstel na stap I van ronde 0.9.2): uit
// h9-handleiding-template.test.ts hierheen verplaatst, ongewijzigd: PDF's via jsdom horen bij ZWAAR=1 (vitest.config.ts).
import { testLetters } from "./helpers/letters";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakPdf } from "../src/boxbuilder/pdf/pdf";
import { maakHandleidingVan as maakTemplateHandleiding } from "../src/boxbuilder/pdf/handleiding";

const TEMPLATES: TemplateId[] = ["o1", "o2", "o3", "o4", "o5", "chitsu"];

describe("T11: PDF per template opent", () => {
  beforeAll(() => {
    const { window } = new JSDOM("<!doctype html><html><body></body></html>");
    const g = globalThis as Record<string, unknown>;
    for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
      if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
    }
    const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
    proto.getBBox = function (this: { textContent: string | null }) {
      return { x: 0, y: 0, width: (this.textContent?.length ?? 0) * 1.3, height: 2.5 };
    };
  });
  const letters = testLetters;

  for (const id of TEMPLATES) {
    it(id, async () => {
      const o = nieuwOntwerpVan(id, "nl");
      const h = maakTemplateHandleiding(o, berekenTemplate(o), "nl");
      const data = await maakPdf(h.paginas, o.naam, letters);
      const tekst = Buffer.from(data).toString("latin1");
      expect(tekst.startsWith("%PDF-")).toBe(true);
      expect((tekst.match(/\/Type \/Page\b/g) ?? []).length).toBe(h.paginas.length);
    }, 30000);
  }
});
