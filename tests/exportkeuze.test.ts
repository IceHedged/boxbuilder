// Bouwplan 0.8.4, 7 (EX3, EX4): de exportkeuze in de kern en de luie pagina's van het voorbeeld.
import { describe, expect, test } from "vitest";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingDelen } from "../src/boxbuilder/pdf/handleiding";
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

describe("EX3: handleiding en papiersoorten", () => {
  test("zonder voorblad, snijoverzicht of uitleg tekeningen", () => {
    const { o, r } = o1();
    const alles = handleidingDelen(o, r, "nl").paginas;
    const kop = (k: { voorblad: boolean; snijoverzicht: boolean; uitleg: boolean }) => handleidingDelen(o, r, "nl", { aftekening: true, print: false, handleiding: k }).paginas;
    expect(alles[0]!.titel).toBe(o.naam);
    expect(kop({ voorblad: false, snijoverzicht: true, uitleg: true })).toHaveLength(alles.length - 1);
    expect(kop({ voorblad: false, snijoverzicht: true, uitleg: true })[0]!.titel).not.toBe(o.naam);
    expect(kop({ voorblad: true, snijoverzicht: false, uitleg: true })).toHaveLength(alles.length - 1);
    expect(kop({ voorblad: true, snijoverzicht: true, uitleg: false })).toHaveLength(alles.length - 1);
  });

  test("handleiding uit: alleen de tekeningen", () => {
    const { o, r } = o1();
    const p = handleidingDelen(o, r, "nl", { aftekening: true, print: false, handleiding: false }).paginas;
    expect(p.length).toBeGreaterThan(0);
    expect(p.every((x) => x.deel === "grijsbord" || x.deel === "papier")).toBe(true);
  });

  test("alleen de gekozen papiersoorten (grijsbord = de vellen grijsbord)", () => {
    const { o, r } = o1();
    const ids = (o.papiersoorten ?? []).map((p) => p.id);
    const alles = handleidingDelen(o, r, "nl", { aftekening: true, print: true }).paginas;
    const geen = handleidingDelen(o, r, "nl", { aftekening: true, print: true, papiersoorten: [] }).paginas;
    expect(geen.every((x) => x.deel === "handleiding")).toBe(true);
    const grijs = handleidingDelen(o, r, "nl", { aftekening: true, print: false, papiersoorten: ["grijsbord"] }).paginas;
    expect(grijs.filter((x) => x.deel === "papier")).toEqual([]);
    expect(grijs.filter((x) => x.deel === "grijsbord").length).toBe(alles.filter((x) => x.deel === "grijsbord").length);
    const eerste = handleidingDelen(o, r, "nl", { aftekening: true, print: false, papiersoorten: [ids[0]!] }).paginas;
    expect(eerste.filter((x) => x.deel === "grijsbord")).toEqual([]);
    expect(eerste.filter((x) => x.deel === "papier").length).toBeLessThan(alles.filter((x) => x.deel === "papier").length);
  });

  test("print 1:1 apart per soort (printsoorten)", () => {
    const { o, r } = o1();
    const p = handleidingDelen(o, r, "nl", { aftekening: true, print: true, printsoorten: ["grijsbord"] }).paginas;
    expect(p.some((x) => x.deel === "print")).toBe(true);
    // alleen tegels van het grijsbord: elke printpagina noemt het grijsbord
    const g = handleidingDelen(o, r, "nl", { aftekening: false, print: true, handleiding: false, papiersoorten: [], printsoorten: ["grijsbord"] }).paginas;
    expect(g.length).toBe(p.filter((x) => x.deel === "print").length);
  });
});

describe("EX4: de pagina's zijn lui", () => {
  test("een pagina wordt pas getekend als je hem vraagt", () => {
    const { o, r } = o1();
    const { paginas } = handleidingDelen(o, r, "nl");
    const svg = paginas[1]!.maak();
    expect(svg.startsWith("<svg")).toBe(true);
    // dezelfde pagina als in de handleiding (met voet en nummer)
    expect(normaal(svg)).toBe(normaal(maakHandleidingVan(o, r, "nl").paginas[1]!.svg));
    expect(new Set(paginas.map((p) => p.deel))).toEqual(new Set(["handleiding", "grijsbord", "papier"]));
  });
});
