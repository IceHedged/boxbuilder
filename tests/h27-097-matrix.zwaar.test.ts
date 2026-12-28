// Het zware deel van h27-097-matrix.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { bc38 } from "../src/boxbuilder/kern/instructie/controle";
import { eigenKarton, teZien, zichtbaarKarton } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { matrix086, matrix092Materiaal, gereedschapReeksen086, modulaireMatrix } from "./helpers/composities";

const lijst = [...modulaireMatrix(), ...matrix086(), ...gereedschapReeksen086(), ...matrix092Materiaal()];
const maak = (id: string) => {
  const o = lijst.find((c) => c.id === id)!.maak();
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const MAT48 = maak("modulair-mat-048@standaard");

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
