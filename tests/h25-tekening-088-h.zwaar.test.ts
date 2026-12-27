// Bouwplan 0.8.8, stap H: de tekening, deel 2 (HS23, HS24, HS26, HS27, HS28; LG-1) op de voorbeelden: een beeldmodel
// per ontwerp (> 1 s; daarom zwaar: `npm run test:zwaar:boxbuilder`). De lichte test: `h25-tekening-088-h.test.ts`.
import { describe, expect, it } from "vitest";
import { bc37, bc40 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { VOORBEELDEN, voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { bc39 } from "../src/boxbuilder/teken/labelcontrole";
import { modulaireVoorbeelden } from "./helpers/composities";

type Naam = Parameters<typeof voorbeeld>[0];
const modellen = new Map<string, Beeldmodel>();
const model = (naam: Naam): Beeldmodel => {
  let m = modellen.get(naam);
  if (!m) {
    const o = voorbeeld(naam);
    m = maakBeeldmodel(o, berekenTemplate(o), { camera: true }).model;
    modellen.set(naam, m);
  }
  return m;
};
const vanCompositie = (id: string): Beeldmodel => {
  let m = modellen.get(id);
  if (!m) {
    const o = modulaireVoorbeelden().find((c) => c.id === id)!.maak();
    m = maakBeeldmodel(o, berekenTemplate(o), { camera: true }).model;
    modellen.set(id, m);
  }
  return m;
};
const beeldVan = (m: Beeldmodel, id: string): Beeld => m.stappen.flatMap((s) => s.beelden).find((b) => b.id === id)!;
const beeld = (naam: Naam, id: string): Beeld => beeldVan(model(naam), id);
const codes = (b: Beeld) => b.delen.map((d) => d.blok.code);

describe("BC37, BC39, BC40: 0 op de voorbeelden", () => {
  const tk = teksten("nl");
  for (const naam of Object.keys(VOORBEELDEN) as Naam[]) {
    it(naam, () => {
      const m = model(naam);
      expect(bc37(m), "BC37").toEqual([]);
      expect(bc39(m, tk), "BC39").toEqual([]);
      expect(bc40(m), "BC40").toEqual([]);
    }, 60000);
  }
});

describe("HS28: de volgorde van twee vouwen over elkaar (twee openingen, 3e)", () => {
  // V793 (0.9.7, stap C2; O-095-22): de strook vouwt nu wand voor wand. De overlap en de laatste wand stonden als 1 en 2 in één
  // beeld (3e); nu is de volgorde die van de beelden, en houden alleen de omslagen die in één beeld over elkaar gaan hun nummers
  it("de overlap (onder) komt in een eerder beeld dan de laatste wand (erover); de omslagen over elkaar zijn doorgenummerd", () => {
    const bs = vanCompositie("modulair-twee-openingen@standaard").stappen.find((s) => s.nummer === 3)!.beelden;
    const k = bs.map((b) => b.zin.sleutel);
    expect(k.filter((x) => x === "beeld.overlap")).toHaveLength(1);
    expect(k.indexOf("beeld.overlap")).toBeLessThan(k.lastIndexOf("beeld.strookWand"));
    // (VT1: geen nummer op een boogpijl; het staat op het vouwsymbool)
    expect(bs.flatMap((b) => b.pijlen).filter((p) => p.nummer !== undefined)).toEqual([]);
    const reeksen = bs.map((b) => (b.vouwen ?? []).map((v) => v.nummer).filter((n) => n !== undefined).sort((a, c) => a - c)).filter((n) => n.length);
    expect(reeksen).toEqual([[1, 2, 3, 4, 5, 6, 7]]);
  }, 60000);
});

describe("HS24: de loep op een deel van een vlak", () => {
  it("de lijmlippen van de inzet: loep 3:1 op één lip, \"× 4\" (Magneetdoos met inzet, 6f)", () => {
    const b = beeld("magneetInzet", "6f");
    expect(b.loepMin).toBe(3);
    expect(b.loepAantal).toBe(4);
    expect(b.loep?.vergroting).toBeGreaterThanOrEqual(3);
  }, 60000);
  it("de smalle lijmstrook onder het dek: loep op 10 mm strook, \"× 2\" (twee openingen, 16a; V231)", () => {
    const b = beeldVan(vanCompositie("modulair-twee-openingen@standaard"), "16a");
    expect(b.loepAantal).toBe(2);
    expect(b.loep).toBeDefined();
  }, 60000);
  it("een stip in de loep is ten minste 2 mm op papier", () => {
    for (const naam of ["magneetInzet", "magneetLade", "sieradendoosVanger", "theedoosMagneet", "luikjesMagneet"] as Naam[]) {
      for (const b of model(naam).stappen.flatMap((s) => s.beelden)) {
        if (!b.loep) continue;
        for (const d of b.delen) {
          if (d.blok.code !== "stip" || d.geest) continue;
          const m = [0, 1, 2].map((k) => (d.blok.min[k]! + d.blok.max[k]!) / 2);
          const ver = Math.hypot(m[0]! - b.loep.midden[0], m[1]! - b.loep.midden[1], m[2]! - b.loep.midden[2]);
          if (ver * (b.schaal ?? 1) * b.loep.vergroting > 15) continue; // niet in de loep
          const groot = Math.max(...[0, 1, 2].map((k) => d.blok.max[k]! - d.blok.min[k]!));
          expect(groot * (b.schaal ?? 1) * b.loep.vergroting, `${naam} ${b.id}`).toBeGreaterThanOrEqual(2 - 1e-9);
        }
      }
    }
  }, 120000);
});

describe("HS27a, LG-1: het beeld toont de staat van het werk (Sieradendoos met ladevanger)", () => {
  it("de ingesneden inkepingen zijn te zien tot de magneet erin ligt (2c, 2d, 2e)", () => {
    for (const id of ["2c", "2d", "2e"]) expect(codes(beeld("sieradendoosVanger", id)), id).toContain("inkeping");
  }, 60000);
  it("de proef met de lade: de magneten zijn te zien (2g)", () => {
    const b = beeld("sieradendoosVanger", "2g");
    expect(b.delen.filter((d) => d.blok.code === "magneet" || d.blok.id.includes("magneet")).length).toBeGreaterThanOrEqual(2);
  }, 60000);
});
