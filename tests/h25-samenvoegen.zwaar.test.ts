// Het zware deel van h25-samenvoegen.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { matrix } from "../scripts/analyse-matrix";
import { describe, expect, it } from "vitest";
import { botsingInBaan } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

describe("6.3, HM2a, HM6a: geen fout 'geen vrije baan'; elke lade in haar eigen richting", () => {
  it.each(["d2"] as const)("%s: geen fouten en geen botsing in een baan", (id) => {
    const o = nieuwOntwerpVan(id, "nl");
    const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
    expect(fouten).toEqual([]);
    for (const b of model.stappen.flatMap((s) => s.beelden)) expect(botsingInBaan(b), b.id).toBeUndefined();
  });
});

describe("HM2b (plan 0.8.1, P7, O5): band is geen hindernis voor een bak", () => {
  it("bakkentoren 220 × 180, 6 bakken, H 360: de export stopt niet; elke laag heeft een beeld", () => {
    const o = matrix().find((x) => x.id === "bakkentoren-groot")!.maak();
    const x = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    expect(x.fouten).toEqual([]);
    const s = x.model.stappen.find((y) => y.id === "samen.bakkenVerlijmen")!;
    expect(s.beelden.filter((b) => b.soort === "plaatsen").length).toBe(6);
    // (alleen 2 s; in de volle reeks naast andere bestanden meer dan de standaardgrens van 5 s)
  }, 20000);
});
