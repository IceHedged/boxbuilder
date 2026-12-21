// H29 (bouwplan 0.8.7, stap E, MT28): de uitsnedes van de gevouwen inzet. Elke vorm van K6, open en met lippen (K10),
// de vingeruitsparing, het voorwerp (MD20, IZ5) en de controles van IZ8, met de voorbeelden uit het regeldocument
// (29.3, 29.4, 29.8).
import { describe, expect, it } from "vitest";
import {
  INZET,
  geefVrij,
  inzetKaders,
  inzetMaten,
  inzetUitslag,
  plateauStukken,
  uitsnedeGeometrie,
  uitsnedeMaat,
  uitsnedeVanVoorwerp,
  zelfKruisend,
  type Punt,
  type Uitsnede,
  type Voorwerp,
} from "../src/boxbuilder/kern/bouwstenen/inzet";
import { STANDAARD_VOORWERPEN, leesVoorwerpen, schrijfVoorwerpen } from "../src/boxbuilder/kern/voorwerpen";
import { MODULAIR } from "../src/boxbuilder/kern/modulair/bouw";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { FLESJE_LIPPEN } from "./helpers/inzet-voorbeelden";

const pasToeOk = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const n = pasToe(o, g, pad);
  if ("reden" in n) throw new Error(`geweigerd: ${n.reden}`);
  return n;
};

const leeg = { lengte: 199.6, breedte: 129.6, hoogte: 69.8 };
const magneet = { lengte: 199.6, breedte: 109.6, hoogte: 69.8 };
const FLESJE: Voorwerp = { id: "flesje", naam: "Flesje", vorm: "afgerond", l: 120, b: 40, h: 24 };
const r2 = (x: number) => Math.round(x * 100) / 100;

/** De oppervlakte van een gesloten veelhoek. */
const opp = (p: Punt[]) => Math.abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1], 0)) / 2;
const bbox = (p: Punt[]) => ({ x0: Math.min(...p.map((q) => q[0])), x1: Math.max(...p.map((q) => q[0])), y0: Math.min(...p.map((q) => q[1])), y1: Math.max(...p.map((q) => q[1])) });

/** De Magneetdoos met inzet (29.8): het flesje met lippen, in het midden, met de vingeruitsparing. */
function magneetInzet(extra: Partial<Uitsnede> = {}) {
  const u: Uitsnede = { ...uitsnedeVanVoorwerp(FLESJE, { x: 99, y: 54 }, "lippen"), vinger: true, ...extra };
  const m = inzetMaten(magneet, {}, [u]);
  return { u, m, uitslag: inzetUitslag(m, [u]) };
}

describe("IZ4 (K6): de vormen van een uitsnede", () => {
  const vormen: Uitsnede[] = [
    { vorm: "rechthoek", x: 50, y: 40, l: 60, b: 30, soort: "open" },
    { vorm: "afgerond", x: 50, y: 40, l: 60, b: 30, soort: "open" },
    { vorm: "cirkel", x: 50, y: 40, l: 30, b: 30, soort: "open" },
    { vorm: "ovaal", x: 50, y: 40, l: 60, b: 30, soort: "open" },
    { vorm: "veelhoek", x: 50, y: 40, l: 40, b: 30, soort: "open", punten: [[-20, -15], [20, -15], [0, 15]] },
  ];
  it("elke vorm geeft één gesloten snijlijn zonder kruising, binnen l × b rond het midden", () => {
    for (const u of vormen) {
      const g = uitsnedeGeometrie(u, 34.5);
      expect(zelfKruisend(g.omtrek), u.vorm).toBe(false);
      const k = bbox(g.omtrek);
      expect([r2(k.x0), r2(k.x1), r2(k.y0), r2(k.y1)], u.vorm).toEqual([50 - u.l / 2, 50 + u.l / 2, 40 - u.b / 2, 40 + u.b / 2]);
      expect(g.gaten, u.vorm).toHaveLength(1);
    }
  });
  it("de oppervlakte volgt de vorm: rechthoek 1800, afgerond (straal 5) 1800 − (4 − π)·25, cirkel π·15², ovaal π·30·15", () => {
    const a = vormen.map((u) => opp(uitsnedeGeometrie(u, 34.5).omtrek));
    expect(a[0]).toBeCloseTo(1800, 6);
    expect(a[1]).toBeCloseTo(1800 - (4 - Math.PI) * 25, 0);
    expect(a[2]).toBeCloseTo(Math.PI * 225, -1);
    expect(a[3]).toBeCloseTo(Math.PI * 450, -1);
    expect(a[4]).toBeCloseTo(600, 6);
  });
  it("V146: de afgeronde rechthoek heeft standaard straal 5; de rechthoek scherpe hoeken", () => {
    expect(INZET.straal).toBe(5);
    expect(uitsnedeGeometrie(vormen[0]!, 34.5).omtrek).toHaveLength(4);
  });
  it("draai: een rechthoek van 60 × 30, 90° gedraaid, beslaat 30 × 60", () => {
    const k = bbox(uitsnedeGeometrie({ ...vormen[0]!, draai: 90 }, 34.5).omtrek);
    expect([r2(k.x1 - k.x0), r2(k.y1 - k.y0)]).toEqual([30, 60]);
  });
  it("veelhoek met afgeronde hoeken (straal 3): geen scherpe punt meer, wel binnen de omvattende doos", () => {
    const g = uitsnedeGeometrie({ ...vormen[4]!, straal: 3 }, 34.5);
    expect(g.omtrek.length).toBeGreaterThan(3);
    expect(opp(g.omtrek)).toBeLessThan(600);
    expect(zelfKruisend(g.omtrek)).toBe(false);
  });
  it("BL2, BL5: de veelhoek bewaart haar punten in mm (het SVG-pad: 29.9, vanaf 0.9.1)", () => {
    expect(vormen[4]!.punten).toEqual([[-20, -15], [20, -15], [0, 15]]);
  });
});

describe("IZ5, MD20 (K7): het voorwerp", () => {
  it("flesje 120 × 40 × 24 → uitsnede 122 × 42 (speling 1,0), met een kopie van de maten", () => {
    const u = uitsnedeVanVoorwerp(FLESJE, { x: 99, y: 54 }, "lippen");
    expect([u.l, u.b, u.speling, u.vorm]).toEqual([122, 42, 1, "afgerond"]);
    expect(u.voorwerp).toEqual(FLESJE);
    expect(u.voorwerp).not.toBe(FLESJE);
  });
  it("de uitsnede volgt het voorwerp: het flesje wordt 125 lang → 127", () => {
    const u = uitsnedeVanVoorwerp(FLESJE, { x: 99, y: 54 }, "lippen");
    expect(uitsnedeMaat({ ...u, voorwerp: { ...FLESJE, l: 125 } })).toEqual({ l: 127, b: 42 });
  });
  it("vrijgegeven en op 130 gezet: het flesje wordt 125 lang, de uitsnede blijft 130", () => {
    const u = { ...geefVrij(uitsnedeVanVoorwerp(FLESJE, { x: 99, y: 54 }, "lippen")), l: 130 };
    expect(uitsnedeMaat({ ...u, voorwerp: { ...FLESJE, l: 125 } })).toEqual({ l: 130, b: 42 });
  });
  it("de voorwerpenlijst: standaard het flesje; lezen en schrijven geeft dezelfde lijst", () => {
    expect(STANDAARD_VOORWERPEN.map((v) => [v.naam, v.l, v.b, v.h])).toContainEqual(["Flesje", 120, 40, 24]);
    const lijst = [...STANDAARD_VOORWERPEN, { id: "doosje", naam: "Doosje", vorm: "rechthoek" as const, l: 50, b: 30, h: 20 }];
    expect(leesVoorwerpen(schrijfVoorwerpen(lijst))).toEqual(lijst);
    expect(leesVoorwerpen("onzin")).toEqual(STANDAARD_VOORWERPEN);
    expect(leesVoorwerpen(null)).toEqual(STANDAARD_VOORWERPEN);
  });
});

describe("IZ6 (K10): open of met lippen", () => {
  it("Magneetdoos met inzet, uitsnede 122 × 42: 2 lippen van 122 × 21; ten hoogste 52,5", () => {
    const { m, u } = magneetInzet({ vinger: false });
    expect(m.hoogte).toBe(54.5);
    const g = uitsnedeGeometrie(u, m.hoogte);
    expect(g.lippen.map((l) => [r2(l.breedte), r2(l.lengte)])).toEqual([
      [122, 21],
      [122, 21],
    ]);
    expect(g.lipMax).toBe(52.5);
    // H-snede: een snede in het midden over de lengte en de twee korte zijden; rillijnen langs de lange zijden
    expect(g.ril).toHaveLength(2);
    expect(g.gaten).toHaveLength(0);
  });
  it("de rechte rechthoek met lippen: de H-snede is 3 sneden (2 korte zijden en het midden)", () => {
    const g = uitsnedeGeometrie({ vorm: "rechthoek", x: 99, y: 54, l: 122, b: 42, soort: "lippen" }, 54.5);
    expect(g.snij).toHaveLength(3);
    expect(g.ril.map((r) => r2(Math.hypot(r[1]![0] - r[0]![0], r[1]![1] - r[0]![1])))).toEqual([122, 122]);
  });
  it("cirkel Ø 30 → uitsnede Ø 32 in de Lege basisdoos (34,5): 8 lippen van 16", () => {
    const u = uitsnedeVanVoorwerp({ id: "rond", naam: "Rond", vorm: "cirkel", l: 30, b: 30, h: 10 }, { x: 99, y: 64 }, "lippen");
    expect([u.l, u.b]).toEqual([32, 32]);
    const g = uitsnedeGeometrie(u, 34.5);
    expect(g.lippen).toHaveLength(8);
    expect(g.lippen.every((l) => r2(l.lengte) === 16)).toBe(true);
    expect(g.midden).toBeUndefined();
    // stersnede: acht sneden van het midden naar de rand; een rillijn langs de rand
    expect(g.snij).toHaveLength(8);
    expect(g.ril).toHaveLength(1);
  });
  it("V145: dezelfde cirkel in een plateau van 12 hoog: lip 10, midden open, Ø 12", () => {
    const u = uitsnedeVanVoorwerp({ id: "rond", naam: "Rond", vorm: "cirkel", l: 30, b: 30, h: 10 }, { x: 99, y: 64 }, "lippen");
    const g = uitsnedeGeometrie(u, 12);
    expect(g.lippen.every((l) => r2(l.lengte) === 10)).toBe(true);
    expect(r2(g.midden!)).toBe(12);
    expect(g.gaten).toHaveLength(1);
    const k = bbox(g.gaten[0]!);
    expect(r2(k.x1 - k.x0)).toBe(12);
  });
  it("V145: een H-snede in een laag plateau: de lip wordt ingekort, het midden is open", () => {
    const g = uitsnedeGeometrie({ vorm: "rechthoek", x: 99, y: 54, l: 122, b: 42, soort: "lippen" }, 15);
    expect(g.lippen.map((l) => r2(l.lengte))).toEqual([13, 13]);
    expect(g.gaten).toHaveLength(1);
    const k = bbox(g.gaten[0]!);
    expect([r2(k.x1 - k.x0), r2(k.y1 - k.y0)]).toEqual([122, 16]);
  });
  it("ovaal met lippen: acht lippen (stersnede)", () => {
    const g = uitsnedeGeometrie({ vorm: "ovaal", x: 99, y: 64, l: 60, b: 30, soort: "lippen" }, 34.5);
    expect(g.lippen).toHaveLength(8);
    expect(g.snij).toHaveLength(8);
  });
  it("K10: een veelhoek is alleen open (ook als lippen gevraagd zijn)", () => {
    const g = uitsnedeGeometrie({ vorm: "veelhoek", x: 50, y: 40, l: 40, b: 30, soort: "lippen", punten: [[-20, -15], [20, -15], [0, 15]] }, 34.5);
    expect(g.lippen).toHaveLength(0);
    expect(g.gaten).toHaveLength(1);
  });
});

describe("IZ8: de vingeruitsparing en de controles", () => {
  it("Magneetdoos met inzet: de uitsnede ligt 38 van de rillijn; met de vingeruitsparing rechts: 38 − 7,5 = 30,5 ≥ 6", () => {
    const { uitslag, m, u } = magneetInzet();
    const s = uitslag.uitsnedes[0]!;
    expect([s.links, s.voor]).toEqual([38, 33]);
    const k = bbox(uitsnedeGeometrie(u, m.hoogte).omtrek);
    expect(r2(m.tussenRil.lengte - k.x1)).toBe(30.5);
    expect(inzetKaders(magneet, {}, [u])).toEqual([]);
  });
  it("de vingeruitsparing is een halve cirkel van Ø 15 aan een korte rand; met lippen gaat alleen die halve cirkel eruit", () => {
    expect(INZET.vinger).toBe(15);
    const { u, m } = magneetInzet();
    const g = uitsnedeGeometrie(u, m.hoogte);
    expect(g.gaten).toHaveLength(1);
    const k = bbox(g.gaten[0]!);
    expect([r2(k.x1 - k.x0), r2(k.y1 - k.y0)]).toEqual([7.5, 15]);
    expect(opp(g.gaten[0]!)).toBeCloseTo((Math.PI * 7.5 * 7.5) / 2, 0);
  });
  it("open met de vingeruitsparing: één gat, de omtrek is de uitsnede plus de halve cirkel", () => {
    const g = uitsnedeGeometrie({ vorm: "rechthoek", x: 99, y: 54, l: 122, b: 42, soort: "open", vinger: true }, 34.5);
    expect(g.gaten).toHaveLength(1);
    expect(opp(g.gaten[0]!)).toBeCloseTo(122 * 42 + (Math.PI * 7.5 * 7.5) / 2, 0);
    expect(zelfKruisend(g.gaten[0]!)).toBe(false);
  });
  it("ovaal met lippen en de vingeruitsparing: de rillijn langs de rand stopt bij de vinger; de boog en het stuk rand erin zijn sneden", () => {
    const g = uitsnedeGeometrie({ vorm: "ovaal", x: 99, y: 64, l: 80, b: 40, soort: "lippen", vinger: true }, 50);
    expect(g.ril).toHaveLength(1);
    expect(g.snij).toHaveLength(10);
    expect(g.gaten).toHaveLength(1);
    expect(zelfKruisend(g.omtrek)).toBe(false);
    expect(zelfKruisend(g.gaten[0]!)).toBe(false);
    const r = g.ril[0]!;
    // de rillijn begint en eindigt op de cirkel van de vinger (Ø 15 rond het rechter eind 139, 64)
    expect(r2(Math.hypot(r[0]![0] - 139, r[0]![1] - 64))).toBe(7.5);
    expect(r2(Math.hypot(r.at(-1)![0] - 139, r.at(-1)![1] - 64))).toBe(7.5);
  });
  it("een staande uitsnede (b > l): de lippen langs de lange zijden, de vinger aan de korte rand boven", () => {
    const g = uitsnedeGeometrie({ vorm: "rechthoek", x: 99, y: 64, l: 42, b: 100, soort: "lippen", vinger: true }, 34.5);
    expect(g.ril.map((r) => r2(Math.abs(r[1]![1] - r[0]![1])))).toEqual([100, 100]);
    expect(r2(Math.max(...g.omtrek.map((p) => p[1])))).toBe(64 + 50 + 7.5);
  });
  it("twee uitsnedes 4 uit elkaar: melding 'Schuif de uitsnedes uit elkaar (ten minste 6)'", () => {
    const a: Uitsnede = { vorm: "rechthoek", x: 50, y: 64, l: 40, b: 40, soort: "open" };
    const b: Uitsnede = { ...a, x: 94 };
    expect(inzetKaders(leeg, {}, [a, b]).map((x) => x.code)).toEqual(["inzetAfstand"]);
    expect(inzetKaders(leeg, {}, [a, { ...b, x: 96 }])).toEqual([]);
    expect(inzetKaders(leeg, {}, [a, { ...b, x: 80 }]).map((x) => x.code)).toEqual(["inzetOverlap"]);
  });
  it("de afstand tussen twee cirkels meet langs de vorm, niet langs de omvattende doos", () => {
    const a: Uitsnede = { vorm: "cirkel", x: 50, y: 50, l: 40, b: 40, soort: "open" };
    // middens 50 en 50 uit elkaar (diagonaal 70,7): de cirkels liggen 30,7 uit elkaar; de dozen overlappen
    expect(inzetKaders(leeg, {}, [a, { ...a, x: 100, y: 100 }])).toEqual([]);
  });
  it("afgeronde rechthoek met straal 1: melding (minimum 1,5)", () => {
    const u: Uitsnede = { vorm: "afgerond", x: 99, y: 64, l: 60, b: 30, soort: "open", straal: 1 };
    expect(inzetKaders(leeg, {}, [u]).map((x) => x.code)).toEqual(["inzetStraal"]);
    expect(inzetKaders(leeg, {}, [{ ...u, straal: 1.5 }])).toEqual([]);
  });
  it("de uitslag past op het vel: 306 × 216 (HS15) op 500 × 700; te groot: melding", () => {
    const vel = { breedte: 500, hoogte: 700, looprichting: "hoogte" as const };
    expect(inzetKaders(magneet, {}, [], vel)).toEqual([]);
    expect(inzetKaders({ lengte: 600, breedte: 450, hoogte: 69.8 }, {}, [], vel).map((x) => x.code)).toEqual(["inzetVel"]);
  });
  it("V147: past de uitslag alleen gedraaid (de rillijnen dwars op de looprichting): melding", () => {
    // uitslag 306 × 216 (HS15) op een vel van 320 × 240 met de looprichting langs de korte zijde (240): alleen gedraaid
    expect(inzetKaders(magneet, {}, [], { breedte: 320, hoogte: 240, looprichting: "hoogte" }).map((x) => x.code)).toEqual(["inzetLooprichting"]);
    expect(inzetKaders(magneet, {}, [], { breedte: 320, hoogte: 240, looprichting: "breedte" })).toEqual([]);
  });
});

describe("IZ15 (INV8) en IZ9: de uitslag met uitsnedes", () => {
  it("de omtrek van de uitslag 306 × 216 (HS15) heeft 1 lus en 0 kruisingen; de uitsnede ligt 38 en 33 van de rillijnen", () => {
    const { uitslag } = magneetInzet();
    expect([uitslag.lengte, uitslag.breedte]).toEqual([306, 216]);
    expect(zelfKruisend(uitslag.omtrek)).toBe(false);
    expect([uitslag.uitsnedes[0]!.links, uitslag.uitsnedes[0]!.voor, uitslag.uitsnedes[0]!.l, uitslag.uitsnedes[0]!.b]).toEqual([38, 33, 122, 42]);
  });
  it("IZ9: de rillijnen van de lippen staan bij de rillijnen van de uitslag; de sneden bij de uitsnede", () => {
    const { uitslag } = magneetInzet();
    const s = uitslag.uitsnedes[0]!;
    expect(s.ril).toHaveLength(2);
    expect(s.snij.length).toBeGreaterThan(0);
    // in de coördinaten van de uitslag: de uitsnede begint 38 rechts van de rillijn (54 + 38; HS15)
    expect(r2(Math.min(...s.snij.flat().map((p) => p[0])))).toBe(r2(54 + 38));
  });
});

describe("3D: het plateau met gaten", () => {
  it("de stukken bedekken het plateau min de gaten, zonder overlap", () => {
    const L = 198.5;
    const B = 128.5;
    const gaten = [
      uitsnedeGeometrie({ vorm: "cirkel", x: 50, y: 64, l: 40, b: 40, soort: "open" }, 34.5).omtrek,
      uitsnedeGeometrie({ vorm: "afgerond", x: 140, y: 64, l: 60, b: 30, soort: "open", vinger: true }, 34.5).omtrek,
    ];
    const stukken = plateauStukken(L, B, gaten);
    const som = stukken.reduce((s, p) => s + opp(p), 0);
    expect(som).toBeCloseTo(L * B - gaten.reduce((s, p) => s + opp(p), 0), 3);
    for (const p of stukken) expect(zelfKruisend(p)).toBe(false);
    expect(stukken.length).toBeLessThan(12);
  });
  it("zonder gat: één stuk", () => {
    expect(plateauStukken(100, 50, [])).toEqual([
      [
        [0, 0],
        [100, 0],
        [100, 50],
        [0, 50],
      ],
    ]);
  });
});

describe("IZ10 (stap E): het recept met uitsnedes", () => {
  // de beelden van de stap "inzet maken" en van "inzet plaatsen" met het flesje (lippen, vinger) in de Lege basisdoos
  const o = pasToeOk(pasToeOk(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0"), { soort: "uitsnedes", uitsnedes: [FLESJE_LIPPEN] }, "0.0.0");
  const r = MODULAIR.bereken(o);
  const { model } = maakBeeldmodel(o, r, { camera: false });
  const maken = model.stappen.find((s) => s.id === "inzet.maken")!;
  const plaatsen = model.stappen.find((s) => s.id.includes("inzetPlaatsen"))!;
  it("met lippen: tussen (c) rillen en (d) zijden vouwen 'vouw de lippen om' (V159: met omdraaien 9 beelden)", () => {
    expect(maken.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.inzetOmtrek", "beeld.inzetUitsnede", "beeld.inzetRillen", "beeld.inzetLippen", "beeld.inzetVouwen", "beeld.inzetLijmlippen", "beeld.inzetOmdraaien"]);
    expect(plaatsen.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.inzetInVak", "beeld.inzetVoorwerp"]);
  });
  it("KH2 (blinde lezer E2): tot het omdraaien ligt de inzet omgedraaid (de kubus: B onder); daarna niet", () => {
    expect(maken.beelden.map((b) => !!b.omgedraaid)).toEqual([true, true, true, true, true, true, false]);
    expect(plaatsen.beelden.some((b) => b.omgedraaid)).toBe(false);
  });
  it("(b): de lippen zijn los gesneden, het halve rondje van de vinger gaat eruit", () => {
    const b = maken.beelden[1]!;
    expect(b.delen.filter((d) => /\.lip1\.\d$/.test(d.blok.id))).toHaveLength(2);
    expect(b.delen.filter((d) => /\.uitsnede\d$/.test(d.blok.id))).toHaveLength(1);
  });
  it("de lippen vouwen: twee lippen staan haaks op het vel (21 hoog)", () => {
    const b = maken.beelden[3]!;
    const lippen = b.delen.filter((d) => /\.lip1\.\d$/.test(d.blok.id));
    expect(lippen.map((d) => r2(d.blok.max[1] - d.blok.min[1]))).toEqual([21, 21]);
  });
  it("(g): het flesje komt van boven in de uitsnede; het hangt half in het plateau (V144)", () => {
    const g = plaatsen.beelden[1]!;
    const fles = g.delen.find((d) => d.blok.id.startsWith("voorwerp."))!;
    expect(r2(fles.blok.max[1] - fles.blok.min[1])).toBe(24);
    const inzet = r.modulair!.inzetten![0]!;
    const top = Math.max(...r.blokken.filter((b) => inzet.exemplaren[0]!.blokken.includes(b.id)).map((b) => b.max[1]));
    expect(r2(fles.blok.min[1] - g.beweging!.afstand)).toBe(r2(top - 12));
  });
  it("3D: de lippen hangen onder het plateau en raken het flesje niet", () => {
    const ids = r.modulair!.inzetten![0]!.exemplaren[0]!.blokken;
    expect(ids.filter((i) => /\.lip\d\.\d$/.test(i))).toHaveLength(2);
    expect(ids.filter((i) => /\.plateau\.\d+$/.test(i)).length).toBeGreaterThan(1);
  });
});

import { gladdeNaden, inCamera, veelhoekenVan, zichtbaarVanKijker } from "../src/boxbuilder/kern/instructie/raster";
import { prismaBlok } from "../src/boxbuilder/kern/ruimte";

describe("V166: een rond voorwerp zonder streepjes", () => {
  const rond = Array.from({ length: 64 }, (_, k) => [15 * Math.cos((k * Math.PI) / 32), 15 * Math.sin((k * Math.PI) / 32)] as [number, number]);
  const cilinder = prismaBlok("potje", "", "voorwerp", 1, rond, 0, 20);
  const vh = veelhoekenVan({ delen: [{ blok: cilinder }], papier: [] } as never);
  it("de naden tussen zichtbare facetten zijn weg; de omtrek blijft", () => {
    const g = gladdeNaden(vh, "boven-voor-rechts");
    const zij = g.filter((v) => Math.abs(v.normaal[1]) < 1e-6 && zichtbaarVanKijker(inCamera(v, "boven-voor-rechts")));
    expect(zij.length).toBeGreaterThan(20);
    // elk zichtbaar facet heeft zijn twee staande naden kwijt, behalve de twee aan de omtrek
    const metRand = zij.filter((v) => v.punten.some((_, i) => !v.geenRand?.[i] && Math.abs(v.punten[i]![1] - v.punten[(i + 1) % v.punten.length]![1]) > 1));
    expect(metRand).toHaveLength(2);
  });
  it("een doos blijft zoals hij was (haakse vlakken)", () => {
    const doos = veelhoekenVan({ delen: [{ blok: { id: "d", code: "", groep: "g", materiaal: "karton", min: [0, 0, 0], max: [10, 10, 10] } }], papier: [] } as never);
    expect(gladdeNaden(doos, "boven-voor-rechts")).toBe(doos);
  });
});
