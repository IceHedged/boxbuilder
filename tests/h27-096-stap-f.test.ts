// H27.31 (bouwplan 0.9, ronde 0.9.5, versie 0.9.6, stap F): wat de matrix van de nieuwe vormen vond: het snijbeeld boven 45
// delen (V613), het vangnet voor het zicht en de pen die opzij gaat (V614), en het snellere meten van het zicht (V617).
import { describe, expect, it } from "vitest";
import { eenKeerOpTafel } from "../src/boxbuilder/kern/instructie/overig";
import { alleBeelden, bc2, bc2b, bc2c, bc31 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { metZichtGeheugen } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { matrix096Vormen } from "./helpers/matrix-096";

const alle = new Map(matrix096Vormen().map((c) => [c.id, c]));
const gerekend = (id: string) => {
  const o = alle.get(id)!.maak();
  return { o, r: berekenTemplate(o) };
};
const modelVan = (id: string) => {
  const { o, r } = gerekend(id);
  return maakBeeldmodel(o, r).model;
};
const aantal = (r: { karton: { aantal: number }[] }) => r.karton.reduce((n, d) => n + d.aantal, 0);

describe("V613: karton snijden, elk deel één keer op de tafel bij meer dan 45 delen", () => {
  it("een doos met 8 lades boven elkaar (45 tot 60 delen) wel; het Ladekastje met 2 lades en de lege doos niet", () => {
    const { o, r } = gerekend("modulair-vormdoos-013@standaard");
    expect(r.modulair!.ladeplanken!.length).toBeGreaterThanOrEqual(4);
    expect(aantal(r)).toBeGreaterThan(45);
    expect(eenKeerOpTafel({ o, r })).toBe(true);
    for (const id of ["ladekastje", "leeg"] as const) {
      const oud = voorbeeld(id);
      expect(eenKeerOpTafel({ o: oud, r: berekenTemplate(oud) }), id).toBe(false);
    }
  });
});

describe("V617, SD13: BC2, BC2b en BC2c in het geheugen van het zicht geven dezelfde uitkomst", () => {
  it.each(["leeg", "sieradendoos"] as const)("%s", (id) => {
    const o = voorbeeld(id);
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    // (met een grens van 90 % staan er veel beelden in de lijsten: de getallen zelf vergelijken)
    const meet = () => [bc2(model, 0.9), bc2b(model, 0.9), bc2c(model, 0.9), bc31(model)];
    const los = meet();
    expect(los[1]!.length).toBeGreaterThan(0);
    expect(metZichtGeheugen(meet)).toEqual(los);
  });
});

describe("V614: het vangnet voor het zicht (KH4, KH5, MR20, BC31)", () => {
  // (het model één keer; de controles in een eigen test, elke test onder 1 s)
  let model: Beeldmodel;
  let toren: Beeldmodel;
  it("de modellen: een doos met 8 lades en een toren met pennen", () => {
    model = modelVan("modulair-vormdoos-013@standaard");
    expect(model.stappen.length).toBeGreaterThan(0);
  });
  it("… de toren", () => {
    toren = modelVan("modulair-vorm-008@groot");
    expect(toren.stappen.length).toBeGreaterThan(0);
  });
  it("steunen in een doos met 8 lades: elk beeld van een samenvoeging haalt 60 %, ook als de geest afdekt", () => {
    const samen = { ...model, stappen: model.stappen.filter((s) => s.id.startsWith("samen.steunenPlaatsen")) };
    expect(samen.stappen.length).toBeGreaterThan(0);
    expect(bc2b(samen)).toEqual([]);
  });
  it("… en in het hele model: BC2, BC2c, en elk plat vel op de tafel (BC31)", () => {
    expect(bc2(model)).toEqual([]);
    expect(bc2c(model)).toEqual([]);
    expect(bc31(model)).toEqual([]);
  });

  it("H17.5: past een laag van een toren niet meer langs de pen, dan zegt de zin dat de pen opzij gaat, en staat hij opzij", () => {
    const b = alleBeelden(toren).filter((x) => /^beeld\.laagIn(Hoog)?Pen$/.test(x.zin.sleutel));
    expect(b).toHaveLength(2);
    const pen = (x: (typeof b)[number]) => x.delen.find((d) => /^pen\d+$/.test(d.blok.id))!.blok;
    const later = alleBeelden(toren).find((x) => x !== b[0] && x.delen.some((d) => d.blok.id === pen(b[0]!).id))!;
    expect(pen(b[0]!)).not.toEqual(pen(later));
  });
});

describe("V620 (V614, BC2c, KH4): een toren met dak van 73 × 73, helft B buiten bekleden", () => {
  // (het model één keer; elke test onder 1 s)
  let model: Beeldmodel;
  const beelden = () => model.stappen.find((s) => s.id.startsWith("helftB.buiten"))!.beelden;
  it("het model", () => {
    model = modelVan("modulair-vorm-003@klein");
    expect(beelden().length).toBeGreaterThan(0);
  });
  it("BC2c: elk beeld dat zelf geen 60 % haalt, heeft zijn eigen beeld van achter", () => {
    expect(bc2c(model)).toEqual([]);
  });
  it("BR4: het vel P5 ligt onder de driehoek op de tafel, niet bovenop de helft", () => {
    const b = beelden().filter((x) => x.soort === "plaatsen").at(-1)!;
    const vel = b.papier.filter((p) => p.id.startsWith("P5:"));
    expect(vel.length).toBeGreaterThan(0);
    for (const q of vel.flatMap((p) => p.punten)) expect(q[1]).toBeCloseTo(0, 3);
    for (const d of b.delen.filter((x) => x.rol === "actie")) expect(d.blok.min[1], d.blok.id).toBeGreaterThanOrEqual(0);
  });
  it("KH4: de omslagen op DD: het beeld van achter toont de twee die het beeld ervoor niet laat zien, genummerd 1 en 2", () => {
    const i = beelden().findIndex((b) => b.zin.sleutel === "beeld.omslagOp");
    const [voor, achter] = [beelden()[i]!, beelden()[i + 1]!];
    const actie = (b: typeof voor) => b.papier.filter((p) => p.actie);
    expect(actie(voor)).toHaveLength(4);
    expect(achter).toMatchObject({ vanAchter: true, zin: voor.zin, groep: voor.groep });
    expect(actie(achter)).toHaveLength(2);
    // (de kant van de helft: van achter z < 0, van voren z > 0)
    expect(actie(achter).every((p) => p.punten.every((q) => q[2] < 0))).toBe(true);
    expect(achter.vouwen!.map((v) => v.nummer).sort()).toEqual([1, 2]);
    // (de andere twee zijn daar al gevouwen, op dezelfde plaats)
    for (const p of actie(voor)) expect(achter.papier.find((q) => q.id === p.id)?.punten).toEqual(p.punten);
  });
});

describe("RP5, 0.9.6: de export van een doos met meer rompen in de app (het reactieve ontwerp is een proxy)", () => {
  // zoals tests/h27-094-bediening.test.ts: structuredClone kan een proxy niet kopiëren
  const proxy = <T>(x: T): T => (x && typeof x === "object" ? (new Proxy(x as object, { get: (d, k) => proxy((d as Record<string | symbol, unknown>)[k]) }) as T) : x);
  it.each(["toren", "ladetoren", "zwenkdoos"])("%s: de stappen van een proxy zijn gelijk aan die van het ontwerp zelf", (id) => {
    const o = nieuwOntwerpVan("modulair", "nl", id);
    const zelf = handleidingStappen(o, berekenTemplate(o));
    expect(zelf.some((s) => s.romp !== undefined)).toBe(true);
    const p = proxy(o);
    expect(handleidingStappen(p, berekenTemplate(p))).toEqual(zelf);
  });
});
