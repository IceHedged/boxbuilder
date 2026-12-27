// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, mechanisme T11: voorblad en snijoverzicht.
// - O-096-94 (PH-092-4, -6): WS4: het voorblad toont de doos in kleur (V722); het snijoverzicht noemt een maat in de
//   volgorde van de stuklijst (V720), heeft geen lege kolom "Loop" (V721) en geen koppen aan elkaar (V719).
// - PH-095-9: de regel "Buitenmaat" noemt een frontplaat op de wand (V723).
// - PH-092-1: het voorblad noemt "Grijsbord" één keer, met elke dikte in mm (V724).
// - PH-093-3: het stapnummer past in het zwarte vak (al goed sinds V694; hier vastgelegd).
import { describe, expect, it } from "vitest";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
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

describe("WS4, O-096-94 (V722): het voorblad in kleur", () => {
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
  it("V720: een smalle staande plaat (de aanslag van een deurtje) heeft haar naam langs de lange kant", () => {
    const regel = { codes: ["AS1"], lengte: 86, breedte: 5, dikte: 2, aantal: 1, looprichting: null, staand: {} };
    const plaat = { codes: ["A"], lengte: 240, breedte: 150, dikte: 2, aantal: 1, looprichting: null };
    const svg = snijoverzichtPagina("x", "modulair", [plaat, regel], teksten("nl"), "voet");
    const draai = (t: string) => [...svg.matchAll(/<text[^>]*>[^<]*</g)].map((m) => m[0]).filter((m) => m.endsWith(`>${t}<`) && m.includes('text-anchor="middle"')).map((m) => m.includes("rotate(-90"));
    expect(draai("AS1")).toEqual([true]);
    expect(draai("5 × 86")).toEqual([true]);
    expect(draai("A")).toEqual([false]);
  });
});
