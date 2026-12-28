// Het zware deel van h24-grijsbord.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { grijsbordVellen } from "../src/boxbuilder/kern/kartonindeling";
import { effectieveStuklijst, teSnijden } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "./helpers/eens";

// Plan 0.6.1, W1: GB6 (geen deel kwijt, F14) en GB7 (gedeelde snede tussen rechthoeken, F15, N30).
describe("GB6: elk deel uit de stuklijst op precies één vel", () => {
  it("F14: clamshell met lade: K2, G en RA staan op een vel; de kolom Vel heeft geen –", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    const g = grijsbordVellen(teSnijden(effectieveStuklijst(o, berekenTemplate(o))));
    const op = g.vellen.flatMap((v) => v.aftekening.delen.map((d) => d.label));
    for (const code of ["K1", "K2", "K3", "G", "RA", "RV"]) expect(op).toContain(code);
    // 7.3: de delen die niet op A5 passen op 4 × A4, de andere vullen de rest
    expect(g.vellen.filter((v) => v.naam === "A4")).toHaveLength(4);
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: false, print: false });
    // de kolom Vel staat onder haar kop (O-096-94, 0.9.7: zij schuift op met de echte breedte van de koppen; was x = 186 + 85)
    const x = /<text x="([\d.]+)"[^>]*>Vel<\/text>/.exec(h.paginas[1]!.svg)![1]!;
    const cellen = [...h.paginas[1]!.svg.matchAll(new RegExp(`<text x="${x.replace(".", "\\.")}"[^>]*>([^<]*)</text>`, "g"))].map((m) => m[1]);
    expect(cellen.length).toBeGreaterThan(1);
    expect(cellen).not.toContain("–");
  });
});
