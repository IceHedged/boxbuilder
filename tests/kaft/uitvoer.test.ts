// KaftCraft, KT6: het snijplan nagespeeld (KC:KE8, KC:KE9) en de indeling van de export (KC:KE5–KC:KE7).
import { describe, expect, it, test } from "vitest";
import type { Kaftontwerp } from "../../src/kaft/kern/ontwerp";
import { snijdelenVan, snijplan, type Resultaat } from "../../src/kaft/kern/snijplan";
import { berekenUitvoer, grijsborduitvoer } from "../../src/kaft/kern/uitvoer";
import { maakStukken } from "../../src/kaft/kern/stukken";
import { alles, boek, papier, REFERENTIE } from "./helpers/boek";

const OMSLAGEN = ["enkel-vast", "notebook-vast", "vast-notebook", "enkel-enkel"];

describe("KT6: het snijplan", () => {
  test.each(Object.keys(REFERENTIE.formaten).flatMap((k) => OMSLAGEN.map((o) => [k, o] as const)))("KC:KE9: %s, %s: elke snede over de volle breedte; het resultaat heeft de maten van de borden", (sleutel, omslag) => {
    const [naam, maat] = sleutel.split("/") as [string, string];
    const S = boek(naam, Number(maat), omslag, { W: REFERENTIE.formaten[sleutel]! });
    const st = maakStukken(S, alles(S).m, [], "nl");
    const u = grijsborduitvoer(st.borden, S.ex);
    const klaar = new Map<string, Resultaat>();
    for (const v of u.vellen) {
      const delen = snijdelenVan(v.aftekening);
      const p = snijplan(v, delen);
      expect(p.lukt).toBe(true);
      // de stukken op tafel: elke stap neemt een stuk weg en legt er twee neer
      const tafel = new Map<string, { b: number; h: number }>([["vel", { b: v.breedte, h: v.hoogte }]]);
      const sleutelVan = (q: { soort: string; stuk?: number; deel?: string } | null) => (!q ? "vel" : q.soort === "stuk" ? `stuk ${q.stuk}` : `deel ${q.deel}`);
      for (const s of p.stappen) {
        const stuk = tafel.get(sleutelVan(s.van))!;
        expect(stuk, "het stuk ligt op tafel").toBeDefined();
        tafel.delete(sleutelVan(s.van));
        const [langs, dwars] = s.as === "x" ? (["b", "h"] as const) : (["h", "b"] as const);
        expect(s.lengte).toBeCloseTo(stuk[dwars], 6); // de volle breedte van het stuk
        expect(s.voor[langs]).toBeCloseTo(s.aanslag, 6);
        expect(s.voor[langs] + s.achter[langs]).toBeCloseTo(stuk[langs], 6);
        for (const q of [s.voor, s.achter]) {
          expect(q[dwars]).toBeCloseTo(stuk[dwars], 6);
          if (q.soort === "deel") klaar.set(q.deel, q);
          if (q.soort !== "rest") tafel.set(sleutelVan(q), q);
        }
      }
      if (!p.stappen.length) for (const d of delen) klaar.set(d.label, { soort: "deel", deel: d.label, b: d.b, h: d.h });
    }
    for (const b of st.borden) {
      const q = klaar.get(b.code)!;
      expect(q, b.code).toBeDefined();
      expect([q.b, q.h].sort((x, y) => x - y).map((w) => w.toFixed(3))).toEqual([b.b, b.h].sort((x, y) => x - y).map((w) => w.toFixed(3)));
    }
  });
  it("een vel dat niet in doorlopende sneden te verdelen is (windmolen), geeft lukt = false", () => {
    const d = (label: string, x: number, y: number, b: number, h: number) => ({ label, x, y, b, h });
    expect(snijplan({ breedte: 30, hoogte: 30 }, [d("A", 0, 0, 20, 10), d("B", 20, 0, 10, 20), d("C", 10, 20, 20, 10), d("D", 0, 10, 10, 20), d("E", 10, 10, 10, 10)]).lukt).toBe(false);
  });
  it("KC:KE8: alleen A4, en de looprichting langs de rug", () => {
    const S = boek("lotus", 210, "enkel-vast");
    const u = grijsborduitvoer(maakStukken(S, alles(S).m, [], "nl").borden, { ...S.ex, formaat: "A4" });
    expect(new Set(u.vellen.map((v) => v.naam))).toEqual(new Set(["A4"]));
    for (const v of u.vellen) for (const d of v.aftekening.delen) expect(d.hoogte).toBe(210); // de rug ligt langs de lange zijde
  });
});

describe("de uitvoer", () => {
  const bib = new Map([papier("P1"), papier("P2", { looprichting: "breedte" }), papier("L1", { soort: "linnen" })].map((p) => [p.id, p]));
  const reken = (wijzig: Partial<Kaftontwerp> = {}) => {
    const S = boek("tornado-210", 210, "enkel-vast", { strook: true, ...wijzig });
    S.mat = { ...S.mat, voor: { ...S.mat.voor, id: "P1" }, strook: { ...S.mat.strook, id: "L1" }, schut: { ...S.mat.schut, id: "P2" } };
    return berekenUitvoer(S, alles(S).m, [], (id) => bib.get(id), "nl");
  };
  it("KC:KE1, KC:KE7: per materiaal een groep; linnen zonder voorraad telt als rol; elk snijbestand is goedgekeurd", () => {
    const u = reken();
    expect(u.groepen.map((g) => [g.sleutel, g.soort, g.delen.map((d) => d.code)])).toEqual([["papier:P1", "papier", ["P1", "P2"]], ["papier:L1", "linnen", ["L1", "L2"]], ["papier:P2", "papier", ["S1", "S2"]]]);
    expect(u.groepen[1]!.stukken[0]).toMatchObject({ rol: true });
    expect(u.bestanden.length).toBeGreaterThanOrEqual(3);
    expect(u.bestanden.every((b) => b.svg.startsWith("<svg") && b.naam.endsWith(".svg"))).toBe(true);
    expect(new Set(u.bestanden.map((b) => b.naam)).size).toBe(u.bestanden.length);
  });
  it("KC:KE6: de melding als de looprichting dwars op de rug loopt", () => {
    expect(reken().meldingen).toEqual([{ code: "dwars", waarden: { naam: "Papier P2" } }]);
  });
  it("KC:GA2: zonder gekozen papier geen snijbestand, wel een melding", () => {
    const S = boek();
    const u = berekenUitvoer(S, alles(S).m, [], () => undefined, "nl");
    expect(u.bestanden).toEqual([]);
    expect(u.meldingen).toEqual([{ code: "geenMaat", waarden: { naam: "Nog geen papier gekozen" } }]);
  });
  it("KC:KE5: het grijsbord gaat alleen naar de Cricut als de gebruiker dat kiest", () => {
    const S = boek();
    S.ex.karton = true;
    expect(berekenUitvoer(S, alles(S).m, [], () => undefined, "nl").bestanden.flatMap((b) => b.codes).sort()).toEqual(["A", "B", "C"]);
  });
});
