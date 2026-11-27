// H16.4, punt 2–4: toewijzen per vlak, sjablonen (één klik) (W6, kern).
import { describe, expect, it } from "vitest";
import { alleVlakken, laagVoor, pasSjabloonToe, sjablonenVoor, wijsToe } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const papierVan = (o: Ontwerp, vlak: string) => o.papiersoorten!.find((p) => p.id === laagVoor(o, vlak)?.papier);
// N34 (plan 0.6.1): de linnen stroken van een kast in sierpapier (kast.scharnieren) blijven linnen; die tellen hier niet
const gebruikt = (o: Ontwerp) => new Set(alleVlakken(o).filter((v) => v.id !== "kast.scharnieren").map((v) => laagVoor(o, v.id)?.papier).filter(Boolean));

describe("H16.4, punt 3: sjablonen", () => {
  it("\"Deksel / bak / binnen\" op O3: deksel buiten = papier 1, bak buiten = papier 2, binnenkant = papier 3", () => {
    const o = pasSjabloonToe(nieuwOntwerpVan("o3", "nl"), "dekselBakBinnen");
    expect(gebruikt(o).size).toBe(3);
    const [p1, p2, p3] = [papierVan(o, "dekselbak.buiten")!, papierVan(o, "romp.buiten")!, papierVan(o, "bak.binnen")!];
    expect(new Set([p1.id, p2.id, p3.id]).size).toBe(3);
    // drie verschillende kleuren, zodat 3D drie kleuren toont
    expect(new Set([p1.kleur, p2.kleur, p3.kleur]).size).toBe(3);
    expect(papierVan(o, "dekselbak.binnen")!.id).toBe(p3.id);
    expect(papierVan(o, "lade.binnen")!.id).toBe(p3.id);
    expect(papierVan(o, "lade.buiten")!.id).toBe(p2.id);
  });

  it("het voorbeeld van de gebruiker op de kraagdoos", () => {
    const o = pasSjabloonToe(nieuwOntwerpVan("kraagdoos", "nl"), "dekselBakBinnen");
    const ids = ["deksel.buiten", "bak.buiten", "deksel.binnen", "kraag", "bak.binnenbodem"].map((v) => papierVan(o, v)!.id);
    expect(ids[0]).not.toBe(ids[1]);
    expect(new Set(ids.slice(2)).size).toBe(1);
    expect(ids[2]).not.toBe(ids[0]);
    expect(ids[2]).not.toBe(ids[1]);
  });

  it("gebruikt de rollen van het vaste palet (H16.6, vanaf 0.5) en vraagt niets", () => {
    const o = { ...nieuwOntwerpVan("o1", "nl"), papiersoorten: [], bekleding: [] };
    const n = pasSjabloonToe(o, "buitenBinnen");
    expect(n.papiersoorten!.map((p) => p.naam)).toEqual(["Sierpapier 1", "Sierpapier 2", "Sierpapier 3", "Binnenpapier", "Linnen"]);
    expect(papierVan(n, "bak.buiten")!.naam).toBe("Sierpapier 1");
    expect(papierVan(n, "schotten")!.naam).toBe("Binnenpapier");
  });

  it("\"Eén papier overal\" en \"Linnen buiten + papier binnen\"", () => {
    expect(gebruikt(pasSjabloonToe(nieuwOntwerpVan("o2", "nl"), "een")).size).toBe(1);
    const c = pasSjabloonToe(nieuwOntwerpVan("chitsu", "nl", "A"), "linnenBinnen");
    expect(papierVan(c, "kast.buiten")!.soort).toBe("linnen");
    expect(papierVan(c, "kast.binnen")!.soort).toBe("papier");
  });

  it("\"Deksel / bak / binnen\" valt weg zonder deksel; \"Linnen buiten\" alleen met een kast", () => {
    const voor = (id: Parameters<typeof nieuwOntwerpVan>[0]) => sjablonenVoor(alleVlakken(nieuwOntwerpVan(id, "nl")));
    expect(voor("o1")).toEqual(["een", "buitenBinnen"]);
    expect(voor("kraagdoos")).toEqual(["een", "buitenBinnen", "dekselBakBinnen"]);
    expect(voor("o3")).toEqual(["een", "buitenBinnen", "dekselBakBinnen", "linnenBinnen"]);
    expect(voor("chitsu")).toEqual(["een", "buitenBinnen", "linnenBinnen"]);
  });
});

describe("H16.4, punt 2 en 4: toewijzen (lijst, meer vlakken, penseel)", () => {
  it("meer vlakken tegelijk één papier; een alias wordt opgesplitst", () => {
    const o = { ...nieuwOntwerpVan("kraagdoos", "nl"), bekleding: [{ papier: "p1", vlakken: "buitenkant", methode: "automatisch" as const }] };
    const n = wijsToe(o, ["deksel.buiten"], "p2");
    expect(laagVoor(n, "deksel.buiten")?.papier).toBe("p2");
    expect(laagVoor(n, "bak.buiten")?.papier).toBe("p1");
    const m = wijsToe(n, ["bak.buiten", "deksel.buiten"], null);
    expect([laagVoor(m, "bak.buiten")?.papier, laagVoor(m, "deksel.buiten")?.papier]).toEqual([null, null]);
  });

  it("de methode blijft bij een ander papier", () => {
    let o = nieuwOntwerpVan("o1", "nl");
    o = { ...o, bekleding: o.bekleding!.map((b) => (b.vlakken === "bak.buiten" ? { ...b, methode: "band" as const } : b)) };
    expect(laagVoor(wijsToe(o, ["bak.buiten"], "p2"), "bak.buiten")?.methode).toBe("band");
  });
});
