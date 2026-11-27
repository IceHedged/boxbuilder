// Bouwplan M7: de PDF bevat alle pagina's, met ingebed lettertype. (Openen in Acrobat en Edge: handmatig.)
import { readFileSync } from "node:fs";
import { testLetters } from "./helpers/letters";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { nieuwOntwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenPapier } from "../src/boxbuilder/kern/papier";
import { maakHandleiding } from "../src/boxbuilder/pdf/handleiding";
import { maakPdf } from "../src/boxbuilder/pdf/pdf";

const letters = testLetters;

describe("bouwplan M7: PDF", () => {
  beforeAll(() => {
    // svg2pdf.js leest de SVG via de DOM; in node levert jsdom die.
    const { window } = new JSDOM("<!doctype html><html><body></body></html>");
    const g = globalThis as Record<string, unknown>;
    for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
      if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
    }
    // jsdom meet geen tekst; een ruwe schatting is genoeg voor deze structuurtest.
    const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
    proto.getBBox = function (this: { textContent: string | null }) {
      return { x: 0, y: 0, width: (this.textContent?.length ?? 0) * 1.3, height: 2.5 };
    };
  });

  for (const taal of ["nl", "en"] as const) {
    it(`${taal}: één pagina per SVG-pagina, A4 liggend, lettertype ingebed`, async () => {
      const o = nieuwOntwerp(taal);
      o.papiersoorten![0]!.vellen = [{ breedte: 385, hoogte: 245, aantal: 1 }];
      const m = berekenMaten(o);
      const h = maakHandleiding(o, m, berekenPapier(o, m), taal);
      const data = await maakPdf(h.paginas, o.naam, letters);
      const tekst = Buffer.from(data).toString("latin1");
      expect(tekst.startsWith("%PDF-")).toBe(true);
      expect((tekst.match(/\/Type \/Page\b/g) ?? []).length).toBe(h.paginas.length);
      // A4 liggend: 841,89 × 595,28 pt
      const kader = /\/MediaBox \[([^\]]*)\]/.exec(tekst)?.[1]?.trim().split(/\s+/).map(Number);
      expect(kader?.[2]).toBeCloseTo(841.89, 1);
      expect(kader?.[3]).toBeCloseTo(595.28, 1);
      expect(tekst).toContain("/FontFile2");
      expect(tekst).toContain("Libron");
    }, 30000);
  }
});
