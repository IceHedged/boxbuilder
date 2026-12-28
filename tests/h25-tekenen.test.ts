// Plan 0.8, W3 (H25.2, H25.7; BT1–BT11, TV1–TV3, 3.3, LY7): tekenen. De BSP-volgorde is gelijk aan het orakel; de
// drie kanalen hebben elk één betekenis; alle symbolen bestaan; de legenda toont ze.
import { describe, expect, it } from "vitest";
import { nieuwBeeld, SYMBOLEN, type Beeld, type BeeldDeel } from "../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import { orakelStukken, veelhoekenVan } from "../src/boxbuilder/kern/instructie/raster";
import { inverseMat, matPunt, vormVan, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { maatBedekt, zetLoep } from "../src/boxbuilder/kern/instructie/camera";
import { bspStukken, bspVolgorde } from "../src/boxbuilder/teken/bsp";
import { legendaPagina } from "../src/boxbuilder/teken/legenda";
import { symboolSvg } from "../src/boxbuilder/teken/symbolen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "./helpers/eens";
import { maakHandleiding08 } from "../src/boxbuilder/pdf/handleiding08";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { matrix } from "../scripts/analyse-matrix";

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
  it("HS6, V127 (bouwplan 0.8.7): een code zonder vrije plek in haar vlak (een pijl erover) staat naast het deel, met een korte lijn", () => {
    const klein = doos("DS1", [0, 0, 0], [14, 2, 10]);
    const pijlen = [
      { soort: "recht" as const, van: [-5, 2, 5] as Vec3, naar: [19, 2, 5] as Vec3 },
      { soort: "recht" as const, van: [7, 2, -5] as Vec3, naar: [7, 2, 15] as Vec3 },
      { soort: "recht" as const, van: [0, 2, 0] as Vec3, naar: [14, 2, 10] as Vec3 },
      { soort: "recht" as const, van: [14, 2, 0] as Vec3, naar: [0, 2, 10] as Vec3 },
    ];
    const zonder = vakken(teken(beeld({ delen: [deel(klein)] }))).find((v) => v.tekst === "DS1")!;
    const svg = teken(beeld({ delen: [deel(klein)], pijlen }));
    const met = vakken(svg).find((v) => v.tekst === "DS1")!;
    expect(met, "de code blijft").toBeDefined();
    expect(Math.hypot(met.x0 - zonder.x0, met.y0 - zonder.y0)).toBeGreaterThan(3);
    expect(svg).toContain('data-codelijn="DS1"');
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

describe("BT13 (plan 0.8.1, P7, blinde lezer): de naam bij het actiedeel zonder code", () => {
  const mat = { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 1 };
  const plaat = doos("A", [0, 0, 0], [80, 2, 60]);
  const metNaam = (b: Beeld) => beeldSvg(b, { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g, actieNaam: (x) => x.actieNaam?.code ?? x.actieNaam?.sleutel });
  const namen = (svg: string) => [...svg.matchAll(/<text data-naam="([^"]*)"/g)].map((m) => m[1]);
  it("een groot vel: de P-code op het vel, zonder lijn", () => {
    const vel = { id: "P4:a", punten: [[100, 0, 5], [160, 0, 5], [160, 0, 55], [100, 0, 55]] as Vec3[], materiaal: mat, rol: "bodem", kaal: true, actie: true };
    const svg = metNaam(beeld({ delen: [deel(plaat)], papier: [vel], actieNaam: { code: "P4" } }));
    expect(namen(svg)).toEqual(["P4"]);
    expect(svg).not.toContain("data-naamlijn");
  });
  it("een klein deel: de naam ernaast met een lijn naar het deel, binnen het kader", () => {
    const lus = doos("lus", [38, 2, 28], [42, 3, 32]);
    const svg = metNaam(beeld({ delen: [deel(plaat), deel(lus, "actie", { code: undefined })], actieNaam: { sleutel: "lusje" } }));
    expect(namen(svg)).toEqual(["lusje"]);
    expect(svg).toContain("data-naamlijn");
    const m = /<text data-naam="lusje" x="([-\d.]+)" y="([-\d.]+)"/.exec(svg)!;
    expect(Number(m[1])).toBeGreaterThan(0);
    expect(Number(m[1])).toBeLessThan(110);
    expect(Number(m[2])).toBeGreaterThan(0);
    expect(Number(m[2])).toBeLessThan(75);
  });
  it("geen naam: een actiedeel met een code, of een beeld zonder actieNaam", () => {
    const b2 = doos("B", [0, 2, 0], [80, 4, 20]);
    expect(namen(metNaam(beeld({ delen: [deel(plaat), deel(b2, "actie")], actieNaam: { code: "P4" } })))).toEqual([]);
    const lus = doos("lus", [38, 2, 28], [42, 3, 32]);
    expect(namen(metNaam(beeld({ delen: [deel(plaat), deel(lus, "actie", { code: undefined })] })))).toEqual([]);
  });
  it("het model: een vel heet naar zijn P-code, de strook, de band, het lusje en het lipje naar hun naam", () => {
    const beelden = (id: "o3a" | "o4" | "o5" | "d4") => {
      const o = nieuwOntwerpVan(id, "nl", undefined, id);
      return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model.stappen.flatMap((s) => s.beelden);
    };
    const o3a = beelden("o3a");
    const metVel = o3a.filter((b) => b.papier.some((p) => p.actie && !p.geest));
    expect(metVel.length).toBeGreaterThan(10);
    for (const b of metVel) expect(b.actieNaam?.code ?? b.actieNaam?.sleutel, b.zin.sleutel).toMatch(/^(P\d+|rolkort\.strook)$/);
    // de code is de code van de zin
    for (const b of metVel) if (typeof b.zin.waarden?.code === "string" && b.actieNaam?.code) expect(b.actieNaam.code).toBe(b.zin.waarden.code);
    const o5 = beelden("o5");
    expect(o5.filter((b) => b.actieNaam?.sleutel === "rolkort.lusje").map((b) => b.zin.sleutel)).toEqual(["beeld.lusjeDoor", "beeld.lusjeVast"]);
    const o4 = beelden("o4");
    expect(o4.filter((b) => b.actieNaam?.sleutel === "rolkort.band").map((b) => b.zin.sleutel)).toEqual(["beeld.lusDoor", "beeld.lusVast"]);
    expect(o4.filter((b) => b.actieNaam?.sleutel === "rolkort.lipje").length).toBe(1);
    const d4 = beelden("d4");
    // alleen waar de strook het actiedeel is (niet: het hele werkstuk op het vel)
    const stroken = d4.filter((b) => b.delen.some((d) => d.rol === "actie") && b.delen.filter((d) => d.rol === "actie").every((d) => d.blok.code === "scharnier"));
    expect(stroken.length).toBeGreaterThan(0);
    expect(stroken.every((b) => b.actieNaam?.sleutel === "rolkort.strook")).toBe(true);
  });
});

describe("BT12a, N40a, SH3f (plan 0.8.1, P7, blinde lezer ronde 2): tekst, lijm en maat op een zichtbare plaats", () => {
  const codes = (svg: string) => [...svg.matchAll(/<text data-code="([^"]*)"/g)].map((m) => m[1]).sort();
  it("BT12a: een deel dat helemaal achter karton ligt, krijgt geen code; een deel ernaast wel", () => {
    const groot = doos("V", [0, 0, 0], [80, 60, 60]);
    const binnenin = doos("W", [20, 10, 20], [40, 30, 40]);
    expect(codes(teken(beeld({ delen: [deel(groot), deel(binnenin)] })))).toEqual(["V"]);
    const ernaast = doos("W", [100, 0, 20], [130, 30, 50]);
    expect(codes(teken(beeld({ delen: [deel(groot), deel(ernaast)] })))).toEqual(["V", "W"]);
    // een geest bedekt niet
    expect(codes(teken(beeld({ delen: [deel(groot, "rest", { geest: true, code: undefined }), deel(binnenin)] })))).toEqual(["W"]);
  });
  it("BT12a: in de gesloten bakkentoren staat elke code één keer per zichtbaar deel", () => {
    const o = nieuwOntwerpVan("bakkentoren", "nl", undefined, "bakkentoren");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const b = model.stappen.flatMap((s) => s.beelden).find((x) => /strook/i.test(x.zin.sleutel))!;
    const ti = { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set<string>(), rolLabel: (r: string) => r, opLabel: (c: string) => "op " + c, getal: tk.g };
    const c = codes(beeldSvg(b, ti));
    // twee helften: ten hoogste twee wanden WK en twee wanden WL zijn van één kant te zien, niet alle vier
    expect(c.filter((x) => x === "WK").length + c.filter((x) => x === "WL").length).toBe(2);
  });
  it("N40a: de lijmstrook staat ook boven vast papier op het vlak", () => {
    const plaat = doos("A", [0, 0, 0], [80, 2, 60]);
    const mat = { soort: "linnen" as const, rol: "p1", kleur: "#8a7a60", vlak: "v", stap: 1 };
    const boven = vlakkenVan(plaat).find((v) => v.normaal[1] > 0.99)!.index;
    const lijm = [{ blok: "A", index: boven, punten: [[0, 2, 0], [80, 2, 0], [80, 2, 4], [0, 2, 4]] as Vec3[] }];
    const tel = (svg: string) => (svg.match(/fill-opacity="0.28"/g) ?? []).length;
    const zonder = tel(teken(beeld({ delen: [deel(plaat)], lijm })));
    expect(zonder).toBeGreaterThan(0);
    const inslag = { id: "P1:i", punten: [[0, 2, 0], [80, 2, 0], [80, 2, 10], [0, 2, 10]] as Vec3[], materiaal: mat, rol: "inslag", kaal: true, vastOp: `A#${boven}` };
    expect(tel(teken(beeld({ delen: [deel(plaat)], papier: [inslag], lijm })))).toBeGreaterThan(zonder);
    // los papier (niet vast op dit vlak): de lijm staat er niet boven
    expect(tel(teken(beeld({ delen: [deel(plaat)], papier: [{ ...inslag, vastOp: undefined }], lijm })))).toBe(zonder);
  });
  it("SH3f: de hoofdmaat ligt niet achter een deel als een andere maat te zien is", () => {
    for (const id of ["o2", "o3", "o3a", "o4"] as const) {
      const o = nieuwOntwerpVan(id, "nl", undefined, id);
      const beelden = maakBeeldmodel(o, berekenTemplate(o)).model.stappen.flatMap((s) => s.beelden);
      for (const b of beelden) {
        const hoofd = b.maten.find((x) => x.hoofd && x.waarde > 0);
        if (!hoofd || !maatBedekt(b, hoofd)) continue;
        const s = b.schaal ?? 1;
        expect(b.maten.filter((x) => x !== hoofd && x.waarde > 0 && !x.tegen && x.waarde * s < 8 && !maatBedekt(b, x)).map((x) => x.naam), id + " " + b.id).toEqual([]);
      }
    }
    // o2: de loep staat op "achter" (de spleet); V915 (0.9.7): "voor" (de buitenrand) lag achter de bak die boven zijn plaats hangt en
    // staat nu in het beeld zelf, aan het eind bij de lezer
    const o = nieuwOntwerpVan("o2", "nl", undefined, "o2");
    const b = maakBeeldmodel(o, berekenTemplate(o)).model.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.plaatsSpleetRand")!;
    expect(b.maten.find((x) => x.hoofd)!.naam).toBe("achter");
    expect(b.maten.find((x) => x.naam === "voor")!.toon).toBe(true);
    expect(maatBedekt(b, b.maten.find((x) => x.naam === "voor")!)).toBe(false);
  });
});

describe("HM6c (plan 0.8.1, P7, blinde lezer ronde 3): een pijl bij het vel dat op zijn plaats ligt", () => {
  it("velOpPlaat en strookBegin: één rechte pijl van 1 mm die op het actiepaneel eindigt, niet op het midden", () => {
    let n = 0;
    for (const id of ["o2", "d3", "bakkentoren"] as const) {
      const o = nieuwOntwerpVan(id, "nl", undefined, id);
      const beelden = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model.stappen.flatMap((s) => s.beelden);
      for (const b of beelden.filter((x) => x.zin.sleutel === "beeld.velOpPlaat" || x.zin.sleutel === "beeld.strookBegin")) {
        n++;
        const recht = b.pijlen.filter((p) => p.soort === "recht");
        expect(recht.length, id + " " + b.id).toBe(1);
        const p = recht[0]!;
        expect(p.vast).toBe("eind");
        expect(Math.hypot(p.van[0] - p.naar[0], p.van[1] - p.naar[1], p.van[2] - p.naar[2])).toBeCloseTo(1, 6);
        // het eind ligt in het vlak van een actiepaneel: de afstand tot het vlak door drie punten is 0
        const opVlak = b.papier.filter((q) => q.actie && q.punten.length >= 3).some((q) => {
          const [a, c, d] = q.punten as [Vec3, Vec3, Vec3];
          const e1 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
          const nn = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
          const l = Math.hypot(nn[0]!, nn[1]!, nn[2]!);
          return l > 0 && Math.abs(((p.naar[0] - a[0]) * nn[0]! + (p.naar[1] - a[1]) * nn[1]! + (p.naar[2] - a[2]) * nn[2]!) / l) < 0.01;
        });
        expect(opVlak, id + " " + b.id).toBe(true);
        // de pijl gaat niet door karton: het begin ligt niet in een blok
        // (V954: een schuin staand blok, DZL van D3, in zijn eigen stand: zijn omhulling is veel groter dan de plaat)
        const inBlok = b.delen.some((dl) => { const v = vormVan(dl.blok); const q = matPunt(inverseMat(v.matrix), p.van); return !dl.geest && [0, 1, 2].every((i) => q[i]! > v.min[i]! + 0.01 && q[i]! < v.max[i]! - 0.01); });
        expect(inBlok, id + " " + b.id).toBe(false);
      }
    }
    expect(n).toBeGreaterThan(8);
  });
});

describe("SH3g (plan 0.8.1, P7): de aanslagmaat staat in het beeld waar zij te zien is", () => {
  // KH2d (plan 0.8.1, P8): het voorbeeld van SH3g (o5-klein, "20 mm") was de hoogte van het vak, gelezen als afstand tot
  // de rand. Die maat bestaat niet meer; geen geval van de matrix heeft nu een verplaatste maat.
  // O-095-12 (0.9.7, stap C2; V822; GV3): de plank staat nu op haar mal, met de hoogte van het vak als maat van die mal; de "2 mm
  // van de achterrand" (de dikte van de achterwand) staat er niet meer
  it("KH2d, V822: o5-klein en d2-klein: de legplank staat op haar mal; geen beeld aandrukken met een maat en geen maat tot de voorrand", () => {
    for (const id of ["o5-klein", "d2-klein"]) {
      const o = matrix().find((x) => x.id === id)!.maak();
      const beelden = maakBeeldmodel(o, berekenTemplate(o)).model.stappen.flatMap((s) => s.beelden);
      const inzet = beelden.filter((b) => /^beeld\.legplank(en)?(OpMal|Aan)$/.test(b.zin.sleutel));
      expect(inzet.length, id).toBeGreaterThan(0);
      for (const b of inzet) {
        const mal = Number(/mal van ([\d,]+) mm/.exec(zinTekst(tk, b.zin))![1]!.replace(",", "."));
        expect(b.maten.some((x) => x.waarde === mal), id).toBe(true);
      }
      expect(beelden.some((b) => b.zin.sleutel === "beeld.inzetAchter"), id).toBe(false);
      // (V916: alleen de middendriehoeken van d2 hebben hun maat van 2 mm in het beeld van het aandrukken)
      expect(beelden.filter((b) => b.zin.sleutel === "beeld.aandrukkenMeetVoor").map((b) => b.zin.waarden!.actie), id).toEqual(id === "d2-klein" ? ["MD1", "MD2"] : []);
      expect(beelden.flatMap((b) => b.maten).some((x) => x.naam === "voor" && x.waarde > 5), id).toBe(false);
    }
  });
  it("een beeld aandrukken zonder verplaatste maat houdt zijn zin", () => {
    const o = nieuwOntwerpVan("o2", "nl", undefined, "o2");
    const beelden = maakBeeldmodel(o, berekenTemplate(o)).model.stappen.flatMap((s) => s.beelden);
    expect(beelden.some((b) => b.zin.sleutel.startsWith("beeld.aandrukkenMeet"))).toBe(false);
    expect(beelden.some((b) => b.zin.sleutel === "beeld.aandrukken")).toBe(true);
  });
});
