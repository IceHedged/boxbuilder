// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C2, pakket T9, eerste helft: de beelden van oude recepten
// bij de modulaire kaarten. Per besluit (V781 … V792) wordt het beeldmodel van een kaart nagerekend.
// De modellen worden één keer gemaakt, buiten de tests (W1).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bc2, bc2b, bc21, bc3, bc40 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { ROMP_SCHARNIER } from "../src/boxbuilder/kern/modulair/ladetoren";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { SIERDOZEN } from "./helpers/sierdozen";

const maak = (o0: Ontwerp) => {
  const o = vulBekleding(o0, berekenTemplate(o0));
  const r = berekenTemplate(o);
  return { r, m: maakBeeldmodel(o, r).model };
};
const SCHRIJF = maak(voorbeeld("schrijfdoos"));
const LUIK = maak(voorbeeld("luikjes"));
const VENSTER = maak(voorbeeld("venster"));
const KAST = maak(voorbeeld("ladekastje"));
const TOREN = maak(voorbeeldRomp("ladetoren"));
const ZWENK = maak(voorbeeldRomp("zwenk"));
const ROMPKLEP = (() => {
  const l = leesOntwerp(readFileSync("tests/fixtures/0.9.6/meldingen-ladetoren-klep-wand.boxbuilder", "utf8"));
  if (!l.ok) throw new Error("het bestand opent niet");
  return maakBeeldmodel(l.ontwerp, berekenTemplate(l.ontwerp)).model;
})();
const KLEP = maak(SIERDOZEN["bak met een gevulde klep"]!());

const alle = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);
const met = (m: Beeldmodel, sleutel: string): Beeld[] => alle(m).filter((b) => b.zin.sleutel === sleutel);
const een = (m: Beeldmodel, sleutel: string): Beeld => {
  const b = met(m, sleutel)[0];
  if (!b) throw new Error(`geen beeld ${sleutel}`);
  return b;
};
const actieDelen = (b: Beeld) => b.delen.filter((d) => d.rol === "actie" && !d.geest).map((d) => d.blok);
const tk = teksten("nl");
const svg = (m: Beeldmodel, b: Beeld): string => {
  const { kader } = m.stappen.flatMap(kadersVanStap).find((x) => x.beeld === b)!;
  return beeldSvg(b, tekenInstelling(m, tk, { x: 0, y: 0, b: kader.b, h: kader.h }));
};

describe("V781: de omtrek om de lijm (O-094-14, G-14, D-5; N39, N40)", () => {
  it("steunen: de contour ligt om de lijmstroken; achter een wand is zij gestreept", () => {
    const a = een(SCHRIJF.m, "beeld.steunenLijmFlappen");
    expect(a.omtrekLijm).toBe(true);
    expect(a.lijm.length).toBe(2);
    expect(svg(SCHRIJF.m, a)).toContain('data-omtrek-lijm="achter"');
    // (samen met V771 van ronde 1 was elke omtrek even gestreept: de strook aan de kant van de lezer is er ook dicht getekend)
    expect(svg(SCHRIJF.m, a)).toMatch(/data-omtrek-lijm="(?!achter)[^"]*"/);
  });
  it("de wrijfpijl ligt boven elke steun, niet ertussen", () => {
    const b = alle(SCHRIJF.m).find((x) => /steunAan/.test(x.zin.sleutel))!;
    const steunen = actieDelen(b);
    expect(steunen.length).toBe(2);
    const zig = b.pijlen.filter((p) => p.soort === "zigzag");
    expect(zig.length).toBe(steunen.length);
    for (const z of steunen) expect(zig.some((p) => ([0, 2] as const).every((i) => (p.van[i] + p.naar[i]) / 2 > z.min[i] - 0.01 && (p.van[i] + p.naar[i]) / 2 < z.max[i] + 0.01))).toBe(true);
  });
  it("het dek: de lijm op de smalle bovenkant staat in een loep", () => {
    const a = alle(LUIK.m).find((b) => /^beeld\.dek.*Lijm/.test(b.zin.sleutel) && b.lijm.length > 0)!;
    expect(a.omtrekLijm).toBe(true);
    expect(a.loep).toBeDefined();
    expect(a.loepAantal).toBe(a.lijm.length);
  });
});

describe("V782: de lijm op de flappen (PH-095-16; SC6 c)", () => {
  it("steunen en schotten: elke flap heeft lijm, en de zin noemt de flappen", () => {
    const [a, b] = [een(SCHRIJF.m, "beeld.steunenLijmFlappen"), een(SCHRIJF.m, "beeld.inzetFlappenLijm")];
    expect(a.papier.filter((p) => p.lijm).length).toBeGreaterThanOrEqual(4);
    expect(b.papier.filter((p) => p.rol === "flap" || p.lijm).every((p) => p.lijm)).toBe(true);
    expect(b.symbolen.some((x) => x.soort === "lijm")).toBe(true);
    expect(bc21(SCHRIJF.m, { stappen: [] })).toEqual([]);
  });
});

describe("V783 en V784: ladeplanken (PH-095-7, O-096-76; LK1)", () => {
  it("eerst de lijm op de zijkanten en de achterkant, dan de plank op de mal", () => {
    for (const { m } of [KAST, TOREN]) {
      const s = m.stappen.find((x) => x.beelden.some((b) => /^beeld\.ladeplank(en)?OpMal/.test(b.zin.sleutel)))!;
      expect(s.beelden[0]!.zin.sleutel).toMatch(/^beeld\.plankLijm/);
      expect(s.beelden[0]!.lijm.length).toBe(3);
      // BC10: elke plank van de groep staat al in het eerste beeld (de andere gestapeld op de tafel)
      expect(s.beelden[0]!.delen.filter((d) => d.blok.code === "LG1").length).toBe(actieDelen(s.beelden[1]!).length);
      expect(s.beelden[1]!.zin.sleutel).toMatch(/OpMal/);
    }
  });
  it("elke plank heeft haar eigen pijl op haar eigen plaats; de bovenplaat haar naam", () => {
    const b = alle(KAST.m).find((x) => /^beeld\.ladeplank(en)?OpMal/.test(x.zin.sleutel))!;
    expect(b.pijlen.length).toBe(actieDelen(b).length);
    expect(bc40(KAST.m)).toEqual([]);
    expect(new Set(b.pijlen.map((p) => p.van.map((x) => x.toFixed(2)).join())).size).toBe(b.pijlen.length);
    const boven = KAST.r.modulair!.ladeplanken!.filter((l) => l.soort === "boven").map((l) => l.blok);
    expect(b.namen!.filter((n) => n.rol === "bovenplaat").flatMap((n) => n.blokken)).toEqual(boven);
  });
  it("meer dan één mal: de zin noemt het aantal planken", () => {
    const zinnen = [KAST, TOREN].flatMap(({ m }) => alle(m)).filter((b) => /^beeld\.ladeplank(en)?(OpMal|Aan)/.test(b.zin.sleutel));
    for (const b of zinnen.filter((x) => x.zin.sleutel.startsWith("beeld.ladeplanken"))) expect(Number(b.zin.waarden!.n)).toBeGreaterThan(1);
    expect(zinnen.length).toBeGreaterThan(0);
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
  it("de rompen liggen op het middendeel, niet ervoor of erdoor", () => {
    const ids = new Set(Object.values(ROMP_SCHARNIER).flatMap((id) => TOREN.r.scharnieren!.find((x) => x.id === id)!.blokken));
    const karton = s.beelden[van + 1]!.delen.map((d) => d.blok).filter((b) => b.materiaal === "karton" && !b.volgt);
    const [romp, midden] = [karton.filter((b) => ids.has(b.id)), karton.filter((b) => !ids.has(b.id))];
    expect(romp.length).toBeGreaterThan(0);
    const top = Math.max(...midden.map((b) => b.max[1]));
    expect(Math.min(...romp.map((b) => b.min[1]))).toBeGreaterThanOrEqual(top - 0.01);
    expect(Math.max(...romp.map((b) => b.max[0]))).toBeLessThanOrEqual(Math.max(...midden.map((b) => b.max[0])) + 1.5);
    expect(bc3({ stappen: [s] } as unknown as Beeldmodel)).toEqual([]);
  });
  it("een klep in een romp klapt mee: niets ligt door een ander deel", () => {
    const st = ROMPKLEP.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.rompenDicht"))!;
    expect(actieDelen(st.beelden.find((b) => b.zin.sleutel === "beeld.rompenDicht")!).map((b) => b.id)).toContain("KL1a");
    expect(bc3({ stappen: [st] } as unknown as Beeldmodel)).toEqual([]);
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

describe("V789 en V790: het vel op de plaat en de hoekvouw (O-3, O-4)", () => {
  it("het hele vel is actiedeel: ook de flappen; het vel heeft een contour", () => {
    for (const b of met(VENSTER.m, "beeld.velOpPlaat")) {
      const vel = b.papier.filter((p) => p.id.startsWith(`${b.zin.waarden!.code}:`) && !p.geest);
      expect(vel.length).toBeGreaterThan(0);
      expect(vel.every((p) => p.actie)).toBe(true);
    }
    const b = een(VENSTER.m, "beeld.velOpPlaat");
    expect(svg(VENSTER.m, b)).toContain('data-actie="1"');
    expect(bc2(VENSTER.m)).toEqual([]);
  });
  it("de hoekvouw heeft een loep, op een hoek van het actiedeel", () => {
    const beelden = met(VENSTER.m, "beeld.omslagKort");
    expect(beelden.length).toBeGreaterThan(0);
    for (const b of beelden) {
      expect(b.loep).toBeDefined();
      const punten = b.papier.filter((p) => p.actie).flatMap((p) => p.punten);
      expect(Math.min(...punten.map((p) => Math.hypot(...([0, 1, 2] as const).map((i) => p[i] - b.loep!.midden[i]))))).toBeLessThan(15);
    }
  });
});

describe("V791: flappen haaks (O-10; HT8)", () => {
  it("met de inzet staan de flappen in het hoofdbeeld alleen in hun eindstand", () => {
    const beelden = alle(SCHRIJF.m).filter((b) => b.inzet === "vanBoven");
    expect(beelden.length).toBeGreaterThan(0);
    for (const b of beelden) {
      expect(b.papier.some((p) => p.geest)).toBe(false);
      expect(b.papier.some((p) => p.actie)).toBe(true);
      expect(b.vouwen!.length).toBeGreaterThan(0);
    }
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
