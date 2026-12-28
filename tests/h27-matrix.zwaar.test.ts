// Bouwplan 0.8.5, MT2 (H27): de matrix van de modulaire doos, helemaal. Per ontwerp: `berekenTemplate`, de
// invarianten, `maakBeeldmodel` zonder harde fout en alle beeldcontroles: 0 fouten. De bekende fouten van BC2b en BC3x
// in een bekleedstap (de bestaande recepten, zie `proefNieuw`) staan in tests/fixtures/0.8.5/nullijn-modulair.json en
// mogen alleen dalen. Draait met ZWAAR=1; bijwerken: BIJWERKEN=1; een deel: GEVAL=modulair-reeks (begin van het id).
// Bouwplan 0.8.8, SD21 en SD22: van elk ontwerp de hash van het beeldmodel en van de lijst fouten, gelijk aan
// tests/referenties/matrix-088.json. Schrijven (stap A, en na een herstel, G18): MATRIXHASH=schrijf; naar een ander
// bestand (een deel van de matrix): MATRIXHASH=<pad>.
import { writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { BEKEND_IN_BEKLEEDSTAP, composities, CONTROLES, gereedschapReeksen, gereedschapReeksen086, leesMatrixHash, leesNullijnModulair, matrix086, matrix087Magneet, matrix087Module, matrix087Vanger, matrix087Venster, matrix090Magneetdoos, matrix090Sluiting, matrix091Svg, matrix092Materiaal, matrix093DekDeurWand, matrix093Duim, matrix094Kaart, matrix094VrijeVorm, matrix095Lades, matrix095Vierkant, MATRIXHASH, modulaireMatrix, modulaireVoorbeelden, omgezetteKaarten, proefNieuw, schrijfMatrixHash, schrijfNullijnModulair, telling, type MatrixHash } from "./helpers/composities";
import { matrix096Vormen } from "./helpers/matrix-096";

const kies = process.env.GEVAL?.split(",");
// Bouwplan 0.8.8, SD17: een deel van de matrix (DEEL=i/n: elk n-de ontwerp vanaf het i-de); `npm run test:matrix` start
// de delen naast elkaar (scripts/matrix-delen.mjs) en telt ze samen. MATRIX_UIT: de ids en "bekend" van dit deel (JSON).
const deel = process.env.DEEL ? (process.env.DEEL.split("/").map(Number) as [number, number]) : undefined;
const kaarten = composities().filter((c) => c.kaart.startsWith("modulair-") || c.kaart.startsWith("magneetdoos"));
// MT12 (bouwplan 0.8.6): de paarsgewijze matrix van de nieuwe assen en 200 reeksen met de nieuwe gereedschappen;
// bouwplan 0.8.7, stap G: dezelfde combinaties met de basis magneet; bouwplan 0.9, MT53 (ronde 0.9.0): de sluiting
// (pen en lus, magneetfolie, magneetfolie op het papier) paarsgewijs met de assen van MT12, en de template Magneetdoos;
// hotfix 0.9.1, SV11 h: de uitsnede uit SVG (matrix091Svg); ronde 0.9.2 (MT53): dikte, looprichting en tegenkasjeren
// (matrix092Materiaal); ronde 0.9.2, versie 0.9.3 (MT53): dek, deur en wand (matrix093DekDeurWand); ronde 0.9.3,
// versie 0.9.4 (MT53): vrije vorm (matrix094VrijeVorm); stap G (V428, V429): de kaart met bed en door (matrix094Kaart);
// ronde 0.9.4, versie 0.9.5 (MT53, V456): lades (matrix095Lades); stap G (V490):
// een LK-groep met een vierkante bodem (matrix095Vierkant); ronde 0.9.5, versie 0.9.6 (MT53, V612): de nieuwe vormen
// (matrix096Vormen); de vier kaarten van 0.9.6 komen via `composities`;
// ronde 0.9.6, versie 0.9.7 (27.33, OZ1–OZ3, stap C3): de vijf omgezette kaarten in drie maten (omgezetteKaarten)
const alle = [...kaarten, ...omgezetteKaarten(), ...modulaireVoorbeelden(), ...modulaireMatrix(), ...gereedschapReeksen(), ...matrix086(), ...gereedschapReeksen086(), ...matrix087Magneet(), ...matrix087Vanger(), ...matrix087Module(), ...matrix087Venster(), ...matrix090Sluiting(), ...matrix090Magneetdoos(), ...matrix091Svg(), ...matrix092Materiaal(), ...matrix093DekDeurWand(), ...matrix093Duim(), ...matrix094VrijeVorm(), ...matrix094Kaart(), ...matrix095Lades(), ...matrix095Vierkant(), ...matrix096Vormen()].filter((c) => !kies || kies.some((k) => c.id.startsWith(k))).filter((_, i) => !deel || i % deel[1] === deel[0] - 1);
const bekend: Record<string, Record<string, number>> = {};
const rood: string[] = [];
// SD21, SD22: de matrixhash
const schrijfHash = process.env.MATRIXHASH;
const hashPad = schrijfHash && schrijfHash !== "schrijf" ? schrijfHash : MATRIXHASH;
const hashRef = schrijfHash ? undefined : leesMatrixHash();
const hashes: Record<string, MatrixHash> = {};

describe("MT2: de matrix van de modulaire doos (zwaar)", () => {
  const oud = process.env.BIJWERKEN ? undefined : leesNullijnModulair();
  for (const c of alle) {
    it(c.id, () => {
      const uit = proefNieuw(c, (h) => (hashes[c.id] = h));
      bekend[c.id] = uit.bekend;
      const t = telling(uit.fouten);
      const fout = CONTROLES.filter((code) => t[code]! > 0);
      if (fout.length) rood.push(`${c.id}: ${fout.map((code) => `${code} ${t[code]} (${uit.fouten[code]![0]})`).join("; ")}`);
      // O5-1, V390 (ronde 0.9.3, versie 0.9.4): BC2c, "BC2b per beeld", naast de gehashte lijst; bekend: BEKEND_094
      if (uit.bc2c.length) rood.push(`${c.id}: BC2c ${uit.bc2c.length} (${uit.bc2c[0]})`);
      expect(fout.map((code) => `${code}: ${uit.fouten[code]![0]}`), c.id).toEqual([]);
      expect(uit.bc2c, `${c.id}: BC2c`).toEqual([]);
      expect(uit.schotflap, `${c.id}: V983`).toEqual([]);
      if (oud?.perOntwerp[c.id]) for (const code of BEKEND_IN_BEKLEEDSTAP) expect(uit.bekend[code], `${code} (bekend)`).toBeLessThanOrEqual(oud.perOntwerp[c.id]![code] ?? 0);
      // SD22: het beeldmodel en de lijst fouten zijn gelijk aan de matrixhash (G15)
      if (hashRef?.[c.id]) {
        if (JSON.stringify(hashes[c.id]) !== JSON.stringify(hashRef[c.id])) rood.push(`${c.id}: matrixhash ${JSON.stringify(hashes[c.id])} is niet ${JSON.stringify(hashRef[c.id])}`);
        expect(hashes[c.id], "matrixhash (SD22)").toEqual(hashRef[c.id]);
      }
    }, 120000);
  }
  afterAll(() => {
    if (process.env.ROOD) writeFileSync(process.env.ROOD, rood.join("\n") + "\n");
    // SD17: een deel schrijft zijn ids en "bekend"; het script telt de delen samen (de controles hieronder doet het script)
    if (deel) {
      if (process.env.MATRIX_UIT) writeFileSync(process.env.MATRIX_UIT, JSON.stringify({ ids: Object.keys(bekend), bekend, hashes }));
      return;
    }
    // een deel van de matrix (GEVAL) houdt de andere ontwerpen van het bestand
    if (schrijfHash) schrijfMatrixHash(hashes, hashPad, kies ? leesMatrixHash(hashPad) : {});
    if (kies) return;
    if (hashRef) expect(Object.keys(hashes).length, "ontwerpen in de matrixhash").toBeGreaterThanOrEqual(Object.keys(hashRef).length);
    if (!oud) schrijfNullijnModulair(bekend);
    else expect(Object.keys(bekend).length, "ontwerpen").toBeGreaterThanOrEqual(oud.ontwerpen);
  });
});
