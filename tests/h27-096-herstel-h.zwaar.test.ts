// Het zware deel van h27-096-herstel-h.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const delenVan = (kaal: Ontwerp) => {
  const o = vulBekleding(kaal, berekenTemplate(kaal));
  const r = berekenTemplate(o);
  return { o, r, delen: berekenPapier(o, r).flatMap((p) => [...p.kleinsteVellen.map((k) => k.deel), ...p.vellen.flatMap((v) => v.plaatsingen.map((x) => x.deel))]) };
};
const toren = delenVan(nieuwOntwerpVan("modulair", "nl", "ladetoren", "Ladetoren"));

describe("V638 (2), LO1: 'Let op' bij de sluiting over de naad noemt de vrije lengte van het lipje met mm", () => {
  it("in het beeldmodel van de kaart staat de notitie met de maat 46", () => {
    const { model } = maakBeeldmodel(toren.o, toren.r);
    const notities = model.stappen.flatMap((s) => s.nodig.notities ?? []).filter((n) => n.sleutel === "sluiting.regelNaad");
    expect(notities.length).toBe(1);
    expect(notities[0]!.waarden).toMatchObject({ n: "2", vrij: "46" });
  });
});
