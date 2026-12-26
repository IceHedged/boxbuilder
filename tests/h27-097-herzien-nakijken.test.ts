// Ronde 0.9.6 (versie 0.9.7), stap C2 (HZ2): wat bij het nakijken van d7, de veelhoek en o1 is hersteld.
import { beforeAll, describe, expect, it } from "vitest";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { inPlaat, maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { vormVan, type Blok3D } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { tekstenVan, voorbladBeelden, voorbladStanden } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";

const model = (o: Ontwerp): Beeldmodel => {
  const { model: m, fouten } = maakBeeldmodel(o, berekenTemplate(o));
  expect(fouten).toEqual([]);
  return m;
};

describe("O-097-10, V748: de trekker van de D7 op het voorblad", () => {
  const o = nieuwOntwerpVan("d7", "nl");
  const r = berekenTemplate(o);
  let m: Beeldmodel;
  beforeAll(() => {
    m = model(o);
  });
  const isEind = (b: Blok3D) => /^trekker\..+\.onder$/.test(b.id);
  it("het gelijmde eind ligt in de dikte van de klep, onder het vlak waar het binnenpapier op komt", () => {
    const { open } = voorbladStanden(o, r);
    const eind = open.filter(isEind);
    expect(eind).toHaveLength(1);
    const klep = vormVan(open.find((b) => b.id === eind[0]!.volgt)!);
    const los = vormVan(eind[0]!);
    const in_ = vormVan(inPlaat(eind[0]!));
    expect(los.max[1]).toBeCloseTo(klep.min[1], 6);
    expect(in_.min[1]).toBeGreaterThan(klep.min[1]);
    expect(in_.max[1]).toBeLessThan(klep.max[1]);
  });
  it("het voorblad tekent dat eind zo: het beeld is dat met het eind in de klep, niet dat met het eind op het papier", () => {
    const tk = tekstenVan("nl", o, r);
    const beeld = (r1: typeof r, m1: Beeldmodel) => voorbladBeelden(o, r1, m1, tk)("open", { x: 0, y: 0, b: 120, h: 90 })!.replace(/id="\w+"|#b\d+/g, "");
    // dezelfde doos met een andere naam voor dat eind: daar grijpt de regel niet in
    const anders = <T>(x: T): T => JSON.parse(JSON.stringify(x).replaceAll('.onder"', '.onder.los"')) as T;
    const [r2, m2] = [{ ...r, blokken: anders(r.blokken) }, { ...m, stappen: anders(m.stappen) }];
    const inDeKlep = { ...r2, blokken: r2.blokken.map((b) => (b.id.endsWith(".onder.los") ? inPlaat(b) : b)) };
    expect(beeld(r, m)).toBe(beeld(inDeKlep, m2));
    expect(beeld(r, m)).not.toBe(beeld(r2, m2));
  });
});

describe("VH8, TS3b, V751: de strook om de veelhoek noemt de wand met het nummer van het bouwen", () => {
  const strook = (o: Ontwerp) => {
    const m = model(o);
    return m.stappen.find((s) => s.id.startsWith("bak.buiten"))!.beelden.filter((b) => /^beeld\.(strookBegin|strookWand)/.test(b.zin.sleutel));
  };
  it("eerst het begin tegen B4, dan B5 … B8, B1, B2 en B3: elke wand één keer, geen lange of korte wand", () => {
    const o = nieuwOntwerpVan("veelhoek", "nl");
    const bs = strook(o);
    expect(bs.map((b) => b.zin.waarden!.n)).toEqual(["B4", "B5", "B6", "B7", "B8", "B1", "B2", "B3"]);
    const tk = tekstenVan("nl", o, berekenTemplate(o));
    expect(zinTekst(tk, bs[0]!.zin)).toMatch(/^Leg het begin van de strook tegen wand B4 van de bak/);
    for (const b of bs) expect(zinTekst(tk, b.zin)).not.toMatch(/lange wand|korte wand/);
  });
  it("staat de code van die wand in het beeld, dan met haar nummer", () => {
    for (const b of strook(nieuwOntwerpVan("veelhoek", "nl"))) {
      const n = String(b.zin.waarden!.n);
      const wand = b.delen.find((d) => d.code === n);
      if (["B3", "B4", "B5"].includes(n)) expect(wand, n).toBeDefined();
    }
  });
  it("een rechthoekige strook houdt haar telling (o3a: wand 2, de lange wand)", () => {
    const bs = model(nieuwOntwerpVan("o3a", "nl")).stappen.flatMap((s) => s.beelden).filter((b) => /^beeld\.strookWand/.test(b.zin.sleutel));
    expect(bs[0]!.zin).toMatchObject({ sleutel: "beeld.strookWand", waarden: { n: 2 } });
  });
});
