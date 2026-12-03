// Plan 0.8, W3 (H25.2, H25.7; BT1–BT11, TV1–TV3, 3.3, LY7): tekenen. De BSP-volgorde is gelijk aan het orakel; de
// drie kanalen hebben elk één betekenis; alle symbolen bestaan; de legenda toont ze.
import { describe, expect, it } from "vitest";
import { nieuwBeeld, SYMBOLEN, type Beeld, type BeeldDeel } from "../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import { orakelStukken, veelhoekenVan } from "../src/boxbuilder/kern/instructie/raster";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { zetLoep } from "../src/boxbuilder/kern/instructie/camera";
import { bspStukken, bspVolgorde } from "../src/boxbuilder/teken/bsp";
import { legendaPagina } from "../src/boxbuilder/teken/legenda";
import { symboolSvg } from "../src/boxbuilder/teken/symbolen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { maakHandleiding08 } from "../src/boxbuilder/pdf/handleiding08";

const doos = (id: string, min: Vec3, max: Vec3): Blok3D => ({ id, code: id, groep: "bak", materiaal: "karton", min, max });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest", extra: Partial<BeeldDeel> = {}): BeeldDeel => ({ blok: b, rol, code: b.id, ...extra });
const beeld = (x: Partial<Beeld>): Beeld => nieuwBeeld(1, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "g", zin: { sleutel: "z" }, schaal: 0.5, ...x });
const tk = teksten("nl");
const teken = (b: Beeld) => beeldSvg(b, { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g });

describe("TV1–TV3: BSP en orakel", () => {
  it("een bak (bodem + 4 wanden): 100 % gelijk aan het orakel", () => {
    const b = beeld({ delen: [doos("A", [0, 0, 0], [100, 2, 60]), doos("B1", [0, 2, 0], [100, 30, 2]), doos("B2", [0, 2, 58], [100, 30, 60]), doos("C1", [0, 2, 2], [2, 30, 58]), doos("C2", [98, 2, 2], [100, 30, 58])].map((x) => deel(x)) });
    const vh = veelhoekenVan(b);
    expect(orakelStukken(vh, bspStukken(vh, b.camera), b.camera, { punten: 600 }).deel).toBeGreaterThanOrEqual(0.995);
  });
  it("twee platen die elkaar snijden: de BSP splitst; een snede is geen getekende rand", () => {
    const b = beeld({ delen: [deel(doos("X", [0, 0, 0], [40, 2, 40])), deel(doos("Y", [10, -10, 18], [30, 10, 20]))] });
    const vh = veelhoekenVan(b);
    const f = bspVolgorde(vh, b.camera);
    expect(f.some((x) => x.rand.some((r) => !r))).toBe(true);
    expect(orakelStukken(vh, bspStukken(vh, b.camera), b.camera, { punten: 600 }).deel).toBeGreaterThanOrEqual(0.995);
  });
  it("TV2: papier op een zijvlak ligt vóór zijn karton", () => {
    const vel = { id: "p", punten: [[5, 2, 5], [35, 2, 5], [35, 2, 35], [5, 2, 35]] as Vec3[], materiaal: { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 1 } };
    const b = beeld({ delen: [deel(doos("A", [0, 0, 0], [40, 2, 40]))], papier: [vel] });
    const f = bspVolgorde(veelhoekenVan(b), b.camera);
    expect(f.findIndex((x) => x.bron.id === "papier:p")).toBeGreaterThan(f.findIndex((x) => x.bron.id === "A#2"));
  });
});

describe("N38–N41, BT: de kanalen", () => {
  it("actie = dikke contour in de actiekleur; lijm = arcering; geest = gestreept", () => {
    const svg = teken(beeld({ delen: [deel(doos("A", [0, 0, 0], [60, 2, 40]), "gastheer"), deel(doos("W", [0, 20, 0], [60, 40, 2]), "actie"), deel(doos("V", [0, 2, 38], [60, 30, 40]), "rest", { geest: true })], lijm: [{ blok: "A", index: 2, punten: [[0, 2, 0], [60, 2, 0], [60, 2, 4], [0, 2, 4]] }] }));
    expect(svg).toContain(`stroke="${KLEUR.actie}" stroke-width="0.6"`);
    expect(svg).toContain('data-lijm="1"');
    expect(svg).toMatch(/fill-opacity="0.12"/);
    expect(svg).toContain('data-tafel="1"');
    expect(svg).toContain('data-kubus="boven"');
  });
  it("kleur = materiaal: een bekleed zijvlak in de kleur van zijn papier; linnen met weefsel", () => {
    const svg = teken(beeld({ delen: [deel(doos("A", [0, 0, 0], [60, 2, 40]), "rest", { bekleed: [{ index: 2, materiaal: { soort: "linnen", rol: "l", kleur: "#9c8f7a", vlak: "v", stap: 1 } }] })] }));
    expect(svg).toContain('data-linnen="1"');
    expect(svg).not.toContain(KLEUR.actie);
  });
  it("BT6a: een boogpijl is op papier ten minste 8 mm, ook bij een kleine vouw", () => {
    const b = beeld({ delen: [deel(doos("A", [0, 0, 0], [40, 2, 40]))], pijlen: [{ soort: "boog", van: [0, 4, 20], naar: [0, 2, 18], via: [0, 3, 18.5] }] });
    const svg = teken(b);
    const g = svg.split('data-pijl="boog">')[1]!;
    const [x0, y0] = g.match(/M([\d.-]+) ([\d.-]+)/)!.slice(1).map(Number) as [number, number];
    const kop = g.match(/<path d="M([\d.-]+) ([\d.-]+)/g)!;
    expect(kop.length).toBeGreaterThan(0);
    // de punt ligt op `naar`; de boog begint ten minste 8 mm ervandaan
    const eind = g.match(/Q[\d.-]+ [\d.-]+ ([\d.-]+) ([\d.-]+)/)!.slice(1).map(Number) as [number, number];
    expect(Math.hypot(eind[0] - x0, eind[1] - y0)).toBeGreaterThan(8 - 2.5 - 0.5);
    expect(g).toContain('stroke="#ffffff"');
  });
  it("BT10 (STOP 1): geen tekst VOOR op de tafel; de kubus toont de richting", () => {
    const svg = teken(beeld({ delen: [deel(doos("A", [0, 0, 0], [40, 2, 40]))] }));
    expect(svg).toContain("data-tafel");
    expect(svg).not.toContain("data-voor");
  });
  it("SH3b: de loep toont de hele ketting van kleine maten; een grote maat staat in het beeld zelf", () => {
    const m = (x0: number, x1: number, naam: string, hoofd = false) => ({ van: [x0, 0, 0] as Vec3, naar: [x1, 0, 0] as Vec3, waarde: x1 - x0, naam, ...(hoofd ? { hoofd } : {}) });
    // o3a: 10 · 3 · 27 · 3 · 10 bij 1:5: de hele ketting in de loep, midden op de ketting
    const a = beeld({ schaal: 0.2, delen: [deel(doos("A", [0, -2, -50], [53, 0, 50]))], maten: [m(0, 10, "strook"), m(10, 13, "j", true), m(13, 40, "plaat"), m(40, 43, "j"), m(43, 53, "strook")] });
    zetLoep(a);
    expect(a.loep!.midden[0]).toBeCloseTo(26.5, 6);
    expect(a.loep!.straal).toBeGreaterThanOrEqual(26.5);
    // o3: 10 · 3 · 97 · 3 · 10 bij 1:6: 97 is 16 mm op papier; de loep op 10 · 3, de 97 in het beeld
    const b = beeld({ schaal: 1 / 6, delen: [deel(doos("A", [0, -2, -50], [123, 0, 50]))], maten: [m(0, 10, "strook"), m(10, 13, "j", true), m(13, 110, "plaat"), m(110, 113, "j"), m(113, 123, "strook")] });
    zetLoep(b);
    expect(b.loep!.midden[0]).toBeCloseTo(6.5, 6);
    const svg = teken(b);
    const [buiten] = svg.split("clip-path=\"url(#l");
    expect(buiten).toContain(">97<");
  });
  it("BT11: na omdraaien staat B onder", () => {
    expect(teken(beeld({ delen: [deel(doos("A", [0, 0, 0], [60, 2, 40]))], omgedraaid: true }))).toContain('data-kubus="omgedraaid"');
  });
  it("SH3: een loep met de vergroting", () => {
    const svg = teken(beeld({ delen: [deel(doos("A", [0, 0, 0], [40, 2, 30])), deel(doos("B", [43, 0, 0], [70, 2, 30]))], maten: [{ van: [40, 2, 30], naar: [43, 2, 30], waarde: 3, naam: "j", hoofd: true }], loep: { midden: [41.5, 2, 30], straal: 10, vergroting: 4 } }));
    expect(svg).toContain('data-loep="4:1"');
  });
});

describe("3.3, LY7: symbolen en legenda", () => {
  it("elk symbool tekent iets", () => {
    for (const s of SYMBOLEN) expect(symboolSvg(s, 0, 0, 6, { actie: KLEUR.actie, lijm: KLEUR.lijm }), s).toContain(`data-symbool="${s}"`);
  });
  it("de legenda toont alle symbolen, pijlen, een geest, een loep en de kubus", () => {
    const model = { kaart: "t", template: "o2", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen: [] };
    const svg = legendaPagina(model, tk, [{ kleur: "#7fb3d5" }, { kleur: "#9c8f7a", linnen: true }], "voet");
    for (const s of SYMBOLEN) expect(svg).toContain(`data-symbool="${s}"`);
    for (const p of ["recht", "boog", "zigzag", "draai"]) expect(svg).toContain(`data-pijl="${p}"`);
    expect(svg).toContain("data-loep");
    expect(svg).toContain('data-kubus="omgedraaid"');
    expect(svg).toContain('data-richtlijn="1"');
  });
});

describe("H25.8: tekst ten minste 2,8 mm (8 pt), zinnen bij de beelden 3,2 mm", () => {
  it("legenda en de stappen 'Bak bouwen' en 'Bak binnen bekleden' van de scharnierdoos", () => {
    const o = nieuwOntwerpVan("o2", "nl");
    const h = maakHandleiding08(o, berekenTemplate(o), "nl", { stappen: ["bak.skelet", "bak.binnen:bak.binnen"] });
    expect(h.fouten).toEqual([]);
    for (const p of h.paginas) {
      for (const m of p.svg.matchAll(/<text ([^>]*)>([^<]*)</g)) {
        const f = Number(/font-size="([\d.]+)"/.exec(m[1]!)?.[1]);
        expect(f, `${p.titel}: ${m[2]}`).toBeGreaterThanOrEqual(2.8);
      }
    }
  });
});

describe("BR1a, BT12 (plan 0.8.1, P5; V7, O17): labels", () => {
  const mat = { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 1 };
  const plaat = doos("A", [0, 0, 0], [80, 2, 60]);
  const vel = (extra: object, x = 0) => ({ id: "P1:a" + x, punten: [[100 + x, 0, 5], [160 + x, 0, 5], [160 + x, 0, 55], [100 + x, 0, 55]] as Vec3[], materiaal: mat, rol: "bodem", ...extra });
  const labels = (svg: string) => [...svg.matchAll(/<text data-label="1"[^>]*>([^<]*)</g)].map((m) => m[1]);
  it("BR1a: de rolnaam; 'op A' op een vel met meer panelen; geen label bij kaal of geplakt", () => {
    expect(labels(teken(beeld({ delen: [deel(plaat)], papier: [vel({})] })))).toEqual(["bodem"]);
    expect(labels(teken(beeld({ delen: [deel(plaat)], papier: [vel({ op: "A" })] })))).toEqual(["op A"]);
    expect(labels(teken(beeld({ delen: [deel(plaat)], papier: [vel({ kaal: true })] })))).toEqual([]);
    expect(labels(teken(beeld({ delen: [deel(plaat)], papier: [vel({ op: "A", vastOp: "A#2" })] })))).toEqual([]);
  });
  const vakken = (svg: string) =>
    [...svg.matchAll(/<text data-(?:label="1"|code="[^"]*") x="([-\d.]+)" y="([-\d.]+)"[^>]*font-size="([\d.]+)"[^>]*>([^<]*)</g)].map((m) => {
      const g = Number(m[3]);
      const w = m[4]!.length * g * 0.55;
      return { x0: Number(m[1]) - w / 2, x1: Number(m[1]) + w / 2, y0: Number(m[2]) - g * 0.85, y1: Number(m[2]) + g * 0.15, tekst: m[4]! };
    });
  const botsingen = (svg: string) => {
    const v = vakken(svg);
    return v.flatMap((a, i) => v.slice(i + 1).filter((c) => a.x0 < c.x1 && c.x0 < a.x1 && a.y0 < c.y1 && c.y0 < a.y1).map((c) => a.tekst + " × " + c.tekst));
  };
  it("BT12: het label van een vel op een plaat schuift weg van de code van de plaat", () => {
    // het vel ligt midden op de plaat: het midden van het vel is het midden van de plaat
    const op = { id: "P1:a", punten: [[10, 2, 10], [70, 2, 10], [70, 2, 50], [10, 2, 50]] as Vec3[], materiaal: mat, rol: "bodem", dekking: 0.5 };
    const svg = teken(beeld({ delen: [deel(plaat)], papier: [op] }));
    expect(vakken(svg).map((v) => v.tekst).sort()).toEqual(["A", "bodem"]);
    expect(botsingen(svg)).toEqual([]);
  });
  it("BT12: geen label op een pijl: het label schuift of vervalt", () => {
    const strook = { id: "P1:s", punten: [[100, 0, 5], [160, 0, 5], [160, 0, 25], [100, 0, 25]] as Vec3[], materiaal: mat, rol: "bodem" };
    const zonder = vakken(teken(beeld({ delen: [deel(plaat)], papier: [strook] }))).filter((v) => v.tekst === "bodem");
    expect(zonder).toHaveLength(1);
    const pijl = { soort: "recht" as const, van: [100, 0, 15] as Vec3, naar: [160, 0, 15] as Vec3 };
    const met = vakken(teken(beeld({ delen: [deel(plaat)], papier: [strook], pijlen: [pijl] }))).filter((v) => v.tekst === "bodem");
    expect(met.length === 0 || Math.hypot(met[0]!.x0 - zonder[0]!.x0, met[0]!.y0 - zonder[0]!.y0) > 1).toBe(true);
  });
  it("BR1a, BT12: een scharnierdoos: 'op A' op het kruis; geen twee teksten over elkaar op de plaat van het schot", () => {
    const o = nieuwOntwerpVan("o2", "nl", undefined, "o2");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const kruis = model.stappen.find((s) => s.id.startsWith("bak.binnen"))!.beelden[0]!;
    expect(kruis.papier.filter((p) => p.op).map((p) => p.op).sort()).toEqual(["A", "B", "B", "C", "C"]);
    const schot = model.stappen.find((s) => s.id.startsWith("schotten."))!.beelden[0]!;
    expect(schot.papier.some((p) => p.kaal)).toBe(true);
    expect(schot.papier.every((p) => !p.op)).toBe(true);
    const ti = { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set<string>(), rolLabel: (r: string) => r, opLabel: (c: string) => "op " + c, getal: tk.g };
    expect(labels(beeldSvg(kruis, ti))).toContain("op A");
    // een later beeld: het vel ligt op zijn plaats; geen label meer
    const laatste = model.stappen.find((s) => s.id.startsWith("bak.binnen"))!.beelden.at(-1)!;
    expect(laatste.papier.filter((p) => p.op)).toEqual([]);
  });
});
