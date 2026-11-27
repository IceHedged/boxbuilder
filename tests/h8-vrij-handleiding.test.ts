// H8.7 (plan 0.6.1, W8, N31): vrij boetseren naar handleiding (VB1–VB6), met het bestand uit exports_0.6.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { blokkenMetLog } from "../src/boxbuilder/kern/vrij/log";
import { effectiefOntwerp, effectiefResultaat, pasOnderdelenToe, pasToe, vertaalOntwerp, zoalsIn3D } from "../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";

function bestand(): Ontwerp {
  const r = leesOntwerp(readFileSync("tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder", "utf8"));
  if (!r.ok) throw new Error("bestand opent niet");
  return r.ontwerp;
}
const maat = (o: Ontwerp, code: string) => {
  const d = effectieveStuklijst(o, berekenTemplate(o)).karton.find((x) => (x.label ?? x.code) === code || x.code === code)!;
  return [d.lengte, d.breedte];
};
/** De hoogte (y) van de blokken in 3D zoals de gebruiker ze in vrij boetseren ziet. */
const in3D = (o: Ontwerp) => blokkenMetLog(pasOnderdelenToe(berekenTemplate(o).blokken, o.onderdelen), o.wijzigingslog ?? []);
const hoogte = (blokken: { id: string; min: number[]; max: number[] }[], id: string) => {
  const b = blokken.find((x) => x.id === id)!;
  return Math.round((b.max[1]! - b.min[1]!) * 100) / 100;
};

describe("VB6: het bestand “Clamshell met lade_vrij”", () => {
  it("het bestand heeft een open log (romp −11, SK −9,5) en een uitzondering RV", () => {
    const o = bestand();
    expect(o.modus).toBe("vrij");
    expect(o.wijzigingslog!.map((w) => `${w.onderdeel} ${w.verschuiving}`)).toEqual(["RZ2 -11", "RA -11", "SK1 -9.5", "RZ1 -11"]);
  });

  it("Doorvoeren: de romp 11 lager (RA 69 × 35, RZ 32 × 35), SK 9,5 lager; voorblad en 3D gelijk (OS1); papier van de romp past", () => {
    const o = bestand();
    const n = pasToe(o, vertaalOntwerp(o));
    expect(maat(o, "RA")).toEqual([69, 46]);
    expect(maat(n, "RA")).toEqual([69, 35]);
    expect(maat(n, "RZ")).toEqual([32, 35]);
    expect(maat(o, "SK")[1]! - maat(n, "SK")[1]!).toBe(9.5);
    // OS1: het voorblad (effectiefResultaat) toont dezelfde hoogtes als de 3D-weergave in vrij boetseren
    const voorblad = effectiefResultaat(n).blokken;
    const drieD = in3D(o);
    for (const id of ["RA", "RZ1", "RZ2", "SK1"]) expect(hoogte(voorblad, id), id).toBe(hoogte(drieD, id));
    papierPast(o, n);
  });

  it("Zoals in 3D: dezelfde maten als uitzonderingen; papier van de romp past", () => {
    const o = bestand();
    const z = zoalsIn3D(o);
    expect(z.wijzigingslog).toBeUndefined();
    expect(Object.entries(z.onderdelen!).filter(([, d]) => d.status === "uitzondering").map(([id]) => id).sort()).toEqual(["RA", "RV", "RZ1", "RZ2", "SK1"]);
    expect(maat(z, "RA")).toEqual([69, 35]);
    expect(maat(z, "SK1")[1]).toBe(16);
    const voorblad = effectiefResultaat(z).blokken;
    for (const id of ["RA", "RZ1", "RZ2", "SK1"]) expect(hoogte(voorblad, id), id).toBe(hoogte(in3D(o), id));
    papierPast(o, z);
  });

  it("VB1: met een open log rekenen stuklijst en handleiding met het effectieve ontwerp (zoals in 3D)", () => {
    const o = bestand();
    expect(maat(effectiefOntwerp(o), "RA")).toEqual([69, 35]);
    const e = effectiefOntwerp(o);
    const h = maakHandleidingVan(e, berekenTemplate(e), "nl", { aftekening: false, print: false });
    expect(h.paginas.map((p) => p.svg).join("")).toContain("69 × 35");
  });
});

/** VB4, VB6: het papier van de romp volgt de nieuwe hoogte (11 lager). */
function papierPast(oud: Ontwerp, nieuw: Ontwerp): void {
  const hoogste = (o: Ontwerp) => Math.max(...berekenPapier(o, berekenTemplate(o)).flatMap((p) => p.keuzes).filter((k) => k.laag === "romp.buiten").flatMap((k) => k.optie.delen.map((d) => Math.min(d.b, d.h))));
  expect(hoogste(oud) - hoogste(nieuw)).toBeCloseTo(11, 6);
}

describe("VB3: maten uit de blokken", () => {
  it("een uitzondering heeft de twee grootste blokmaten als lengte × breedte en de kleinste als dikte (RV 69 × 18, dikte 2)", () => {
    const o = bestand();
    for (const d of effectieveStuklijst(o, berekenTemplate(o)).karton) {
      expect(d.dikte, d.code).toBeLessThanOrEqual(Math.min(d.lengte, d.breedte));
    }
    const rv = effectieveStuklijst(o, berekenTemplate(o)).karton.find((d) => d.code === "RV")!;
    expect([rv.lengte, rv.breedte, rv.dikte]).toEqual([69, 18, 2]);
  });
});
