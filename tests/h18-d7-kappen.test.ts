// H18.5 (vanaf 0.5, N7, plan 0.5, 8.6): D7 opnieuw volgens foto img/box7.jpg: binnendoos met vaste bovenplaten en
// middenklep, kopkappen die ov = 10 over de klep schuiven. Testwaarden letterlijk uit 8.6.
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { botsingVan } from "../src/boxbuilder/kern/botsing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
function ontwerp(extra: Record<string, number> = {}): Ontwerp {
  const o = nieuwOntwerpVan("d7", "nl");
  for (const [k, w] of Object.entries(extra)) o.parameters[k] = par(w);
  return o;
}
const stuk = (o: Ontwerp, code: string) => berekenTemplate(o).karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);

describe("8.6 testgeval: doos binnen 220 × 110 × 50, e = 70, ov = 10", () => {
  it("Lo 224; Lm 108; vaste plaat 57,5 (2×)", () => {
    const r = berekenTemplate(ontwerp());
    expect(r.afgeleid).toMatchObject({ Lo: 224, Lm: 108, vast: 57.5 });
    expect(stuk(ontwerp(), "MK")).toEqual([[108, 114, 1]]);
    expect(stuk(ontwerp(), "BP")).toEqual([[57.5, 114, 2]]);
  });

  it("binnendoos: bodem Li × Wi, lange wand Lo × (Hi + t) 2×, korte wand Wi × (Hi + t) 2×; Ho = Hi + 2t", () => {
    const o = ontwerp();
    expect(stuk(o, "A")).toEqual([[220, 110, 1]]);
    expect(stuk(o, "B")).toEqual([[224, 52, 2]]);
    expect(stuk(o, "C")).toEqual([[110, 52, 2]]);
    expect(berekenTemplate(o).afgeleid.Ho).toBe(54);
  });

  it("vaste platen, middenklep en naad j sluiten de lengte: 2 × 57,5 + 108 + 1 = Lo", () => {
    const a = berekenTemplate(ontwerp()).afgeleid;
    expect(2 * a.vast! + a.Lm! + 1).toBe(a.Lo);
  });

  it("N15 (6.12) testgeval t = 2, p = 0,2: ek = 112,5; e = 114,9; schuif open = 59; overlap na schuiven 53,5 ≥ 20", () => {
    const a = berekenTemplate(ontwerp()).afgeleid;
    expect(a.ek).toBeCloseTo(112.5, 6);
    expect(a.ekb).toBeCloseTo(114.9, 6);
    expect(a.schuif).toBeCloseTo(59, 6);
    expect(a.overlap).toBeCloseTo(53.5, 6);
    expect(berekenTemplate(ontwerp()).meldingen.map((m) => m.code)).not.toContain("d7-overlap-klein");
  });

  it("N15: overlap na schuiven < 20 geeft een melding", () => {
    // e = 30: Lm = 224 − 56 + 20 = 188; schuif 99; overlap 112,5 − 99 = 13,5
    expect(berekenTemplate(ontwerp({ e: 30 })).meldingen.map((m) => m.code)).toContain("d7-overlap-klein");
  });

  it("kap binnen = (Wo + 2p + 1) × (Ho + 2p + 1) naar boven op 0,5 = 115,5 × 55,5; binnenlengte ek = 112,5 (N15)", () => {
    const o = ontwerp();
    const a = berekenTemplate(o).afgeleid;
    expect([a.kapB, a.kapH, a.kapD]).toEqual([115.5, 55.5, 112.5]);
    // kap = bouwsteen bak (liggend): bodem = kopse kant, wanden om de bodem (H1); wandlengte ek + t = 114,5
    expect(stuk(o, "KA")).toEqual([[115.5, 55.5, 2]]);
    expect(stuk(o, "KC")).toEqual([[55.5, 114.5, 4]]);
    expect(stuk(o, "KB")).toEqual([[119.5, 114.5, 2]]);
    // bovenwand met de uitsparing (halve cirkel ru aan de binnenrand), als polygoon
    const ku = berekenTemplate(o).karton.find((d) => d.code === "KU")!;
    expect([ku.lengte, ku.breedte, ku.aantal]).toEqual([114.5, 119.5, 2]);
    expect(ku.vorm!.length).toBeGreaterThan(4);
  });

  it("uitsparing is optioneel: zonder uitsparing 4 gelijke wanden KB, geen KU", () => {
    const o = ontwerp({ uitsparing: 0 });
    expect(stuk(o, "KB")).toEqual([[119.5, 114.5, 4]]);
    expect(stuk(o, "KU")).toEqual([]);
  });

  it("N50: buitenstrook van de middenklep: linnen (Lm − 4) × (2 × 10 + t) = 104 × 22 (BB8, om de achterrand van de klep)", () => {
    const r = berekenTemplate(ontwerp());
    expect(r.bekleding.some((v) => v.id === "scharnier")).toBe(true);
    const ls = r.linnenScharnieren!.filter((x) => x.draai === "middenklep");
    expect(ls.map((x) => [x.lengte, x.breedte])).toEqual([[104, 22]]);
  });

  it("buitenmaat dicht: twee kappen (karton ek + t) die elkaar in het midden raken", () => {
    const r = berekenTemplate(ontwerp());
    expect(r.buitenmaat).toEqual({ lengte: 2 * 114.5, breedte: 119.5, hoogte: 59.5 });
    // N15: dicht raken de open randen elkaar in het midden (naad 0)
    const ku1 = r.blokken.find((b) => b.id === "KC1a")!;
    const ku2 = r.blokken.find((b) => b.id === "KC2a")!;
    expect(Math.min(Math.abs(ku1.min[0]), Math.abs(ku1.max[0]))).toBeCloseTo(0, 6);
    expect(Math.min(Math.abs(ku2.min[0]), Math.abs(ku2.max[0]))).toBeCloseTo(0, 6);
  });
});

describe("8.6 3D en KB: kappen en klep", () => {
  it("schuif 'kappen' 0 … Lm/2 + 5 = 59 (N15); klep 0–110°", () => {
    const r = berekenTemplate(ontwerp());
    expect(r.lades).toEqual([expect.objectContaining({ id: "kappen", afstand: 59 })]);
    const klep = r.scharnieren!.find((s) => s.id === "middenklep")!;
    expect(Math.round((klep.hoek * 180) / Math.PI)).toBe(110);
  });

  it("KB: de klep botst bij kappen dicht", () => {
    const b = botsingVan(berekenTemplate(ontwerp()), { kappen: 0 })!;
    expect(b.samen.MK?.scharnier).toBe("middenklep");
    expect(b.samen.MK!.hoek).toBeLessThanOrEqual(2);
  });

  it("KB: kappen minder dan Lm/2 naar buiten (50 mm): de klep botst nog", () => {
    const b = botsingVan(berekenTemplate(ontwerp()), { kappen: 50 / 59 })!;
    expect(b.samen.MK).toBeDefined();
  });

  it("KB: kappen Lm/2 + 5 naar buiten: de klep is vrij", () => {
    for (const stand of [1]) {
      const b = botsingVan(berekenTemplate(ontwerp()), { kappen: stand })!;
      expect(b.samen, String(stand)).toEqual({});
    }
  });
});

describe("8.6 bekleding en migratie", () => {
  // N50 (besluit gebruiker 1 dec 2026): het losse vel middenklep.buiten vervalt; doos.buiten is één vel voor doos en klep
  it("vlakken: doos.buiten, doos.binnen, bovenplaat, middenklep.binnen, kap.buiten, kap.binnen, scharnier, binnenscharnier (N50)", () => {
    const ids = berekenTemplate(ontwerp()).bekleding.map((v) => v.id);
    expect(ids).toEqual(["doos.buiten", "doos.binnen", "bovenplaat", "middenklep.binnen", "kap.buiten", "kap.binnen", "scharnier", "binnenscharnier"]);
  });

  it("trekker (lintje) aan de voorrand van de klep in de stuklijst", () => {
    expect(berekenTemplate(ontwerp()).band).toContainEqual(expect.objectContaining({ code: "trekker" }));
  });

  it("een bestand van 0.4 (onderbak L × W × Ho = 224 × 114 × 52) opent met doos binnen 220 × 110 × 50", () => {
    const o = nieuwOntwerpVan("d7", "nl") as unknown as { parameters: Record<string, unknown>; bekleding: { vlakken: string }[] };
    const oud = {
      ...o,
      parameters: { L: par(224), W: par(114), Ho: par(52), e: par(70), ru: par(25) },
      bekleding: o.bekleding.map((b) => ({ ...b, vlakken: b.vlakken.replace(/^doos\./, "onderbak.") })),
    };
    const r = leesOntwerp(JSON.stringify(oud));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const p = r.ontwerp.parameters;
    expect([p.Li?.waarde, p.Wi?.waarde, p.Hi?.waarde, p.e?.waarde, p.ru?.waarde]).toEqual([220, 110, 50, 70, 25]);
    expect(p.L).toBeUndefined();
    expect((r.ontwerp.bekleding ?? []).map((b) => b.vlakken)).toContain("doos.buiten");
  });
});
