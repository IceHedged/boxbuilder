// Het zware deel van h9-handleiding-template.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { breedteMm } from "../src/gedeeld/lettertype/maten";
import { describe, expect, it } from "vitest";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakHandleidingVan as maakTemplateHandleiding } from "./helpers/eens";

const TEMPLATES: TemplateId[] = ["o2", "o3", "o4", "o5", "chitsu"];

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
    // V760 (0.9.7, stap C2): de echte breedte in de letter van de PDF (was: het aantal tekens x 0,58; de regel "Proef: controleer
    // of het past, …" op de pagina "Zo lees je de tekeningen" kwam zo op 303,6 uit, en eindigt in werkelijkheid op 283,2)
    const breed = breedteMm(inhoud, attr.includes('font-weight="bold"') ? "Libron-Bold" : "Libron", (f * 72) / 25.4);
    const anker = /text-anchor="(\w+)"/.exec(attr)?.[1] ?? "start";
    const x0 = anker === "middle" ? x - breed / 2 : anker === "end" ? x - breed : x;
    uit.push({ tekst: inhoud, x0, x1: x0 + breed, y0: y - f, y1: y + 0.25 * f });
  }
  void pagina;
  return uit;
}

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
});

// O-093-8 (herstel na stap I van ronde 0.9.2): "T11: PDF per template opent" bouwt PDF's via jsdom (2–6 s per
// template) en staat in h9-handleiding-template.zwaar.test.ts (vitest.config.ts: zulke tests draaien met ZWAAR=1, ook in CI).
