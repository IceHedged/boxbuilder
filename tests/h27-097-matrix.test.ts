// Ronde 0.9.7, slot van stap C2: de twee rode ontwerpen van de matrix. Elke test rekent het echte beeldmodel na.
// De modellen worden buiten de tests gemaakt (W1).
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { getal, vertaal, vul } from "../src/i18n";
import { bc38 } from "../src/boxbuilder/kern/instructie/controle";
import { eigenKarton, teZien, zichtbaarKarton } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { matrix086, matrix092Materiaal, gereedschapReeksen086, modulaireMatrix } from "./helpers/composities";

const lijst = [...modulaireMatrix(), ...matrix086(), ...gereedschapReeksen086(), ...matrix092Materiaal()];
const maak = (id: string) => {
  const o = lijst.find((c) => c.id === id)!.maak();
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const MAT48 = maak("modulair-mat-048@standaard");
const RK12 = maak("modulair-reeks086-012@klein");

describe("HS25, V847: de code van een plaat uit stukken staat per beeld op een stuk dat te zien is", () => {
  it("wand C1 van mat-048: het beeld 'papier insnijden' houdt zijn code, ook als het volgende beeld van achteren kijkt", () => {
    expect(bc38(MAT48)).toEqual([]);
    const beelden = MAT48.stappen.flatMap((s) => s.beelden);
    const i = beelden.findIndex((b) => b.zin.sleutel === "beeld.papierInsnijdenScharnier" && b.delen.some((d) => d.blok.stuk === "C1" && d.code));
    const [snij, om] = [beelden[i]!, beelden[i + 1]!];
    expect(snij.camera).not.toBe(om.camera);
    const met = (b: typeof snij) => b.delen.filter((d) => d.blok.stuk === "C1" && d.code);
    for (const b of [snij, om]) {
      expect(met(b)).toHaveLength(1);
      const d = met(b)[0]!;
      expect(teZien(zichtbaarKarton(b).get(d.blok.id) ?? 0, eigenKarton(b).get(d.blok.id) ?? 0)).toBe(true);
    }
    // het geval zelf: de twee beelden zetten de code op een ander stuk
    expect(met(snij)[0]!.blok.id).not.toBe(met(om)[0]!.blok.id);
  });
});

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
