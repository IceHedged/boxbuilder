// Ronde 0.9.7, slot van stap C2: de twee rode ontwerpen van de matrix. Elke test rekent het echte beeldmodel na.
// De modellen worden buiten de tests gemaakt (W1).
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { getal, vertaal, vul } from "../src/i18n";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { matrix086, matrix092Materiaal, gereedschapReeksen086, modulaireMatrix } from "./helpers/composities";

const lijst = [...modulaireMatrix(), ...matrix086(), ...gereedschapReeksen086(), ...matrix092Materiaal()];
const maak = (id: string) => {
  const o = lijst.find((c) => c.id === id)!.maak();
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const RK12 = maak("modulair-reeks086-012@klein");

describe("HS7, V848: 'vouw op en omslag' heeft ten hoogste 15 woorden, met het vel erbij", () => {
  it.each(["nl", "en"] as const)("%s, reeks086-012@klein", (taal) => {
    const b = RK12.stappen.flatMap((s) => s.beelden).filter((x) => x.zin.sleutel === "beeld.vouwOpEnOmslag");
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) {
      const tekst = zinTekst({ t: (s: string, w?: Record<string, string>) => vul(vertaal(taal, s as never), w ?? {}), g: (n: number) => getal(taal, n) }, x.zin);
      expect(tekst.split(/\s+/).length, tekst).toBeLessThanOrEqual(15);
    }
    expect((taal === "nl" ? nl : en)["beeld.vouwOpEnOmslag"]).toMatch(/\{rol\}.*\{wand\}.*(naar binnen|inwards)/);
  });
});
