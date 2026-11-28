// Plan 0.7, S7, N5 (4.6): foto als onderlaag, zonder scherm.
import { describe, expect, it } from "vitest";
import { Bibliotheek, GeheugenBestanden } from "../../src/stab/bibliotheek/bibliotheek";
import { bewaarFoto, leesFoto, wisFoto } from "../../src/stab/bibliotheek/foto";
import { Ontwerp } from "../../src/stab/kern/ontwerp";
import { fotoNaarOntwerp, nieuweOnderlaag, ontwerpNaarFoto, svgMatrix, tweePunten, type Onderlaag } from "../../src/stab/kern/onderlaag";

const afstand = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe("N5: foto als onderlaag", () => {
  it("FO7: foto van 2000 px, twee punten op 210 mm afstand → 1 mm op het canvas = 1 mm op de foto (binnen 0,5 %)", () => {
    let o = nieuweOnderlaag("boek.jpg", 2000, 1500, 210);
    // de rug van kop tot staart: van pixel (150, 900) tot (1890, 920)
    const A: [number, number] = [150, 900];
    const B: [number, number] = [1890, 920];
    o = tweePunten(o, A, B, 210, false);
    expect(afstand(fotoNaarOntwerp(o, A), fotoNaarOntwerp(o, B))).toBeCloseTo(210, 6);
    // elk ander stuk van de foto: dezelfde schaal
    const C: [number, number] = [400, 200];
    const D: [number, number] = [1400, 1300];
    const mm = afstand(fotoNaarOntwerp(o, C), fotoNaarOntwerp(o, D));
    const mmVerwacht = (afstand(C, D) * 210) / afstand(A, B);
    expect(Math.abs(mm / mmVerwacht - 1)).toBeLessThan(0.005);
  });

  it("FO2/FO3: als rug: punt A op kop (0, 0), punt B op staart (rugmaat, 0); heen en terug geeft hetzelfde punt", () => {
    let o = nieuweOnderlaag("boek.jpg", 2000, 1500, 210);
    o = tweePunten(o, [150, 900], [1890, 1100], 210, true);
    const a = fotoNaarOntwerp(o, [150, 900]);
    const b = fotoNaarOntwerp(o, [1890, 1100]);
    expect(a[0]).toBeCloseTo(0, 6);
    expect(a[1]).toBeCloseTo(0, 6);
    expect(b[0]).toBeCloseTo(210, 6);
    expect(b[1]).toBeCloseTo(0, 6);
    // een punt boven de rug op de foto (kleinere v) ligt in het ontwerp boven de rugkant (y > 0)
    expect(fotoNaarOntwerp(o, [1000, 600])[1]).toBeGreaterThan(0);
    for (const p of [[0, 0], [2000, 1500], [777, 333]] as [number, number][]) {
      const q = ontwerpNaarFoto(o, fotoNaarOntwerp(o, p));
      expect(q[0]).toBeCloseTo(p[0], 6);
      expect(q[1]).toBeCloseTo(p[1], 6);
    }
  });

  it("schalen zonder rug houdt punt A op zijn plek; de SVG-matrix tekent hetzelfde als de rekenregel", () => {
    let o: Onderlaag = { ...nieuweOnderlaag("b.png", 1000, 800, 210), x: 12, y: 30, hoek: 15 };
    const A: [number, number] = [100, 200];
    const voor = fotoNaarOntwerp(o, A);
    o = tweePunten(o, A, [900, 260], 150, false);
    const na = fotoNaarOntwerp(o, A);
    expect(na[0]).toBeCloseTo(voor[0], 6);
    expect(na[1]).toBeCloseTo(voor[1], 6);
    // de matrix (a b c d e f) in ontwerpcoördinaten met y omhoog
    const [a, b, c, d, e, f] = svgMatrix(o);
    const p: [number, number] = [640, 480];
    const m = fotoNaarOntwerp(o, p);
    expect(a * p[0] + c * p[1] + e).toBeCloseTo(m[0], 6);
    expect(b * p[0] + d * p[1] + f).toBeCloseTo(m[1], 6);
  });

  it("nieuwe onderlaag: zo breed als de rug, half doorzichtig, zichtbaar, niet vergrendeld", () => {
    const o = nieuweOnderlaag("b.jpg", 2000, 1000, 210);
    expect(afstand(fotoNaarOntwerp(o, [0, 0]), fotoNaarOntwerp(o, [2000, 0]))).toBeCloseTo(210, 6);
    expect(o.dekking).toBe(0.5);
    expect(o.zichtbaar).toBe(true);
    expect(o.vergrendeld).toBe(false);
  });

  it("FO6: kopie naast het patroon met schaal en plaats in een klein bestand; niet in het patroonbestand", async () => {
    const b = new Bibliotheek(new GeheugenBestanden(), "D/Patronen");
    const it = await b.nieuw(Ontwerp.nieuw("Foto"));
    const voor = await b.fs.lees(it.path);
    const data = new Uint8Array([255, 216, 255, 1, 2, 3]);
    const o = tweePunten(nieuweOnderlaag("IMG_0001.JPG", 2000, 1500, 210), [150, 900], [1890, 920], 210, true);
    await bewaarFoto(b, it.name, data, "jpg", o);
    expect(await b.fs.bestaat(`D/Patronen/foto/foto_foto.jpg`)).toBe(true);
    expect(await b.fs.bestaat(`D/Patronen/foto/foto_foto.json`)).toBe(true);
    expect(await b.fs.lees(it.path)).toBe(voor);
    const terug = await leesFoto(b, it.name);
    expect(terug!.data).toEqual(data);
    expect(terug!.onderlaag).toEqual({ ...o, bestand: "foto_foto.jpg" });
    // alleen de plaats veranderen: de foto blijft
    await bewaarFoto(b, it.name, null, null, { ...o, dekking: 0.8 });
    expect((await leesFoto(b, it.name))!.onderlaag.dekking).toBe(0.8);
    // hernoemen neemt de foto mee
    const r = await b.hernoem(it, "Boek");
    expect((await leesFoto(b, r.name))!.onderlaag.bestand).toBe("boek_foto.jpg");
    await wisFoto(b, r.name);
    expect(await leesFoto(b, r.name)).toBeNull();
  });
});
