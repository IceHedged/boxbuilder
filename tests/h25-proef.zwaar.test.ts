// Plan 0.8, STOP 1 (H13): proefbladen van de scharnierdoos (standaard) met het nieuwe pad: legenda, "Bak bouwen",
// "Bak buiten bekleden", "Kast buiten bekleden", "Kast: binnenscharnieren", "Bak op de kast". Naar docs/0.8/proef/
// als PDF en SVG (PNG: node scripts/svg-naar-png.cjs docs/0.8/proef/svg). Alleen met PROEF=1.
import { mkdirSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleiding08 } from "../src/boxbuilder/pdf/handleiding08";
import { maakPdf } from "../src/boxbuilder/pdf/pdf";
import { testLetters } from "./helpers/letters";

const MAP = "docs/0.8/proef";
export const PROEF_STAPPEN = ["bak.skelet", "bak.buiten:bak.buiten", "kast.buiten:kast.buiten", "kast.binnenScharnier", "kast.binnen:kast.binnen", "samen.bakOpKast"];

describe.skipIf(!process.env.PROEF)("STOP 1: proefbladen", () => {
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
    mkdirSync(`${MAP}/svg`, { recursive: true });
  });
  it("scharnierdoos", async () => {
    const o = nieuwOntwerpVan("o2", "nl", undefined, "Scharnierdoos");
    const h = maakHandleiding08(o, berekenTemplate(o), "nl", { stappen: PROEF_STAPPEN });
    expect(h.fouten).toEqual([]);
    h.paginas.forEach((p, i) => writeFileSync(`${MAP}/svg/scharnierdoos-${String(i + 1).padStart(2, "0")}.svg`, p.svg));
    const pdf = await maakPdf(h.paginas, o.naam, testLetters);
    writeFileSync(`${MAP}/scharnierdoos-proef.pdf`, pdf);
    expect(Buffer.from(pdf).toString("latin1").startsWith("%PDF-")).toBe(true);
  }, 120000);
});
