// Bouwplan 0.8.8, stap C (SD13–SD15, SD21–SD24): werk aan de snelheid verandert geen uitvoer (G15). Per kandidaat een
// test die de nieuwe code vergelijkt met de oude manier van rekenen (de oude code staat hier als referentie).
import { describe, expect, it } from "vitest";
import { diepteFunctie, inCamera, maakRaster, omhullingOpPapier, veelhoekenVan, zichtbaarVanKijker, type Veelhoek } from "../src/boxbuilder/kern/instructie/raster";
import { CAMERAS } from "../src/boxbuilder/kern/instructie/camera";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { projecteer, type Kijk } from "../src/boxbuilder/kern/zicht";

// ------------------------------------------------------------------ SD14 a: het raster per rij

/** De oude test per vakje (v0.8.7), letterlijk. */
function binnenOud(p: { x: number; y: number }[], x: number, y: number): boolean {
  let in_ = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i]!;
    const b = p[j]!;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
}

/** `maakRaster` van v0.8.7, letterlijk (alleen `binnen` heet hier `binnenOud`). */
function maakRasterOud(vh: Veelhoek[], k: Kijk, opties: { raster?: number; mee?: (v: Veelhoek) => boolean } = {}): { winnaar: Int32Array; nx: number; ny: number } {
  const mee = opties.mee ?? ((v: Veelhoek) => !v.geest);
  const lijst = vh.map((v) => inCamera(v, k)).filter((v) => mee(v) && zichtbaarVanKijker(v));
  const kader = omhullingOpPapier(lijst);
  const raster = opties.raster ?? 160;
  const stap = Math.max(kader.maxX - kader.minX, kader.maxY - kader.minY, 1e-6) / raster;
  const nx = Math.ceil((kader.maxX - kader.minX) / stap) + 1;
  const ny = Math.ceil((kader.maxY - kader.minY) / stap) + 1;
  const best = new Float64Array(nx * ny).fill(-Infinity);
  const winnaar = new Int32Array(nx * ny).fill(-1);
  lijst.forEach((v, i) => {
    const p2 = v.punten.map(projecteer);
    const dz = diepteFunctie(v);
    const x0 = Math.max(0, Math.floor((Math.min(...p2.map((p) => p.x)) - kader.minX) / stap));
    const x1 = Math.min(nx - 1, Math.ceil((Math.max(...p2.map((p) => p.x)) - kader.minX) / stap));
    const y0 = Math.max(0, Math.floor((Math.min(...p2.map((p) => p.y)) - kader.minY) / stap));
    const y1 = Math.min(ny - 1, Math.ceil((Math.max(...p2.map((p) => p.y)) - kader.minY) / stap));
    for (let gy = y0; gy <= y1; gy++) {
      for (let gx = x0; gx <= x1; gx++) {
        const x = kader.minX + gx * stap;
        const y = kader.minY + gy * stap;
        if (!binnenOud(p2, x, y)) continue;
        const d = dz(x, y);
        const c = gy * nx + gx;
        if (d > best[c]! + 1e-6) {
          best[c] = d;
          winnaar[c] = i;
        }
      }
    }
  });
  return { winnaar, nx, ny };
}

function gelijkRaster(vh: Veelhoek[], k: Kijk, raster: number, mee?: (v: Veelhoek) => boolean): number {
  const oud = maakRasterOud(vh, k, { raster, ...(mee ? { mee } : {}) });
  const nieuw = maakRaster(vh, k, { raster, ...(mee ? { mee } : {}) });
  expect([nieuw.nx, nieuw.ny]).toEqual([oud.nx, oud.ny]);
  expect(Array.from(nieuw.winnaar)).toEqual(Array.from(oud.winnaar));
  return oud.winnaar.filter((w) => w >= 0).length;
}

/** Een eenvoudige generator met een vast zaad (LCG). */
function lcg(zaad: number): () => number {
  let s = zaad >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function willekeurigeVeelhoeken(n: number, zaad: number): Veelhoek[] {
  const r = lcg(zaad);
  const uit: Veelhoek[] = [];
  for (let i = 0; i < n; i++) {
    const m = 3 + Math.floor(r() * 6);
    const cx = r() * 100;
    const cy = r() * 100;
    const cz = r() * 100;
    // een vlakke veelhoek (soms hol, soms met punten op een raster van 5 mm: randen precies op een rij)
    const grof = r() < 0.4;
    const punten: Vec3[] = [];
    for (let j = 0; j < m; j++) {
      const hoek = (j / m) * 2 * Math.PI;
      const straal = 10 + r() * 30 * (r() < 0.3 ? 0.3 : 1);
      let x = cx + straal * Math.cos(hoek);
      let z = cz + straal * Math.sin(hoek);
      if (grof) [x, z] = [Math.round(x / 5) * 5, Math.round(z / 5) * 5];
      punten.push([x, cy, z]);
    }
    uit.push({ id: `w${i}`, deel: `w${i}`, punten, normaal: [0, 1, 0] });
  }
  return uit;
}

describe("SD14 a: het raster per rij geeft per vakje dezelfde winnaar als de test per vakje (G15)", () => {
  it("willekeurige veelhoeken (ook hol, ook randen op een rij), vier camera's, rasters 37, 120 en 160", () => {
    const vh = willekeurigeVeelhoeken(40, 7);
    for (const k of CAMERAS) for (const raster of [37, 120, 160]) expect(gelijkRaster(vh, k, raster, () => true)).toBeGreaterThan(100);
  });

  it("de veelhoeken van echte beelden (Naaidoos): elke winnaar gelijk, met en zonder geesten", () => {
    const o = nieuwOntwerpVan("o2", "nl", undefined, "o2");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const beelden = model.stappen.flatMap((s) => s.beelden);
    expect(beelden.length).toBeGreaterThan(10);
    for (const b of beelden.slice(0, 12)) {
      const vh = veelhoekenVan(b);
      expect(gelijkRaster(vh, b.camera, 120)).toBeGreaterThan(0);
      gelijkRaster(vh, b.camera, 160, () => true);
    }
  });
});
