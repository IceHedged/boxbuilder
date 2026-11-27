// Plan 0.2, hoofdstuk 9 (T11): handleiding per template.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import type { TemplateId } from "../src/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";
import { handleidingStappen } from "../src/kern/handleiding";
import { maakPdf } from "../src/pdf/pdf";
import { maakHandleidingVan as maakTemplateHandleiding } from "../src/pdf/handleiding";

const TEMPLATES: TemplateId[] = ["o1", "o2", "o3", "o4", "o5", "chitsu"];

/** Geschatte tekstkaders (zoals in de test van de handleiding van de kraagdoos). */
function tekstKaders(svg: string, pagina: { b: number; h: number }) {
  const uit: { tekst: string; x0: number; x1: number; y0: number; y1: number }[] = [];
  // alleen tekst buiten een getransformeerde groep (het vakdiagram staat in een eigen kader)
  const zonderGroepen = svg.replace(/<g transform="translate\([^)]*\)">[\s\S]*?<\/g>/g, "");
  for (const m of zonderGroepen.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) {
    const attr = m[1]!;
    const inhoud = m[2]!.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
    const num = (naam: string) => Number(new RegExp(`\\b${naam}="([-\\d.]+)"`).exec(attr)?.[1] ?? NaN);
    const x = num("x");
    const y = num("y");
    const f = num("font-size");
    if (attr.includes("rotate(")) continue;
    // AZ6: een code in het vlak van een zijde (matrix): het midden moet op de pagina liggen
    const mx = /matrix\(([-\d. ]+)\)/.exec(attr);
    if (mx) {
      const [, , , , e, f2] = mx[1]!.split(" ").map(Number);
      uit.push({ tekst: inhoud, x0: e!, x1: e!, y0: f2!, y1: f2! });
      continue;
    }
    const breed = [...inhoud].length * f * (attr.includes('font-weight="bold"') ? 0.62 : 0.58);
    const anker = /text-anchor="(\w+)"/.exec(attr)?.[1] ?? "start";
    const x0 = anker === "middle" ? x - breed / 2 : anker === "end" ? x - breed : x;
    uit.push({ tekst: inhoud, x0, x1: x0 + breed, y0: y - f, y1: y + 0.25 * f });
  }
  void pagina;
  return uit;
}

describe("T11, BV2: stappenreeks per template (plan 0.6: per onderdeel)", () => {
  const stappen = (id: TemplateId) => {
    const o = nieuwOntwerpVan(id, "nl");
    return handleidingStappen(o, berekenTemplate(o));
  };
  it("de sluiting staat tussen buiten- en binnenbekleding van de kast (O4, chitsu)", () => {
    for (const id of ["o4", "chitsu"] as const) {
      const s = stappen(id);
      const buiten = s.findIndex((x) => x.id === "kast.buiten:kast.buiten");
      const sluiting = s.findIndex((x) => x.soort === "sluiting");
      const binnen = s.findIndex((x) => x.id === "kast.binnen:kast.binnen");
      expect(buiten, id).toBeGreaterThanOrEqual(0);
      expect(sluiting, id).toBeGreaterThan(buiten);
      expect(binnen, id).toBeGreaterThan(sluiting);
    }
  });

  it("O4: romp pas op K1 na de sluiting en de binnenbekleding van de kast (S10)", () => {
    const s = stappen("o4");
    expect(s.findIndex((x) => x.id === "samen.rompOpK1")).toBeGreaterThan(s.findIndex((x) => x.id === "kast.binnen:kast.binnen"));
  });

  it("vakdiagram bij schotten plaatsen (O1); geen schotstappen zonder schotten (O3)", () => {
    expect(stappen("o1").find((s) => s.id === "samen.schottenPlaatsen.bak")?.segment).toBe("bak");
    expect(stappen("o3").map((s) => s.id).filter((id) => id.startsWith("samen.schottenPlaatsen"))).toEqual([]);
  });

  it("lade passen met stopstrook als meet na (A10)", () => {
    expect(stappen("o5").find((x) => x.id === "samen.ladePassen")?.meetNa).toBe(true);
  });
});

describe("T11: handleiding per template", () => {
  for (const id of TEMPLATES) {
    for (const taal of ["nl", "en"] as const) {
      it(`${id}, ${taal}: titel, stappen, karton; geen tekst buiten de pagina; geen ontbrekende vertaling`, () => {
        const o = nieuwOntwerpVan(id, taal);
        const r = berekenTemplate(o);
        const h = maakTemplateHandleiding(o, r, taal, { aftekening: true, print: true });
        const stappen = handleidingStappen(o, r);
        expect(h.paginas.length).toBeGreaterThan(1 + stappen.length);
        for (const p of h.paginas) {
          const staand = p.formaat === "staand";
          const pagina = staand ? { b: 210, h: 297 } : { b: 297, h: 210 };
          for (const k of tekstKaders(p.svg, pagina)) {
            expect(k.x0, `${p.titel}: ${k.tekst}`).toBeGreaterThanOrEqual(-0.5);
            expect(k.y0, `${p.titel}: ${k.tekst}`).toBeGreaterThanOrEqual(-0.5);
            expect(k.x1, `${p.titel}: ${k.tekst}`).toBeLessThanOrEqual(pagina.b + 0.5);
            expect(k.y1, `${p.titel}: ${k.tekst}`).toBeLessThanOrEqual(pagina.h + 0.5);
            expect(k.tekst, p.titel).not.toMatch(/^(tstap|deel|linnen|sluiting|template|afteken|laag|print|resultaat|handleiding)\.[\w.-]+/);
          }
        }
        // H6: kop van een stap max. 5 woorden
        for (const p of h.paginas.slice(1, 1 + stappen.length)) {
          expect(p.titel.replace(/^\d+\.\s*/, "").split(/\s+/).length, p.titel).toBeLessThanOrEqual(5);
        }
      });
    }
  }

  it("vakdiagram met maten op de pagina 'schotten plaatsen'", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const h = maakTemplateHandleiding(o, berekenTemplate(o), "nl");
    const p = h.paginas.find((x) => x.titel.includes("Schotten in de bak plaatsen"))!;
    expect(p.svg).toContain("73 × 73,5");
  });
});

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
  const require = createRequire(import.meta.url);
  const letter = (naam: string) => readFileSync(require.resolve(`dejavu-fonts-ttf/ttf/${naam}`)).toString("base64");
  const letters = async () => ({ regulier: letter("DejaVuSans.ttf"), vet: letter("DejaVuSans-Bold.ttf") });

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
