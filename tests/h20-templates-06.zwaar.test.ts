// Het zware deel van h20-templates-06.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "./helpers/eens";

const tekst = (svg: string) => [...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!).join("\n");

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
