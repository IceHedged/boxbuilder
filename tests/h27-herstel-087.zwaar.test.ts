// Bouwplan 0.8.7, stap B (HS1–HS10): het herstel van 0.8.6, de zware proef. O-093-8 (herstel na stap I van ronde
// 0.9.2): uit h27-herstel-087.test.ts hierheen verplaatst, ongewijzigd (een hele proef van de matrix, 4 s).
import { describe, expect, it } from "vitest";
import { CONTROLES, gereedschapReeksen086, matrix086, proefNieuw, telling } from "./helpers/composities";

const geval = (id: string) => [...matrix086(), ...gereedschapReeksen086()].find((c) => c.id === id)!;

describe("HS2 (V123): een richel aan de scharnierzijde van een klep vervalt; de scharniersteun is daar de drager", () => {
  const c = geval("modulair-mt12-002@klein");
  it("de matrix: geen BC21 meer in dit ontwerp", () => {
    const uit = proefNieuw(c);
    const t = telling(uit.fouten);
    expect(CONTROLES.filter((k) => t[k]! > 0).map((k) => `${k}: ${uit.fouten[k]![0]}`)).toEqual([]);
  }, 60000);
});
