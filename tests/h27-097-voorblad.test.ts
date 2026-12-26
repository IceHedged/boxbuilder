// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, mechanisme T11: voorblad en snijoverzicht.
// - O-096-94 (PH-092-4, -6): WS4: het voorblad toont de doos in kleur (V722); het snijoverzicht noemt een maat in de
//   volgorde van de stuklijst (V720), heeft geen lege kolom "Loop" (V721) en geen koppen aan elkaar (V719).
// - PH-095-9: de regel "Buitenmaat" noemt een frontplaat op de wand (V723).
// - PH-092-1: het voorblad noemt "Grijsbord" één keer, met elke dikte in mm (V724).
// - PH-093-3: het stapnummer past in het zwarte vak (al goed sinds V694; hier vastgelegd).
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
  it("alle drie de lades van de ladekast hebben een front in kleur (geen kaal karton)", () => {
    // de grootste grijze veelhoek is een snijkant, geen front (een front is hier ruim 700 mm² op papier)
    const vlak = (p: string) => { const n0 = (p.match(/-?[\d.]+/g) ?? []).map(Number); const q = n0.flatMap((x, i) => (i % 2 ? [] : [[x, n0[i + 1]!]])); return Math.abs(q.reduce((a, [x, y], n) => a + x! * q[(n + 1) % q.length]![1]! - q[(n + 1) % q.length]![0]! * y!, 0)) / 2; };
    const kleurGrijs = (h: string) => { const [r, g, b] = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)); return Math.max(r!, g!, b!) - Math.min(r!, g!, b!) < 16 && r! > 100 && r! < 240; };
    const doos = (svg: string) => [...svg.matchAll(/<path d="(M[^MZ]+Z)" fill="(#[0-9a-f]{6})" stroke="#(?!dedad2)/gi)].map((m) => ({ a: vlak(m[1]!), k: m[2]! }));
    const alle = doos(o5.voorblad);
    expect(alle.filter((x) => !kleurGrijs(x.k) && x.a > 300).length).toBeGreaterThanOrEqual(8);
    expect(Math.max(...alle.filter((x) => kleurGrijs(x.k)).map((x) => x.a))).toBeLessThan(150);
  });
});

describe("O-096-94: het snijoverzicht", () => {
  it("V720: elke maat staat zoals op het voorblad (een staand deel: de kleinste maat eerst)", () => {
    const s = effectieveStuklijst(o5.o, o5.r);
    const z = s.karton.find((d) => d.code === "Z")!;
    expect(z.lengte).toBeLessThan(z.breedte);
    const maat = `${z.lengte} × ${z.breedte}`;
    expect(o5.voorblad).toContain(maat);
    expect(teksten_(o5.snij).filter((t) => t === maat)).toHaveLength(2); // in het deel en in de tabel
    expect(o5.snij).not.toContain(`${z.breedte} × ${z.lengte}`);
    // het deel is staand getekend
    const m = /<rect [^>]*width="([\d.]+)" height="([\d.]+)"[^>]*data-deel="Z"/.exec(o5.snij)!;
    expect(Number(m[1]) / Number(m[2])).toBeCloseTo(z.lengte / z.breedte, 2);
  });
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
  it("V720: een smalle staande plaat (de aanslag van een deurtje) heeft haar naam langs de lange kant", () => {
    const regel = { codes: ["AS1"], lengte: 86, breedte: 5, dikte: 2, aantal: 1, looprichting: null, staand: {} };
    const plaat = { codes: ["A"], lengte: 240, breedte: 150, dikte: 2, aantal: 1, looprichting: null };
    const svg = snijoverzichtPagina("x", "modulair", [plaat, regel], teksten("nl"), "voet");
    const draai = (t: string) => [...svg.matchAll(/<text[^>]*>[^<]*</g)].map((m) => m[0]).filter((m) => m.endsWith(`>${t}<`) && m.includes('text-anchor="middle"')).map((m) => m.includes("rotate(-90"));
    expect(draai("AS1")).toEqual([true]);
    expect(draai("5 × 86")).toEqual([true]);
    expect(draai("A")).toEqual([false]);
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
