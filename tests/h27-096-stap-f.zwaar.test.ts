// Het zware deel van h27-096-stap-f.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { alleBeelden, bc2, bc2b, bc2c, bc31 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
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
