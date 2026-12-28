// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C2, pakket T9, eerste helft: de beelden van oude recepten
// bij de modulaire kaarten. Per besluit (V781 … V792) wordt het beeldmodel van een kaart nagerekend.
// De modellen worden één keer gemaakt, buiten de tests (W1).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bc2b } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { SIERDOZEN } from "./helpers/sierdozen";

const maak = (o0: Ontwerp) => {
  const o = vulBekleding(o0, berekenTemplate(o0));
  const r = berekenTemplate(o);
  return { r, m: maakBeeldmodel(o, r).model };
};
const LUIK = maak(voorbeeld("luikjes"));
const TOREN = maak(voorbeeldRomp("ladetoren"));
const ZWENK = maak(voorbeeldRomp("zwenk"));
const KLEP = maak(SIERDOZEN["bak met een gevulde klep"]!());

const alle = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);
const met = (m: Beeldmodel, sleutel: string): Beeld[] => alle(m).filter((b) => b.zin.sleutel === sleutel);
const een = (m: Beeldmodel, sleutel: string): Beeld => {
  const b = met(m, sleutel)[0];
  if (!b) throw new Error(`geen beeld ${sleutel}`);
  return b;
};
const actieDelen = (b: Beeld) => b.delen.filter((d) => d.rol === "actie" && !d.geest).map((d) => d.blok);

describe("V781: de omtrek om de lijm (O-094-14, G-14, D-5; N39, N40)", () => {
  it("het dek: de lijm op de smalle bovenkant staat in een loep", () => {
    const a = alle(LUIK.m).find((b) => /^beeld\.dek.*Lijm/.test(b.zin.sleutel) && b.lijm.length > 0)!;
    expect(a.omtrekLijm).toBe(true);
    expect(a.loep).toBeDefined();
    expect(a.loepAantal).toBe(a.lijm.length);
  });
});

describe("V785: de scharniersteun aandrukken (O-096-73)", () => {
  it("alleen de scharniersteun is actiedeel, niet de klep", () => {
    const b = een(LUIK.m, "beeld.klepAan");
    expect([...new Set(actieDelen(b).map((z) => z.code))]).toEqual([b.zin.waarden!.code]);
  });
});

describe("V786: de rompen dicht bij het vel op NC (O-096-80; N52 a, LO1)", () => {
  const s = TOREN.m.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.rompenDicht"))!;
  const [van, tot] = ["beeld.rompenDicht", "beeld.rompenOpen"].map((k) => s.beelden.findIndex((b) => b.zin.sleutel === k)) as [number, number];
  it("dicht, dan het vel op NC, dan weer open; de letters lopen door", () => {
    expect(van).toBeGreaterThan(0);
    expect(s.beelden.slice(van + 1, tot).some((b) => b.zin.sleutel === "beeld.velOpPlaat" && b.zin.waarden!.plaat === "NC")).toBe(true);
    expect(s.beelden.map((b) => b.letter)).toEqual(s.beelden.map((_, i) => String.fromCharCode(97 + i)));
  });
});

describe("V787: de armen tegen hun wand (O-096-81; ZN3)", () => {
  it("de arm raakt de wand van de zin; alleen de splitpen beweegt", () => {
    for (const k of ["beeld.zwenkPenDoos", "beeld.zwenkPenDoosAchter"]) {
      const b = een(ZWENK.m, k);
      const armen = actieDelen(b).filter((z) => z.groep === "arm");
      expect(armen.length).toBeGreaterThan(0);
      const wand = b.delen.map((d) => d.blok).filter((z) => z.materiaal === "karton" && z.groep !== "arm");
      const [lo, hi] = [Math.min(...wand.map((z) => z.min[2])), Math.max(...wand.map((z) => z.max[2]))];
      expect(armen.some((z) => Math.min(Math.abs(z.min[2] - hi), Math.abs(z.max[2] - lo)) < 1.5)).toBe(true);
      expect(b.beweging!.actie.some((id) => armen.some((z) => z.id === id))).toBe(false);
    }
  });
});

describe("V788: het vel om een arm (O-096-83 (1))", () => {
  it("elke lange zijde haar eigen beeld, met één vouw (één boogpijl, VT1)", () => {
    const s = ZWENK.m.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.omslagLangEen"))!;
    const k = s.beelden.map((b) => b.zin.sleutel);
    const i = k.indexOf("beeld.omslagLangEen");
    expect(k.slice(i, i + 3)).toEqual(["beeld.omslagLangEen", "beeld.omslagLangAnder", "beeld.omslagKort"]);
    for (const b of s.beelden.slice(i, i + 2)) expect(b.vouwen!.length).toBe(1);
    // het knippen en elke vouw: het vel ligt onder de arm, zoals in "Leg ZA plat op het vel"; de vouw is te zien als de geest afdekt
    for (const b of s.beelden.slice(k.indexOf("beeld.plaatOpVel") + 1)) {
      const arm = b.delen.map((d) => d.blok).filter((z) => z.groep === "arm");
      expect(Math.min(...b.papier.flatMap((p) => p.punten.map((q) => q[1])))).toBeLessThanOrEqual(Math.min(...arm.map((z) => z.min[1])) + 0.01);
    }
    expect(bc2b({ stappen: [s] } as unknown as Beeldmodel)).toEqual([]);
  });
});

describe("V792: de vulling op de klep (O-096-83 (2); SI1, KP3)", () => {
  it("de plaat ligt alleen op de tafel: de steun zit nog niet vast", () => {
    const s = KLEP.m.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.vullingLeggen"))!;
    const linnen = KLEP.m.stappen.find((x) => x.id === "klep.binnenlinnen:klep.linnen")!;
    expect(s.nummer).toBeLessThan(linnen.nummer);
    const steun = KLEP.r.modulair!.kleppen![0]!.exemplaren[0]!.scharniersteun;
    for (const b of s.beelden) {
      expect(b.delen.some((d) => d.blok.id === steun)).toBe(false);
      const plaat = b.delen.find((d) => d.blok.code === b.zin.waarden?.code || d.rol === "gastheer")!.blok;
      const alleY = b.delen.filter((d) => d.blok.materiaal === "karton").map((d): Vec3 => d.blok.min);
      expect(plaat.min[1]).toBe(Math.min(...alleY.map((p) => p[1])));
    }
  });
});
