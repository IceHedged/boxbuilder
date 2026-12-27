// H20.4 (plan 0.6, Z3): OD1 elk blok in precies één onderdeel; OD4 de onderdelen per template; OD2 eigen assenstelsel.
import { describe, expect, it } from "vitest";
import { TEMPLATES, type TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { alleBlokken, eigenBlokken, onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { blokMaten, omhulling } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../src/boxbuilder/kern/templates";

const gevallen: [TemplateId, string | undefined][] = TEMPLATES.flatMap((id) => [[id, undefined] as [TemplateId, undefined], ...TEMPLATE_INFO[id].presets.map((p) => [id, p.id] as [TemplateId, string])]);
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

describe("OD1: elk blok in precies één onderdeel", () => {
  it.each(gevallen)("%s %s", (id, preset) => {
    const o = nieuwOntwerpVan(id, "nl", preset);
    const r = berekenTemplate(o);
    const { onderdelen, samenvoegingen, fouten } = onderdelenVan(r);
    expect(fouten).toEqual([]);
    const alle = onderdelen.flatMap((x) => x.blokken);
    expect(new Set(alle).size).toBe(alle.length);
    expect(alle.sort()).toEqual(alleBlokken(r).map((b) => b.id).sort());
    // elk vlak bij één onderdeel of één samenvoeging; elk linnen scharnier ergens
    const vlakken = [...onderdelen.flatMap((x) => x.vlakken), ...samenvoegingen.flatMap((s) => (s.vlak ? [s.vlak] : []))];
    expect(vlakken.sort()).toEqual(r.bekleding.map((v) => v.id).sort());
    const scharnieren = [...onderdelen.flatMap((x) => x.scharnieren), ...samenvoegingen.flatMap((s) => s.scharnieren)];
    expect(scharnieren.sort()).toEqual((r.linnenScharnieren ?? []).map((s) => s.id).sort());
  });

  it("met deksel, kraag en lades", () => {
    for (const [id, extra] of [["o1", { deksel: 1 }], ["veelhoek", { bovenkant: 2 }], ["veelhoek", { bovenkant: 1 }], ["o5", { n: 4 }]] as const) {
      const o = nieuwOntwerpVan(id, "nl");
      for (const [k, w] of Object.entries(extra)) o.parameters[k] = vast(w);
      expect(onderdelenVan(berekenTemplate(o)).fouten, id).toEqual([]);
    }
  });
});

describe("OD4: tabel onderdelen (H20.4)", () => {
  const delen = (id: TemplateId, preset?: string, extra: Record<string, number> = {}) => {
    const o = nieuwOntwerpVan(id, "nl", preset);
    for (const [k, w] of Object.entries(extra)) o.parameters[k] = vast(w);
    const x = onderdelenVan(berekenTemplate(o));
    return { delen: x.onderdelen.map((d) => `${d.id}${d.herhaling ? `×${d.herhaling}` : ""}`), samen: x.samenvoegingen.map((s) => s.id) };
  };
  it.each([
    // H4, H5 (6), V849 (0.9.7, stap D): de binnenbodem is een eigen onderdeel (los bekleed; was een deel van de bak)
    ["kraagdoos", undefined, {}, ["bak", "binnenbodem", "kraag", "deksel"], ["binnenbodemInBak", "kraagInBak", "dekselPassen"]],
    ["o1", undefined, { deksel: 1 }, ["bak", "schotten.bak", "deksel"], ["dekselPassen", "schottenPlaatsen.bak"]],
    ["o2", undefined, {}, ["bak", "schotten.bak", "kast"], ["bakOpKast", "schottenPlaatsen.bak"]],
    ["o3a", undefined, {}, ["binnenbak", "buitenbak", "kast"], ["binnenbakOpK1", "buitenbakOpK3"]],
    ["o3", undefined, {}, ["romp", "dekselbak", "kast", "lade"], ["rompOpK1", "dekselbakOpK3", "ladePassen"]],
    ["o4", undefined, {}, ["romp", "schotten.bakBoven", "kast", "lade"], ["rompOpK1", "ladePassen", "schottenPlaatsen.bakBoven"]],
    ["o5", undefined, {}, ["romp", "legplank×2", "lade×3"], ["legplankenPlaatsen", "ladePassen"]],
    ["chitsu", "B", {}, ["kast"], []],
    ["bakkentoren", "d5", {}, ["helftA", "helftB", "bak×2", "deksel"], ["helftenScharnier", "bakkenVerlijmen", "dekselPassen"]],
    ["d2", undefined, {}, ["romp", "legplank×2", "deur×2", "middendriehoek", "lade×3"], ["legplankenPlaatsen", "middendriehoekOpRomp", "deurenOpRomp", "ladePassen"]],
    ["d3", undefined, {}, ["bak", "klep", "kraag"], ["kraagPlaatsen", "klepScharnier"]],
    ["d4", undefined, {}, ["middenbak", "schaal×2"], ["schalenScharnier"]],
    ["d6", undefined, {}, ["romp", "lade×4"], ["ladePassen"]],
    // N50 (plan 0.8.1): de klep en de vaste bovenplaten zijn eigen onderdelen
    ["d7", undefined, {}, ["binnendoos", "klep", "bovenplaat×2", "kap×2"], ["klepScharnier", "klepBinnenScharnier", "bovenplatenOpDoos", "kappenSchuiven"]],
    ["veelhoek", undefined, { bovenkant: 2 }, ["bak", "kraag", "deksel"], ["kraagInBak", "dekselPassen"]],
  ] as const)("%s %s", (id, preset, extra, verwacht, samen) => {
    const x = delen(id, preset, extra);
    expect(x.delen).toEqual(verwacht);
    expect(x.samen).toEqual(samen);
  });
});

describe("OD2: eigen assenstelsel", () => {
  it("elk onderdeel staat op de tafel (onderkant y = 0, midden x = z = 0)", () => {
    for (const id of TEMPLATES) {
      const r = berekenTemplate(nieuwOntwerpVan(id, "nl"));
      for (const o of onderdelenVan(r).onderdelen) {
        const h = omhulling(eigenBlokken(r, o));
        expect(h.min[1], `${id} ${o.id}`).toBeCloseTo(0, 6);
        expect((h.min[0] + h.max[0]) / 2).toBeCloseTo(0, 6);
      }
    }
  });

  it("U8: de kast van O2 ligt plat op het linnen (K1, K2, K3 in één vlak, dun)", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o2", "nl"));
    const kast = onderdelenVan(r).onderdelen.find((o) => o.id === "kast")!;
    const b = eigenBlokken(r, kast).filter((x) => /^K\d$/.test(x.id));
    expect(b.map((x) => x.id).sort()).toEqual(["K1", "K2", "K3"]);
    for (const x of b) {
      expect(x.max[1] - x.min[1], x.id).toBeCloseTo(2, 6);
      expect(blokMaten(x)[0]).toBeCloseTo(2, 6);
    }
    // op een rij, met de spleet g ertussen: totale breedte 102 + g + 26,5 + g + 102
    const h = omhulling(b);
    expect(Math.max(h.max[0] - h.min[0], h.max[2] - h.min[2])).toBeGreaterThan(230);
  });

  it("U8: chitsu A ligt plat zoals de stand open", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "A"));
    const kast = onderdelenVan(r).onderdelen[0]!;
    const h = omhulling(eigenBlokken(r, kast).filter((b) => /^[PS]d$/.test(b.id)));
    expect(h.max[1] - h.min[1]).toBeLessThan(6);
  });
});
