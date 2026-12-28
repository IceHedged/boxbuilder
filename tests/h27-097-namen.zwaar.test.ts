// Het zware deel van h27-097-namen.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const model = (o: Ontwerp): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o)).model;
const beelden = (m: Beeldmodel) => m.stappen.flatMap((s) => s.beelden);
const doosje = model(nieuwOntwerpVan("magneetdoos", "nl"));
const naaidoos = model(voorbeeld("naaidoos", "nl"));
const materiaal = model(voorbeeld("materiaal", "nl"));

describe("O-096-33 (TS3b, V726): zin en beeld noemen een plaat gelijk", () => {
  it("in elke bouwstap staat elke plaat van de zin met dezelfde code in het beeld", () => {
    for (const m of [doosje, naaidoos, materiaal]) for (const b of beelden(m).filter((x) => /^beeld\.wand(en)?Tegen/.test(x.zin.sleutel))) {
      const codes = new Set(b.delen.map((d) => d.code));
      for (const c of String(b.zin.waarden!.actie).match(/[A-Z]+\d*[a-z]?\b/g) ?? []) expect(codes, `${b.id} ${c}`).toContain(c);
    }
  });
});

describe("PH-092-13 (LT5, V321, V725): band is linnen", () => {
  it("het lusje is op elk zijvlak linnen, in elk beeld", () => {
    const lusjes = beelden(materiaal).flatMap((b) => b.delen.filter((d) => d.blok.groep === "band"));
    expect(lusjes.length).toBeGreaterThan(0);
    for (const d of lusjes) {
      expect(d.bekleed).toHaveLength(6);
      expect(d.bekleed!.every((x) => x.materiaal.soort === "linnen")).toBe(true);
    }
  });
});
