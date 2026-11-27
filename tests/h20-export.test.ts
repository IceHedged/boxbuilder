// Plan 0.5, Y13; plan 0.6, Z10; plan 0.6.1, W9: PDF van elke template naar docs/0.6.1/pdf/, en de pagina's tot en met de stappen als SVG (voor de PNG's,
// tests/ui/pdf-paginas.spec.ts). Alleen met EXPORT=1 (npx vitest run tests/h20-export.test.ts), anders overgeslagen.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { berekenPapier } from "../src/kern/bekleding/papier";
import { berekenMaten } from "../src/kern/maten";
import type { Ontwerp } from "../src/kern/ontwerp";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/kern/templates";
import { vulBekleding } from "../src/kern/bekleding/toewijzing";
import { vertaal, type Sleutel } from "../src/i18n";
import { maakHandleiding, maakHandleidingVan } from "../src/pdf/handleiding";
import { maakPdf } from "../src/pdf/pdf";
import { gevallen } from "./exports-061";

const MAP = "docs/0.6.1/pdf";
const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

describe.skipIf(!process.env.EXPORT)("Y13: PDF van elke template", () => {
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
  const require = createRequire(import.meta.url);
  const letter = (naam: string) => readFileSync(require.resolve(`dejavu-fonts-ttf/ttf/${naam}`)).toString("base64");
  const letters = async () => ({ regulier: letter("DejaVuSans.ttf"), vet: letter("DejaVuSans-Bold.ttf") });

  for (const { naam, o } of gevallen()) {
    it(naam, async () => {
      const r = berekenTemplate(o);
      const h = o.template === "kraagdoos" ? maakHandleiding(o, berekenMaten(o), berekenPapier(o, r), "nl") : maakHandleidingVan(o, r, "nl");
      const data = await maakPdf(h.paginas, o.naam, letters);
      writeFileSync(`${MAP}/${naam}.pdf`, data);
      // de pagina's tot de eerste aftekentekening (voorblad, snijoverzicht, stappen) als SVG voor de PNG's
      const eind = h.paginas.findIndex((p, i) => i > 0 && /^Karton, vel| – vel \d| – kleinste vel|^Print|^Overzicht/.test(p.titel));
      const tot = eind > 0 ? eind : Math.min(h.paginas.length, 14);
      h.paginas.slice(0, tot).forEach((p, i) => writeFileSync(`${MAP}/svg/${naam}-${String(i + 1).padStart(2, "0")}.svg`, p.svg));
      expect(Buffer.from(data).toString("latin1").startsWith("%PDF-")).toBe(true);
      expect(h.pastNiet, naam).toEqual([]);
    }, 60000);
  }
});
