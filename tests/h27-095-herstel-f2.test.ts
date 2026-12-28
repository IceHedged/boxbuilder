// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5): herstel na de controle van stap F, met een test die eerst rood was
// (MT50). Het losse deksel ligt in de eindstand ("klaar, open") naast de doos, opzij (+x), omgedraaid op de tafel. Een
// lade rechts schuift 60 % uit, ook in de rand van dat deksel (TK9, LADE_OPEN). BC3 zag dat pas met een frontplaat
// (zij komt tot 0,5 boven de tafel, in de plaat van het deksel); zonder frontplaat steken de wanden van de lade dwars
// door de rand van het deksel (een "kruis", BC3b), en dat ziet BC3 niet. Het gebrek is oud (V313: modulair-mat-034,
// BEKEND_092); het herstel gold eerst alleen voor de nieuwe keuzes van 0.9.5 (G22, V455): een lade met een frontplaat, een
// ruimte in de lade of lades boven elkaar (LK1). Dan ligt het deksel 10 voorbij de lade die naar die kant uitschuift.
// 0.9.7, stap C1 (V664, antwoord 9a): het geldt nu voor elke lade naar rechts, ook in oude ontwerpen (O-095-7).
import { describe, expect, it } from "vitest";
import { gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { overlapVolume } from "../src/boxbuilder/kern/instructie/geometrie";
import { dekselMaten, losDeksel, standBij, standVan } from "../src/boxbuilder/kern/stand";
import { LUSJE } from "../src/boxbuilder/kern/bouwstenen/lade";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakCombinatie093, MATRIX092_MATEN, stappenCombinatie095, type Combinatie095 } from "./helpers/composities";

const klein = MATRIX092_MATEN.find((m) => m.id === "klein")!;
const ontwerp = (c: Partial<Combinatie095>) => {
  const combinatie: Combinatie095 = { maat: "klein", basis: "bak-deksel", plek: "vak", kant: "rechts", ruimte: "geen", frontplaat: "geen", dikte: "standaard", materiaal: "geen", ...c };
  return maakCombinatie093(stappenCombinatie095(combinatie, klein), klein, "x").o;
};

/** De overlap (mm³) van het losse deksel met de lades in de eindstand, ook waar een wand dwars door een andere steekt. */
function overlapDekselLade(c: Partial<Combinatie095>): number {
  const r = berekenTemplate(ontwerp(c));
  const blokken = standVan(r, standBij(r, 1));
  const los = new Set(losDeksel(r));
  const lade = new Set((r.lades ?? []).flatMap((l) => l.blokken));
  const karton = blokken.filter((b) => b.materiaal === "karton");
  let v = 0;
  for (const d of karton.filter((b) => los.has(b.id))) for (const l of karton.filter((b) => lade.has(b.id))) v += overlapVolume(d, l);
  return v;
}

describe("FP1, LR1, LK1 (herstel na de controle van stap F): het losse deksel ligt buiten de baan van een lade rechts", () => {
  it.each([
    ["een frontplaat met een lusje", { frontplaat: "lusje" }],
    ["een frontplaat met een knop", { frontplaat: "knop" }],
    ["een ruimte in de lade (bakje)", { ruimte: "bakje" }],
    ["twee lades boven elkaar (LK1)", { plek: "lk-2" }],
  ] as [string, Partial<Combinatie095>][])("%s: geen overlap in de eindstand", (_, c) => {
    expect(overlapDekselLade(c)).toBe(0);
  });

  // 0.9.7, stap C1 (O-095-7, O-092-4 (b); V664 draait V486 om, antwoord 9a): deze test legde het oude gebrek vast ("zonder
  // de nieuwe keuzes ligt het deksel waar het lag (de bak + 30 opzij), ook al steekt de lade erin"). Hij eist nu het
  // herstel: ook zonder de nieuwe keuzes ligt het deksel 10 voorbij de open lade, zonder overlap.
  it("O-095-7 (V664): ook zonder de nieuwe keuzes ligt het deksel 10 voorbij het lusje van de open lade rechts; geen overlap", () => {
    const r = berekenTemplate(ontwerp({}));
    const bak = r.blokken.filter((b) => b.groep !== "deksel");
    const breed = Math.max(...bak.map((b) => b.max[0])) - Math.min(...bak.map((b) => b.min[0]));
    expect((r.lades ?? []).some((l) => l.vrijVanDeksel)).toBe(false);
    expect(dekselMaten(r)!.opzij).toBeGreaterThan(breed + 30);
    const blokken = standVan(r, standBij(r, 1));
    const los = new Set(losDeksel(r));
    const lade = new Set((r.lades ?? []).filter((l) => l.richting[0] > 0.5).flatMap((l) => l.blokken));
    const links = Math.min(...blokken.filter((b) => los.has(b.id)).map((b) => b.min[0]));
    const reik = Math.max(...blokken.filter((b) => lade.has(b.id)).map((b) => b.max[0]));
    // was: 10 voorbij het front; O-097-8 (0.9.7, stap C2; V813): 10 voorbij haar lusje, dat 12,5 uitsteekt
    expect(links - reik).toBeCloseTo(10 + LUSJE.vrij / 2, 6);
    expect(overlapDekselLade({})).toBe(0);
  });

  it("een lade links schuift van het deksel weg: het deksel blijft waar het lag", () => {
    const r = berekenTemplate(ontwerp({ kant: "links", frontplaat: "lusje" }));
    const bak = r.blokken.filter((b) => b.groep !== "deksel");
    const breed = Math.max(...bak.map((b) => b.max[0])) - Math.min(...bak.map((b) => b.min[0]));
    expect(dekselMaten(r)!.opzij).toBeCloseTo(breed + 30, 9);
  });
});

// Punt 3 van de controle (GV8, BV6 en B8 in kern/handleiding.ts): de vrijstelling geldt alleen voor het lusje en de knop
// (`naFrontplaat`) en alleen tegenover de samenvoegingen tot en met frontplaat passen van hun lade; B8 eist dat zij ná
// frontplaat passen liggen. Een andere stap van de lade blijft een fout van GV8 (geen ruimere controle, G16, G23).
describe("GV8, B8 met een ruimte in de lade: de vrijstelling is niet ruimer dan B8", () => {
  const o = ontwerp({ kant: "voor", ruimte: "bakje", frontplaat: "knop" });
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  const fp = stappen.find((x) => x.samenvoeging === "frontplaatPassen")!;
  const knop = stappen.find((x) => x.naFrontplaat)!;

  it("de echte volgorde: geen fout; de knop ná frontplaat passen, na het bakje passen in de lade", () => {
    expect(knop.nummer).toBeGreaterThan(fp.nummer);
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
  });

  it("een andere stap van de lade na een samenvoeging vóór frontplaat passen blijft een fout van GV8", () => {
    const sv = [...stappen].filter((x) => x.samenvoeging && x.nummer < fp.nummer).at(-1)!;
    const eigen = stappen.find((x) => x.onderdeel === knop.onderdeel && !x.naFrontplaat && x.nummer < sv.nummer)!;
    const fout = stappen.map((x) => (x === eigen ? { ...x, nummer: sv.nummer + 0.5 } : x));
    expect(gvFouten(o, r, fout)).toContainEqual(expect.stringContaining("GV8"));
  });
});
