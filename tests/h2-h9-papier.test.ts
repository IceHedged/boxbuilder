// H2 keuzelogica, H5 indeling, H9.3 status per papiersoort. Testtabel uit het bouwplan (M5).
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import type { Bekledingslaag, Papiersoort, Vel } from "../src/boxbuilder/kern/ontwerp";
import { berekenPapier, berekenPapiersoort, lagenVan, type LaagId, type PapierResultaat } from "../src/boxbuilder/kern/papier";
import { voorbeeldOntwerp } from "./voorbeeld";

const maten = berekenMaten(voorbeeldOntwerp());

function soort(vellen: Vel[]): Papiersoort {
  return { id: "p1", naam: "Sierpapier", kleur: "#7fb3d5", vellen };
}

function reken(
  vellen: Vel[],
  lagen: LaagId[],
  instelling: Partial<Bekledingslaag> = {},
): PapierResultaat {
  return berekenPapiersoort(
    soort(vellen),
    lagen.map((laag) => ({ laag, instelling: { papier: "p1", vlakken: laag, methode: "automatisch", ...instelling } })),
    maten,
  );
}

function controleerIndeling(r: PapierResultaat) {
  for (const v of r.vellen) {
    for (const p of v.plaatsingen) {
      expect(p.x + p.b).toBeLessThanOrEqual(v.vel.breedte + 1e-9);
      expect(p.y + p.h).toBeLessThanOrEqual(v.vel.hoogte + 1e-9);
    }
  }
}

// Testtabel: vellen → verwachte status, methode en reden.
const tabel: {
  naam: string;
  vellen: Vel[];
  lagen: LaagId[];
  instelling?: Partial<Bekledingslaag>;
  status: PapierResultaat["status"];
  methode?: string;
  verlaagd?: boolean;
  reden?: Record<string, unknown>;
}[] = [
  {
    // Bouwplan M5: vel 385 × 245, o = 15 → kruis bak past niet (246 > 245); kruis met lagere o → krap.
    naam: "385 × 245: kruis past niet (246 > 245), kruis verlaagd → krap",
    vellen: [{ breedte: 385, hoogte: 245, aantal: 1 }],
    lagen: ["buiten-bak"],
    status: "krap",
    methode: "kruis",
    verlaagd: true,
    reden: { code: "te-groot", laag: "buiten-bak", methode: "kruis", deel: "kruis", nodig: 246, beschikbaar: 245 },
  },
  {
    naam: "400 × 300: kruis met standaard o en f → past",
    vellen: [{ breedte: 400, hoogte: 300, aantal: 1 }],
    lagen: ["buiten-bak"],
    status: "past",
    methode: "kruis",
    verlaagd: false,
  },
  {
    naam: "300 × 100, 3 vellen: kruis past niet, band + 2 stroken past",
    vellen: [{ breedte: 300, hoogte: 100, aantal: 3 }],
    lagen: ["buiten-bak"],
    status: "past",
    methode: "band",
    verlaagd: false,
  },
  {
    naam: "300 × 100, 1 vel: niets past → past niet",
    vellen: [{ breedte: 300, hoogte: 100, aantal: 1 }],
    lagen: ["buiten-bak"],
    status: "past-niet",
  },
  {
    // H5, A11: looprichting langs de breedte; kruis moet dan gedraaid (246 × 286) en past niet.
    naam: "290 × 250, looprichting langs de breedte: kruis past niet gedraaid, band wel",
    vellen: [{ breedte: 290, hoogte: 250, aantal: 1, looprichting: "breedte" }],
    lagen: ["buiten-bak"],
    status: "past",
    methode: "band",
  },
  {
    naam: "290 × 250, looprichting langs de hoogte: kruis past",
    vellen: [{ breedte: 290, hoogte: 250, aantal: 1, looprichting: "hoogte" }],
    lagen: ["buiten-bak"],
    status: "past",
    methode: "kruis",
  },
  {
    naam: "287 × 247: kruis past met 1 mm speling → krap",
    vellen: [{ breedte: 287, hoogte: 247, aantal: 1 }],
    lagen: ["buiten-bak"],
    status: "krap",
    methode: "kruis",
    verlaagd: false,
    reden: { code: "speling-krap", speling: 1 },
  },
  {
    naam: "methode band vastgezet: geen kruis, ook als het past",
    vellen: [{ breedte: 400, hoogte: 300, aantal: 1 }],
    lagen: ["buiten-bak"],
    instelling: { methode: "band" },
    status: "past",
    methode: "band",
  },
  {
    naam: "kraag, binnenbodem en binnen deksel op één vel 300 × 300",
    vellen: [{ breedte: 300, hoogte: 300, aantal: 1 }],
    lagen: ["kraag", "binnenbodem", "binnen-deksel"],
    status: "past",
    methode: "rechthoek",
  },
];

describe("H9.3 status per papiersoort (testtabel)", () => {
  for (const rij of tabel) {
    it(rij.naam, () => {
      const r = reken(rij.vellen, rij.lagen, rij.instelling);
      expect(r.status).toBe(rij.status);
      if (rij.methode) expect(r.keuzes[0]?.optie.methode).toBe(rij.methode);
      if (rij.verlaagd !== undefined) expect(r.keuzes[0]?.optie.verlaagd).toBe(rij.verlaagd);
      if (rij.reden) expect(r.redenen).toContainEqual(rij.reden);
      controleerIndeling(r);
    });
  }

  it("verlaagd: o en f naar het minimum (8 en 3), met reden", () => {
    const r = reken([{ breedte: 385, hoogte: 245, aantal: 1 }], ["buiten-bak"]);
    expect(r.keuzes[0]!.optie).toMatchObject({ o: 8, f: 3 });
    expect(r.redenen).toContainEqual({ code: "verlaagd", laag: "buiten-bak", methode: "kruis", o: 8, f: 3 });
    expect(r.speling).toBe(13); // 245 − 232
  });

  it("past niet: reden en alternatieven (andere methode, papiersoort, kleinste vel)", () => {
    const r = reken([{ breedte: 300, hoogte: 100, aantal: 1 }], ["buiten-bak"]);
    expect(r.redenen[0]).toMatchObject({ code: "te-groot", laag: "buiten-bak" });
    expect(r.alternatieven).toContainEqual({ code: "andere-methode", laag: "buiten-bak" });
    expect(r.alternatieven).toContainEqual({ code: "andere-papiersoort", laag: "buiten-bak" });
    expect(r.alternatieven).toContainEqual({ code: "kleinste-vel", laag: "buiten-bak", breedte: 286, hoogte: 246 });
  });

  it("deksel: o = de helft van de binnenhoogte, ook als o hoger is ingesteld (H4)", () => {
    const o = voorbeeldOntwerp();
    o.instellingen.o = 20;
    const r = berekenPapiersoort(
      soort([{ breedte: 400, hoogte: 300, aantal: 1 }]),
      [{ laag: "buiten-deksel", instelling: { papier: "p1", vlakken: "buiten-deksel", methode: "automatisch" } }],
      berekenMaten(o),
    );
    expect(r.keuzes[0]!.optie.o).toBe(8);
  });
});

describe("H5, A8 alles samen past niet: eerst grootste winst, met melding", () => {
  it("bak en deksel op één vel 370 × 300 (gedraaid naast elkaar: 246 + 2 + 132,5 > 370)", () => {
    const r = reken([{ breedte: 370, hoogte: 300, aantal: 1 }], ["buiten-bak", "buiten-deksel"]);
    expect(r.redenen.some((x) => x.code === "laag-aangepast")).toBe(true);
    expect(r.status).not.toBe("geen-maat");
    controleerIndeling(r);
    const eerste = r.redenen.find((x) => x.code === "laag-aangepast");
    // Bak heeft de grootste winst (kruis 286 × 246 → kruis 272 × 232).
    expect(eerste).toMatchObject({ laag: "buiten-bak", van: "kruis", naar: "kruis", verlaagd: true });
  });

  it("400 × 300: beide kruisen passen gedraaid naast elkaar", () => {
    const r = reken([{ breedte: 400, hoogte: 300, aantal: 1 }], ["buiten-bak", "buiten-deksel"]);
    expect(r.status).toBe("past");
    expect(r.vellen[0]!.plaatsingen.map((p) => [p.id, p.x, p.gedraaid])).toEqual([
      ["buiten-bak:kruis", 0, true],
      // H6, R6: de rechte armeinden liggen tegen elkaar: x 246 is één snee (zonder tussenruimte)
      ["buiten-deksel:kruis", 246, true],
    ]);
  });

  it("met twee vellen past alles zonder aanpassing", () => {
    const r = reken([{ breedte: 370, hoogte: 300, aantal: 2 }], ["buiten-bak", "buiten-deksel"]);
    expect(r.status).toBe("past");
    expect(r.redenen.some((x) => x.code === "laag-aangepast")).toBe(false);
    expect(r.vellen).toHaveLength(2);
  });
});

describe("H9.3 zonder velmaat", () => {
  it("kleinste vel per deel, op hele millimeters; kruis met standaard o en f", () => {
    const r = reken([], ["buiten-bak", "buiten-deksel"]);
    expect(r.status).toBe("geen-maat");
    expect(r.keuzes.map((k) => [k.laag, k.optie.methode, k.optie.verlaagd])).toEqual([
      ["buiten-bak", "kruis", false],
      ["buiten-deksel", "kruis", false],
    ]);
    expect(r.kleinsteVellen.map((k) => [k.deel.id, k.breedte, k.hoogte])).toEqual([
      ["buiten-bak:kruis", 286, 246],
      ["buiten-deksel:kruis", 173, 133], // 172,5 × 132,5 → hele mm
    ]);
    expect(r.minimaleVelmaat).toEqual({ breedte: 286, hoogte: 246 });
  });
});

describe("H9 bekledingslagen in het ontwerp", () => {
  it("vlakken: laagnamen en de korte namen uit het voorbeeld H9.4", () => {
    expect(lagenVan("buiten-bak")).toEqual(["buiten-bak"]);
    expect(lagenVan("buitenkant")).toEqual(["buiten-bak", "buiten-deksel"]);
    expect(lagenVan("binnenkant")).toEqual(["kraag", "binnenbodem", "binnen-deksel"]);
    expect(lagenVan("onbekend")).toEqual([]);
  });

  it("nieuw ontwerp: sierpapier buiten, binnenpapier binnen, beide zonder maat", () => {
    const o = voorbeeldOntwerp();
    o.papiersoorten = [soort([]), { id: "p2", naam: "Binnen", kleur: "#eee", vellen: [] }];
    o.bekleding = [
      { papier: "p1", vlakken: "buitenkant", methode: "automatisch" },
      { papier: "p2", vlakken: "binnenkant", methode: "automatisch" },
    ];
    const r = berekenPapier(o, berekenMaten(o));
    expect(r.map((x) => [x.papier.id, x.status, x.keuzes.map((k) => k.laag)])).toEqual([
      ["p1", "geen-maat", ["buiten-bak", "buiten-deksel"]],
      ["p2", "geen-maat", ["kraag", "binnenbodem", "binnen-deksel"]],
    ]);
  });
});
