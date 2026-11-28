// G2: de controles, de reeks en de labels op het canvas gebruiken dezelfde nummers (die van het opgeslagen bestand).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyseer, genoemdeGaten } from "../../src/stab/kern/analyse";
import { leesJson } from "../../src/stab/kern/json";
import { Ontwerp } from "../../src/stab/kern/ontwerp";
import { expand, remap, renumberMet, type Patroon } from "../../src/stab/kern/patroon";

const laad = (naam: string, maat?: number) => expand(leesJson(readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8")) as Patroon, maat);
/** Zet het knoopgat op nummer 26 en geef de rest hoge nummers met gaten ertussen (zoals na tekenen en verwijderen). */
function dooreen(naam: string, maat?: number) {
  const inst = laad(naam, maat);
  const alle = Object.keys(inst.holes).map(Number);
  const m = new Map<number, number>();
  alle.forEach((h, i) => m.set(h, h === inst.knot ? 26 : 30 + 2 * i));
  return remap(inst, m);
}

describe("G2: nummers van de analyse = nummers van de schrijver", () => {
  it("renumberMet geeft de totale toewijzing", () => {
    const x = dooreen("tortoise-99");
    const { inst, naar } = renumberMet(x);
    expect(naar.get(x.knot)).toBe(1);
    expect(inst.knot).toBe(1);
    expect(new Set(naar.values()).size).toBe(Object.keys(x.holes).length);
  });

  it("knoopgat op intern nummer 26: geen 'numbered in order'-probleem, de reeks begint met gat 1", () => {
    const x = dooreen("tortoise-99");
    const d = Ontwerp.vanPatroon(x as unknown as Patroon);
    expect(d.knot).toBe(26);
    const a = analyseer(d, "en");
    expect(a.naaibaar).toBe(true);
    expect(a.problemen.filter((p) => /order of first use/.test(p))).toEqual([]);
    expect(a.problemen).toEqual([]);
    expect(a.steps[0]!.hole).toBe(1);
    expect(a.nummers.get(26)).toBe(1);
    expect(a.intern.get(1)).toBe(26);
    expect(a.reeks).not.toMatch(/\b26\b/);
    // dezelfde nummers als het opgeslagen bestand
    const opgeslagen = d.bewaarPatroon() as unknown as Patroon;
    expect(Object.keys(opgeslagen.holes as Record<string, unknown>).map(Number).sort((p, q) => p - q)).toEqual([...Object.keys(a.inst!.holes).map(Number)].sort((p, q) => p - q));
  });

  it("een waarschuwing die gaten noemt: oker bevat de interne nummers", () => {
    // zoek een patroon met een waarschuwing die gaten noemt
    for (const naam of ["tortoise-99", "kraakteken-210", "lotus"]) {
      const x = dooreen(naam, naam === "lotus" ? 210 : undefined);
      const d = Ontwerp.vanPatroon(x as unknown as Patroon);
      const a = analyseer(d, "en");
      const genoemd = a.waarschuwingen.flatMap((t) => genoemdeGaten(t)).filter((h) => !a.rood.has(a.intern.get(h) ?? h));
      for (const h of genoemd) {
        expect(a.oker.has(a.intern.get(h)!)).toBe(true);
        expect(d.holes.has(a.intern.get(h)!)).toBe(true);
      }
      if (genoemd.length) return;
    }
    throw new Error("geen patroon met een waarschuwing gevonden");
  });

  it("een al genummerd ontwerp: de toewijzing is de identiteit", () => {
    const d = Ontwerp.vanPatroon(laad("tortoise-99"));
    const { naar } = renumberMet(expand(d.naarPatroon() as Patroon));
    expect([...naar].every(([o, n]) => o === n)).toBe(true);
    const a = analyseer(d, "en");
    expect([...a.nummers].every(([o, n]) => o === n)).toBe(true);
  });
});
