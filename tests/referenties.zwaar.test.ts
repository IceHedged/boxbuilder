// Bouwplan 0.8.5, stap A (A1, A3, A4; G1; plan AR8): het hele referentiebestand van elke kaart, met de beelden per stap
// en de hash van het beeldmodel. Zwaar: maakBeeldmodel van 21 ontwerpen. Draaien: ZWAAR=1 npx vitest run tests/referenties
// Schrijven (alleen bij een wijziging die het bouwplan noemt, A5): REFERENTIES=schrijf ZWAAR=1 npx vitest run tests/referenties.zwaar.test.ts
import { describe, expect, it } from "vitest";
import { leesReferentie, referentieKaarten, referentieVan, schrijfReferentie } from "../scripts/referenties";

const SCHRIJF = process.env.REFERENTIES === "schrijf";

describe("stap A: referenties met beelden en beeldmodel", () => {
  for (const k of referentieKaarten()) {
    it(`A3, A4: ${k.naam}: beelden per stap en hash van het beeldmodel gelijk`, () => {
      const nu = referentieVan(k.o);
      if (SCHRIJF) {
        schrijfReferentie(k.naam, nu);
        return;
      }
      const ref = leesReferentie(k.naam);
      // eerst de leesbare delen (een verschil is dan als diff te zien), dan de hash
      expect(nu.stappen).toEqual(ref.stappen);
      expect(nu.stuklijst).toEqual(ref.stuklijst);
      expect(nu.beeldmodel).toEqual(ref.beeldmodel);
      expect(nu).toEqual(ref);
    }, 120000);
  }
});
