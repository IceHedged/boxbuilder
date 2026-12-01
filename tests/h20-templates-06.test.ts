// Plan 0.6, hoofdstuk 6 (Z7): correcties per template. Elk punt een test (de overige staan in h20-handleiding,
// h11-frontplaat, h18-d7-kappen, h11-chitsu-sierpapier, h17-h19-handleiding en h20-stand-os1).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { context, handleidingStappen, stapBlokken } from "../src/boxbuilder/kern/handleiding";
import { omhulling } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";

const tekst = (svg: string) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!).join("\n");
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

describe("6.3 scharnierdoos: elk binnenscharnier een eigen tekening met codes en stripmaat", () => {
  it("de pagina Kast: binnenscharnieren toont K1–K2 en K2–K3, elk 23 × 141,5 (plaatlengte − 4, G5; g + 2 × 10, BB8), met de codes op de platen", () => {
    const o = nieuwOntwerpVan("o2", "nl");
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: false, print: false });
    const p = h.paginas.find((x) => x.titel.endsWith("Kast: binnenscharnieren"))!;
    const t = tekst(p.svg);
    // W9: de kolom "Nodig" noemt de stroken met hun platen en hun maat
    const vlak = t.replace(/\n/g, " ");
    expect(vlak).toMatch(/K1–K2, K2–K3 · 23 × 141,5/);
    for (const code of ["K1", "K2", "K3"]) expect(p.svg).toContain(`data-code="${code}"`);
  });
});

describe("6.10 D2 en 6.12 D7: de linnen scharnieren zitten aan de vaste romp of doos", () => {
  it("D2: deur aan zijwand Z van de romp; D7: klep aan de achterwand B1", () => {
    // BB16 (besluit gebruiker): per deur een buiten- en een binnenstrook
    expect(berekenTemplate(nieuwOntwerpVan("d2", "nl")).linnenScharnieren!.map((s) => [...s.platen, s.zijde])).toEqual([
      ["DZL", "Z1", "buiten"],
      ["DZL", "Z1", "binnen"],
      ["DZR", "Z2", "buiten"],
      ["DZR", "Z2", "binnen"],
    ]);
    expect(berekenTemplate(nieuwOntwerpVan("d7", "nl")).linnenScharnieren!.map((s) => s.platen)).toEqual([["MK", "B1"]]);
  });
});

describe("6.13 veelhoekbak met kraag + deksel", () => {
  const o = nieuwOntwerpVan("veelhoek", "nl");
  o.parameters.bovenkant = vast(2);
  const ov = vulBekleding(o);
  const r = berekenTemplate(ov);
  const s = handleidingStappen(ov, r);

  it("kraag in de bak: elke kraagwand staat binnen de bak (niet buiten of eronder)", () => {
    const stap = s.find((x) => x.samenvoeging === "kraagInBak")!;
    const blokken = stapBlokken(r, { ...stap, aanzicht: { ...stap.aanzicht, verschuiving: undefined } } as typeof stap, context(r));
    const bak = omhulling(blokken.filter((b) => /^B\d/.test(b.id)));
    for (const k of blokken.filter((b) => b.code === "D")) {
      expect(k.min[1], k.id).toBeGreaterThanOrEqual(bak.min[1] - 1e-6);
      expect(k.min[0], k.id).toBeGreaterThanOrEqual(bak.min[0] - 1e-6);
      expect(k.max[0], k.id).toBeLessThanOrEqual(bak.max[0] + 1e-6);
      expect(k.min[2], k.id).toBeGreaterThanOrEqual(bak.min[2] - 1e-6);
      expect(k.max[2], k.id).toBeLessThanOrEqual(bak.max[2] + 1e-6);
    }
  });

  it("deksel los en omgedraaid voor binnen; de strook buiten met een vouwreeks over de spleten", () => {
    expect(s.find((x) => x.id === "deksel.binnen:deksel.binnen")!.aanzicht.omgedraaid).toBe(true);
    expect(s.filter((x) => x.onderdeel === "deksel").map((x) => x.soort)).toEqual(["bouw", "bekleed", "bekleed"]);
  });
});
