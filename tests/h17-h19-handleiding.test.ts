// X11 (plan 0.4): handleiding voor de nieuwe templates: bouwvolgorde H17.5, bakken verlijmen per laag,
// deellijn als maten van de eindpunten (H19.4), elk vlak in één bekleedstap (H15.4), PDF per template.
import { describe, expect, it } from "vitest";
import { alleVlakken } from "../src/kern/bekleding/toewijzing";
import type { TemplateId } from "../src/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";
import { handleidingStappen } from "../src/kern/handleiding";
import { templateStappen } from "../src/kern/templates/stappen";
import { maakHandleidingVan as maakTemplateHandleiding } from "../src/pdf/handleiding";

const NIEUW: [TemplateId, string?][] = [["bakkentoren"], ["bakkentoren", "d5"], ["d2"], ["d3"], ["d4"], ["d6"], ["d7"]];
const tekst = (svg: string) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!).join("\n");
const pagina = (id: TemplateId, kop: string, preset?: string) => {
  const o = nieuwOntwerpVan(id, "nl", preset);
  const h = maakTemplateHandleiding(o, berekenTemplate(o), "nl");
  return tekst(h.paginas.find((p) => p.titel.endsWith(kop))!.svg);
};

describe("H15.4: elk vlak in precies één stap", () => {
  for (const [id, preset] of NIEUW) {
    it(`${id}${preset ? ` ${preset}` : ""}`, () => {
      const o = nieuwOntwerpVan(id, "nl", preset);
      const r = berekenTemplate(o);
      const inStappen = templateStappen(r).flatMap((s) => s.vlakken ?? []);
      expect([...inStappen].sort()).toEqual(alleVlakken(o, r).map((v) => v.id).sort());
    });
  }
});

describe("H17.5: bouwvolgorde bakkentoren", () => {
  it("helft A en B → buiten bekleden → scharnier → bakken → verlijmen per laag → binnen → sluiting (D1) of deksel (D5)", () => {
    const ids: string[] = templateStappen(berekenTemplate(nieuwOntwerpVan("bakkentoren", "nl"))).map((s) => s.id);
    const volgorde = ["helftBouwen", "helftBekleden", "scharnierMaken", "bakBouwen", "bakBekleden", "bakkenVerlijmen", "helftBinnen", "sluiting"];
    expect(volgorde.map((s) => ids.indexOf(s))).toEqual([...volgorde.map((s) => ids.indexOf(s))].sort((a, b) => a - b));
    expect(ids).not.toContain("dekselBouwen");
    const d5 = templateStappen(berekenTemplate(nieuwOntwerpVan("bakkentoren", "nl", "d5"))).map((s) => s.id);
    expect(d5).toContain("dekselBouwen");
    expect(d5).not.toContain("sluiting");
  });

  it("bakken verlijmen per laag, onder naar boven, met de helft en de hoogte", () => {
    const t = pagina("bakkentoren", "Bakken verlijmen");
    expect(t).toContain("Laag 1: helft A, onderkant op 3 mm");
    expect(t).toContain("Laag 2: helft B, onderkant op 34 mm");
    expect(t.indexOf("Laag 1")).toBeLessThan(t.indexOf("Laag 5"));
  });
});

describe("H19.4: deellijn als maten van de eindpunten", () => {
  it("D3: a 14 – b 100, de hoek klein ter controle", () => {
    expect(pagina("d3", "Bak en deksel lijmen")).toContain("Deellijn: a 14 – b 100 (hoek 37° ter controle)");
  });
  it("D2: S – P_L en S – P_R", () => {
    expect(pagina("d2", "Deuren lijmen")).toContain("Deellijn: S 84 – P_L 0, S 84 – P_R 168");
  });
});

describe("PDF per nieuwe template", () => {
  for (const [id, preset] of NIEUW) {
    it(`${id}${preset ? ` ${preset}` : ""}: titelpagina, een pagina per stap, aftekening en print`, () => {
      const o = nieuwOntwerpVan(id, "nl", preset);
      const r = berekenTemplate(o);
      const h = maakTemplateHandleiding(o, r, "nl", { aftekening: true, print: true });
      // H20 (0.5): de bakkentoren houdt zijn stappen van 0.4 (HL1); de andere templates de stappen van H20
      const stappen = id === "bakkentoren" ? templateStappen(r) : handleidingStappen(o, r);
      for (const s of stappen) expect(h.paginas.some((p) => p.titel.startsWith(`${s.nummer}. `)), `${id} ${s.id}`).toBe(true);
      expect(tekst(h.paginas[0]!.svg)).toContain("Papier");
      expect(h.pastNiet).toEqual([]);
      if (r.band?.length) expect(tekst(h.paginas[0]!.svg)).toContain("Band en lint");
    });
  }
});
