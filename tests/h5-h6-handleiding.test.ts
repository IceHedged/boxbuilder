// H5 bouwvolgorde, H6 bouwstappen, H9.2 stuklijst; bouwplan M7: alle 9 stappen, geen tekst buiten de pagina.
import { describe, expect, it } from "vitest";
import { vertaal, type Sleutel } from "../src/i18n";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { berekenPapier } from "../src/boxbuilder/kern/papier";
import { bouwStappen, maakStuklijst } from "../src/boxbuilder/kern/stappen";
import { maakHandleiding } from "../src/boxbuilder/pdf/handleiding";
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
    const breed = [...inhoud].length * f * (vet ? 0.62 : 0.58);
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

describe("H5 bouwvolgorde en H6 bouwstappen", () => {
  const { m } = ontwerp();
  const stappen = bouwStappen(m);

  it("9 stappen in de volgorde van H5", () => {
    expect(stappen.map((s) => s.nummer)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(stappen.map((s) => s.tafereel)).toEqual(["karton-plat", "skelet", "linnen", "skelet", "bekleed", "binnenbodem", "kraag", "deksel", "dicht"]);
  });

  it("H6: kop van max. 5 woorden, in NL en EN; uitleg bestaat", () => {
    for (const taal of ["nl", "en"] as const) {
      for (const s of stappen) {
        const kop = vertaal(taal, s.kop as Sleutel);
        expect(kop.split(/\s+/).length, kop).toBeLessThanOrEqual(5);
        expect(vertaal(taal, s.uitleg as Sleutel)).not.toBe(s.uitleg);
      }
    }
  });

  it("H5, A10: meet na bij kraag (7) en deksel (8), met de verwachte maat", () => {
    expect(stappen[6]!.meetNa.map((x) => [x.deel, x.verwacht])).toEqual([
      ["D", { lengte: 110.5, breedte: 78.5 }],
      ["E", { lengte: 66, breedte: 78.5 }],
    ]);
    expect(stappen[7]!.meetNa[0]).toMatchObject({ deel: "F", verwacht: { lengte: 112.5, breedte: 72.5 } });
    expect(stappen[7]!.meetNa[0]!.waarden.plus).toBeCloseTo(1.3, 9); // H5: "F = gemeten kraag + 1,3"
  });

  it("stap 5 en 6 volgen de gekozen methode en binnenbodem", () => {
    expect(bouwStappen(m, "band")[4]!.uitleg).toBe("stap.5.uitlegBand");
    const papier = berekenMaten(voorbeeldOntwerp({ binnenbodem: "papier" }));
    expect(bouwStappen(papier)[5]!.uitleg).toBe("stap.6.uitlegPapier");
  });
});

describe("H9.2 stuklijst", () => {
  const { m, papier } = ontwerp();
  const lijst = maakStuklijst(m, papier);

  it("karton per onderdeel, met binnenbodemplaat", () => {
    expect(lijst.karton.map((k) => [k.code, k.aantal, k.maat.lengte, k.maat.breedte])).toEqual([
      ["A", 1, 112, 72],
      ["B", 2, 116, 68],
      ["C", 2, 72, 68],
      ["D", 2, 110.5, 78.5],
      ["E", 2, 66, 78.5],
      ["F", 1, 112.5, 72.5],
      ["G", 2, 116.5, 18],
      ["H", 2, 72.5, 18],
      ["binnenbodem", 1, 111, 71],
    ]);
  });

  it("linnen: 15 breed, 4 × binnenhoogte", () => {
    expect(lijst.linnen).toEqual({ breedte: 15, lengte: 4 * 66 });
  });

  it("papier per soort met delen en minimale velmaat", () => {
    expect(lijst.papier.map((p) => [p.soort, p.delen.length])).toEqual([
      ["Sierpapier", 2],
      ["Binnenpapier", 6],
    ]);
    expect(lijst.papier[0]!.minimaleVelmaat).toEqual({ lengte: 286, breedte: 246 });
  });
});

describe("bouwplan M7: handleiding", () => {
  for (const taal of ["nl", "en"] as const) {
    for (const [naam, vellen] of [
      ["zonder velmaat", []],
      ["met vel 385 × 245", [{ breedte: 385, hoogte: 245, aantal: 1 }]],
    ] as const) {
      it(`${taal}, ${naam}: titel, alle 9 stappen, aftekentekeningen; geen tekst buiten de pagina`, () => {
        const { o, m, papier } = ontwerp([...vellen]);
        const h = maakHandleiding(o, m, papier, taal);
        const stapPaginas = h.paginas.slice(1, 10);
        expect(stapPaginas.map((p) => p.titel.split(".")[0])).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9"]);
        expect(h.paginas.length).toBeGreaterThan(10); // + aftekentekeningen
        for (const p of h.paginas) {
          expect(p.svg).toContain('width="297mm" height="210mm"');
          for (const k of tekstKaders(p.svg)) {
            expect(k.x0, `${p.titel}: ${k.tekst}`).toBeGreaterThanOrEqual(0);
            expect(k.y0, `${p.titel}: ${k.tekst}`).toBeGreaterThanOrEqual(0);
            expect(k.x1, `${p.titel}: ${k.tekst}`).toBeLessThanOrEqual(297);
            expect(k.y1, `${p.titel}: ${k.tekst}`).toBeLessThanOrEqual(210);
            // geen ontbrekende vertaling
            expect(k.tekst, p.titel).not.toMatch(/^(stap|meetna|handleiding|afteken|laag|deel|resultaat|papier)\.[\w.-]+$/);
          }
        }
        // meet na op de pagina's van stap 7 en 8
        expect(stapPaginas[6]!.svg).toContain("⟲");
        expect(stapPaginas[7]!.svg).toContain("⟲");
      });
    }
  }
});

describe("SVG-snapshots van de handleiding (nl, vel 385 × 245)", () => {
  it("titelpagina en stappen", async () => {
    const { o, m, papier } = ontwerp([{ breedte: 385, hoogte: 245, aantal: 1 }]);
    const h = maakHandleiding(o, m, papier, "nl");
    const namen = ["titel", "stap-1", "stap-2", "stap-3", "stap-4", "stap-5", "stap-6", "stap-7", "stap-8", "stap-9"];
    for (const [i, naam] of namen.entries()) {
      await expect(h.paginas[i]!.svg).toMatchFileSnapshot(`./__snapshots__/handleiding-${naam}.svg`);
    }
  });
});
