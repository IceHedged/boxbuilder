// Het zware deel van h8-vrij-handleiding.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { effectiefOntwerp } from "../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan } from "./helpers/eens";

function bestand(): Ontwerp {
  const r = leesOntwerp(readFileSync("tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder", "utf8"));
  if (!r.ok) throw new Error("bestand opent niet");
  return r.ontwerp;
}
const maat = (o: Ontwerp, code: string) => {
  const d = effectieveStuklijst(o, berekenTemplate(o)).karton.find((x) => (x.label ?? x.code) === code || x.code === code)!;
  return [d.lengte, d.breedte];
};

describe("VB6: het bestand “Clamshell met lade_vrij”", () => {
  it("VB1: met een open log rekenen stuklijst en handleiding met het effectieve ontwerp (zoals in 3D)", () => {
    const o = bestand();
    expect(maat(effectiefOntwerp(o), "RA")).toEqual([69, 35]);
    const e = effectiefOntwerp(o);
    const h = maakHandleidingVan(e, berekenTemplate(e), "nl", { aftekening: false, print: false });
    expect(h.paginas.map((p) => p.svg).join("")).toContain("69 × 35");
  });
});

