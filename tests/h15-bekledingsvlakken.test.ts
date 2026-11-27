// H15.1, H15.2: bekledingsvlakken per template, maten per vlak en de koppeling aan 3D-blokzijden (W3).
import { describe, expect, it } from "vitest";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { blokzijden } from "../src/boxbuilder/kern/bekleding/vlakken";
import type { Ontwerp, TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";

const ids = (id: TemplateId, o: Ontwerp = nieuwOntwerpVan(id, "nl")) => alleVlakken(o).map((v) => `${v.id} (${v.groep})`);

describe("H15.2: vlakken per template (standaardmaten)", () => {
  it("kraagdoos", () => {
    expect(ids("kraagdoos")).toEqual(["bak.buiten (buiten)", "deksel.buiten (buiten)", "kraag (binnen)", "bak.binnenbodem (binnen)", "deksel.binnen (binnen)"]);
  });
  it("O1: bak.buiten; bak.binnen; schotten", () => {
    expect(ids("o1")).toEqual(["bak.buiten (buiten)", "bak.binnen (binnen)", "schotten (schotten)"]);
  });
  it("O2: bak.buiten (onder verborgen op K1); bak.binnen; schotten; kast.buiten, kast.binnen", () => {
    expect(ids("o2")).toEqual(["bak.buiten (buiten)", "bak.binnen (binnen)", "schotten (schotten)", "kast.buiten (kast)", "kast.binnen (kast)"]);
    const bak = berekenTemplate(nieuwOntwerpVan("o2", "nl")).bekleding[0]!;
    expect(bak.type).toBe("bak-buiten-zonder-bodem");
    expect(bak.randen.onder).toBe("verborgen");
  });
  it("O3: dekselbak.buiten; romp.buiten, bak.binnen, dekselbak.binnen; lade; kast.buiten (1 vak: geen schotten)", () => {
    expect(ids("o3")).toEqual([
      "dekselbak.buiten (buiten)",
      "romp.buiten (binnen)",
      "bak.binnen (binnen)",
      "dekselbak.binnen (binnen)",
      "lade.buiten (lade)",
      "lade.binnen (lade)",
      "lade.front (lade)",
      "kast.buiten (kast)",
    ]);
  });
  it("O4: romp.buiten met opening; bak.binnen; lade; schotten; kast.buiten, kast.binnen", () => {
    expect(ids("o4")).toEqual([
      "romp.buiten (buiten)",
      "bak.binnen (binnen)",
      "lade.buiten (lade)",
      "lade.binnen (lade)",
      "lade.front (lade)",
      "schotten (schotten)",
      "kast.buiten (kast)",
      "kast.binnen (kast)",
    ]);
    const romp = berekenTemplate(nieuwOntwerpVan("o4", "nl")).bekleding[0]!;
    // BK1: de opening van het ladevak: van de onderrand tot t + Hk
    expect(romp.openingen).toEqual([{ wand: "voor", z0: 0, z1: 47 }]);
  });
  it("O5: romp.buiten, romp.binnen, legplank (6.1, plan 0.6.1); lades samen (G2)", () => {
    expect(ids("o5")).toEqual(["romp.buiten (buiten)", "romp.binnen (binnen)", "legplank (binnen)", "lade.buiten (lade)", "lade.binnen (lade)", "lade.front (lade)"]);
    expect(berekenTemplate(nieuwOntwerpVan("o5", "nl")).bekleding.find((v) => v.id === "lade.front")!.extra!.front!.aantal).toBe(3);
  });
  // plan 0.5, 8.5 (CH4): binnenlinnen op de dunne platen is een eigen vlak
  it("chitsu A, B, C: kast.buiten (kast), binnenlinnen (kast), kast.binnen (binnen)", () => {
    for (const id of ["chitsu"] as const) expect(ids(id)).toEqual(["kast.buiten (kast)", "binnenlinnen (kast)", "kast.binnen (binnen)"]);
  });
  it("vrije delen: vrij.V1 (vrij)", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    o.onderdelen = { V1: { code: "vrij", lengte: 50, breedte: 2, dikte: 30, positie: { x: 0, y: 2, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" } };
    expect(ids("o1", o)).toContain("vrij.V1 (vrij)");
  });
});

describe("H15.1: maten per vlak", () => {
  const maat = (id: TemplateId, vlak: string) => berekenTemplate(nieuwOntwerpVan(id, "nl")).bekleding.find((v) => v.id === vlak)!.maat;
  it("O1: bak.buiten = kartonbuitenmaat 229 × 154 × 37; bak.binnen = binnenmaat 225 × 150 × 35", () => {
    expect(maat("o1", "bak.buiten")).toEqual({ Lo: 229, Wo: 154, Ho: 37 });
    expect(maat("o1", "bak.binnen")).toEqual({ Lo: 225, Wo: 150, Ho: 35 });
  });
  it("O3: dekselbak binnen 216 × 150,5, Hd 95", () => {
    expect(maat("o3", "dekselbak.buiten")).toEqual({ Lo: 216, Wo: 150.5, Ho: 95 });
  });
  it("kraagdoos: bak.buiten = buitenmaat bak 116 × 76 × 68", () => {
    expect(maat("kraagdoos", "bak.buiten")).toEqual({ Lo: 116, Wo: 76, Ho: 68 });
  });
});

describe("H15.1: koppeling aan 3D-blokzijden", () => {
  const TEMPLATES: TemplateId[] = ["kraagdoos", "o1", "o2", "o3", "o4", "o5", "chitsu"];
  it("elk vlak kleurt minstens één blokzijde; elke blokzijde hoort bij hoogstens één vlak", () => {
    for (const id of TEMPLATES) {
      const o = nieuwOntwerpVan(id, "nl");
      const r = berekenTemplate(o);
      const blokken = pasOnderdelenToe(r.blokken, o.onderdelen);
      const gezien = new Map<string, string>();
      for (const v of alleVlakken(o, r)) {
        const zijden = blokzijden(v, blokken);
        expect(zijden.length, `${id} ${v.id}`).toBeGreaterThan(0);
        for (const z of zijden) {
          expect(blokken.some((b) => b.id === z.id), `${id} ${v.id} ${z.id}`).toBe(true);
          for (const zijde of z.zijden) {
            const sleutel = `${z.id}:${zijde}`;
            // CH6 (plan 0.5, 8.5): het binnenpapier ligt óver het binnenlinnen; dat is de enige toegestane laag
            const lagen = [gezien.get(sleutel), v.id].sort().join("+");
            if (lagen !== "binnenlinnen+kast.binnen") expect(gezien.get(sleutel), `${id}: ${sleutel} in ${v.id} en ${gezien.get(sleutel)}`).toBeUndefined();
            gezien.set(sleutel, v.id);
          }
        }
      }
    }
  });

  it("O1 bak.buiten: bodem onder, wanden buiten en de bovenranden; bak.binnen: de binnenkanten", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const r = berekenTemplate(o);
    const z = (vlak: string) => Object.fromEntries(blokzijden(r.bekleding.find((v) => v.id === vlak)!, r.blokken).map((x) => [x.id, [...x.zijden].sort()]));
    const buiten = z("bak.buiten");
    expect(buiten.A).toEqual(["onder"]);
    expect(buiten.B1).toEqual(["achter", "boven", "links", "onder", "rechts"]);
    expect(buiten.C2).toEqual(["boven", "onder", "rechts"]);
    const binnen = z("bak.binnen");
    expect(binnen.A).toEqual(["boven"]);
    expect(binnen.B1).toEqual(["voor"]);
    expect(binnen.C2).toEqual(["links"]);
  });

  it("O2: de onderkant van de bak (op K1) krijgt geen papier", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o2", "nl"));
    const zijden = blokzijden(r.bekleding[0]!, r.blokken);
    expect(zijden.find((x) => x.id === "A")).toBeUndefined();
    expect(zijden.flatMap((x) => x.zijden)).not.toContain("onder");
  });

  it("O3: de voorwand van de dekselbak hoort bij dekselbak.buiten (voor het penseel in W6)", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o3", "nl"));
    const v = r.bekleding.find((x) => x.id === "dekselbak.buiten")!;
    expect(blokzijden(v, r.blokken).find((x) => x.id === "G")!.zijden).toContain("voor");
  });
});
