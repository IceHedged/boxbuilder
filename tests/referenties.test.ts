// Bouwplan 0.8.5, stap A (A1, A2, A4; G1; plan AR8): de stuklijst en de stappenlijst van elke kaart zijn gelijk aan
// het bestand in tests/referenties/. Een verschil is een fout, of een wijziging die het bouwplan noemt (A5, W4).
// De beelden per stap en de hash van het beeldmodel vergelijkt tests/referenties.zwaar.test.ts.
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesReferentie, referentieKaarten, referentieLicht, zonderBeelden, REFERENTIE_MAP } from "../scripts/referenties";

describe("stap A: referenties van de 19 kaarten en de fixtures van 0.8; stap L: de vijf van 0.8.5", () => {
  const kaarten = referentieKaarten();

  it("A2: 19 kaarten en 2 fixtures, en de 5 van 0.8.5 (3.5, MM12) en de 4 kaarten van 0.8.6 (MU26; de Doos met luikjes sinds stap J, V90; de Ladedoos sinds stap L), elk met een bestand; geen bestand te veel", () => {
    // bouwplan 0.8.7, stap G: de Magneetdoos met inzet en de Magneetdoos met lade (32)
    // stap K (MU46): de Doos met venster (33)
    // bouwplan 0.9, MT55 (ronde 0.9.0): de Magneetdoos met pen en lus en met magneetfolie (35)
    // hotfix 0.9.1, SV11 g: de Inzet met eigen vorm (36)
    // bouwplan 0.9, MT55 (ronde 0.9.2): de Doos met eigen dikten (37); (versie 0.9.3) de Doos met klepstop, valklep en geheim vak (38)
    // bouwplan 0.9, MT55 (ronde 0.9.3, versie 0.9.4): de Doos met grijpgat, bed en acrylspiegel (39)
    // bouwplan 0.9, MT55 (ronde 0.9.4, versie 0.9.5): het Ladekastje met frontplaten (40)
    // bouwplan 0.9, MT55 (ronde 0.9.5, versie 0.9.6): de Toren, de Ladetoren, de Zwenkdoos en de doos met de sierkeuzes (44)
    // bouwplan 0.9.7, stap C3 (27.33, OZ1–OZ3; V824): de vijf omgezette kaarten, zoals het menu ze geeft (49)
    expect(kaarten).toHaveLength(49);
    expect(kaarten.slice(44).map((k) => k.naam)).toEqual(["omgezet-o1", "omgezet-o1-pennenbak", "omgezet-o2", "omgezet-bakkentoren", "omgezet-bakkentoren-d5"]);
    expect(kaarten.slice(21, 44).map((k) => k.naam)).toEqual(["magneetdoos", "modulair-leeg", "modulair-naaidoos", "modulair-schrijfdoos", "modulair-sieradendoos", "modulair-theedoos", "modulair-luikjes", "modulair-ladedoos", "modulair-magneetInzet", "modulair-magneetLade", "modulair-venster", "modulair-magneetPen", "modulair-magneetFolie", "modulair-inzetEigen", "modulair-materiaal", "modulair-dekDeurWand", "modulair-vrijeVorm", "modulair-ladekastje", "modulair-toren", "modulair-ladetoren", "modulair-zwenkdoos", "modulair-sierdoos", "modulair-bakInBak"]);
    // bouwplan 0.8.8, SD21: daarnaast één bestand met de hash van elk ontwerp van de matrix
    const bestanden = readdirSync(REFERENTIE_MAP).filter((f) => f.endsWith(".json")).sort();
    expect(bestanden).toEqual([...kaarten.map((k) => `${k.naam}.json`), "matrix-088.json"].sort());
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
