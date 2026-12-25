// H27, 27.31 LO3 (V546; bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap C): een doos met 5 en met 8 lades
// boven elkaar loopt door berekenTemplate én door de hele handleiding met haar beeldcontrole (`werkerOordeel`, zoals de
// worker van de Studio en `npm run meet`), zonder fouten die er bij 3 lades niet zijn. Zwaar: de beeldproef van één doos
// duurt 0,3 tot 0,5 s (in test:zwaar:boxbuilder). Eerst rood: bij 8 lades gaf BC22 twee fouten ("Schuif de lade helemaal
// in vak 1, niveau 1, 2, 3, 4, 5, 6 en 7.": 16 woorden); vier of meer niveaus op een rij staan nu als een reeks ("1–7").
import { describe, expect, it } from "vitest";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp, Parameter } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { werkerOordeel } from "../src/boxbuilder/ui/studio/handleidingoordeel";

const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
const leeg = voorbeeld("leeg");
/** LO3: n lades voor boven elkaar (Lade, daarna n − 1 keer Lade "boven elkaar"), de niveaus onder het bovenste op `hoogte`. */
const reeks = (Li: number, Wi: number, Hi: number, n: number, hoogte: number): Ontwerp => {
  let o: Ontwerp = { ...leeg, parameters: { ...leeg.parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi) } };
  const doe = (g: Record<string, unknown>, pad: string) => {
    const x = pasToe(o, g as unknown as Gereedschap, pad);
    if ("reden" in x) throw new Error(`weigering ${x.reden} bij ${JSON.stringify(g)} op ${pad}`);
    o = x;
  };
  doe({ soort: "lade", kant: "voor" }, "0.0.0");
  for (let i = 1; i < n; i++) {
    doe({ soort: "lade", boven: true }, `0.0.${i - 1}`);
    if (i === 1) doe({ soort: "hoogte", waarde: hoogte }, "0.0.0");
  }
  return o;
};

describe("LO3, V546: de handleiding van een doos met meer dan 3 lades boven elkaar", () => {
  const drie = werkerOordeel(reeks(100, 80, 132, 3, 44), "nl");
  for (const [naam, o] of [
    ["de romp van LO3 (100 × 80 × 132) met 5 lades, niveaus van 26", reeks(100, 80, 132, 5, 26)],
    ["de doos van LK1 (160 × 123 × 132) met 5 lades, niveaus van 26", reeks(160, 123, 132, 5, 26)],
    ["een romp van 100 × 80 × 200 met 8 lades, niveaus van 25", reeks(100, 80, 200, 8, 25)],
    ["een doos van 160 × 123 × 200 met 8 lades, niveaus van 25", reeks(160, 123, 200, 8, 25)],
  ] as [string, Ontwerp][]) {
    it(`${naam}: berekenTemplate zonder melding, de handleiding zonder fout van de beeldcontrole`, () => {
      const r = berekenTemplate(o);
      expect(r.meldingen).toEqual([]);
      expect(() => handleidingStappen(o, r)).not.toThrow();
      expect(handleidingStappen(o, r).length).toBeGreaterThan(5);
      const u = werkerOordeel(o, "nl");
      // 3 lades: geen fout; meer lades: ook geen
      expect(drie.fouten).toEqual([]);
      expect(u.fouten).toEqual([]);
    });
  }
  it("de handleiding in het Engels: 8 lades zonder fout (BC22 telt de woorden van de zin)", () => {
    expect(werkerOordeel(reeks(100, 80, 200, 8, 25), "en").fouten).toEqual([]);
  });
});
