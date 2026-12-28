// Het zware deel van h27-097-doorzichtig.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { beforeAll, describe, expect, it } from "vitest";
import { maakBeeldmodel } from "./helpers/eens";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { perLade } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { composities } from "./helpers/composities";
import { LADETORENS } from "./helpers/ladetorens";

const kaart = (id: string): Ontwerp => composities().find((c) => c.id === id)!.maak();
const bouw = (o: Ontwerp): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o)).model;
const alle = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);

let toren: Beeldmodel;
let naaidoos: Beeldmodel;
beforeAll(() => {
  toren = bouw(LADETORENS["het voorbeeld (5 lades per romp)"]!());
  naaidoos = bouw(kaart("modulair-naaidoos@standaard"));
}, 30_000);

describe("K14, HL8 (V744): \"schuif de lade erin\" met papier per lade", () => {
  it.each(["d2"] as const)("%s: dezelfde camera als met één papier voor alle lades", (t) => {
    const cameras = (o: Ontwerp) => alle(bouw(o)).filter((b) => /^beeld\.schuif/.test(b.zin.sleutel)).map((b) => b.camera);
    const o = nieuwOntwerpVan(t, "nl");
    const een = cameras(o);
    expect(een.length).toBeGreaterThan(0);
    expect(cameras(perLade(o))).toEqual(een);
  });
});
