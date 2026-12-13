// Bouwplan 0.8.8, stap H: de tekening, deel 2 (HS23, HS24, HS26, HS27, HS28; LG-1, LG-7, F-4) met de controles BC37,
// BC39 en BC40. Licht: kleine beelden zonder ontwerp. De voorbeelden (een beeldmodel per ontwerp, > 1 s) staan in
// `h25-tekening-088-h.zwaar.test.ts`. MT45: elke regel is eerst rood op v0.8.7.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bc37, bc40, BC_EXTRA } from "../src/boxbuilder/kern/instructie/controle";
import { nieuwBeeld, type Beeld, type BeeldDeel, type BeeldPapier, type Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import { inkepingBlok, omtrek } from "../src/boxbuilder/kern/instructie/magneet";
import { nummerPijlen, overElkaar, pijlVolgorde } from "../src/boxbuilder/kern/instructie/pijlnummers";
import { STIP_LOEP } from "../src/boxbuilder/kern/instructie/camera";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { beeldSvg, NUMMER, type BeeldVerslag } from "../src/boxbuilder/teken/beeld";
import { labelFoutenVan } from "../src/boxbuilder/teken/labelcontrole";
import { legendaPagina } from "../src/boxbuilder/teken/legenda";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { getal, vertaal, vul, type Sleutel } from "../src/i18n";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;

const doos = (id: string, min: Vec3, max: Vec3, groep = "bak"): Blok3D => ({ id, code: id, groep, materiaal: "karton", min, max });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest", extra: Partial<BeeldDeel> = {}): BeeldDeel => ({ blok: b, rol, code: b.id, ...extra });
const beeld = (x: Partial<Beeld>): Beeld => nieuwBeeld(1, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "g", zin: { sleutel: "beeld.lijmOp" }, schaal: 0.5, ...x });
const model = (...beelden: Beeld[]): Beeldmodel => ({ kaart: "t", template: "modulair", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen: [{ nummer: 1, id: "s1", beelden } as Beeldmodel["stappen"][number]] });
const tk = { t: (s: string, w?: Record<string, string>) => vul(vertaal("nl", s as Sleutel), w ?? {}), g: (n: number) => getal("nl", n) };
const teken = (b: Beeld, verslag?: BeeldVerslag) => beeldSvg(b, { ...tekenInstelling(model(b), tk as never, { x: 0, y: 0, b: 111, h: 75 }), ...(verslag ? { verslag } : {}) });
const mat = { soort: "papier" as const, rol: "papier", kleur: "#7fb3d5", vlak: "v", stap: 1 };

describe("HS23: een maat begint en eindigt op een getekende lijn (BC37)", () => {
  const plaat = doos("A", [0, 0, 0], [60, 2, 40]);
  it("een maat van rand tot rand is goed; een einde in de lucht is een fout", () => {
    const goed = beeld({ delen: [deel(plaat)], maten: [{ van: [0, 2, 40], naar: [60, 2, 40], waarde: 60, naam: "l" }] });
    expect(bc37(model(goed))).toEqual([]);
    const fout = beeld({ delen: [deel(plaat)], maten: [{ van: [30, 2, 20], naar: [60, 2, 20], waarde: 30, naam: "midden" }] });
    expect(bc37(model(fout))).toEqual(["beeld 1a: maat midden (30): begin ligt niet op een getekende lijn"]);
  });
  it("een maat uit het midden begint op de middenlijn (V212); een peillijn geeft een begin in de lucht een lijn", () => {
    const midden = beeld({ delen: [deel(plaat)], maten: [{ van: [30, 2, 20], naar: [60, 2, 20], waarde: 30, naam: "midden" }], middenlijnen: [{ van: [30, 2, 0], naar: [30, 2, 40] }] });
    expect(bc37(model(midden))).toEqual([]);
    const lucht = beeld({ delen: [deel(plaat)], maten: [{ van: [80, 0, 40], naar: [80, 2, 40], waarde: 2, naam: "hoog" }], richtlijnen: [{ van: [75, 0, 40], naar: [85, 0, 40] }, { van: [75, 2, 40], naar: [85, 2, 40] }] });
    expect(bc37(model(lucht))).toEqual([]);
  });
  it("een beeld met een loep tekent geen maat onder 8 mm op papier: BC37 oordeelt er niet over", () => {
    const b = beeld({ delen: [deel(plaat)], maten: [{ van: [30, 2, 20], naar: [40, 2, 20], waarde: 10, naam: "b" }], loep: { midden: [55, 2, 35], straal: 5, vergroting: 3 } });
    expect(bc37(model(b))).toEqual([]);
  });
  it("de middenlijn: streep-punt, dun, 2 mm verlengd", () => {
    const svg = teken(beeld({ delen: [deel(plaat)], middenlijnen: [{ van: [30, 2, 0], naar: [30, 2, 40] }] }));
    expect(svg).toContain("data-middenlijn");
    expect(svg).toContain('stroke-dasharray="4 1 0.5 1"');
  });
});

describe("HS26: een label ligt vrij (BC39)", () => {
  const vak = (x0: number, y0: number) => ({ x0, x1: x0 + 6, y0, y1: y0 + 3 });
  it("een label op een symbool, een pijl of een ander label is een fout; vrij is goed", () => {
    const v: BeeldVerslag = { teksten: [{ tekst: "B", soort: "code", vak: vak(10, 10) }], hindernissen: [{ soort: "symbool", vak: vak(30, 30) }] };
    expect(labelFoutenVan("1a", v)).toEqual([]);
    expect(labelFoutenVan("1a", { ...v, hindernissen: [{ soort: "symbool", vak: vak(12, 11) }] })).toEqual(['beeld 1a: code "B" raakt een symbool']);
    expect(labelFoutenVan("1a", { ...v, hindernissen: [{ soort: "pijl", lijn: [{ x: 0, y: 11.5 }, { x: 40, y: 11.5 }] }] })).toEqual(['beeld 1a: code "B" raakt een pijl']);
    expect(labelFoutenVan("1a", { teksten: [...v.teksten, { tekst: "C", soort: "code", vak: vak(14, 11) }], hindernissen: [] })).toEqual(['beeld 1a: code "B" raakt code "C"']);
    expect(labelFoutenVan("1a", { ...v, hindernissen: [{ soort: "loep", cirkel: { x: 13, y: 11, r: 15 } }] })).toEqual(['beeld 1a: code "B" raakt de loep']);
    expect(labelFoutenVan("1a", { ...v, hindernissen: [{ soort: "nummer", cirkel: { x: 13, y: 11, r: 2 }, vak: vak(11, 10) }] })).toEqual(['beeld 1a: code "B" raakt het nummer van een pijl']);
  });
  it("twee nummers van pijlen liggen niet over elkaar (blinde lezer H, 3d)", () => {
    const n = (x: number) => ({ soort: "nummer" as const, cirkel: { x, y: 10, r: 2 } });
    expect(labelFoutenVan("3d", { teksten: [], hindernissen: [n(10), n(15)] })).toEqual([]);
    expect(labelFoutenVan("3d", { teksten: [], hindernissen: [n(10), n(12)] })).toEqual(["beeld 3d: twee nummers van pijlen liggen over elkaar"]);
  });
  it("de lijn van een naam eindigt op het eigen deel; ligt het deel nergens vooraan, dan oordeelt BC2 (V229)", () => {
    const naam = (eindDelen?: string[]) => ({ teksten: [{ tekst: "KS1", soort: "naam" as const, vak: vak(10, 10), lijn: [{ x: 10, y: 10 }, { x: 30, y: 30 }] as [{ x: number; y: number }, { x: number; y: number }], eigenDelen: ["KS1"], ...(eindDelen ? { eindDelen } : {}) }], hindernissen: [] });
    expect(labelFoutenVan("27c", naam(["KS1"]))).toEqual([]);
    expect(labelFoutenVan("27c", naam(["KL1"]))).toEqual(['beeld 27c: de lijn van naam "KS1" eindigt niet op het eigen deel (KL1)']);
    expect(labelFoutenVan("27c", naam())).toEqual([]);
  });
  it("het verslag van een echte tekening kent de code en de kubus", () => {
    const v: BeeldVerslag = { teksten: [], hindernissen: [] };
    teken(beeld({ delen: [deel(doos("A", [0, 0, 0], [60, 2, 40]))] }), v);
    expect(v.teksten.map((x) => x.tekst)).toContain("A");
    expect(v.hindernissen.map((x) => x.soort)).toContain("kubus");
  });
});

describe("HS28: nummers bij pijlen met een volgorde (BC40, V211)", () => {
  // twee delen van een vel in één vlak (x = 0) die over elkaar komen: de overlap (onder, eerst in het papier) en de wand
  const overlap: BeeldPapier = { id: "P1:p1", punten: [[0, 0, 0], [0, 50, 0], [0, 50, 5], [0, 0, 5]], materiaal: mat, actie: true };
  const wand: BeeldPapier = { id: "P1:p2", punten: [[0, 0, -2], [0, 50, -2], [0, 50, 60], [0, 0, 60]], materiaal: mat, actie: true };
  const los: BeeldPapier = { id: "P1:p3", punten: [[10, 0, 0], [70, 0, 0], [70, 0, 40], [10, 0, 40]], materiaal: mat, actie: true };
  const boog = (p: BeeldPapier) => ({ soort: "boog" as const, van: [-20, 25, 0] as Vec3, naar: p.punten.reduce<Vec3>((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4, s[2] + q[2] / 4], [0, 0, 0]) });
  it("over elkaar: in één vlak en met oppervlak samen; een gedeelde rand niet", () => {
    expect(overElkaar(overlap.punten, wand.punten)).toBe(true);
    expect(overElkaar(overlap.punten, los.punten)).toBe(false);
    expect(overElkaar([[0, 0, 0], [0, 10, 0], [0, 10, 10], [0, 0, 10]], [[0, 0, 10], [0, 10, 10], [0, 10, 20], [0, 0, 20]])).toBe(false);
  });
  it("het deel dat onder ligt gaat eerst: 1 = de overlap, 2 = de wand; de pijl zonder volgorde heeft geen nummer", () => {
    const b = beeld({ soort: "vouwen", papier: [overlap, wand, los], pijlen: [boog(los), boog(wand), boog(overlap)] });
    expect(pijlVolgorde(b)).toEqual([2, 1]);
    nummerPijlen(b);
    expect(b.pijlen.map((p) => p.nummer)).toEqual([undefined, 2, 1]);
    expect(bc40(model(b))).toEqual([]);
  });
  it("BC40: een pijl zonder nummer, een nummer zonder volgorde of de verkeerde volgorde is een fout", () => {
    const b = beeld({ soort: "vouwen", papier: [overlap, wand, los], pijlen: [boog(los), boog(wand), boog(overlap)] });
    expect(bc40(model(b))).toHaveLength(2);
    b.pijlen = [{ ...boog(los), nummer: 3 }, { ...boog(wand), nummer: 1 }, { ...boog(overlap), nummer: 2 }];
    const f = bc40(model(b));
    expect(f).toContain("beeld 1a: pijl 1 heeft een nummer zonder volgorde");
    expect(f).toContain("beeld 1a: pijl 2 (boven) heeft een lager nummer dan pijl 3 (onder)");
  });
  it("de tekening: het cijfer (2,8 mm, H25.8) in een cirkel van 4 mm in de actiekleur, aan het begin van de pijl", () => {
    const b = beeld({ soort: "vouwen", papier: [overlap, wand], pijlen: [{ ...boog(overlap), nummer: 1 }, { ...boog(wand), nummer: 2 }] });
    const svg = teken(b);
    expect(svg).toContain('data-nummer="1"');
    expect(svg).toContain('data-nummer="2"');
    expect(NUMMER).toEqual({ r: 2, tekst: 2.8 });
    expect(svg).toContain(`stroke="${KLEUR.actie}"`);
    // blinde lezer H, 3d: de nummers liggen boven alle pijlen (een latere pijl bedekt geen nummer)
    expect(svg.indexOf('data-nummer="1"')).toBeGreaterThan(svg.lastIndexOf("data-pijl="));
  });
});

describe("HS24: een loep op een deel van een vlak", () => {
  it("de stip op een magneet is in de loep ten minste 2 mm op papier", () => {
    expect(STIP_LOEP).toBe(2);
    expect(rij("HS24")).toContain("3 × 0,25 × 3 = 2,25 mm");
  });
  it("een loep op één van n gelijke details: \"× n\" naast de vergroting", () => {
    const plaat = doos("A", [0, 0, 0], [60, 2, 40]);
    const svg = teken(beeld({ delen: [deel(plaat)], loep: { midden: [5, 2, 5], straal: 3, vergroting: 3 }, loepAantal: 4 }));
    expect(svg).toContain('data-loep-aantal="4"');
    expect(svg).toContain("× 4");
  });
});

describe("HS27: het beeld toont de staat van het werk", () => {
  it("(a) een ingesneden inkeping: een dun vlak op de plaat, geen karton (geen code), donkerder", () => {
    const b = inkepingBlok("B-inkeping", omtrek([30, 2, 20], [1, 0, 0], [0, 0, 1], 10.5, 10.5, false), [0, 1, 0]);
    expect(b.code).toBe("inkeping");
    expect(b.materiaal).toBe("papier");
    expect(b.min[1]).toBe(2);
    expect(b.max[1]).toBeCloseTo(2.05, 6);
    expect(b.max[0] - b.min[0]).toBeCloseTo(10.5, 6);
  });
  it("(b) de randen van een gat onder een vel dat nog niet is ingesneden, staan niet in de tekening (V237)", () => {
    // een plaat met een gat in het midden (4 stukken, OP7), als geest; het vel ligt erop
    const stuk = (id: string, min: Vec3, max: Vec3): Blok3D => ({ ...doos(id, min, max), code: "KL1", stuk: "KL1" });
    const plaat = [stuk("g1", [0, 0, 0], [60, 2, 10]), stuk("g2", [0, 0, 30], [60, 2, 40]), stuk("g3", [0, 0, 10], [10, 2, 30]), stuk("g4", [50, 0, 10], [60, 2, 30])];
    const vel: BeeldPapier = { id: "P1:p1", punten: [[0, 2, 0], [60, 2, 0], [60, 2, 40], [0, 2, 40]], materiaal: mat, geest: true };
    const geest = (svg: string) => [...svg.matchAll(/<path d="([^"]*)"[^>]*stroke-dasharray="0\.8 0\.5"/g)].reduce((n, x) => n + x[1]!.split("M").length - 1, 0);
    const zonder = teken(beeld({ delen: plaat.map((x) => deel(x, "rest", { geest: true })) }));
    const met = teken(beeld({ delen: plaat.map((x) => deel(x, "rest", { geest: true })), papier: [vel] }));
    expect(geest(met)).toBeLessThan(geest(zonder));
  });
});

describe("LG-7, F-4, LG-6: de legenda", () => {
  it("de snijlijn en de middenlijn staan bij de richtlijnen; de kubus zegt waarom V of B ontbreekt", () => {
    expect(NL["legenda.richtlijn"]).toBe("Streepjes: richtlijn (hoek naar hoek) of snijlijn. Streep-punt: het midden van een deel.");
    expect(EN["legenda.richtlijn"]).toBe("Dashes: guide line (corner to corner) or cutting line. Dash-dot: the middle of a part.");
    expect(NL["legenda.kubus"]).toContain("Geen V of B: die zijde ligt onder of achter.");
    expect(EN["legenda.kubus"]).toContain("No V or B: that side faces down or away.");
  });
});

describe("HS28, HS21: het nummer staat in de legenda als de handleiding het gebruikt", () => {
  it("met een pijl met nummer een regel \"Volgorde van de pijlen\"; zonder niet", () => {
    const met = beeld({ pijlen: [{ soort: "boog", van: [0, 0, 0], naar: [10, 0, 0], nummer: 1 }] });
    const zonder = beeld({ pijlen: [{ soort: "boog", van: [0, 0, 0], naar: [10, 0, 0] }] });
    expect(legendaPagina(model(met), tk as never, [], "voet")).toContain("data-legenda-nummer");
    expect(legendaPagina(model(met), tk as never, [], "voet")).toContain("Volgorde van de pijlen: eerst 1, dan 2");
    expect(legendaPagina(model(zonder), tk as never, [], "voet")).not.toContain("data-legenda-nummer");
  });
});

describe("de controles staan in de proef en in het regeldocument", () => {
  it("BC37, BC39 en BC40 horen bij de extra controles", () => {
    expect(BC_EXTRA).toEqual(expect.arrayContaining(["BC37", "BC39", "BC40"]));
    for (const c of ["BC37", "BC39", "BC40", "HS23", "HS24", "HS26", "HS27", "HS28"]) expect(rij(c), c).not.toBe("");
  });
});
