// 27.35 OB5, PA1, ZO2, ZO5, ZO9, AK1, AK7, KL3, KL5 (0.9.12): wat de rekenkern van een vastgezette maat, een armstel en
// een plaats weigert (ET5), ook als het ontwerp uit een bestand komt: met de grens, en zonder een half gebouwde romp.
import { describe, expect, it } from "vitest";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zwenkMaten } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { pas } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { metOpbouw, opbouwVan, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos6Kaal } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const D6 = doos6Kaal();
const met = (wijzig: (ob: Opbouw) => void, o: Ontwerp = D6): Ontwerp => {
  const ob = structuredClone(opbouwVan(o)) as Opbouw;
  wijzig(ob);
  return metOpbouw(o, ob);
};
const meldingen = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((m) => !m.code.includes("Kantelt")).map((m) => [m.code, m.rompen]);

describe("OB5, PA1, ZO5: een vastgezette breedte Wi", () => {
  it("aan een armstel is Wi gelijk aan die van de ouder: smaller en breder geweigerd met die breedte (`opbouwMaatWi`)", () => {
    for (const Wi of [100, 200]) {
      const o = met((ob) => void (ob.knopen.zwenkLinks!.maten = { Wi }));
      expect(pas(o)).toEqual([{ code: "opbouwMaatWi", romp: "zwenkLinks", waarden: { maat: "Wi", waarde: Wi, max: 150 } }]);
      expect(meldingen(o)).toContainEqual(["zwenk-opbouwMaatWi", ["zwenkLinks"]]);
    }
    expect(pas(met((ob) => void (ob.knopen.zwenkLinks!.maten = { Wi: 150 })))).toEqual([]);
  });
  it("een vaste romp mag smaller zijn, niet breder (`opbouwMaat` met de grootste waarde)", () => {
    expect(pas(met((ob) => void (ob.knopen.r1!.maten = { Wi: 120 })))).toEqual([]);
    expect(pas(met((ob) => void (ob.knopen.r1!.maten = { Wi: 200 })))).toEqual([{ code: "opbouwMaat", romp: "r1", waarden: { maat: "Wi", waarde: 200, max: 150 } }]);
    // de grens van de lengte (117: de armen ernaast) blijft een eigen fout
    expect(pas(met((ob) => void (ob.knopen.r1!.maten = { Li: 150, Wi: 200 }))).map((f) => [f.waarden.maat, f.waarden.max])).toEqual([["Wi", 150], ["Li", 117]]);
  });
});

describe("KL3, KL5, AK5: de koppeling zwenk vraagt een kant", () => {
  it("op het midden: `opbouwPlaats`, niet gebouwd, en geen armstel te veel geteld", () => {
    const o = met((ob) => {
      ob.knopen.r1 = { plaats: { op: "midden" }, koppeling: { soort: "zwenk", armstel: "a3" } };
      ob.armstellen!.a3 = { soort: "ketting" };
    });
    expect(pas(o)).toEqual([{ code: "opbouwPlaats", romp: "r1", waarden: {} }]);
    expect(rompMaten(o).rompen.map((x) => x.naam)).toEqual(["bak", "zwenkLinks", "zwenkRechts"]);
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.anderen).toBeUndefined();
    expect(r.modulair!.zwenk!.splitpen.aantal).toBe(16);
    expect(r.blokken.some((b) => b.id.startsWith("r1~"))).toBe(false);
    expect(meldingen(o)).toEqual([["zwenk-opbouwPlaats", ["r1"]]]);
    expect(invarianten(r)).toEqual([]);
  });
  it("op de hele rand van de doos: `opbouwPlaats`, geen armen en geen splitpennen; op de hele rand van een zwenkbak mag het (ZO6)", () => {
    const o = met((ob) => {
      ob.knopen = { r1: { plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a1" } } };
      ob.armstellen = { a1: { soort: "ketting" } };
    });
    expect(pas(o)).toEqual([{ code: "opbouwPlaats", romp: "r1", waarden: {} }]);
    expect(zwenkMaten(o).splitpen.aantal).toBe(0);
    expect(meldingen(o)).toEqual([["zwenk-opbouwPlaats", ["r1"]]]);
    const hoger = met((ob) => {
      ob.knopen.r2 = { ouder: "zwenkLinks", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a3" } };
      ob.armstellen!.a3 = { soort: "ketting" };
    });
    expect(pas(hoger)).toEqual([]);
  });
  it("AT1 (voorlopig, tot fase F): een armstel van de soort trap is geweigerd, niet stil als ketting gebouwd", () => {
    const o = met((ob) => void (ob.armstellen!.a1 = { soort: "trap" }));
    expect(pas(o)).toEqual([{ code: "opbouwTrap", romp: "zwenkLinks", waarden: {} }]);
    expect(berekenTemplate(o).modulair!.zwenk!.bakken.map((b) => b.romp)).toEqual(["zwenkRechts"]);
  });
});

describe("ET5: elke weigering heeft een reden en een remedie, en een melding voor een bestand", () => {
  it("in beide talen", () => {
    for (const t of [nl, en] as Record<string, string>[]) for (const c of ["opbouwMaatWi", "opbouwTrap"]) for (const k of [`weiger.${c}.reden`, `weiger.${c}.remedie`, `melding.zwenk-${c}`]) expect(t[k], k).toBeTruthy();
  });
  it("een ontwerp zonder fout: geen", () => {
    expect(zwenkFouten(D6)).toEqual([]);
  });
});
