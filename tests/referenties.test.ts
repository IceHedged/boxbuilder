// Bouwplan 0.8.5, stap A (A1, A2, A4; G1; plan AR8): de stuklijst en de stappenlijst van elke kaart zijn gelijk aan
// het bestand in tests/referenties/. Een verschil is een fout, of een wijziging die het bouwplan noemt (A5, W4).
// De beelden per stap en de hash van het beeldmodel vergelijkt tests/referenties.zwaar.test.ts.
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesReferentie, referentieKaarten, referentieLicht, zonderBeelden, REFERENTIE_MAP } from "../scripts/referenties";

describe("stap A: referenties van de 19 kaarten en de fixtures van 0.8", () => {
  const kaarten = referentieKaarten();

  it("A2: 19 kaarten en 2 fixtures, elk met een bestand; geen bestand te veel", () => {
    expect(kaarten).toHaveLength(21);
    const bestanden = readdirSync(REFERENTIE_MAP).filter((f) => f.endsWith(".json")).sort();
    expect(bestanden).toEqual(kaarten.map((k) => `${k.naam}.json`).sort());
  });

  for (const k of kaarten) {
    it(`A4: ${k.naam}: stuklijst, buitenmaat, meldingen en stappenlijst gelijk`, () => {
      const ref = zonderBeelden(leesReferentie(k.naam));
      const nu = referentieLicht(k.o);
      expect(nu.kaart).toBe(ref.kaart);
      expect(nu.buitenmaat).toEqual(ref.buitenmaat);
      expect(nu.afgeleid).toEqual(ref.afgeleid);
      expect(nu.stuklijst).toEqual(ref.stuklijst);
      expect(nu.meldingen).toEqual(ref.meldingen);
      expect(nu.stappen).toEqual(ref.stappen);
    });
  }
});
