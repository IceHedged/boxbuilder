// Plan 0.8.2, C (H13, SP1–SP5): kabinet (O4) zonder sluitpennen: sluiting.aantal = 0.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { PEN, bouwSluiting, sluitingen } from "../src/boxbuilder/kern/bouwstenen/sluiting";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan, templateInfo } from "../src/boxbuilder/kern/templates";

const standaard = nieuwOntwerpVan("o4", "nl");
const zonder: Ontwerp = { ...structuredClone(standaard), sluiting: { aantal: 0, penLengte: PEN.lengte } };
const rS = berekenTemplate(standaard);
const rZ = berekenTemplate(zonder);

describe("SP1: aantal 0 = geen sluitpennen", () => {
  it("bouwSluiting geeft undefined; sluitingen geeft geen plaatsen", () => {
    expect(bouwSluiting({ penAan: "K4", lusOp: "K0", rand: 200, afstand: 12, ontwerp: { aantal: 0, penLengte: 30 } })).toBeUndefined();
    expect(sluitingen(200, 0)).toEqual([]);
  });
  it("O4 standaard heeft een sluiting; met aantal 0 geen veld sluiting", () => {
    expect(rS.sluiting).toBeDefined();
    expect("sluiting" in rZ).toBe(false);
  });
});

describe("SP2: de andere maten van O4 blijven gelijk", () => {
  it("karton, afgeleid (naad, r, uk, g), linnen, buitenmaat en bekleding", () => {
    expect(rZ.karton).toEqual(rS.karton);
    expect(rZ.afgeleid).toEqual(rS.afgeleid);
    expect(rZ.linnen).toEqual(rS.linnen);
    expect(rZ.buitenmaat).toEqual(rS.buitenmaat);
    expect(rZ.bekleding.map((v) => v.id)).toEqual(rS.bekleding.map((v) => v.id));
  });
  it("stuklijst karton gelijk", () => {
    expect(effectieveStuklijst(zonder, rZ).karton).toEqual(effectieveStuklijst(standaard, rS).karton);
  });
});

describe("SP2: handleiding zonder stap Sluiting", () => {
  it("geen stap van soort sluiting, geen fout", () => {
    expect(handleidingStappen(standaard, rS).some((s) => s.soort === "sluiting")).toBe(true);
    const stappen = handleidingStappen(zonder, rZ);
    expect(stappen.some((s) => s.soort === "sluiting" || s.sluiting)).toBe(false);
    const { model, fouten } = maakBeeldmodel(zonder, rZ);
    expect(fouten).toEqual([]);
    expect(model.stappen.some((s) => s.id.includes("sluiting"))).toBe(false);
    expect(JSON.stringify(model)).not.toMatch(/binnenNaSluiting|beeld\.lipjePen|beeld\.lusDoor/);
  });
});

describe("SP3: de keuze staat bij O4 (TemplateInfo), niet bij de andere templates", () => {
  it("sluitingKeuze", () => {
    expect(templateInfo("o4").sluitingKeuze).toBe(true);
    expect(templateInfo("chitsu").sluitingKeuze).toBeUndefined();
    expect(templateInfo("bakkentoren").sluitingKeuze).toBeUndefined();
  });
});

describe("SP5 (V4): bewaren → openen: aantal blijft 0", () => {
  it("bestand", () => {
    const gelezen = leesOntwerp(schrijfOntwerp(zonder));
    expect(gelezen.ok).toBe(true);
    if (gelezen.ok) expect(gelezen.ontwerp.sluiting?.aantal).toBe(0);
  });
});
