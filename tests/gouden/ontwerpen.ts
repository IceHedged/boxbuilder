// Onderhoud 0.9.9, 4.1 en 4.2: de ontwerpen van de meetlat. Deel 1: elke kaart in elke maat, de omgezette kaarten en elk
// bestand .boxbuilder in tests/fixtures/ (geopend zoals de app het opent). Deel 2: de matrix (zoals tests/h27-matrix.zwaar.test.ts).
import { readdirSync, readFileSync } from "node:fs";
import { leesOntwerp } from "../../src/boxbuilder/kern/bestand";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { composities, gereedschapReeksen, gereedschapReeksen086, matrix086, matrix087Magneet, matrix087Module, matrix087Vanger, matrix087Venster, matrix090Magneetdoos, matrix090Sluiting, matrix091Svg, matrix092Materiaal, matrix093DekDeurWand, matrix093Duim, matrix094Kaart, matrix094VrijeVorm, matrix095Lades, matrix095Vierkant, modulaireMatrix, modulaireVoorbeelden, omgezetteKaarten } from "../helpers/composities";
import { matrix096Vormen } from "../helpers/matrix-096";
import { matrixOpbouw } from "../helpers/matrix-opbouw";

export interface MeetlatOntwerp {
  id: string;
  /** Een tekst: het bestand opent niet (de fout is dan de uitvoer). */
  maak: () => Ontwerp | string;
}

const FIXTURES = "tests/fixtures";

export function kaartOntwerpen(): MeetlatOntwerp[] {
  const bestanden = (readdirSync(FIXTURES, { recursive: true }) as string[])
    .map((p) => p.replaceAll("\\", "/"))
    .filter((p) => p.endsWith(".boxbuilder"))
    .sort();
  return [
    ...composities().map((c) => ({ id: c.id, maak: c.maak })),
    ...omgezetteKaarten().map((c) => ({ id: c.id, maak: c.maak })),
    // 0.9.12 (27.35, FA11): de voorbeelden met een eigen opbouw, elk in drie maten
    ...matrixOpbouw().map((c) => ({ id: c.id, maak: c.maak })),
    ...bestanden.map((p) => ({
      id: `bestand:${p}`,
      maak: () => {
        const g = leesOntwerp(readFileSync(`${FIXTURES}/${p}`, "utf8"));
        return g.ok ? g.ontwerp : JSON.stringify(g.fouten);
      },
    })),
  ];
}

export function matrixOntwerpen(): MeetlatOntwerp[] {
  const kaarten = composities().filter((c) => c.kaart.startsWith("modulair-") || c.kaart.startsWith("magneetdoos"));
  return [...kaarten, ...omgezetteKaarten(), ...modulaireVoorbeelden(), ...modulaireMatrix(), ...gereedschapReeksen(), ...matrix086(), ...gereedschapReeksen086(), ...matrix087Magneet(), ...matrix087Vanger(), ...matrix087Module(), ...matrix087Venster(), ...matrix090Sluiting(), ...matrix090Magneetdoos(), ...matrix091Svg(), ...matrix092Materiaal(), ...matrix093DekDeurWand(), ...matrix093Duim(), ...matrix094VrijeVorm(), ...matrix094Kaart(), ...matrix095Lades(), ...matrix095Vierkant(), ...matrix096Vormen()].map((c) => ({ id: c.id, maak: c.maak }));
}
