// Bouwplan M7: de handleiding van de kraagdoos, geen tekst buiten de pagina.
import { breedtePt } from "../src/gedeeld/lettertype/maten";
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { berekenPapier } from "../src/boxbuilder/kern/papier";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";
import { voorbeeldOntwerp } from "./voorbeeld";

function ontwerp(vellen: { breedte: number; hoogte: number; aantal: number }[] = []) {
  const o = voorbeeldOntwerp();
  o.papiersoorten = [
    { id: "p1", naam: "Sierpapier", kleur: "#7fb3d5", vellen },
    { id: "p2", naam: "Binnenpapier", kleur: "#e8dcc8", vellen: [] },
  ];
  o.bekleding = [
    { papier: "p1", vlakken: "buitenkant", methode: "automatisch" },
    { papier: "p2", vlakken: "binnenkant", methode: "automatisch" },
  ];
  const m = berekenMaten(o);
  return { o, m, papier: berekenPapier(o, m) };
}

/** Geschat kader van elk <text>-element (paginacoördinaten). */
function tekstKaders(svg: string) {
  const uit: { tekst: string; x0: number; x1: number; y0: number; y1: number }[] = [];
  for (const m of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) {
    const attr = m[1]!;
    const inhoud = m[2]!.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
    // AZ6 (plan 0.6): een code in het vlak van een zijde (matrix) telt met zijn midden
    const mx = /matrix\(([-\d. ]+)\)/.exec(attr);
    if (mx) {
      const [, , , , e, f2] = mx[1]!.split(" ").map(Number);
      uit.push({ tekst: inhoud, x0: e!, x1: e!, y0: f2!, y1: f2! });
      continue;
    }
    const num =(naam: string) => Number(new RegExp(`\\b${naam}="([-\\d.]+)"`).exec(attr)?.[1] ?? NaN);
    const x = num("x");
    const y = num("y");
    const f = num("font-size");
    const vet = attr.includes('font-weight="bold"');
    // (0.9.7, stap C2, V775: de breedte van de letter in de PDF, zoals V694, in plaats van de schatting 0,58 × de hoogte per
    // teken: de Kraagdoos is herzien en haar legenda heeft nu de lange regel "Proef: …", geschat 97 mm, in Libron korter)
    const breed = breedtePt(inhoud, vet ? "Libron-Bold" : "Libron", f);
    const anker = /text-anchor="(\w+)"/.exec(attr)?.[1] ?? "start";
    const midden = attr.includes('dominant-baseline="central"');
    const gedraaid = attr.includes("rotate(-90");
    let x0 = anker === "middle" ? x - breed / 2 : anker === "end" ? x - breed : x;
    let x1 = x0 + breed;
    let y0 = midden ? y - f / 2 : y - f;
    let y1 = midden ? y + f / 2 : y + 0.25 * f;
    if (gedraaid) {
      // rotate(-90 x y): de tekst loopt omhoog vanaf (x, y)
      const lengte = breed;
      const start = anker === "middle" ? lengte / 2 : anker === "end" ? lengte : 0;
      y1 = y + start;
      y0 = y1 - lengte;
      x0 = x - f;
      x1 = x + f;
    }
    uit.push({ tekst: inhoud, x0, x1, y0, y1 });
  }
  return uit;
}

// W9 (plan 0.8, AR2, AR4): de kraagdoos gebruikt dezelfde weg als elke template (maakHandleidingVan, beeldmodel H25);
// de 9 vaste stappen van M7 (bouwStappen, maakStuklijst) zijn weg.
describe("bouwplan M7: handleiding van de kraagdoos", () => {
  for (const taal of ["nl", "en"] as const) {
    for (const [naam, vellen] of [
      ["zonder velmaat", []],
      ["met vel 385 × 245", [{ breedte: 385, hoogte: 245, aantal: 1 }]],
    ] as const) {
      it(`${taal}, ${naam}: voorblad, stappen, aftekentekeningen; geen tekst buiten de pagina`, () => {
        const { o } = ontwerp([...vellen]);
        const h = maakHandleidingVan(o, berekenTemplate(o), taal);
        expect(h.paginas.length).toBeGreaterThan(10);
        for (const p of h.paginas) {
          expect(p.svg).toContain('width="297mm" height="210mm"');
          for (const k of tekstKaders(p.svg)) {
            expect(k.x0, `${p.titel}: ${k.tekst}`).toBeGreaterThanOrEqual(0);
            expect(k.y0, `${p.titel}: ${k.tekst}`).toBeGreaterThanOrEqual(0);
            expect(k.x1, `${p.titel}: ${k.tekst}`).toBeLessThanOrEqual(297);
            expect(k.y1, `${p.titel}: ${k.tekst}`).toBeLessThanOrEqual(210);
            // geen ontbrekende vertaling
            expect(k.tekst, p.titel).not.toMatch(/^(stap|beeld|meetna|handleiding|afteken|laag|deel|resultaat|papier)\.[\w.-]+$/);
          }
        }
      }, 30000);
    }
  }
});
