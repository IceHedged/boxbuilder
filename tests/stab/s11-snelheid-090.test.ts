// Bouwplan 0.9, O7-1 (ronde 0.9.0): de export van StabApp sneller, met dezelfde uitkomst.
// De grenzen zelf (stappenblad < 1 s, alles exporteren < 5 s) toetst tests/ui/stab-snelheid.spec.ts in de browser.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GeheugenBestanden } from "../../src/stab/bibliotheek/bibliotheek";
import { expand, leesPatroon, type Instance } from "../../src/stab/kern/patroon";
import { Frame, Pagina } from "../../src/stab/teken/svg";
import { diagramNumbers } from "../../src/stab/teken/template";

const lotus = (maat: number): Instance => {
  const r = leesPatroon(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return expand(r.patroon, maat);
};
const plat = ([vakken, problemen]: ReturnType<typeof diagramNumbers>) => JSON.stringify([[...vakken].map(([h, b]) => [h, b.x, b.y, b.w, b.h, b.tag]), problemen]);

describe("O7-1: de nummers van een diagram, één keer per vraag", () => {
  it("dezelfde vraag geeft hetzelfde antwoord, en een antwoord is een kopie", () => {
    const inst = lotus(297);
    const F = new Frame(new Pagina(210, 297), 10, 10, 0.54);
    const eerste = diagramNumbers(F, inst, 6);
    const tekst = plat(eerste);
    expect(eerste[0].size).toBe(80);
    // de aanroeper verandert zijn antwoord: het bewaarde antwoord blijft
    for (const b of eerste[0].values()) b.x += 100;
    eerste[1].push("x");
    const tweede = diagramNumbers(F, inst, 6);
    expect(plat(tweede)).toBe(tekst);
    expect(tweede[0]).not.toBe(eerste[0]);
    // een ander frame op dezelfde schaal: dezelfde nummers (de plaats op de pagina telt niet mee)
    expect(plat(diagramNumbers(new Frame(new Pagina(297, 210), 40, 25, 0.54), inst, 6))).toBe(tekst);
  });

  it("een andere lettergrootte, schaal of plaats van een gat is een andere vraag", () => {
    const inst = lotus(210);
    const F = new Frame(new Pagina(210, 297), 10, 10, 0.77);
    const a = plat(diagramNumbers(F, inst, 6));
    expect(plat(diagramNumbers(F, inst, 4.6))).not.toBe(a);
    expect(plat(diagramNumbers(new Frame(new Pagina(210, 297), 10, 10, 1), inst, 6))).not.toBe(a);
    // hetzelfde object met een verplaatst gat: de sleutel is de inhoud, niet het object
    const ander = lotus(210);
    const vers = plat(diagramNumbers(F, ander, 6));
    expect(vers).toBe(a);
    const sleutel = Object.keys(ander.holes)[0]!;
    const gat = (ander.holes as Record<string, [number, number]>)[sleutel]!;
    (ander.holes as Record<string, [number, number]>)[sleutel] = [gat[0], gat[1] + 3];
    expect(plat(diagramNumbers(F, ander, 6))).not.toBe(a);
    // en de eerste vraag geeft daarna nog steeds het eerste antwoord
    expect(plat(diagramNumbers(F, inst, 6))).toBe(a);
  });
});

describe("O7-1: de opslag in de browser zet een binair bestand één keer om", () => {
  it("naarJson: gelijk aan de vorige keer, een overschreven bestand opnieuw, heen en terug gelijk", async () => {
    let bewaard = 0;
    const g = new GeheugenBestanden(() => bewaard++);
    await g.schrijfBinair("a/een.pdf", new Uint8Array([37, 80, 68, 70, 0, 255]));
    await g.schrijf("a/twee.txt", "tekst");
    const j1 = g.naarJson();
    expect(g.naarJson()).toBe(j1);
    expect(JSON.parse(j1).b[0][2]).toBe(btoa(String.fromCharCode(37, 80, 68, 70, 0, 255)));
    // hetzelfde pad, andere inhoud: de nieuwe inhoud, niet de bewaarde
    await g.schrijfBinair("a/een.pdf", new Uint8Array([1, 2, 3]));
    const j2 = g.naarJson();
    expect(JSON.parse(j2).b.find((x: [string]) => x[0] === "a/een.pdf")[2]).toBe(btoa(String.fromCharCode(1, 2, 3)));
    // hernoemen houdt de inhoud
    await g.hernoem("a", "b");
    const terug = GeheugenBestanden.vanJson(g.naarJson());
    expect([...(await terug.leesBinair("b/een.pdf"))]).toEqual([1, 2, 3]);
    expect(await terug.lees("b/twee.txt")).toBe("tekst");
    expect(bewaard).toBe(4);
  });
});
