// Onderhoud 0.9.9, 4.2 (deel 2): elk ontwerp van de matrix: het hele resultaat en alle Nederlandse pagina's samen.
// Draait met `npm run meetlat`. tests/referenties/matrix-088.json blijft daarnaast gelden.
import { afterAll, describe, expect, test } from "vitest";
import { matrixAfdruk } from "./afdruk";
import { HEEL, kies, lees, SCHRIJF, schrijfDeel } from "./basislijn";
import { matrixOntwerpen } from "./ontwerpen";

const alle = matrixOntwerpen();
const basis = SCHRIJF ? {} : lees<string>("matrix");
const uit: Record<string, string> = {};

describe("meetlat deel 2: de matrix", () => {
  for (const c of kies(alle)) {
    test(c.id, () => {
      const o = c.maak();
      uit[c.id] = typeof o === "string" ? o : matrixAfdruk(o);
      if (!SCHRIJF) expect(uit[c.id], `${c.id}: resultaat, pagina's`).toBe(basis[c.id]);
    }, 300_000);
  }
  if (HEEL && !SCHRIJF) test("er is geen ontwerp weg", () => expect(Object.keys(basis).filter((id) => !alle.some((c) => c.id === id))).toEqual([]));
  afterAll(() => schrijfDeel(uit));
});
