// Het zware deel van h17-h19-handleiding.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakHandleidingVan as maakTemplateHandleiding } from "./helpers/eens";

const NIEUW: [TemplateId, string?][] = [["bakkentoren"], ["bakkentoren", "d5"], ["d2"], ["d3"], ["d4"], ["d6"], ["d7"]];
// (W9: de kolom "Nodig" is smal; een regel kan over twee regels lopen)
const tekst = (svg: string) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!).join(" ");
// RS3 (0.9.7, stap F): de hele handleiding, dezelfde als bij "PDF per nieuwe template" (helpers/eens.ts rekent haar één keer)
const ALLES = { aftekening: true, print: true };
const pagina = (id: TemplateId, kop: string, preset?: string) => {
  const o = nieuwOntwerpVan(id, "nl", preset);
  const h = maakTemplateHandleiding(o, berekenTemplate(o), "nl", ALLES);
  return tekst(h.paginas.find((p) => p.titel.endsWith(kop))!.svg);
};

describe("H17.5: bouwvolgorde bakkentoren", () => {
  it("bakken verlijmen per laag, onder naar boven, met de helft en de hoogte", () => {
    const t = pagina("bakkentoren", "Bakken verlijmen");
    expect(t).toContain("Bak 1: helft A, onderkant op 3 mm");
    expect(t).toContain("Bak 2: helft B, onderkant op 34 mm");
    expect(t.indexOf("Bak 1")).toBeLessThan(t.indexOf("Bak 5"));
  });
});

describe("H19.4: deellijn als maten van de eindpunten", () => {
  it("D3: a 14 – b 100, de hoek klein ter controle", () => {
    expect(pagina("d3", "Bak bouwen")).toContain("Deellijn: links 14 en rechts 100 mm hoog, met de halve naad erbij (hoek 37° ter controle).");
  });
  it("D2: S – P_L en S – P_R", () => {
    expect(pagina("d2", "Deur bouwen")).toContain("Deellijn van boven: van 84 mm op de voorrand naar 0 en naar 168 mm op de achterrand, gemeten van links.");
  });
});

describe("PDF per nieuwe template", () => {
  for (const [id, preset] of NIEUW.filter(([, p]) => p !== "d5")) {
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
