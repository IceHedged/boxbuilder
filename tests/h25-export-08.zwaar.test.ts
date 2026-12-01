// Plan 0.8, W10: de PDF van elke kaart (19) en de 2 fixtures naar docs/0.8/pdf/, elke pagina als SVG naar
// docs/0.8/svg/<kaart>/ (PNG: node scripts/svg-naar-png.cjs). Alleen met EXPORT08=1.
import { mkdirSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";
import { maakPdf } from "../src/boxbuilder/pdf/pdf";
import { kaarten08 } from "./helpers/kaarten-08";
import { testLetters } from "./helpers/letters";

const MAP = "docs/0.8";
const SVG = process.env.SVG08 ?? `${MAP}/svg`;

describe.skipIf(!process.env.EXPORT08)("W10: PDF van elke kaart", () => {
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
    mkdirSync(`${MAP}/pdf`, { recursive: true });
  });
  for (const { naam, o } of kaarten08().filter((k) => !process.env.KAART || k.naam === process.env.KAART)) {
    it(naam, async () => {
      const h = maakHandleidingVan(o, berekenTemplate(o), "nl");
      mkdirSync(`${SVG}/${naam}`, { recursive: true });
      h.paginas.forEach((p, i) => writeFileSync(`${SVG}/${naam}/${String(i + 1).padStart(2, "0")}.svg`, p.svg));
      writeFileSync(`${SVG}/${naam}/titels.json`, JSON.stringify(h.paginas.map((p) => p.titel), null, 1));
      const pdf = await maakPdf(h.paginas, o.naam, testLetters);
      writeFileSync(`${MAP}/pdf/${naam}.pdf`, pdf);
      expect(Buffer.from(pdf).toString("latin1").startsWith("%PDF-")).toBe(true);
    }, 600000);
  }
});
