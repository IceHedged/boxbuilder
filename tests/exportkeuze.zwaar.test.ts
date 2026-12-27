// Het zware deel van exportkeuze.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, test } from "vitest";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";

/** De clipPath-id's komen uit een teller: per svg op volgorde nummeren. */
function normaal(svg: string): string {
  const ids = new Map<string, string>();
  for (const m of svg.matchAll(/id="([^"]+)"/g)) if (!ids.has(m[1]!)) ids.set(m[1]!, `id${ids.size}`);
  return svg.replace(/(id="|url\(#)([^")]+)/g, (_, a: string, id: string) => a + (ids.get(id) ?? id));
}

function o1(): { o: Ontwerp; r: ReturnType<typeof berekenTemplate> } {
  const o = nieuwOntwerpVan("o1", "nl");
  return { o, r: berekenTemplate(o) };
}

describe("EX3: zonder de nieuwe velden: gedrag zoals nu (G1)", () => {
  test("handleiding aan met alles en alle papiersoorten = de oude keuze", () => {
    const { o, r } = o1();
    for (const oud of [{ aftekening: true, print: false }, { aftekening: true, print: true }, { aftekening: false, print: true }]) {
      const zoalsNu = maakHandleidingVan(o, r, "nl", oud);
      const alles = maakHandleidingVan(o, r, "nl", { ...oud, handleiding: { voorblad: true, snijoverzicht: true, uitleg: true }, papiersoorten: ["grijsbord", ...(o.papiersoorten ?? []).map((p) => p.id)] });
      expect(alles.paginas.map((p) => p.titel)).toEqual(zoalsNu.paginas.map((p) => p.titel));
      expect(alles.paginas.map((p) => normaal(p.svg))).toEqual(zoalsNu.paginas.map((p) => normaal(p.svg)));
    }
  });
});
