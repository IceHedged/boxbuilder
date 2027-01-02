// KaftCraft, KT9 (naast tests/relief.test.ts): de vlakken, de groepen en de uitvoer van het reliëf.
import { describe, expect, it } from "vitest";
import { groepMaat, omtrek } from "../../src/boxbuilder/kern/bouwstenen/relief";
import type { Kaftvorm } from "../../src/kaft/kern/ontwerp";
import { eenheidVan, nieuweVorm, pasOpVlakken, ruimGroepenOp, wijzigGroep, wijzigVorm } from "../../src/kaft/kern/reliefbewerken";
import { doosrelief, reliefmeldingen, reliefstukken, reliefvlakken } from "../../src/kaft/kern/reliefvlakken";
import { cricutgroepen, maakStukken } from "../../src/kaft/kern/stukken";
import { alles, boek } from "./helpers/boek";

const veld = { id: "voor", l: 111, b: 210 };
const rond = (id: number, extra: Partial<Kaftvorm> = {}): Kaftvorm => ({ id, vlak: "voor", vorm: "cirkel", x: 0, y: 0, l: 40, b: 40, ...extra });
const overal = { boek: true, doos: true };

describe("de vlakken", () => {
  it("KC:RL17: het plat, en bij een Notebook ook het klapdeel en het rugdeel; nooit de bindstrook", () => {
    const S = boek("tornado-210", 210, "notebook-vast");
    const a = alles(S);
    expect(reliefvlakken({ S, ...a }, { boek: true, doos: false }, "nl").map((q) => [q.id, q.naam])).toEqual([["voor", "Voorplat"], ["voor:rugdeel", "Rugdeel, voorkant"], ["voor:klapdeel", "Klapdeel, voorkant"], ["achter", "Achterplat"]]);
    // bij Vast begint het veld voorbij de bindstrook
    const achter = reliefvlakken({ S, ...a }, overal, "nl").find((q) => q.id === "achter")!;
    expect([achter.l, achter.plaat.l]).toEqual([148 - a.m.strook.achter, 148]);
  });
  it("KC:RL14: verhoogd op de buitenkant van de doos, niet aan de binnenkant en niet op een klep onder een andere plaat", () => {
    const hoog = (soort: "clamshell" | "chitsuA" | "chitsuC") => {
      const S = boek();
      S.doos = { ...S.doos, soort };
      return reliefvlakken({ S, ...alles(S) }, { boek: false, doos: true }, "nl").filter((q) => q.hoog).map((q) => q.doos!.blok).sort();
    };
    expect(hoog("clamshell")).toEqual(["K1", "K2", "K3"]);
    expect(hoog("chitsuA")).toEqual(["P2", "P3", "S1", "S2"]);
    expect(hoog("chitsuC")).toEqual(["P2", "P3", "S1", "S2"]);
  });
});

describe("vormen en groepen", () => {
  it("KC:RL1, KC:RL4, KC:RL5: een nieuwe vorm past op het vlak; een SVG heeft een vaste verhouding", () => {
    const a = nieuweVorm([], veld, { vorm: "cirkel" }, 1, false);
    expect(omtrek(a).x1).toBeLessThanOrEqual(veld.l / 2 - 5);
    const s = nieuweVorm([a], veld, { vorm: "svg", naam: "x", l: 20, b: 10, paden: [[[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]] }, 2, true);
    expect([s.vast, s.hoog, s.l / s.b > 1.9]).toEqual([true, true, true]);
    expect(s.l).toBeLessThan(a.l); // binnen de vorm die er al ligt
    const [, na] = wijzigVorm([a, s], 2, { l: 30 }, veld);
    expect(na!.b).toBeCloseTo(15, 0);
  });
  it("KC:RL5: een maat buiten het veld wordt begrensd", () => {
    const [r] = wijzigVorm([rond(1)], 1, { l: 500, x: 900 }, veld);
    expect(omtrek(r!).x1).toBeLessThanOrEqual(veld.l / 2 - 5 + 0.1);
  });
  it("KC:RL15: een groep schaalt in verhouding en draait per 90°; een groep van één is geen groep", () => {
    const l = [rond(1, { groep: 7, x: -15, l: 20, b: 20 }), rond(2, { groep: 7, x: 15, y: 10, l: 10, b: 10 }), rond(3, { vlak: "achter" })];
    expect(eenheidVan(l, l[0])).toEqual([1, 2]);
    const voor = groepMaat(l.slice(0, 2));
    const na = wijzigGroep(l, l.slice(0, 2), { l: voor.l * 1.5 }, veld);
    expect(groepMaat(na.slice(0, 2)).b / voor.b).toBeCloseTo(1.5, 1);
    expect(na[2]).toBe(l[2]);
    const gedraaid = groepMaat(wijzigGroep(l, l.slice(0, 2), { draai: -90 }, veld).slice(0, 2));
    expect([gedraaid.l, gedraaid.b].map(Math.round)).toEqual([voor.b, voor.l].map(Math.round));
    expect(ruimGroepenOp(l.slice(1)).every((r) => !r.groep)).toBe(true);
  });
  it("KC:RL16: wordt een vlak kleiner, dan blijft de groep erop, in verhouding", () => {
    const l = [rond(1, { groep: 7, x: -20 }), rond(2, { groep: 7, x: 20 })];
    expect(pasOpVlakken(l, [veld])).toBe(l); // niets veranderd: dezelfde lijst
    const klein = pasOpVlakken(l, [{ ...veld, l: 60 }]);
    const m = groepMaat(klein);
    expect(m.l).toBeLessThanOrEqual(50.1);
    expect(m.l / m.b).toBeCloseTo(2, 1);
  });
});

describe("de uitvoer", () => {
  const met = (relief: Kaftvorm[], ex = {}) => {
    const S = boek("tornado-210", 210, "enkel-vast", { relief });
    S.ex = { ...S.ex, ...ex };
    const a = alles(S);
    const vlakken = reliefvlakken({ S, ...a }, overal, "nl");
    const stukken = reliefstukken(S, vlakken, "nl");
    return { S, a, vlakken, stukken, st: maakStukken(S, a.m, stukken, "nl") };
  };
  it("KC:RL3, KC:RL10: verdiept geeft B1 en B2, verhoogd BV; de laag en de onderlaag zijn samen het bord", () => {
    const { st } = met([rond(1), rond(2, { hoog: true, l: 20, b: 20 })]);
    expect(st.borden.map((b) => [b.code, b.dikte])).toEqual([["A", 2], ["B1", 1], ["B2", 1], ["BV", 1], ["C", 2]]);
  });
  it("KC:RL10: de Cricut snijdt de buitenrand en de vorm in één bestand; met de hand niet", () => {
    const k3 = alles(boek()).platen.find((q) => q.blok === "K3" && q.hoog)!.id;
    const groepen = (ex: object) => {
      const u = met([rond(1), rond(2, { vlak: k3 }), rond(3, { vlak: k3, hoog: true, l: 10, b: 10 })], ex);
      return cricutgroepen(u.st, u.S, u.stukken, () => undefined, "nl").filter((g) => g.soort === "grijsbord").flatMap((g) => g.delen);
    };
    const d = groepen({});
    expect(d.map((q) => q.code)).toEqual(["B2", "K3-2", "K3-V"]);
    expect(d.every((q) => q.sneden.length > 8 && q.contour.length === 4)).toBe(true);
    expect(groepen({ relief: "hand" })).toEqual([]);
  });
  it("KC:RL3, KC:RL9: meldingen: onderlaag te dun (ook bij twee kanten van één plaat), vormen kruisen", () => {
    const doos = { ...boek().doos, soort: "chitsuA" as const };
    const plaat = alles(boek("tornado-210", 210, "enkel-vast", { doos })).platen.filter((q) => q.blok === "P3").map((q) => q.id);
    expect(plaat).toHaveLength(2);
    const S = boek("tornado-210", 210, "enkel-vast", { doos, relief: plaat.map((vlak, i) => rond(i + 1, { vlak })) });
    const a = alles(S);
    expect(reliefmeldingen(S, reliefvlakken({ S, ...a }, overal, "nl"))).toEqual(["plaatTeDun"]);
    const k = met([rond(1), rond(2, { x: 20 })]);
    expect(reliefmeldingen(k.S, k.vlakken)).toEqual(["vormenKruisen"]);
    expect(k.stukken[0]!.kruist).toBe(true);
  });
  it("KC:RL7, KC:RL11: een vorm in een vorm is een los stuk", () => {
    const [q] = met([rond(1), rond(2, { l: 15, b: 15 })]).stukken;
    expect([q!.stukken, q!.eilanden]).toEqual([1, 1]);
  });
  it("KC:RL12: in het doosbestand staan de vormen in de assen van papierAssen, zonder velden van het scherm", () => {
    const S = boek();
    const a = alles(S);
    const k3 = a.platen.find((q) => q.blok === "K3" && q.hoog)!;
    S.relief = [rond(1, { vlak: k3.id, x: 10, y: 30, vast: true })];
    const [r] = doosrelief(S, a.platen);
    expect(r).toMatchObject({ plaat: "K3", zijvlak: k3.index, laag: 1 });
    const v = r!.vormen[0]!;
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(Math.hypot(10, 30), 0);
    expect(Object.keys(v)).not.toContain("vlak");
    expect(Object.keys(v)).not.toContain("vast");
  });
});
