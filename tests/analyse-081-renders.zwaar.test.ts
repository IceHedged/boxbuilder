// Analyse 0.8.1, stap 2: draait scripts/analyse-renders.ts voor elk geval van de matrix. Alleen met ANALYSE081=renders.
// Eén geval: GEVAL=d7-std. Zonder PDF (sneller): GEEN_PDF=1. Daarna: node scripts/analyse-png.cjs
import { mkdirSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { matrix } from "../scripts/analyse-matrix";
import { MAP, matrixMd, renderGeval } from "../scripts/analyse-renders";
import { testLetters } from "./helpers/letters";

describe.skipIf(process.env.ANALYSE081 !== "renders")("analyse 0.8.1: renders", () => {
  beforeAll(() => {
    // jsPDF en svg2pdf vragen een DOM (zoals tests/h25-export-08.zwaar.test.ts)
    const { window } = new JSDOM("<!doctype html><html><body></body></html>");
    const g = globalThis as Record<string, unknown>;
    for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
      if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
    }
    const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
    proto.getBBox = function (this: { textContent: string | null }) {
      return { x: 0, y: 0, width: (this.textContent?.length ?? 0) * 1.3, height: 2.5 };
    };
    mkdirSync(MAP, { recursive: true });
    writeFileSync(`${MAP}/matrix.md`, matrixMd(matrix()));
  });
  const kies = process.env.GEVAL?.split(",");
  for (const g of matrix().filter((x) => !kies || kies.some((k) => x.id === k || x.id.startsWith(`${k}-`)))) {
    it(g.id, async () => {
      const index = await renderGeval(g, testLetters, { pdf: !process.env.GEEN_PDF });
      expect(index.beelden).toBeGreaterThan(0);
    }, 900000);
  }
});
