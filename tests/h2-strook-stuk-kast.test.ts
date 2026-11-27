// H2 (vanaf 0.2): strook rondom, stuk per stuk, kastbekleding (H2.1) en keuzelogica stap 5.
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { berekenPapiersoort, optiesVoorLaag } from "../src/boxbuilder/kern/papier";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { tekenUitslag } from "../src/boxbuilder/teken/uitslag";
import {
  bouwKastbekleding,
  bouwStrook,
  bouwStukPerStuk,
  flappenPerNaad,
  NADEN,
} from "../src/boxbuilder/kern/uitslag";
import { voorbeeldOntwerp } from "./voorbeeld";

const m = { Ho: 68, t: 2, o: 15, f: 12 };

describe("H2 strook rondom", () => {
  const [strook, bodem] = bouwStrook("buiten-bak", 116, 76, m);

  it("bak 116 × 76 × 68, o = 15 → strook 391 × 100 (D3)", () => {
    expect([strook!.breedte, strook!.hoogte]).toEqual([391, 100]);
  });

  it("losse bodem 1 mm kleiner rondom: 114 × 74", () => {
    expect([bodem!.breedte, bodem!.hoogte]).toEqual([114, 74]);
  });

  it("begint 5 mm om een achterhoek; einde na drogen op dezelfde hoekrib (x 389)", () => {
    expect(strook!.naDrogenSnijden).toEqual([{ van: { x: 389, y: 0 }, naar: { x: 389, y: 100 } }]);
    // vier hoekribben als vouwlijn: 5, 121, 197, 313
    const ribben = strook!.vouwlijnen.filter((l) => l.van.x === l.naar.x).map((l) => l.van.x);
    expect(ribben).toEqual([5, 121, 197, 313]);
  });

  it("H3: één verticale naad, met precies één flap (de overlap)", () => {
    const telling = flappenPerNaad([strook!]);
    expect(telling["achter-links"]).toBe(1);
    expect(NADEN.filter((n) => telling[n] !== 0)).toEqual(["achter-links"]);
  });

  it("H3: inkepingen bij de hoeken: V boven (punt op de vouwlijn), verstek onder (punt t onder de rib)", () => {
    expect(strook!.contour).toContainEqual({ x: 121, y: 17 });
    expect(strook!.contour).toContainEqual({ x: 121, y: 87 });
    expect(strook!.contour).toContainEqual({ x: 121 + 13, y: 100 });
  });
});

describe("H2 stuk per stuk", () => {
  const delen = bouwStukPerStuk("buiten-bak", 116, 76, m);

  it("elk vlak los: 2 lange wanden, 2 korte wanden, bodem 1 mm kleiner", () => {
    expect(delen.map((d) => d.naam)).toEqual(["wandB", "wandB", "wandC", "wandC", "bodem"]);
    expect([delen[4]!.breedte, delen[4]!.hoogte]).toEqual([114, 74]);
  });

  it("A13: elke verticale naad één flap, bij de lange wanden", () => {
    const telling = flappenPerNaad(delen);
    for (const naad of NADEN) expect(telling[naad], naad).toBe(1);
    expect(delen[2]!.flappen).toEqual([]);
    expect(delen[0]!.breedte).toBe(116 + 2 * 12);
    expect(delen[2]!.breedte).toBe(76);
  });
});

describe("H2.1 kastbekleding", () => {
  it("chitsu A: rij P1 – S1 – P2 – S2 – P3, spleet 3, omslag 15 → 536 × 242", () => {
    const u = bouwKastbekleding("buiten-bak", [150, 20, 150, 22, 152], 212, 3);
    expect([u.breedte, u.hoogte]).toEqual([536, 242]);
    expect(u.hulpvouwen).toHaveLength(8);
  });

  it("O2: linnen = kastplaten + spleten + 2 × 15 (zoals de stuklijst)", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o2", "nl"));
    const u = bouwKastbekleding("buiten-bak", [102, 26.5, 102], 145.5, 3);
    expect(r.linnen![0]).toMatchObject({ lengte: u.hoogte, breedte: u.breedte });
  });
});

describe("H2 keuzelogica stap 5 (0.2)", () => {
  const maten = berekenMaten(voorbeeldOntwerp());
  const laag = (methode: "automatisch" | "strook" | "stuk" = "automatisch") => [
    { laag: "buiten-bak" as const, instelling: { papier: "p1", vlakken: "buiten-bak", methode } },
  ];

  it("volgorde: kruis, band, strook, stuk (eerst standaard, dan verlaagd)", () => {
    const opties = optiesVoorLaag("buiten-bak", maten, { methode: "automatisch" });
    expect(opties.map((o) => `${o.methode}${o.verlaagd ? "-" : ""}`)).toEqual(["kruis", "kruis-", "band", "band-", "strook", "strook-", "stuk", "stuk-"]);
  });

  it("een vel waarop kruis en band niet passen → strook rondom", () => {
    const r = berekenPapiersoort(
      { id: "p1", naam: "Papier", kleur: "#fff", vellen: [{ breedte: 400, hoogte: 105, aantal: 1 }, { breedte: 120, hoogte: 75, aantal: 1 }] },
      laag(),
      maten,
    );
    expect(r.status).not.toBe("past-niet");
    expect(r.keuzes[0]!.optie.methode).toBe("strook");
    // H2 punt 2: de app meldt waarom het kruis niet past
    expect(r.redenen.some((x) => x.code === "te-groot" && x.methode === "kruis")).toBe(true);
  });

  it("alleen kleine vellen → stuk per stuk, met het aantal naden", () => {
    const r = berekenPapiersoort(
      { id: "p1", naam: "Papier", kleur: "#fff", vellen: [{ breedte: 150, hoogte: 110, aantal: 5 }] },
      laag(),
      maten,
    );
    expect(r.keuzes[0]!.optie.methode).toBe("stuk");
    expect(r.redenen).toContainEqual({ code: "stuk-per-stuk", laag: "buiten-bak", naden: 8 });
  });

  it("'past niet' alleen als ook stuk per stuk niet past", () => {
    const r = berekenPapiersoort({ id: "p1", naam: "Papier", kleur: "#fff", vellen: [{ breedte: 100, hoogte: 80, aantal: 9 }] }, laag(), maten);
    expect(r.status).toBe("past-niet");
  });

  it("methode strook gekozen door de gebruiker", () => {
    const opties = optiesVoorLaag("buiten-bak", maten, { methode: "strook" });
    expect(opties.every((o) => o.methode === "strook")).toBe(true);
  });
});

describe("SVG-snapshots strook en stuk", () => {
  it("strook rondom en lange wand", async () => {
    const [strook] = bouwStrook("buiten-bak", 116, 76, m);
    const [wand] = bouwStukPerStuk("buiten-bak", 116, 76, m);
    await expect(tekenUitslag(strook!, "Strook")).toMatchFileSnapshot("__snapshots__/uitslag-strook.svg");
    await expect(tekenUitslag(wand!, "Lange wand")).toMatchFileSnapshot("__snapshots__/uitslag-wandB.svg");
  });
});
