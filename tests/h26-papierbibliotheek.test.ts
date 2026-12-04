// H26 (plan 0.8.2, E): papierbibliotheek (PB), papier in 3D (PR) en de draai (PO). Kern, geen DOM.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { draaiVan, zetDraai } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { normaliseerDraai, papierAssen, papierUv, vlakMidden } from "../src/boxbuilder/kern/bekleding/papieruv";
import {
  dpiVan,
  gemiddeldeKleur,
  hoogteUitScan,
  leesBibliotheek,
  maatUitDpi,
  naamUitBestand,
  scanformaat,
  schrijfBibliotheek,
  verhoudingWijktAf,
  voegBibliotheekPapierToe,
  vrijeNaam,
  werkbeeldMaat,
  type PapierRegel,
} from "../src/boxbuilder/kern/papierbibliotheek";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

/** Een PNG-kop met IHDR en pHYs (pixels per meter); de rest doet er voor de kern niet toe. */
function png(ppm?: number): Uint8Array {
  const b: number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const blok = (soort: string, data: number[]) => {
    const n = data.length;
    b.push((n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...[...soort].map((c) => c.charCodeAt(0)), ...data, 0, 0, 0, 0);
  };
  const u32 = (x: number) => [(x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255];
  blok("IHDR", [...u32(40), ...u32(20), 8, 6, 0, 0, 0]);
  if (ppm) blok("pHYs", [...u32(ppm), ...u32(ppm), 1]);
  blok("IDAT", [0]);
  return Uint8Array.from(b);
}

/** Een JPG-kop met JFIF (eenheid 1 = dpi). */
function jpg(dpi?: number): Uint8Array {
  const kop = [0xff, 0xd8];
  const app0 = dpi ? [0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255, 0, 0] : [];
  return Uint8Array.from([...kop, ...app0, 0xff, 0xda, 0, 2]);
}

const regel: PapierRegel = { id: "pb1", naam: "Marmer blauw", breedte: 500, hoogte: 700, looprichting: "hoogte", soort: "papier", kleur: "#336699", origineel: "pb1.origineel.png", werkbeeld: "pb1.werkbeeld.jpg", toegevoegd: "2026-12-04" };

describe("PB3: bibliotheek.json met zod", () => {
  it("schrijven en lezen; een fout bestand geeft een lege lijst", () => {
    expect(leesBibliotheek(schrijfBibliotheek([regel]))).toEqual([regel]);
    expect(leesBibliotheek("{kapot")).toEqual([]);
    expect(leesBibliotheek(JSON.stringify({ versie: 1, papieren: [{ id: "x" }] }))).toEqual([]);
    expect(leesBibliotheek(null)).toEqual([]);
  });
});

describe("PB4: toegestane scans: JPG, PNG, WebP", () => {
  it("formaat uit de eerste bytes; TIFF = null", () => {
    expect(scanformaat(png())).toBe("png");
    expect(scanformaat(jpg())).toBe("jpg");
    expect(scanformaat(Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe("webp");
    expect(scanformaat(Uint8Array.from([0x49, 0x49, 0x2a, 0x00]))).toBeNull();
  });
});

describe("PB5: werkbeeld: lange zijde ≤ 4096 en ≤ de grootste textuur", () => {
  it("verkleinen met dezelfde verhouding", () => {
    expect(werkbeeldMaat({ breedte: 8000, hoogte: 6000 })).toEqual({ breedte: 4096, hoogte: 3072 });
    expect(werkbeeldMaat({ breedte: 3000, hoogte: 6000 }, 2048)).toEqual({ breedte: 1024, hoogte: 2048 });
    expect(werkbeeldMaat({ breedte: 300, hoogte: 200 })).toEqual({ breedte: 300, hoogte: 200 });
  });
});

describe("PB7: maat uit de resolutie", () => {
  it("PNG pHYs en JPG JFIF; zonder resolutie null", () => {
    // 11811 px/m = 300 dpi (afgerond)
    const d = dpiVan(png(11811))!;
    expect(d.x).toBeCloseTo(300, 0);
    expect(dpiVan(jpg(300))).toEqual({ x: 300, y: 300 });
    expect(dpiVan(png())).toBeNull();
    expect(dpiVan(jpg())).toBeNull();
    expect(maatUitDpi({ breedte: 3000, hoogte: 1500 }, { x: 300, y: 300 })).toEqual({ breedte: 254, hoogte: 127 });
  });
});

describe("PB8: verhouding van de scan en de maat", () => {
  it("meer dan 2 % verschil = waarschuwing; Hoogte uit de scan nemen", () => {
    expect(verhoudingWijktAf({ breedte: 500, hoogte: 250 }, { breedte: 2000, hoogte: 1000 })).toBe(false);
    expect(verhoudingWijktAf({ breedte: 500, hoogte: 260 }, { breedte: 2000, hoogte: 1000 })).toBe(true);
    expect(verhoudingWijktAf({ breedte: 500, hoogte: 254 }, { breedte: 2000, hoogte: 1000 })).toBe(false);
    expect(hoogteUitScan(500, { breedte: 2000, hoogte: 1000 })).toBe(250);
  });
});

describe("PB6, PB11: namen", () => {
  it("bestandsnaam zonder extensie; Beide bewaren = <naam> 2", () => {
    expect(naamUitBestand("C:\\scans\\Marmer blauw.png")).toBe("Marmer blauw");
    expect(vrijeNaam(["Marmer", "Marmer 2"], "Marmer")).toBe("Marmer 3");
    expect(vrijeNaam(["Marmer"], "Linnen")).toBe("Linnen");
  });
});

describe("B5: gemiddelde kleur van de scan", () => {
  it("rgba → hex", () => {
    expect(gemiddeldeKleur([255, 0, 0, 255, 0, 0, 255, 255])).toBe("#800080");
  });
});

describe("PB15, PB17, PB18: papier uit de bibliotheek in het palet", () => {
  const o = nieuwOntwerpVan("o2", "nl");
  it("extra rol met naam, kleur, soort, bibliotheek en één vel met maat en looprichting", () => {
    const { ontwerp, id } = voegBibliotheekPapierToe(o, regel);
    const p = ontwerp.papiersoorten!.find((x) => x.id === id)!;
    expect(p).toMatchObject({ naam: "Marmer blauw", kleur: "#336699", soort: "papier", bibliotheek: "pb1" });
    expect(p.vellen).toEqual([{ breedte: 500, hoogte: 700, aantal: 1, looprichting: "hoogte" }]);
    expect(ontwerp.papiersoorten!.length).toBe(o.papiersoorten!.length + 1);
  });
  it("PB17: opnieuw kiezen geeft geen tweede rol", () => {
    const een = voegBibliotheekPapierToe(o, regel);
    const twee = voegBibliotheekPapierToe(een.ontwerp, regel);
    expect(twee.id).toBe(een.id);
    expect(twee.ontwerp.papiersoorten!.length).toBe(een.ontwerp.papiersoorten!.length);
  });
  it("PB18, V4: bewaren → openen: bibliotheek blijft", () => {
    const { ontwerp } = voegBibliotheekPapierToe(o, regel);
    const g = leesOntwerp(schrijfOntwerp(ontwerp));
    expect(g.ok).toBe(true);
    if (g.ok) expect(g.ontwerp.papiersoorten!.some((p) => p.bibliotheek === "pb1")).toBe(true);
  });
});

describe("PR10: papierUv (ware maat, rechtop, doorlopend)", () => {
  const staand = { punten: [[0, 0, 0], [100, 0, 0], [100, 50, 0], [0, 50, 0]] as Vec3[], normaal: [0, 0, 1] as Vec3 };
  it("staand vlak 100 × 50, vel 200 × 100: UV-breedte 0,5 en UV-hoogte 0,5 (geen rek)", () => {
    const uv = papierUv(staand, [50, 25, 0], { breedte: 200, hoogte: 100 });
    const us = uv.map((x) => x[0]);
    const vs = uv.map((x) => x[1]);
    expect(Math.max(...us) - Math.min(...us)).toBeCloseTo(0.5, 9);
    expect(Math.max(...vs) - Math.min(...vs)).toBeCloseTo(0.5, 9);
    // het midden van het vlak = het midden van de scan
    expect((Math.max(...us) + Math.min(...us)) / 2).toBeCloseTo(0.5, 9);
  });
  it("PR3: boven op het staande vlak = v groter; rechts = u groter (van buiten gezien)", () => {
    const uv = papierUv(staand, [50, 25, 0], { breedte: 200, hoogte: 100 });
    expect(uv[3]![1]).toBeGreaterThan(uv[0]![1]);
    expect(uv[1]![0]).toBeGreaterThan(uv[0]![0]);
    // de achterkant (normaal −z), van buiten gezien: rechts = −x
    expect(papierAssen([0, 0, -1]).rechts).toEqual([-1, 0, 0]);
  });
  it("PR3: liggend vlak: boven = −z", () => {
    const a = papierAssen([0, 1, 0]);
    expect(a.boven.map((x) => x + 0)).toEqual([0, 0, -1]);
    expect(a.rechts.map((x) => x + 0)).toEqual([1, 0, 0]);
    const uv = papierUv({ punten: [[0, 0, 0], [0, 0, -10]], normaal: [0, 1, 0] }, [0, 0, 0], { breedte: 100, hoogte: 100 });
    expect(uv[1]![1]).toBeGreaterThan(uv[0]![1]);
  });
  it("PR4: twee blokken naast elkaar in één vlak: de UV loopt door", () => {
    const links = { punten: [[0, 0, 0], [60, 0, 0], [60, 50, 0], [0, 50, 0]] as Vec3[], normaal: [0, 0, 1] as Vec3 };
    const rechts = { punten: [[60, 0, 0], [100, 0, 0], [100, 50, 0], [60, 50, 0]] as Vec3[], normaal: [0, 0, 1] as Vec3 };
    const m = vlakMidden([links, rechts]);
    expect(m).toEqual([50, 25, 0]);
    const a = papierUv(links, m, { breedte: 200, hoogte: 100 });
    const b = papierUv(rechts, m, { breedte: 200, hoogte: 100 });
    expect(a[1]).toEqual(b[0]);
    expect(a[2]).toEqual(b[3]);
  });
  it("PR3: ook een schuin vlak heeft boven ≈ omhoog en geen rek", () => {
    const n: Vec3 = [Math.SQRT1_2, 0, Math.SQRT1_2];
    const { rechts, boven } = papierAssen(n);
    expect(boven[1]).toBeCloseTo(1, 9);
    expect(Math.hypot(...rechts)).toBeCloseTo(1, 9);
    expect(rechts[0] * boven[0] + rechts[1] * boven[1] + rechts[2] * boven[2]).toBeCloseTo(0, 9);
  });
});

describe("PO1, PO2, PO8: draai", () => {
  it("normaliseren op stappen van 90", () => {
    expect([normaliseerDraai(-90), normaliseerDraai(360), normaliseerDraai(450), normaliseerDraai(180)]).toEqual([270, 0, 90, 180]);
  });
  it("PO2: bij 90° draait boven mee (boven = de oude rechts), geen rek", () => {
    const a = papierAssen([0, 0, 1], 0);
    const b = papierAssen([0, 0, 1], 90);
    expect(b.boven).toEqual(a.rechts);
    expect(b.rechts.map((x) => x + 0)).toEqual(a.boven.map((x) => -x + 0));
    const uv = papierUv({ punten: [[0, 0, 0], [100, 0, 0], [100, 50, 0], [0, 50, 0]], normaal: [0, 0, 1] }, [50, 25, 0], { breedte: 200, hoogte: 100 }, 90);
    const us = uv.map((x) => x[0]);
    const vs = uv.map((x) => x[1]);
    // het vlak (100 breed, 50 hoog) ligt nu dwars op het vel: 50 / 200 en 100 / 100
    expect(Math.max(...us) - Math.min(...us)).toBeCloseTo(0.25, 9);
    expect(Math.max(...vs) - Math.min(...vs)).toBeCloseTo(1, 9);
  });
  it("PO8: zetDraai op één vlak; andere vlakken met hetzelfde papier veranderen niet; bewaren → openen; Rechtop = 0", () => {
    const o = nieuwOntwerpVan("o2", "nl");
    const vlakken = (o.bekleding ?? []).map((b) => b.vlakken);
    const doel = vlakken[0]!;
    const papier = o.bekleding![0]!.papier;
    const ander = o.bekleding!.find((b) => b.papier === papier && b.vlakken !== doel)?.vlakken;
    const gedraaid = zetDraai(o, doel, 90);
    expect(draaiVan(gedraaid, doel)).toBe(90);
    if (ander) expect(draaiVan(gedraaid, ander)).toBe(0);
    const g = leesOntwerp(schrijfOntwerp(gedraaid));
    expect(g.ok).toBe(true);
    if (g.ok) expect(draaiVan(g.ontwerp, doel)).toBe(90);
    const terug = zetDraai(gedraaid, doel, 0);
    expect(draaiVan(terug, doel)).toBe(0);
    expect(terug.bekleding!.find((b) => b.vlakken === doel)).not.toHaveProperty("draai");
  });
});
