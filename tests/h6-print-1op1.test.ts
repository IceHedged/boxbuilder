// H6, P1–P7: print 1:1 over A4.
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { createRequire } from "node:module";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { aftekeningen } from "../src/kern/aftekenen";
import { berekenMaten } from "../src/kern/maten";
import { berekenPapier } from "../src/kern/papier";
import { plaatsControle, tegelsMetInhoud, tegelVoorLabel, verdeelInTegels } from "../src/kern/tegels";
import { maakHandleiding } from "../src/pdf/handleiding";
import { maakPdf } from "../src/pdf/pdf";
import { inhoudVan, overzichtSvg, tegelSvg } from "../src/teken/tegel";
import { voorbeeldOntwerp } from "./voorbeeld";

const tt = { printinstructie: "Print op werkelijke grootte (100 %)", controle: "Meet: 50 × 50 mm", overzicht: "Tegels", titel: "vel 1", getal: (n: number) => String(n).replace(".", ",") };

describe("P2: tegels", () => {
  it("vel 500 × 350 → 3 × 2 staand of 2 × 2 liggend → liggend (4 tegels)", () => {
    const ind = verdeelInTegels({ breedte: 500, hoogte: 350 });
    expect(ind.oriëntatie).toBe("liggend");
    expect([ind.kolommen, ind.rijen]).toEqual([2, 2]);
    expect(ind.tegels).toHaveLength(4);
    expect(ind.bruikbaar).toEqual({ b: 277, h: 190 });
    expect(ind.stap).toEqual({ b: 267, h: 180 });
  });

  it("staand: bruikbaar 190 × 277, stap 180 × 267", () => {
    const ind = verdeelInTegels({ breedte: 180, hoogte: 260 });
    expect(ind.oriëntatie).toBe("staand");
    expect(ind.tegels).toHaveLength(1);
    expect(ind.bruikbaar).toEqual({ b: 190, h: 277 });
  });

  it("P3: tegelcode rij + kolom en buren", () => {
    const ind = verdeelInTegels({ breedte: 500, hoogte: 350 });
    expect(ind.tegels.map((t) => t.code)).toEqual(["A1", "A2", "B1", "B2"]);
    expect(ind.tegels[0]!.buren).toEqual({ onder: "B1", rechts: "A2" });
    expect(ind.tegels[3]).toMatchObject({ code: "B2", x: 267, y: 180, buren: { boven: "A2", links: "B1" } });
  });

  it("P5: alleen tegels met inhoud", () => {
    const ind = verdeelInTegels({ breedte: 500, hoogte: 350 });
    expect(tegelsMetInhoud(ind, [{ x: 10, y: 10, b: 100, h: 100 }]).map((t) => t.code)).toEqual(["A1"]);
    expect(tegelsMetInhoud(ind, [{ x: 250, y: 10, b: 30, h: 10 }]).map((t) => t.code)).toEqual(["A1", "A2"]);
  });

  it("P6: een label komt op één tegel en ligt er helemaal op", () => {
    const ind = verdeelInTegels({ breedte: 500, hoogte: 350 });
    // midden precies op de tegelrand van A1 (x 277): het label schuift naar één tegel
    const p = tegelVoorLabel(ind, { x: 277, y: 50 }, { b: 12, h: 4 });
    expect(p.tegel.code).toBe("A2");
    expect(p.x).toBeGreaterThanOrEqual(p.tegel.x);
    expect(p.x + 12).toBeLessThanOrEqual(p.tegel.x + p.tegel.b);
  });

  it("P4: controlevierkant in een hoek zonder inhoud", () => {
    const ind = verdeelInTegels({ breedte: 500, hoogte: 350 });
    const c = plaatsControle(ind.tegels[0]!, [[{ x: 200, y: 120 }, { x: 300, y: 120 }, { x: 300, y: 220 }, { x: 200, y: 220 }]]);
    expect(c.x + 50 <= 200 || c.y + 50 <= 120).toBe(true);
  });
});

describe("P1, P3, P4: tegelpagina", () => {
  const o = voorbeeldOntwerp();
  o.papiersoorten = [{ id: "p1", naam: "Papier", kleur: "#7fb3d5", vellen: [{ breedte: 500, hoogte: 350, aantal: 1 }] }];
  o.bekleding = [{ papier: "p1", vlakken: "buiten-bak", methode: "kruis" }];
  const r = berekenPapier(o, berekenMaten(o))[0]!;
  const a = aftekeningen(r)[0]!;
  const ind = verdeelInTegels(a.vel);
  const tegels = tegelsMetInhoud(ind, inhoudVan(a));

  it("A4 op ware grootte (mm), printinstructie, controlevierkant 50 × 50, kruisjes, tegelcode", () => {
    const svg = tegelSvg(a, ind, tegels[0]!, "#7fb3d5", tt);
    expect(svg).toContain('width="297mm" height="210mm" viewBox="0 0 297 210"');
    expect(svg).toContain("Print op werkelijke grootte (100 %)");
    expect(svg).toMatch(/<rect x="[\d.]+" y="[\d.]+" width="50" height="50"[^>]*data-controle="1"/);
    expect(svg).toContain('data-kruisjes="4"');
    expect(svg).toContain(">A1 · vel 1<");
  });

  it("P6: elke maat staat op precies één tegel", () => {
    const perTegel = tegels.map((t) => [...tegelSvg(a, ind, t, "#7fb3d5", tt).matchAll(/data-maat="([^"]+)"/g)].map((m) => m[1]));
    const alle = perTegel.flat();
    expect(alle.length).toBeGreaterThan(0);
    // het kruis 286 × 246 heeft maten 112, 55, 68, 72 enz.; geen maat dubbel over een tegelrand
    const enkel = tegelSvg(a, { ...ind, tegels: [ind.tegels[0]!], rijen: 1, kolommen: 1, stap: { b: 1e6, h: 1e6 } }, ind.tegels[0]!, "#7fb3d5", tt);
    expect(alle.length).toBe([...enkel.matchAll(/data-maat=/g)].length);
  });

  it("P5: overzichtspagina toont alle tegels, de geprinte gemarkeerd", () => {
    const svg = overzichtSvg(a, ind, tegels, "#7fb3d5", tt);
    expect((svg.match(/data-tegel=/g) ?? []).length).toBe(ind.tegels.length);
    expect((svg.match(/data-geprint="true"/g) ?? []).length).toBe(tegels.length);
  });
});

describe("P7: hoofdstuk in de PDF", () => {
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

  const o = voorbeeldOntwerp();
  o.papiersoorten = [{ id: "p1", naam: "Papier", kleur: "#7fb3d5", vellen: [{ breedte: 500, hoogte: 350, aantal: 1 }] }];
  o.bekleding = [{ papier: "p1", vlakken: "buiten-bak", methode: "kruis" }];
  const m = berekenMaten(o);
  const papier = berekenPapier(o, m);

  it("keuze: aftekentekening, print 1:1 of beide; print na de aftekentekeningen", () => {
    const alleen = maakHandleiding(o, m, papier, "nl", { aftekening: true, print: false });
    const beide = maakHandleiding(o, m, papier, "nl", { aftekening: true, print: true });
    const print = maakHandleiding(o, m, papier, "nl", { aftekening: false, print: true });
    const isPrint = (t: string) => t.startsWith("Print 1:1") || /^[A-Z]\d+ – /.test(t);
    expect(alleen.paginas.some((p) => isPrint(p.titel))).toBe(false);
    expect(print.paginas.every((p) => isPrint(p.titel) || !p.titel.includes("vel"))).toBe(true);
    expect(print.paginas.filter((p) => isPrint(p.titel)).length).toBeGreaterThan(1);
    expect(beide.paginas.length).toBe(alleen.paginas.length + print.paginas.filter((p) => isPrint(p.titel)).length);
    // P7: de print komt na de laatste aftekentekening
    const eersteTegel = beide.paginas.findIndex((p) => isPrint(p.titel));
    expect(beide.paginas.slice(eersteTegel).every((p) => isPrint(p.titel))).toBe(true);
  });

  it("PDF-pagina van een tegel: A4 en het controlevierkant 50,0 ± 0,5 mm", async () => {
    const h = maakHandleiding(o, m, papier, "nl", { aftekening: false, print: true });
    const require = createRequire(import.meta.url);
    const letter = (naam: string) => readFileSync(require.resolve(`dejavu-fonts-ttf/ttf/${naam}`)).toString("base64");
    const tegel = h.paginas.find((p) => /^A1 /.test(p.titel))!;
    const data = await maakPdf([tegel], "test", async () => ({ regulier: letter("DejaVuSans.ttf"), vet: letter("DejaVuSans-Bold.ttf") }));
    const tekst = Buffer.from(data).toString("latin1");
    const kader = /\/MediaBox \[([^\]]*)\]/.exec(tekst)![1]!.trim().split(/\s+/).map(Number);
    const mm = (pt: number) => (pt * 25.4) / 72;
    const [pb, ph] = tegel.formaat === "staand" ? [210, 297] : [297, 210];
    expect(mm(kader[2]!)).toBeCloseTo(pb, 0);
    expect(mm(kader[3]!)).toBeCloseTo(ph, 0);
    // het controlevierkant: in de pagina-inhoud een vierkant van 50 mm = 141,73 pt (schaal 1:1)
    const inhoud = [...tekst.matchAll(/stream\r?\n([\s\S]*?)endstream/g)]
      .map((x) => {
        try {
          return inflateSync(Buffer.from(x[1]!, "latin1")).toString("latin1");
        } catch {
          return "";
        }
      })
      .join("\n");
    const pt50 = (50 * 72) / 25.4;
    const getallen = [...inhoud.matchAll(/-?\d+\.\d+|-?\d+/g)].map((x) => Number(x[0]));
    expect(getallen.some((g) => Math.abs(Math.abs(g) - pt50) <= (0.5 * 72) / 25.4)).toBe(true);
  }, 30000);
});
