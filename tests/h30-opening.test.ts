// Bouwplan 0.8.6, stap H (spoor B): H30, opening (OP1–OP9), MD14 en MD15, getest op een proefplaat, zonder module.
// De proefplaat is de voorwand B van de Doos met luikjes (27.17): 244 × 72 met een gat van 70 × 56, 166 van de
// linkerrand en 8 van de onderrand (DT2, OP5). t = 2, p = 0,2, o = 15. MT15: stuklijst, aftekentekening (2 plaatsmaten
// en de maat), print 1:1, 3D zonder naad, beeld zonder naad, BC2 door een gat.
import { describe, expect, it } from "vitest";
import { plaat, type Plaat } from "../src/boxbuilder/kern/bouwstenen/karton";
import {
  gatBlokken,
  gatFlappen,
  gatLijnen,
  gatRuimte,
  inv7,
  metGaten,
  OPENING,
  plaatsOpeningen,
  plaatToevoeging,
  soortOpening,
} from "../src/boxbuilder/kern/bouwstenen/opening";
import { stukNaden, stukRanden } from "../src/boxbuilder/kern/stuk";
import { vlakkenVan, type Vlak3 } from "../src/boxbuilder/kern/zicht";
import { blokTussen, omhulling, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { overlapVolume } from "../src/boxbuilder/kern/instructie/geometrie";
import { veelhoekenVan, zichtDeel } from "../src/boxbuilder/kern/instructie/raster";
import { kartonAftekeningen } from "../src/boxbuilder/kern/kartonindeling";
import { gatenOpVel, tekenAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { inhoudVan, tegelSvg } from "../src/boxbuilder/teken/tegel";
import { tegelsMetInhoud, verdeelInTegels } from "../src/boxbuilder/kern/tegels";
import { polygoonUitslag, rechthoekDeel } from "../src/boxbuilder/kern/bekleding/schuin";
import { strookRondom } from "../src/boxbuilder/kern/bekleding/vormen";
import { snijoverzicht } from "../src/boxbuilder/kern/snijoverzicht";
import { openingSnijden, papierInsnijden } from "../src/boxbuilder/kern/instructie/opening";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { bouwBak } from "../src/boxbuilder/kern/bouwstenen/bak";
import { gelijkeIndeling, vakMaten } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { schotDikte } from "../src/boxbuilder/kern/bouwstenen/schotten";
import { vertaal, vul } from "../src/i18n";
/** Een tekst uit nl.json met de waarden ingevuld. */
const vt = (s: string, w: Record<string, string | number> = {}) => vul(vertaal("nl", s as never), Object.fromEntries(Object.entries(w).map(([k, v]) => [k, String(v)])));
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { bouwvolgorde } from "../src/boxbuilder/kern/instructie/bouwen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { modulaireVoorbeelden } from "./helpers/composities";

const t = 2;
const p = 0.2;
const o = 15;

/** De proefplaat: B voor van de Doos met luikjes, 244 × 72, met een gat van 70 × 56 op 166 en 8. */
const GAT = { x: 166, y: 8, l: 70, b: 56 };
const voorwand = (): Plaat => metGaten({ ...plaat("B", 244, 72, "overig", 1) }, [GAT]);
/** De plaat staand aan de voorkant (+z), de buitenkant naar voor: x langs de lengte, y omhoog. */
const wandBlok = (): Blok3D => blokTussen("B1", "B", "bak", [-122, 0, 40], [122, 72, 40 + t]);
const ASSEN = { u: 0, v: 1 } as const;

const tk = { t: (s: string, w?: Record<string, string | number>) => vt(s, w), g: (n: number) => String(Math.round(n * 10) / 10).replace(".", ",") };
const tekst = (b: Beeld) => vt(b.zin.sleutel, Object.fromEntries(Object.entries(b.zin.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? tk.g(v) : v])));

describe("H30, OP1, OP2, MD14: drie bewerkingen; de app kiest de soort", () => {
  it("MD14: Plaat.gaten met Gat = { x, y, l, b }; een plaat zonder gaten blijft gelijk (G1, G2)", () => {
    const b = voorwand();
    expect(b.gaten).toEqual([GAT]);
    expect(b.lengte).toBe(244);
    expect(b.breedte).toBe(72);
    const zonder = plaat("B", 244, 72, "overig", 1);
    expect(metGaten(zonder, [])).toEqual(zonder);
    expect("gaten" in zonder).toBe(false);
  });

  it("OP2: vol over de hele lengte; uitsparing aan de onder- of bovenrand; anders een gat", () => {
    const m = { lengte: 244, breedte: 72 };
    expect(soortOpening(m, { x0: 0, x1: 244, y0: 0, y1: 41.5 })).toBe("vol");
    expect(soortOpening(m, { x0: 71.5, x1: 132.5, y0: 0, y1: 29.5 })).toBe("uitsparing");
    expect(soortOpening(m, { x0: 116.5, x1: 136.5, y0: 62, y1: 72 })).toBe("uitsparing");
    expect(soortOpening(m, { x0: 166, x1: 236, y0: 8, y1: 64 })).toBe("gat");
  });
});

describe("H30, OP3: randen (voorstel V17: 8 / 10 / 20)", () => {
  it("de grenzen", () => {
    expect(OPENING).toEqual({ rand: 8, tussen: 10, min: 20 });
  });

  it("DT2: de doorsnede van de cel, naar binnen op 0,5, met 8 rondom: gat 70 × 56 op 166 en 8", () => {
    const r = plaatsOpeningen([{ x0: 165.93, x1: 239.4, y0: 2.2, y1: 68.9 }], { lengte: 244, breedte: 72 }, "binnen");
    expect(r.weigering).toBeUndefined();
    expect(r.openingen).toEqual([{ x0: 166, x1: 236, y0: 8, y1: 64 }]);
  });

  it("twee lades voor in vak 2 en vak 3 van de Lege basisdoos (niveau 1 van 30): elke opening wijkt de helft", () => {
    const ts = schotDikte(t, p);
    const lBak = bouwBak(200, 130, 70, t, p);
    const v = vakMaten(gelijkeIndeling("lengte", [3]), lBak.netto, ts).rijen[0]!.vakken[0]!;
    // het ladevak (tussen de steunen) langs de voorwand, vanaf de linkerrand; de onderkant op de vloer (uitsparing)
    const vak2 = { x0: t + p + v + ts + ts, x1: t + p + 2 * v + ts - ts, y0: 0, y1: 29.5 };
    const vak3 = { x0: t + p + 2 * v + 2 * ts + ts, x1: lBak.B.lengte - t - p - ts, y0: 0, y1: 29.5 };
    const r = plaatsOpeningen([vak2, vak3], { lengte: lBak.B.lengte, breedte: lBak.B.breedte }, "buiten");
    expect(r.weigering).toBeUndefined();
    // regeldocument OP3: vak 2 eindigt op 130,5 en vak 3 begint op 141; vak 3 eindigt op 196 (8 van de rand)
    expect(r.openingen[0]!.x1).toBe(130.5);
    expect(r.openingen[1]!.x0).toBe(141);
    expect(r.openingen[1]!.x1).toBe(196);
    // een uitsparing aan de onderrand blijft aan de onderrand
    expect(r.openingen.every((x) => x.y0 === 0)).toBe(true);
  });

  it("te klein: een deurtje in een bak met Hi = 33 (19 hoog): weigering met reden en remedie", () => {
    const r = plaatsOpeningen([{ x0: 20, x1: 80, y0: 2.2, y1: 30 }], { lengte: 100, breedte: 35 }, "binnen");
    expect(r.weigering).toEqual({ reden: "weiger.openingLaag.reden", remedie: "weiger.openingLaag.remedie", waarden: { maat: 19, min: 20 } });
    const s = plaatsOpeningen([{ x0: 5, x1: 22, y0: 0, y1: 20 }], { lengte: 100, breedte: 35 }, "buiten");
    expect(s.weigering?.reden).toBe("weiger.openingSmal.reden");
    for (const k of ["openingLaag", "openingSmal"]) {
      expect(vt(`weiger.${k}.reden`, { maat: "19", min: "20" })).toMatch(/19.*20/);
      expect(vt(`weiger.${k}.remedie`)).toMatch(k === "openingLaag" ? /Maak de doos hoger/ : /Kies minder vakken/);
    }
  });
});

describe("H30, OP4: stuklijst en kartonindeling (MT15)", () => {
  it('de toevoeging "met gat l × b" of "met uitsparing"', () => {
    expect(plaatToevoeging(voorwand())).toEqual({ sleutel: "stuklijst.metGat", waarden: { l: 70, b: 56 } });
    expect(vt("stuklijst.metGat", { l: "70", b: "56" })).toBe("met gat 70 × 56");
    expect(vt("stuklijst.metUitsparing")).toBe("met uitsparing");
    expect(plaatToevoeging(plaat("B", 244, 72, "overig"))).toBeUndefined();
  });

  it("de kartonindeling rekent met de omvattende rechthoek: dezelfde plaats als zonder gat", () => {
    const met = kartonAftekeningen([voorwand()]);
    const zonder = kartonAftekeningen([plaat("B", 244, 72, "overig")]);
    expect(met.map((a) => a.delen.map((d) => [d.label, d.x, d.y, d.draai]))).toEqual(zonder.map((a) => a.delen.map((d) => [d.label, d.x, d.y, d.draai])));
  });

  it("het snijoverzicht houdt een plaat met een gat apart en toont het gat", () => {
    const regel = (x: Plaat) => ({ ...x, label: x.code, dikte: t });
    const r = snijoverzicht({ karton: [regel(voorwand()), regel(plaat("B", 244, 72, "overig"))], vrij: [], meldingen: [] });
    expect(r).toHaveLength(2);
    expect(r.find((x) => x.gaten)?.gaten).toEqual([GAT]);
  });
});

describe("H30, OP5: aftekentekening en print 1:1 (MT15)", () => {
  const a = kartonAftekeningen([voorwand()])[0]!;
  const gaten = gatenOpVel(a, { karton: [voorwand()] });

  it("elk gat: twee plaatsmaten (vanaf de linkerrand en de onderrand) en zijn lengte en hoogte", () => {
    expect(gaten).toHaveLength(1);
    expect(gaten[0]!.vanLinks).toBe(166);
    expect(gaten[0]!.vanOnder).toBe(8);
    expect([gaten[0]!.l, gaten[0]!.b]).toEqual([70, 56]);
    // de omtrek ligt binnen het deel op het vel (de plaats volgt de kartonindeling, ook gedraaid)
    const d = a.delen[0]!;
    const xs = d.contour.map((q) => q.x);
    const ys = d.contour.map((q) => q.y);
    for (const q of gaten[0]!.omtrek) {
      expect(q.x).toBeGreaterThanOrEqual(Math.min(...xs) - 1e-9);
      expect(q.x).toBeLessThanOrEqual(Math.max(...xs) + 1e-9);
      expect(q.y).toBeGreaterThanOrEqual(Math.min(...ys) - 1e-9);
      expect(q.y).toBeLessThanOrEqual(Math.max(...ys) + 1e-9);
    }
  });

  it("de tekening toont de omtrek, 166, 8 en 70 × 56", () => {
    const tt = { titel: "Grijsbord", vanafLinks: "vanaf linkerrand", vanafBoven: "vanaf bovenrand", controleblok: "Controle", details: "Details", recht: "recht", schuin: "schuin", inzetPunt: () => "", gedeeldeSnee: () => "", gedeeldeSchuin: () => "", snijSchuinNa: () => "", inzetAantal: () => "", legenda: [] as [string, "snij"][], getal: tk.g, deelnaam: (l: string) => l };
    const svg = tekenAftekening(a, tt, "#ccc", [], gaten);
    expect(svg).toContain('data-gat="omtrek"');
    for (const [soort, w] of [["links", "166"], ["onder", "8"], ["maat", "70 × 56"]]) expect(svg).toMatch(new RegExp(`data-gat-maat="${soort}"[^>]*>${w}<`));
  });

  it("de print 1:1 toont de omtrek van het gat", () => {
    const ind = verdeelInTegels(a.vel);
    const tegels = tegelsMetInhoud(ind, inhoudVan(a));
    const svgs = tegels.map((tg) => tegelSvg(a, ind, tg, "#ccc", { printinstructie: "", controle: "", overzicht: "", titel: "", getal: tk.g }, undefined, [], gaten));
    expect(svgs.some((s) => s.includes('data-gat="omtrek"'))).toBe(true);
  });
});

describe("H30, OP6: bekleden (BK1 uitgebreid), flap t + o, ten hoogste de halve opening (V33)", () => {
  it("gat 70 × 56: flap 2 + 15 = 17 aan elke rand; gat 30 × 20: 10 aan de lange randen, 15 aan de korte", () => {
    expect(gatFlappen({ x: 0, y: 0, l: 70, b: 56 }, t, o)).toEqual({ onder: 17, boven: 17, links: 17, rechts: 17 });
    expect(gatFlappen({ x: 0, y: 0, l: 30, b: 20 }, t, o)).toEqual({ onder: 10, boven: 10, links: 15, rechts: 15 });
  });

  it("V44: ten hoogste t + de afstand tot de plaatrand − 1 (H3): DT2 onder en boven 9, links 17, rechts 9", () => {
    // H30, OP6, besluit V44: het gat ligt 8 van de onder-, boven- en rechterrand van B (244 × 72) en 166 van links
    expect(gatFlappen(GAT, t, o, { x0: 0, y0: 0, x1: 244, y1: 72 })).toEqual({ onder: 9, boven: 9, links: 17, rechts: 9 });
    // ver van de randen: t + o (V33)
    expect(gatFlappen({ x: 50, y: 50, l: 70, b: 56 }, t, o, { x0: 0, y0: 0, x1: 300, y1: 200 })).toEqual({ onder: 17, boven: 17, links: 17, rechts: 17 });
  });

  it("de lijnen in het papier: de randen van het gat zijn vouwlijnen; insnijden van hoek naar hoek tot de ingekorte flappen", () => {
    const l = gatLijnen({ x: 0, y: 0, l: 70, b: 56 }, gatFlappen({ x: 0, y: 0, l: 70, b: 56 }, t, o));
    expect(l.vouwlijnen).toHaveLength(4);
    // 4 sneden van een hoek langs de diagonaal en 4 sneden waar de flap is ingekort
    expect(l.sneden).toHaveLength(8);
    // elke snede op een diagonaal begint in een hoek van het gat
    const hoeken = [[0, 0], [70, 0], [70, 56], [0, 56]];
    const diag = l.sneden.filter((s) => hoeken.some(([x, y]) => s[0][0] === x && s[0][1] === y));
    expect(diag).toHaveLength(4);
    // de flap onder: ingekort op 17 (de snede ligt op y = 17)
    expect(l.sneden.some((s) => s[0][1] === 17 && s[1][1] === 17)).toBe(true);
    // gat 30 × 20: de flappen onder en boven zijn niet ingekort (10 = de halve opening): geen snede op y = 10
    const k = gatLijnen({ x: 0, y: 0, l: 30, b: 20 }, gatFlappen({ x: 0, y: 0, l: 30, b: 20 }, t, o));
    expect(k.sneden.filter((s) => Math.abs(s[0][1] - s[1][1]) < 1e-9 && Math.abs(s[0][0] - s[1][0]) > 1e-9)).toHaveLength(0);
  });

  it("vrij-plaat (BK3) met een gat: de uitslag krijgt de lijnen van het gat; zonder gat gelijk aan nu (G1)", () => {
    const deel = rechthoekDeel("plaat", 244, 72, [o, o, o, o]);
    const zonder = polygoonUitslag("buiten", deel, t);
    const met = polygoonUitslag("buiten", { ...deel, gaten: [GAT] }, t);
    expect(polygoonUitslag("buiten", { ...deel, gaten: [] }, t)).toEqual(zonder);
    expect(met.contour).toEqual(zonder.contour);
    expect(met.vouwlijnen.length).toBe(zonder.vouwlijnen.length + 4);
    // besluit V47: de sneden van het gat horen bij "na drogen snijden", niet bij de sneden vóór het plakken
    expect(met.sneden ?? []).toEqual(zonder.sneden ?? []);
    expect(met.naDrogenSnijden.length - zonder.naDrogenSnijden.length).toBe(8);
    // het gat ligt op zijn plaats in het vel: 166 + 15 van de linkerrand van het vel, de bovenrand van het gat op
    // 15 + (72 − 64) van de bovenrand (y naar beneden)
    const v = met.vouwlijnen.slice(-4).flatMap((x) => [x.van, x.naar]);
    expect(Math.min(...v.map((q) => q.x))).toBe(166 + o);
    expect(Math.max(...v.map((q) => q.x))).toBe(236 + o);
    expect(Math.min(...v.map((q) => q.y))).toBe(o + 8);
  });

  it("MD15: Opening met x0 en x1: een uitsparing aan de onderrand; zonder x0 en x1 een volle opening zoals nu", () => {
    const m = { Ho: 70, t, o };
    const vol = strookRondom("buiten", 200, 130, m as never, { openingen: [{ wand: "voor", z0: 0, z1: 40 }] });
    const deel = strookRondom("buiten", 200, 130, m as never, { openingen: [{ wand: "voor", z0: 0, z1: 40, x0: 60, x1: 120 }] });
    expect(deel[0]!.contour).not.toEqual(vol[0]!.contour);
    // de inkeping in de onderrand is 60 breed (de opening), met de omslag o naar binnen aan beide zijden
    const onder = Math.max(...deel[0]!.contour.map((q) => q.y));
    const xs = deel[0]!.contour.filter((q) => q.y < onder - 1e-9 && q.y > onder - o - 40 - 1e-9 && q.y > 70).map((q) => q.x);
    expect(xs.length).toBeGreaterThan(0);
    // een gat (z0 > 0 en x0, x1): de vouwlijnen en sneden van het gat in de strook
    const gat = strookRondom("buiten", 200, 130, m as never, { openingen: [{ wand: "voor", z0: 10, z1: 50, x0: 60, x1: 120 }] });
    const gewoon = strookRondom("buiten", 200, 130, m as never);
    expect(gat[0]!.contour).toEqual(gewoon[0]!.contour);
    expect(gat[0]!.vouwlijnen.length).toBe(gewoon[0]!.vouwlijnen.length + 4);
    // besluit V47: de 8 sneden van het gat na het drogen
    expect(gat[0]!.sneden ?? []).toEqual(gewoon[0]!.sneden ?? []);
    expect(gat[0]!.naDrogenSnijden.length).toBe(gewoon[0]!.naDrogenSnijden.length + 8);
  });
});

describe("H30, OP7 (H1): een plaat met een gat is één plaat, zonder naad (MT15)", () => {
  const delen = gatBlokken(wandBlok(), [GAT], ASSEN);

  it("H1, de keuze: gesplitste blokken. Een blok met de omvattende doos botst met het deurtje; de delen niet", () => {
    // het deurtje (65 × 53) in het gat, vlak met de buitenkant
    const deur = blokTussen("D", "D", "deur", [-122 + 166 + 1.5, 8 + 1.5, 40], [-122 + 166 + 1.5 + 65, 8 + 1.5 + 53, 40 + t]);
    // een "echte vorm met een gat" in Blok3D heeft dezelfde min/max als de hele plaat: elke bestaande controle die met
    // dozen rekent (botsing, overlap, contact, baan) ziet het gat niet
    expect(overlapVolume(deur, wandBlok())).toBeGreaterThan(1000);
    // de gesplitste blokken: geen overlap, zonder één regel in die controles te veranderen
    for (const d of delen) expect(overlapVolume(deur, d)).toBe(0);
  });

  it("de delen vullen de plaat min het gat; samen één stuk (`stuk`)", () => {
    expect(delen.length).toBe(8);
    const vol = (b: Blok3D) => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
    expect(delen.reduce((s, d) => s + vol(d), 0)).toBeCloseTo(244 * 72 * t - 70 * 56 * t, 6);
    expect(new Set(delen.map((d) => d.stuk))).toEqual(new Set(["B1"]));
    expect(new Set(delen.map((d) => d.code))).toEqual(new Set(["B"]));
    expect(omhulling(delen)).toEqual(omhulling([wandBlok()]));
    // geen gat: het blok zelf
    expect(gatBlokken(wandBlok(), [], ASSEN)).toEqual([wandBlok()]);
  });

  it("OP2, OP7, DT4 (stap M, MT12): een uitsparing naast het gat: het stuk tussen beide is even hoog als het gat", () => {
    // een lade op de bodem (uitsparing 60 × 30, links) en het deurtje (gat 70 × 56): de snede op 30 loopt alleen door
    // de kolom van de uitsparing; het linnen van het deurtje ligt op één stuk naast het gat
    const u = { x: 10, y: 0, l: 60, b: 30 };
    const d = gatBlokken(wandBlok(), [GAT, u], ASSEN);
    const vol = (b: Blok3D) => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
    expect(d.reduce((s, x) => s + vol(x), 0)).toBeCloseTo((244 * 72 - 70 * 56 - 60 * 30) * t, 6);
    const naast = d.filter((x) => x.max[0] === -122 + 166 && x.min[0] === -122 + 70);
    expect(naast.map((x) => [x.min[1], x.max[1]])).toEqual([[0, 8], [8, 64], [64, 72]]);
  });

  it("3D zonder naad: alleen de randen van de plaat en van het gat (12 + 12)", () => {
    const r = [...stukRanden(delen).values()].flat();
    expect(r).toHaveLength(24);
    // geen rand ligt binnen het voorvlak (z = 42) of het achtervlak, behalve op de omtrek van de plaat of van het gat
    const opRand = (x: number, y: number) => [-122, 122, 44, 114].some((a) => Math.abs(x - a) < 1e-9) || [0, 72, 8, 64].some((a) => Math.abs(y - a) < 1e-9);
    for (const [a, b] of r) {
      const m: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      expect(opRand(m[0], m[1]), `rand ${JSON.stringify([a, b])}`).toBe(true);
    }
    // de naden tussen de delen (bijv. x = 44 onder het gat, y = 0 … 8) zijn er niet
    expect(r.some(([a, b]) => a[0] === 44 && b[0] === 44 && Math.max(a[1], b[1]) <= 8 && a[2] === b[2])).toBe(false);
  });

  it("beeld zonder naad: de vlakken tussen de delen vallen weg, de naden hebben geen lijn", () => {
    const naden = stukNaden(delen);
    const binnen = [...naden.values()].filter((x) => x === "binnen").length;
    // 8 delen in een ring: 8 raakvlakken, elk aan twee kanten
    expect(binnen).toBe(16);
    const beeld = { delen: delen.map((blok) => ({ blok, rol: "rest" as const })), papier: [] };
    const vh = veelhoekenVan(beeld);
    expect(vh.some((v) => naden.get(v.id) === "binnen")).toBe(false);
    // op het voorvlak: elke rand is een rand van de plaat of van het gat, of heeft geen lijn
    for (const v of vh.filter((x) => x.normaal[2] > 0.99)) {
      v.punten.forEach((a, i) => {
        const b = v.punten[(i + 1) % v.punten.length]!;
        const mx = (a[0] + b[0]) / 2;
        const my = (a[1] + b[1]) / 2;
        const echt = (Math.abs(mx + 122) < 1e-9 || Math.abs(mx - 122) < 1e-9 || Math.abs(my) < 1e-9 || Math.abs(my - 72) < 1e-9) || (mx >= 44 - 1e-9 && mx <= 114 + 1e-9 && my >= 8 - 1e-9 && my <= 64 + 1e-9);
        if (!echt) expect(v.geenRand?.[i], `${v.id} rand ${i}`).toBe(true);
      });
    }
  });

  it("RC1 (stap M): skelet bouwen zet een plaat met een gat in één keer; de blokken van één stuk zijn één groep", () => {
    const bodem = blokTussen("A", "A", "bak", [-122, -2, -40], [122, 0, 42]);
    const groepen = bouwvolgorde([bodem, ...delen]);
    expect(groepen).toHaveLength(2);
    expect(new Set(groepen[1]!.map((b) => b.id))).toEqual(new Set(delen.map((d) => d.id)));
  });

  it.each([
    ["Doos met luikjes (deurtje)", () => voorbeeld("luikjes")],
    ["lade met een uitsparing", () => modulaireVoorbeelden().find((c) => c.id === "modulair-lade-uitsparing@standaard")!.maak()],
    ["twee openingen in één wand", () => modulaireVoorbeelden().find((c) => c.id === "modulair-twee-openingen@standaard")!.maak()],
  ])("RC1 (stap M), %s: in 'bak bouwen' komt elke plaat één keer; geen plaat wordt op zichzelf gezet", (_n, maak) => {
    const o = maak();
    const { model } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    const stap = model.stappen.find((s) => s.id === "bak.skelet")!;
    const zinnen = stap.beelden.filter((b) => b.soort === "plaatsen").map((b) => tekst(b));
    const genoemd = stap.beelden.filter((b) => b.soort === "plaatsen").flatMap((b) => b.noemt ?? []);
    expect(genoemd.length, zinnen.join(" | ")).toBe(new Set(genoemd).size);
    for (const z of zinnen) {
      const m = /van (\S+) en zet (?:hem|ze) (?:op|tegen) (.+)\.$/.exec(z);
      if (m) expect(m[2]!.split(/, | en /), z).not.toContain(m[1]);
    }
  });

  it("BC2 door een gat: een deel achter de plaat is door het gat te zien; zonder gat niet", () => {
    const achter: Blok3D = blokTussen("X", "X", "doel", [-122 + 180, 20, 20], [-122 + 220, 50, 22]);
    const doel = (v: { deel: string }) => v.deel === "X";
    const met = zichtDeel(veelhoekenVan({ delen: [...delen.map((blok) => ({ blok, rol: "rest" as const })), { blok: achter, rol: "actie" as const }], papier: [] }), doel, "boven-voor-rechts");
    const zonder = zichtDeel(veelhoekenVan({ delen: [{ blok: wandBlok(), rol: "rest" as const }, { blok: achter, rol: "actie" as const }], papier: [] }), doel, "boven-voor-rechts");
    expect(met).toBeGreaterThan(0.3);
    expect(zonder).toBeLessThan(0.05);
  });
});

describe("H30, OP8 en OP6: de recepten 'opening snijden' en 'papier in de opening insnijden'", () => {
  it("OP8: één beeld per plaat met een gat, met 166, 8 en 70 × 56", () => {
    const beelden = openingSnijden({ platen: [voorwand()], stap: 3, groep: "proef", t });
    expect(beelden).toHaveLength(1);
    const b = beelden[0]!;
    expect(b.soort).toBe("snijden");
    expect(b.symbolen.map((s) => s.soort)).toContain("snijden");
    expect(b.maten.map((m) => m.waarde).sort((x, y) => x - y)).toEqual([8, 56, 70, 166]);
    expect(tekst(b)).toBe("Snijd in B een gat van 70 × 56 mm: links 166, onder 8 mm.");
    // het gat is één plaat zonder naad: de delen van de plaat zijn één stuk; het uitgesneden stuk is het actiedeel
    expect(new Set(b.delen.filter((d) => d.rol !== "actie").map((d) => d.blok.stuk))).toEqual(new Set(["B"]));
    expect(b.delen.filter((d) => d.rol === "actie")).toHaveLength(1);
    // de code één keer
    expect(b.delen.filter((d) => d.code).length).toBe(1);
    expect(beeldSvg(b, { kader: { x: 0, y: 0, b: 100, h: 80 }, actie: "#d2462b", lijm: "#2f6f9f", patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => c, getal: tk.g })).toContain("<path");
  });

  it("OP2, OP7 (stap M, MT12): een uitsparing en een gat in één wand (een lade op de bodem naast een deurtje): één plaat", () => {
    // de vorm van de plaat met de uitsparing in de onderrand (bouw.ts, MD14) en het gat van het deurtje
    const u = { x: 10, y: 0, l: 60, b: 30 };
    const wand: Plaat = { ...plaat("WG1", 244, 72, "overig"), vorm: [[0, 0], [u.x, 0], [u.x, u.b], [u.x + u.l, u.b], [u.x + u.l, 0], [244, 0], [244, 72], [0, 72]], uitsparingen: [u], gaten: [{ x: 166, y: 8, l: 70, b: 56, zonderFlap: "links" }] };
    const [b, ...rest] = openingSnijden({ platen: [wand], stap: 3, groep: "proef", t });
    expect(rest).toHaveLength(0);
    expect(tekst(b!)).toBe("Snijd de 2 openingen uit WG1: maten van links en onder in het beeld.");
    expect(new Set(b!.delen.filter((d) => d.rol !== "actie").map((d) => d.blok.stuk))).toEqual(new Set(["WG1"]));
    expect(b!.delen.filter((d) => d.rol === "actie")).toHaveLength(2);
    // geen deel van de plaat ligt in de uitsparing of in het gat
    const plaatDelen = b!.delen.filter((d) => d.rol !== "actie").map((d) => d.blok);
    const opp = plaatDelen.reduce((s, x) => s + (x.max[0] - x.min[0]) * (x.max[2] - x.min[2]), 0);
    expect(Math.round(opp)).toBe(244 * 72 - 60 * 30 - 70 * 56);
    // het papier insnijden: alleen in het gat
    expect(papierInsnijden({ plaat: wand, stap: 5, groep: "proef", t, o, kleur: "#7a9cc6" }).map((x) => x.soort)).toEqual(["snijden", "vouwen"]);
  });

  it("een plaat zonder gat of uitsparing: geen beeld", () => {
    expect(openingSnijden({ platen: [plaat("B", 244, 72, "overig")], stap: 3, groep: "proef", t })).toHaveLength(0);
  });

  it("OP6: insnijden van hoek naar hoek (de flappen 9 en 17, besluit V44), daarna de flappen om de randen vouwen", () => {
    const beelden = papierInsnijden({ plaat: voorwand(), stap: 5, groep: "proef", t, o, kleur: "#7a9cc6" });
    expect(beelden.map((b) => b.soort)).toEqual(["snijden", "vouwen"]);
    const [a, b] = beelden as [Beeld, Beeld];
    expect(tekst(a)).toBe("Snijd het papier in het gat van hoek naar hoek; flappen 9 en 17 mm.");
    expect(tekst(b)).toBe("Vouw de flappen om de randen van het gat en wrijf ze aan.");
    // het papier in het gat is het actiedeel; de lijnen van het insnijden staan erop
    expect(a.papier.some((x) => x.actie)).toBe(true);
    expect(a.richtlijnen.length).toBe(8);
    // V44: een maat per lengte: 9 (onder, boven en rechts) en 17 (links)
    expect(a.maten.map((m) => m.waarde).sort((x, y) => x - y)).toEqual([9, 17]);
    // gevouwen: 4 flappen, elk een deel tegen de rand (t) en een deel op de binnenkant (9 − t of 17 − t)
    expect(b.papier.filter((x) => x.actie)).toHaveLength(8);
    expect(a.omgedraaid && b.omgedraaid).toBe(true);
  });

  it("besluit V98 (stap J): de flappen 9 en 17 als een hoek: twee maten met één eindpunt (één ketting, SH3b), zodat beide in de loep staan", () => {
    const [a] = papierInsnijden({ plaat: voorwand(), stap: 5, groep: "proef", t, o, kleur: "#7a9cc6" }) as [Beeld];
    const [m9, m17] = [a.maten.find((m) => m.waarde === 9)!, a.maten.find((m) => m.waarde === 17)!];
    expect(m9.hoofd).toBe(true);
    const zelfde = (p: number[], q: number[]) => p.every((x, i) => Math.abs(x - q[i]!) < 1e-9);
    expect([m9.van, m9.naar].some((p) => [m17.van, m17.naar].some((q) => zelfde(p, q)))).toBe(true);
  });
});

describe("H30, OP9: invariant INV7 (op een proefgeval)", () => {
  const delen = gatBlokken(wandBlok(), [GAT], ASSEN);
  const [ruimte] = gatRuimte(wandBlok(), [GAT], ASSEN);
  const deur = blokTussen("D", "D", "deur", [-122 + 166 + 1.5, 8 + 1.5, 40], [-122 + 166 + 1.5 + 65, 8 + 1.5 + 53, 40 + t]);

  it("één opening, één deurtje, dicht ligt alleen het deurtje in de opening: geen fout", () => {
    expect(inv7([{ ...ruimte!, id: "B1.gat1", delen: [{ id: "deur", blokken: ["D"] }] }], [...delen, deur])).toEqual([]);
  });

  it("geen deel, twee delen, of een ander blok in de opening: een fout", () => {
    expect(inv7([{ ...ruimte!, id: "B1.gat1", delen: [] }], [...delen, deur])).toHaveLength(1);
    expect(inv7([{ ...ruimte!, id: "B1.gat1", delen: [{ id: "deur", blokken: ["D"] }, { id: "lade", blokken: ["L"] }] }], [...delen, deur])).toHaveLength(1);
    const steun = blokTussen("S", "S", "steun", [-122 + 200, 0, 40.5], [-122 + 210, 30, 41.5]);
    const f = inv7([{ ...ruimte!, id: "B1.gat1", delen: [{ id: "deur", blokken: ["D"] }] }], [...delen, deur, steun]);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatch(/S/);
  });
});

describe("H30, OP7: stukNaden rekent met de hoeken als getallen op een rij (0.9.0, RS2) en geeft dezelfde uitkomst", () => {
  // de vorige vorm van stukNaden (0.8.8), letterlijk: de vergelijking per punt
  const naief = (blokken: Blok3D[]): Map<string, "binnen" | boolean[]> => {
    const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const zelfde = (a: Vec3, b: Vec3) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(a[2] - b[2]) < 1e-6;
    const inVlak = (x: Vlak3, y: Vlak3) => Math.abs(dot(x.normaal, x.punten[0]!) - dot(x.normaal, y.punten[0]!)) < 1e-6;
    const zelfdeRand = (a: [Vec3, Vec3], b: [Vec3, Vec3]) => (zelfde(a[0], b[0]) && zelfde(a[1], b[1])) || (zelfde(a[0], b[1]) && zelfde(a[1], b[0]));
    const randen = (v: Vlak3): [Vec3, Vec3][] => v.punten.map((p, i) => [p, v.punten[(i + 1) % v.punten.length]!]);
    const uit = new Map<string, "binnen" | boolean[]>();
    const vlakken = blokken.flatMap((b) => vlakkenVan(b));
    const binnen = new Set<Vlak3>();
    for (const x of vlakken) for (const y of vlakken) {
      if (x.blok === y.blok || dot(x.normaal, y.normaal) > -0.999 || !inVlak(x, y)) continue;
      if (x.punten.length === y.punten.length && x.punten.every((p) => y.punten.some((q) => zelfde(p, q)))) binnen.add(x);
    }
    for (const v of binnen) uit.set(`${v.blok}#${v.index}`, "binnen");
    const buiten = vlakken.filter((v) => !binnen.has(v));
    for (const x of buiten) {
      const buren = buiten.filter((y) => y.blok !== x.blok && dot(x.normaal, y.normaal) > 0.999 && inVlak(x, y));
      const geen = randen(x).map((r) => buren.some((y) => randen(y).some((s) => zelfdeRand(r, s))));
      if (geen.some(Boolean)) uit.set(`${x.blok}#${x.index}`, geen);
    }
    return uit;
  };
  const verschuif = (b: Blok3D, d: Vec3): Blok3D => ({ ...b, min: [b.min[0] + d[0], b.min[1] + d[1], b.min[2] + d[2]], max: [b.max[0] + d[0], b.max[1] + d[1], b.max[2] + d[2]] });

  it("gelijk aan de vorige vorm: hele getallen, halve millimeters en een verschil onder 1e-6", () => {
    const delen = gatBlokken(wandBlok(), [GAT], ASSEN);
    for (const d of [[0, 0, 0], [0.5, 0.25, 0.125], [1e-7, -3e-7, 2e-7]] as Vec3[]) {
      const blokken = delen.map((b) => verschuif(b, d));
      expect([...stukNaden(blokken)]).toEqual([...naief(blokken)]);
    }
    // één deel 1e-7 opzij (nog dezelfde hoek) en één deel 1e-5 opzij (geen naad meer): zoals de vorige vorm
    const klein = delen.map((b, i) => (i === 0 ? verschuif(b, [1e-7, 0, 0]) : b));
    const groot = delen.map((b, i) => (i === 0 ? verschuif(b, [1e-5, 0, 0]) : b));
    expect([...stukNaden(klein)]).toEqual([...naief(klein)]);
    expect([...stukNaden(groot)]).toEqual([...naief(groot)]);
    expect([...stukNaden(groot)]).not.toEqual([...stukNaden(delen)]);
  });
});
