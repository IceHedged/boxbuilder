// X11 (plan 0.4): handleiding voor de nieuwe templates: bouwvolgorde H17.5, bakken verlijmen per laag,
// deellijn als maten van de eindpunten (H19.4), elk vlak in één bekleedstap (H15.4), PDF per template.
import { describe, expect, it } from "vitest";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingStappen, vlakkenMetPapier } from "../src/boxbuilder/kern/handleiding";
import { maakHandleidingVan as maakTemplateHandleiding } from "./helpers/eens";

const NIEUW: [TemplateId, string?][] = [["bakkentoren"], ["bakkentoren", "d5"], ["d2"], ["d3"], ["d4"], ["d6"], ["d7"]];
// (W9: de kolom "Nodig" is smal; een regel kan over twee regels lopen)
const tekst = (svg: string) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!).join(" ");
// RS3 (0.9.7, stap F): de hele handleiding, dezelfde als bij "PDF per nieuwe template" (helpers/eens.ts rekent haar één keer)
const ALLES = { aftekening: true, print: true };

describe("H15.4: elk vlak in precies één stap", () => {
  for (const [id, preset] of NIEUW) {
    it(`${id}${preset ? ` ${preset}` : ""}`, () => {
      const o = nieuwOntwerpVan(id, "nl", preset);
      const r = berekenTemplate(o);
      const inStappen = handleidingStappen(o, r).flatMap((s) => (s.vlak ? [s.vlak] : []));
      expect([...inStappen].sort()).toEqual(vlakkenMetPapier(o, r).map((v) => v.id).sort());
    });
  }
});

describe("H17.5: bouwvolgorde bakkentoren", () => {
  it("6.5 (plan 0.6.1, N28): helften skelet → scharnier (vóór buiten, BV5) → helften buiten → sluiting → helften binnen → bakken los → verlijmen; D5 met deksel", () => {
    const o = nieuwOntwerpVan("bakkentoren", "nl");
    const ids: string[] = handleidingStappen(o, berekenTemplate(o)).map((s) => s.id);
    const volgorde = ["helftA.skelet", "helftB.skelet", "samen.helftenScharnier", "helftA.buiten:helftA.buiten", "helftB.buiten:helftB.buiten", "helftA.sluiting", "helftA.binnen:helftA.binnen", "helftB.binnen:helftB.binnen", "bak.skelet", "bak.buiten:bak.buiten", "bak.binnen:bak.binnen", "samen.bakkenVerlijmen"];
    expect(volgorde.map((s) => ids.indexOf(s))).toEqual(volgorde.map((_, i) => ids.indexOf(volgorde[0]!) + i));
    expect(ids).not.toContain("deksel.skelet");
    const d5o = nieuwOntwerpVan("bakkentoren", "nl", "d5");
    const d5 = handleidingStappen(d5o, berekenTemplate(d5o)).map((s) => s.id);
    expect(d5).toContain("deksel.skelet");
    expect(d5).toContain("samen.dekselPassen");
    expect(d5.some((x) => x.endsWith(".sluiting"))).toBe(false);
  });
});

describe("PDF per nieuwe template", () => {
  // W1 (0.9.7, V906): de D5 hier als snelle test; de andere zes in h17-h19-handleiding.zwaar.test.ts
  for (const [id, preset] of NIEUW.filter(([, p]) => p === "d5")) {
    it(`${id}${preset ? ` ${preset}` : ""}: titelpagina, een pagina per stap, aftekening en print`, () => {
      const o = nieuwOntwerpVan(id, "nl", preset);
      const r = berekenTemplate(o);
      const h = maakTemplateHandleiding(o, r, "nl", ALLES);
      // H20: vanaf 0.6 ook de bakkentoren (N16)
      const stappen = handleidingStappen(o, r);
      for (const s of stappen) expect(h.paginas.some((p) => p.titel.startsWith(`${s.nummer}. `)), `${id} ${s.id}`).toBe(true);
      expect(tekst(h.paginas[0]!.svg)).toContain("Papier");
      expect(h.pastNiet).toEqual([]);
      if (r.band?.length) expect(tekst(h.paginas[0]!.svg)).toContain("Band en lint");
    });
  }
});
