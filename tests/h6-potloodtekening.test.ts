// H6, R1–R8 (update 0.1.1): de potloodtekening is minimaal. Referentie: de originele tekening
// "Potloodlijnen voor kruis P1", waarmee het doosje echt gebouwd is.
import { describe, expect, test } from "vitest";
import { maakAftekening } from "../src/kern/aftekenen";
import { bouwKruis } from "../src/kern/uitslag";
import { opmaakAftekening } from "../src/teken/aftekentekening";

const teksten = { getal: (n: number) => String(Math.round(n * 100) / 100).replace(".", ","), recht: "recht", schuin: "schuin" };

/** Kruis P1 van het origineel: Lo 116, Wo 76, Ho 68, t 2, o 10, f 12, op het vel op x 0, y 4. */
function referentie() {
  const u = bouwKruis("buiten-bak", 116, 76, { Ho: 68, t: 2, o: 10, f: 12 });
  return maakAftekening({ breedte: 300, hoogte: 250 }, [
    {
      deel: { id: "kruis", laag: "buiten-bak", naam: "kruis", label: "P1", b: u.breedte, h: u.hoogte, looprichting: "y", uitslag: u },
      x: 0,
      y: 4,
      b: u.breedte,
      h: u.hoogte,
      gedraaid: false,
    },
  ]);
}

describe("H6 referentie: kruis P1 van het origineel", () => {
  test.fails("raster, 8 vouwlijnen, 2 typen inzet, maten 112, 55, 68, 72", () => {
    const a = referentie();
    // R1: liniaal alleen uit het raster (x 0 is de velrand)
    expect([0, ...a.xLiniaal]).toEqual([0, 12, 80, 196, 264, 276]);
    expect(a.yLiniaal).toEqual([4, 16, 84, 160, 228, 240]);
    // R2, R3: alleen de eerste omslagvouw; bodemrib en flapvouw samen één lijn
    expect(a.delen[0]!.vouwlijnen).toHaveLength(8);
    // R5: elk type inzet één keer (flap en V-inkeping), vanaf een rasterpunt
    const inzetten = (a as unknown as { inzetten: { punt: { x: number; y: number } }[] }).inzetten;
    expect(inzetten).toHaveLength(2);
    // R4: maten op de hoofdtekening alleen bij de lange snijlijnen
    const maten = new Set(opmaakAftekening(a, teksten).labels.filter((l) => l.soort === "segment").map((l) => l.tekst));
    expect([...maten].sort()).toEqual(["112", "55", "68", "72"]);
  });
});
