// H27.25 (bouwplan 0.9, ronde 0.9.2, versie 0.9.3, stap E): de handleiding van klepstop, valse bodem, schuifdeksel,
// valklep, deurtje in een schot en losse wand (W16). De beeldcontroles van alle nieuwe ontwerpen staan in de matrix
// (MT53, stap F); hier de regels zelf.
import { describe, expect, it } from "vitest";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { handleidingStappen, stapBlokken } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { nieuweOntwerpen } from "./helpers/ontwerpen-093";

const ontwerp = (naam: string): Ontwerp => nieuweOntwerpen().find(([n]) => n === naam)![1];
const beeldmodel = (naam: string) => {
  const o = ontwerp(naam);
  return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
};
const zinnen = (m: ReturnType<typeof beeldmodel>) => m.stappen.flatMap((s) => s.beelden.map((b) => b.zin.sleutel));

describe("27.25 KT1 (V343): het lint van de klepstop in de handleiding", () => {
  it("op de klep onder het papier van de onderzijde; het andere eind op de deksteun, vóór die bekleed wordt", () => {
    const m = beeldmodel("klepstop");
    const notities = (id: string) => (m.stappen.find((s) => s.id === id)?.nodig.notities ?? []).filter((z) => z.sleutel.startsWith("klepstop."));
    expect(notities("klep.binnen:klep.onderzijde").map((z) => [z.sleutel, z.waarden])).toEqual([
      ["klepstop.lintKlep", { n: "1", maat: "8 × 109", l: "20", a: "30" }],
      ["klepstop.lintLos", {}],
    ]);
    expect(notities("steunen.bak.1.buiten:steunen.bak.1").map((z) => [z.sleutel, z.waarden])).toEqual([["klepstop.lintZijkant", { deel: "ST1a", l: "20", h: "30" }]]);
    // de klep komt vóór de steun: het losse eind wacht
    const nr = (id: string) => m.stappen.findIndex((s) => s.id === id);
    expect(nr("klep.binnen:klep.onderzijde")).toBeLessThan(nr("steunen.bak.1.buiten:steunen.bak.1"));
  });
});

describe("27.25 LW2, LI2 (V341): de losse wand ligt in haar eigen stappen plat; het lusje onder het papier van de tegenzijde", () => {
  const o = ontwerp("losse wand");
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  it("LI2: het lusje zit op de tegenzijde (achter), de eerste zijde is voor", () => {
    const zijde = (id: string) => r.bekleding.find((v) => v.id === id)!.blokken[0]!.alleen![0];
    expect([zijde("losseWand.zijde"), zijde("losseWand.tegenzijde")]).toEqual(["voor", "achter"]);
    const wand = r.blokken.find((b) => b.id === "TW1a")!;
    const lusje = r.blokken.find((b) => b.id === "lusjeLint.TW1a.onder")!;
    expect(lusje.max[2]).toBeLessThanOrEqual(wand.min[2] + 1e-9);
  });
  it("LW2: plat (de dikte omhoog); in de stap van het lusje ligt het lint boven op de wand", () => {
    const stap = stappen.find((s) => s.id === "losseWand.lipje")!;
    const b = stapBlokken(r, stap);
    const wand = b.find((x) => x.id === "TW1a")!;
    expect(wand.max[1] - wand.min[1]).toBeCloseTo(2, 6);
    const lusje = b.find((x) => x.id === "lusjeLint.TW1a.onder")!;
    expect(lusje.min[1]).toBeGreaterThanOrEqual(wand.max[1] - 1e-6);
  });
  it("V341, V342: de koppen van de wand (eerste en tweede zijde, lusje) en de fasen", () => {
    const kop = (id: string) => stappen.find((s) => s.id === id)?.kop.sleutel;
    expect([kop("losseWand.buiten:losseWand.zijde"), kop("losseWand.lipje"), kop("losseWand.binnen:losseWand.tegenzijde")]).toEqual(["hkop.wandZijde", "hkop.lusjeLint", "hkop.wandTegenzijde"]);
    const ids = stappen.map((s) => s.id);
    expect(ids.indexOf("losseWand.lipje")).toBeLessThan(ids.indexOf("losseWand.binnen:losseWand.tegenzijde"));
  });
});

describe("27.25 LI2, VZ3, LW3 (V336, V342): de zinnen van lusje, valse bodem en losse wand", () => {
  it("de valse bodem: leggen en klaar; het lusje van lint met 10 gelijmd en 10 vrij", () => {
    const m = beeldmodel("vals");
    const z = zinnen(m);
    expect(z).toContain("beeld.valsLeg");
    expect(z).toContain("beeld.valsLigt");
    const lint = m.stappen.flatMap((s) => s.beelden).find((b) => b.zin.sleutel === "beeld.lusjeLintLijm")!;
    expect(lint.zin.waarden).toEqual({ l: "10", v: "10" });
  });
  it("de losse wand: in de sleuven zakken en staan", () => {
    const z = zinnen(beeldmodel("losse wand"));
    expect(z).toContain("beeld.losseWandZak");
    expect(z).toContain("beeld.losseWandStaat");
  });
});
