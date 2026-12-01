// Plan 0.8, W8 (H25.6.3–6.4, SN5, SU1–SU3, 14.2): scharnieren, sluiting en lusje.
import { describe, expect, it } from "vitest";
import { bc15 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const maak = (id: Parameters<typeof nieuwOntwerpVan>[0]) => {
  const o = nieuwOntwerpVan(id, "nl");
  const r = berekenTemplate(o);
  return { r, ...maakBeeldmodel(o, r) };
};

describe("14.2, SU2: sluiting in vijf handelingen, maten uit r.sluiting", () => {
  it.each(["chitsu", "o4", "bakkentoren"] as const)("%s", (id) => {
    const { r, model, fouten } = maak(id);
    expect(fouten).toEqual([]);
    const s = model.stappen.find((x) => x.id.includes("sluiting"))!;
    expect(s.beelden.filter((b) => !b.vanAchter).map((b) => b.zin.sleutel)).toEqual(["beeld.sneden", "beeld.lusDoor", "beeld.lusVast", "beeld.lipjePen", "beeld.sluitProef"]);
    // a. sneden als lijnen, met de afstand van de sneden en de lengte van een snede
    expect(s.beelden[0]!.richtlijnen.length).toBe(2 * r.sluiting!.posities.length);
    expect(s.beelden[0]!.maten.map((m) => m.waarde)).toEqual([r.sluiting!.lus.afstandSneden, r.sluiting!.lus.breedte]);
    // b. de hoogte van de lus
    expect(s.beelden[1]!.maten.some((m) => m.waarde === r.sluiting!.lus.hoogte)).toBe(true);
    // d. het lipje met de pen komt op zijn plaats (een beweging met een vrije baan)
    expect(s.beelden[3]!.beweging).toBeDefined();
  });
});

describe("SU3: lusje in drie handelingen", () => {
  it("o5: snede, door de snede, vastlijmen", () => {
    const { model, fouten } = maak("o5");
    expect(fouten).toEqual([]);
    const s = model.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.lusjeSnede"));
    expect(s?.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.lusjeSnede", "beeld.lusjeDoor", "beeld.lusjeVast"]);
  });
});

describe("SN5, BC15: elke strook die de lezer legt, ligt op de spleet", () => {
  it.each(["o2", "o3", "o3a", "o4", "chitsu", "bakkentoren", "d2", "d7"] as const)("%s", (id) => {
    const { r, model } = maak(id);
    expect(bc15(model, r)).toEqual([]);
  });
});
