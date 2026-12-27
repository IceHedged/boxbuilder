// Het zware deel van h25-sluiting.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { snedenTotRand } from "../src/boxbuilder/kern/sluiting3d";
import { describe, expect, it } from "vitest";
import { bc15 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

// W1: elk model één keer (de tests lezen het model alleen)
const gemaakt = new Map<string, { r: ReturnType<typeof berekenTemplate> } & ReturnType<typeof maakBeeldmodel>>();
const maak = (id: Parameters<typeof nieuwOntwerpVan>[0]) => {
  if (!gemaakt.has(id)) {
    const o = nieuwOntwerpVan(id, "nl");
    const r = berekenTemplate(o);
    gemaakt.set(id, { r, ...maakBeeldmodel(o, r) });
  }
  return gemaakt.get(id)!;
};

// V894 (O-096-96 d): vóór het lipje op de plaat komt, krijgt het in een eigen beeld de pen (zes handelingen)
describe("14.2, SU2: sluiting in zes handelingen, maten uit r.sluiting", () => {
  it.each(["bakkentoren"] as const)("%s", (id) => {
    const { r, model, fouten } = maak(id);
    expect(fouten).toEqual([]);
    const s = model.stappen.find((x) => x.id.includes("sluiting"))!;
    expect(s.beelden.filter((b) => !b.vanAchter).map((b) => b.zin.sleutel)).toEqual([id === "bakkentoren" ? "beeld.snedenPlaatsHelft" : "beeld.snedenPlaats", "beeld.lusDoor", "beeld.lusVast", "beeld.penOpLipje", id === "bakkentoren" ? "beeld.lipjePenHelft" : "beeld.lipjePen", "beeld.sluitProef"]);
    // a. sneden als lijnen, met de afstand van de sneden en de lengte van een snede
    expect(s.beelden[0]!.richtlijnen.length).toBe(2 * r.sluiting!.posities.length);
    // O-096-44 (0.9.7, stap C1; V663): de lengte van een snede is de lusbreedte + 1 (S5); de test nam de breedte van het band
    expect(s.beelden[0]!.maten.slice(0, 2).map((m) => m.waarde)).toEqual([r.sluiting!.lus.afstandSneden, r.sluiting!.lus.snedeLengte]);
    // F7, O-096-74 (5) (0.9.7, stap C2; V800): ook de plaats langs de rand (S3) en de afstand tot de rand (S5)
    expect(s.beelden[0]!.maten.slice(2).map((m) => [m.naam, m.waarde])).toEqual([["p", Math.round(Math.min(...r.sluiting!.posities) * 10) / 10], ["r", Math.round(snedenTotRand(r)!.sneden[0] * 10) / 10]]);
    expect(r.sluiting!.lus.snedeLengte).toBe(r.sluiting!.lus.breedte + 1);
    // b. de hoogte van de lus
    expect(s.beelden[1]!.maten.some((m) => m.waarde === r.sluiting!.lus.hoogte)).toBe(true);
    // d. de pen op het lipje; e. het lipje met de pen komt op zijn plaats (een beweging met een vrije baan)
    expect(s.beelden[3]!.beweging).toBeDefined();
    expect(s.beelden[4]!.beweging).toBeDefined();
  });
});

describe("SN5, BC15: elke strook die de lezer legt, ligt op de spleet", () => {
  it.each(["d2"] as const)("%s", (id) => {
    const { r, model } = maak(id);
    expect(bc15(model, r)).toEqual([]);
  });
});
