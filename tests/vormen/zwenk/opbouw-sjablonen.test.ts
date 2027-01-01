// H27, 27.35 FA10, FA37 (0.9.12, besluit van de gebruiker): de zes sjablonen van het scherm Sjablonen en hun modellen (één keer gerekend);
// het proefstuk van de trap blijft voor de tests en de matrix, en als bestand voor de schermtests (tests/ui/helpers/sjabloon.ts).
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { sjabloonModel } from "../../../src/boxbuilder/vormen/zwenk/sjabloonmodel";
import { proefstukTrap, SJABLONEN_OPBOUW, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const PROEFSTUK = "tests/ui/helpers/proefstuk-trap.boxbuilder";

describe("FA37: de sjablonen van de opbouw", () => {
  it("zes, in de volgorde van de gebruiker; elk voorbeeld behalve het proefstuk", () => {
    expect(SJABLONEN_OPBOUW.map((v) => v.id)).toEqual(["doos6", "doos2", "uitneembaar", "doos4", "doos5", "doos1"]);
    expect(VOORBEELDEN_OPBOUW).toHaveLength(7);
  });
  it("elk sjabloon heeft een beeld dat beweegt; de tweede keer is het hetzelfde model", () => {
    for (const v of SJABLONEN_OPBOUW) {
      const m = sjabloonModel(v);
      expect(m.beweegt, v.id).toBe(true);
      expect(m.vlakken.length, v.id).toBeGreaterThan(50);
      expect(sjabloonModel(v), v.id).toBe(m);
    }
  });
  it("de woorden: Sjablonen en Templates", () => {
    expect([nl["box.opbouwb.sjablonen"], en["box.opbouwb.sjablonen"]]).toEqual(["Sjablonen", "Templates"]);
  });
  it("AT8: het bestand van het proefstuk (SCHRIJF=1 schrijft het) is het proefstuk", () => {
    const tekst = schrijfOntwerp(proefstukTrap());
    if (process.env.SCHRIJF) writeFileSync(PROEFSTUK, tekst);
    const bestand = readFileSync(PROEFSTUK, "utf8");
    expect(JSON.parse(bestand)).toEqual(JSON.parse(tekst));
    expect(leesOntwerp(bestand).ok).toBe(true);
  });
});
