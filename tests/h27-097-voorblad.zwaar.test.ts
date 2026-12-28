// Het zware deel van h27-097-voorblad.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { breedtePt } from "../src/gedeeld/lettertype/maten";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { snijoverzicht } from "../src/boxbuilder/kern/snijoverzicht";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingDelen, teksten } from "../src/boxbuilder/pdf/handleiding";
import { snijoverzichtPagina } from "../src/boxbuilder/teken/handleiding";

const alleen = { aftekening: false, print: false, handleiding: { voorblad: true, snijoverzicht: true, uitleg: false } };
const maak = (o: Ontwerp, taal: "nl" | "en" = "nl") => {
  const r = berekenTemplate(o);
  const p = handleidingDelen(o, r, taal, alleen).paginas;
  return { o, r, voorblad: p[0]!.maak(), snij: p[1]!.maak(), stap: p.at(-1)!.maak() };
};
const teksten_ = (svg: string) => [...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]!);
const o5 = maak(nieuwOntwerpVan("o5", "nl"));
const materiaal = maak(voorbeeld("materiaal", "nl"));
const materiaalEn = maak(voorbeeld("materiaal", "nl"), "en");
const kastje = maak(voorbeeld("ladekastje", "nl"));

describe("WS4, O-096-94 (V722): het voorblad in kleur", () => {
  it("de kleuren van het papier van het ontwerp staan in de beelden dicht en open", () => {
    for (const x of [o5, materiaal, kastje]) {
      const sier = x.o.papiersoorten!.find((p) => p.soort !== "linnen")!.kleur;
      const [dicht, open] = [x.voorblad.slice(x.voorblad.indexOf(">Dicht<"), x.voorblad.indexOf(">Open<")), x.voorblad.slice(x.voorblad.indexOf(">Open<"))];
      // (de kleur van een vlak is naar zijn richting donkerder; het bovenste vlak heeft de kleur zelf)
      for (const d of [dicht, open]) expect(new Set([...d.matchAll(/fill="(#[0-9a-f]{6})"/gi)].map((m) => m[1]!.toLowerCase())).size).toBeGreaterThan(4);
      expect(x.voorblad.toLowerCase()).toContain(sier.toLowerCase());
    }
  });
});

describe("O-096-94: het snijoverzicht", () => {
  it("de regel houdt lengte ≥ breedte (het rekenen en samennemen verandert niet)", () => {
    for (const x of [o5, materiaal, kastje]) for (const r of snijoverzicht(effectieveStuklijst(x.o, x.r))) expect(r.lengte).toBeGreaterThanOrEqual(r.breedte);
  });
  it("V721: de kolom Loop staat er alleen als een deel een looprichting heeft (LP2)", () => {
    expect(teksten_(materiaal.snij)).not.toContain("Loop");
    const s = effectieveStuklijst(materiaal.o, materiaal.r);
    const met = snijoverzichtPagina("x", "modulair", snijoverzicht(s, { "karton:A": "x" }), teksten("nl"), "voet");
    expect(teksten_(met)).toContain("Loop");
    expect(teksten_(met)).toContain("langs");
  });
  it("V719, V721: met de kolom Loop blijft de tabel in nl en en binnen de kantlijn van 10 mm", () => {
    const regels = snijoverzicht(effectieveStuklijst(materiaal.o, materiaal.r), { "karton:A": "x" });
    const vellen = new Map(regels.flatMap((x) => x.codes.map((c): [string, number[]] => [c, [11, 12]])));
    for (const [taal, kop] of [["nl", "Loop"], ["en", "Grain"]] as const) {
      const svg = snijoverzichtPagina("x", "modulair", regels, teksten(taal), "voet", vellen);
      expect(teksten_(svg)).toContain(kop);
      const cellen = [...svg.matchAll(/<text x="([\d.]+)" y="[\d.]+"[^>]*font-size="(2\.[24])"([^>]*)>([^<]+)</g)].map((m) => Number(m[1]) + breedtePt(m[4]!, m[3]!.includes("bold") ? "Libron-Bold" : "Libron", Number(m[2])));
      expect(cellen.length).toBeGreaterThan(20);
      expect(Math.max(...cellen)).toBeLessThanOrEqual(287.01);
    }
  });
  it("V719: tussen twee koppen is ten minste 1,5 mm, met de echte breedte van de vette Libron, nl en en", () => {
    for (const svg of [materiaal.snij, materiaalEn.snij]) {
      const k = [...svg.matchAll(/<text x="([\d.]+)" y="36"[^>]*>([^<]+)</g)].map((m) => ({ x: Number(m[1]), t: m[2]! }));
      expect(k.length).toBeGreaterThanOrEqual(6);
      for (const [i, a] of k.slice(0, -1).entries()) expect(a.x + breedtePt(a.t, "Libron-Bold", 2.4) + 1.49).toBeLessThan(k[i + 1]!.x);
      // de laatste kolom blijft binnen de pagina
      expect(k.at(-1)!.x + breedtePt(k.at(-1)!.t, "Libron-Bold", 2.4)).toBeLessThan(290);
    }
  });
});

describe("de regels van het voorblad", () => {
  it("PH-092-1 (V724): meer dikten: één keer Grijsbord, elke dikte met mm; één dikte: zoals GB4", () => {
    const regel = (svg: string, w: string) => teksten_(svg).filter((t) => t.includes(`${w}:`));
    expect(regel(materiaal.voorblad, "Grijsbord")).toEqual(["Grijsbord: 2 × A5 (dikte 1,5 mm) · 4 × A5, 2 × A4 (dikte 2 mm) · 1 × A5 (dikte 3 mm)"]);
    // (in het Engels breekt de regel af)
    expect(teksten_(materiaalEn.voorblad).join(" ")).toContain("Board: 2 × A5 (thickness 1.5 mm) · 4 × A5, 2 × A4 (thickness 2 mm) · 1 × A5 (thickness 3 mm)");
    expect(teksten_(materiaalEn.voorblad).filter((t) => t.includes("Board:"))).toHaveLength(1);
    expect(regel(o5.voorblad, "Grijsbord")).toEqual(["Grijsbord: 12 × A5, dikte 2"]);
  });
  it("PH-095-9 (V723): de buitenmaat noemt de frontplaat op de wand; de maat zelf blijft (V467)", () => {
    expect(teksten_(kastje.voorblad)).toContain("Buitenmaat: 214 × 154 × 102 mm + frontplaat 3 mm");
    expect(kastje.r.buitenmaat.breedte).toBe(154);
    expect(teksten_(o5.voorblad)).toContain("Buitenmaat: 164 × 127 × 134 mm");
  });
  it("PH-093-3: een stapnummer van twee cijfers past in het zwarte vak van 12", () => {
    const m = /font-size="([\d.]+)"[^>]*fill="#ffffff"[^>]*>(\d\d)</.exec(kastje.stap)!;
    expect(m[2]!.length).toBe(2);
    for (let n = 10; n < 100; n++) expect(breedtePt(String(n), "Libron-Bold", Number(m[1]))).toBeLessThan(11);
  });
});
