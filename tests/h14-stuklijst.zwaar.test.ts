// Het zware deel van h14-stuklijst.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import type { Ontwerp, Wijziging } from "../src/boxbuilder/kern/ontwerp";
import { grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { pasToe, vertaalOntwerp } from "../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan as maakTemplateHandleiding } from "./helpers/eens";

const vlak = (onderdeel: string, zijde: string, as: "x" | "y" | "z", verschuiving: number): Wijziging => ({
  onderdeel,
  vlak: zijde,
  as,
  verschuiving,
  tijdstip: "2026-11-26T12:00:00Z",
});
const metLog = (o: Ontwerp, log: Wijziging[]): Ontwerp => ({ ...o, modus: "vrij", wijzigingslog: log });
const lijst = (o: Ontwerp) => effectieveStuklijst(o, berekenTemplate(o));

/** ES2: O3, dekselwand H1 3 hoger, als uitzondering. */
function es2(): Ontwerp {
  const o = metLog(nieuwOntwerpVan("o3", "nl"), [vlak("H1", "boven", "y", 3)]);
  return pasToe(o, vertaalOntwerp(o), { 0: "uitzondering" });
}

describe("H14, testgevallen ES1–ES6", () => {
  it("ES6: handleiding en grijsbordindeling na ES2 hebben dezelfde maten als de stuklijst in de app", () => {
    const n = es2();
    const s = lijst(n);
    const delen = grijsbordPerDikte(s).flatMap((v) => v.aftekeningen.flatMap((a) => a.delen));
    const h1 = delen.find((d) => d.deel.label === "H1")!;
    expect([h1.deel.b, h1.deel.h]).toEqual([150.5, 100]);
    expect(delen.filter((d) => d.deel.naam === "H")).toHaveLength(2);
    const svg = maakTemplateHandleiding(n, berekenTemplate(n), "nl").paginas.map((p) => p.svg).join("");
    expect(svg).toContain("150,5 × 100");
    expect(svg).toContain(">H1<");
  });
});
