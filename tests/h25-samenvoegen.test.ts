// Plan 0.8, W5 (H25.5, HM1–HM9, 6.3): samenvoegen. Testgevallen 6.3 voor de bakkentoren (HM4a: per laag).
import { plaatCode } from "../src/boxbuilder/kern/instructie/scharnier";
import { describe, expect, it } from "vitest";
import { botsingInBaan } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

describe("6.3, HM4a: bakken verlijmen per laag", () => {
  const o = nieuwOntwerpVan("bakkentoren", "nl");
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  const stap = model.stappen.find((s) => s.id === "samen.bakkenVerlijmen")!;
  it("geen fout; per laag één beeld en één beeld aandrukken", () => {
    expect(fouten).toEqual([]);
    expect(stap.beelden).toHaveLength((r.lagen?.length ?? 0) + 1);
    expect(stap.beelden.at(-1)!.soort).toBe("aandrukken");
  });
  it("elke bak: geen botsing in de baan; eindstand = de hoogte uit r.lagen (y0)", () => {
    const lagen = [...(r.lagen ?? [])].sort((a, b) => a.y0 - b.y0);
    stap.beelden.slice(0, -1).forEach((b, i) => {
      expect(botsingInBaan(b), b.id).toBeUndefined();
      const eind = b.beweging!.eind;
      const actie = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
      expect(Math.min(...actie.map((x) => x.min[1]))).toBeGreaterThanOrEqual(lagen[i]!.y0 - 1e-6);
      expect(eind[1]).toBeGreaterThan(lagen[i]!.y0);
    });
  });
  it("BC10: de bakken die nog komen, staan in het beeld", () => {
    const eerste = stap.beelden[0]!;
    const ids = new Set(eerste.delen.map((d) => d.blok.id));
    for (const l of r.lagen ?? []) expect(ids.has(`L${l.i}A`), `L${l.i}A`).toBe(true);
  });
});

describe("6.3, HM2a, HM6a: geen fout 'geen vrije baan'; elke lade in haar eigen richting", () => {
  it.each(["d2", "d6", "d7", "kraagdoos"] as const)("%s: geen fouten en geen botsing in een baan", (id) => {
    const o = nieuwOntwerpVan(id, "nl");
    const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
    expect(fouten).toEqual([]);
    for (const b of model.stappen.flatMap((s) => s.beelden)) expect(botsingInBaan(b), b.id).toBeUndefined();
  });
  it("D7: de twee kappen schuiven in tegengestelde richting naar het midden", () => {
    const o = nieuwOntwerpVan("d7", "nl");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const stap = model.stappen.find((s) => s.id === "samen.kappenSchuiven")!;
    const r = stap.beelden.filter((b) => b.beweging).map((b) => b.beweging!.richting);
    expect(r).toHaveLength(2);
    expect(r[0]![0] * r[1]![0]).toBeLessThan(0);
  });
  it("kraagdoos: deksel passen zonder lijm: geen aandrukken of drogen", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const stap = model.stappen.find((s) => s.id === "samen.dekselPassen")!;
    expect(stap.beelden.map((b) => b.soort)).not.toContain("aandrukken");
    expect(stap.beelden.at(-1)!.zin.sleutel).toBe("beeld.zitOp");
  });
});

describe("6.3, HM4: bak op de kast, daarna dichtklappen met een tussenbeeld op 90°", () => {
  it.each(["o2", "o3"] as const)("%s: kast plat open; bak erboven, dan erop; twee beelden dichtklappen met een boogpijl", (id) => {
    const o = nieuwOntwerpVan(id, "nl");
    const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
    expect(fouten).toEqual([]);
    const stap = model.stappen.find((s) => s.beelden.filter((b) => b.soort === "dichtklappen").length > 0)!;
    const klap = stap.beelden.filter((b) => b.soort === "dichtklappen");
    expect(klap.map((b) => b.zin.sleutel)).toEqual(["beeld.klapHalf", "beeld.klapDicht"]);
    for (const b of klap) expect(b.pijlen.map((p) => p.soort)).toEqual(["boog"]);
    const plaats = stap.beelden.find((b) => b.soort === "plaatsen")!;
    // richting (0, −1, 0) van begin naar eind
    expect(plaats.beweging!.richting[1]).toBeCloseTo(-1, 6);
  });
});

describe("TS3 (W10, blinde lezer): de strook heet naar de codes op de tekening", () => {
  const blok = (id: string, code: string) => ({ id, code, groep: "helft", materiaal: "karton" as const, min: [0, 0, 0] as [number, number, number], max: [1, 1, 1] as [number, number, number] });
  const blokken = [blok("WB2", "WL"), blok("WA1", "WK"), blok("DZL", "DZ"), blok("DZR", "DZ"), blok("Z1", "Z"), blok("Z2", "Z")];
  it("uniek codepaar: de code; twee gelijke paren (twee deuren): het id", () => {
    const r = { linnenScharnieren: [{ platen: ["WB2", "WA1"] }, { platen: ["DZL", "Z1"] }, { platen: ["DZR", "Z2"] }] as never };
    expect(plaatCode(r, blokken, "WB2")).toBe("WL");
    expect(plaatCode(r, blokken, "WA1")).toBe("WK");
    expect(plaatCode(r, blokken, "DZL")).toBe("DZL");
    expect(plaatCode(r, blokken, "Z2")).toBe("Z2");
  });
});
