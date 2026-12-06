// Bouwplan 0.8.5, stap K (MH5, MH6, STOP 2): de PDF van de voorbeelden van de modulaire doos naar docs/0.8.5/pdf/, en
// elke pagina als SVG naar docs/0.8.5/svg/<naam>/ (PNG: node scripts/svg-naar-png.cjs docs/0.8.5/svg/<naam>
// docs/0.8.5/png/<naam>). Alleen met EXPORT085=1; één voorbeeld: KAART=naaidoos.
import { mkdirSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { VOORBEELDEN } from "../src/boxbuilder/kern/modulair/voorbeeld-bomen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";
import { maakPdf } from "../src/boxbuilder/pdf/pdf";
import { testLetters } from "./helpers/letters";

const MAP = "docs/0.8.5";
const namen = (Object.keys(VOORBEELDEN) as (keyof typeof VOORBEELDEN)[]).filter((n) => !process.env.KAART || process.env.KAART.split(",").includes(n));

describe.skipIf(!process.env.EXPORT085)("0.8.5: PDF van de voorbeelden van de modulaire doos", () => {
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
  for (const naam of namen) {
    it(naam, async () => {
      const o = voorbeeld(naam);
      const h = maakHandleidingVan(o, berekenTemplate(o), "nl");
      mkdirSync(`${MAP}/svg/${naam}`, { recursive: true });
      h.paginas.forEach((p, i) => writeFileSync(`${MAP}/svg/${naam}/${String(i + 1).padStart(2, "0")}.svg`, p.svg));
      writeFileSync(`${MAP}/svg/${naam}/titels.json`, JSON.stringify(h.paginas.map((p) => p.titel), null, 1));
      const pdf = await maakPdf(h.paginas, o.naam, testLetters);
      writeFileSync(`${MAP}/pdf/${naam}.pdf`, pdf);
      expect(Buffer.from(pdf).toString("latin1").startsWith("%PDF-")).toBe(true);
    }, 600000);
  }
});
