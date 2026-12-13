// Bouwplan 0.8.8, stap C (SD13–SD15, SD21–SD24): werk aan de snelheid verandert geen uitvoer (G15). Per kandidaat een
// test die de nieuwe code vergelijkt met de oude manier van rekenen (de oude code staat hier als referentie).
import { describe, expect, it } from "vitest";
import { diepteFunctie, dot, gevuldeVakken, zichtDeel, inCamera, maakRaster, omhullingOpPapier, orakel, orakelStukken, randAfstand, veelhoekenVan, zichtbaarVanKijker, type Stuk, type Veelhoek } from "../src/boxbuilder/kern/instructie/raster";
import { bspStukken } from "../src/boxbuilder/teken/bsp";
import { CAMERAS } from "../src/boxbuilder/kern/instructie/camera";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { draaiMat, hoekenVan, matPunt, transformeer, type Blok3D, type Mat, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { doos, lichaam, overlapMetDozen, overlapVolume } from "../src/boxbuilder/kern/instructie/geometrie";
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
function maakRasterOud(vh: Veelhoek[], k: Kijk, opties: { raster?: number; mee?: (v: Veelhoek) => boolean; kader?: { minX: number; minY: number; maxX: number; maxY: number } } = {}): { winnaar: Int32Array; nx: number; ny: number; lijst: Veelhoek[] } {
  const mee = opties.mee ?? ((v: Veelhoek) => !v.geest);
  const lijst = vh.map((v) => inCamera(v, k)).filter((v) => mee(v) && zichtbaarVanKijker(v));
  const kader = opties.kader ?? omhullingOpPapier(lijst);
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
  return { winnaar, nx, ny, lijst };
}

/** `zichtDeel` van v0.8.7, letterlijk (met het oude raster). */
function zichtDeelOud(vh: Veelhoek[], doel: (v: Veelhoek) => boolean, k: Kijk, raster = 120): number {
  const doelen = vh.filter(doel);
  if (doelen.length === 0) return 1;
  const kader = omhullingOpPapier(vh.map((v) => inCamera(v, k)));
  const alles = maakRasterOud(vh, k, { raster, kader, mee: (v) => !v.geest || doel(v) });
  const alleen = maakRasterOud(doelen, k, { raster, kader, mee: () => true });
  let totaal = 0;
  let zicht = 0;
  for (let c = 0; c < alleen.winnaar.length; c++) {
    if (alleen.winnaar[c]! < 0) continue;
    totaal++;
    const w = alles.winnaar[c]!;
    if (w >= 0 && doel(alles.lijst[w]!)) zicht++;
  }
  return totaal === 0 ? 1 : zicht / totaal;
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

describe("SD14 a: het volle raster alleen in de vakjes van het doel (zichtDeel, maakGeesten)", () => {
  it("zichtDeel is gelijk aan v0.8.7: elk beeld van de Naaidoos, elke camera, elk deel als doel", () => {
    const o = nieuwOntwerpVan("o2", "nl", undefined, "o2");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    let n = 0;
    for (const b of model.stappen.flatMap((s) => s.beelden).slice(0, 8)) {
      const vh = veelhoekenVan(b);
      for (const deel of [...new Set(vh.map((v) => v.deel))].slice(0, 6)) {
        const doel = (v: Veelhoek) => v.deel === deel;
        for (const k of CAMERAS) for (const raster of [48, 120]) {
          expect(Object.is(zichtDeel(vh, doel, k, raster), zichtDeelOud(vh, doel, k, raster))).toBe(true);
          n++;
        }
      }
    }
    expect(n).toBeGreaterThan(100);
  });

  it("willekeurige veelhoeken met geesten: zichtDeel gelijk; buiten de vakjes van het doel blijft het raster leeg", () => {
    const vh = willekeurigeVeelhoeken(40, 5).map((v, i) => (i % 5 === 0 ? { ...v, geest: true } : v));
    for (const k of CAMERAS)
      for (let i = 0; i < 40; i += 3) {
        const doel = (v: Veelhoek) => v.id === `w${i}` || v.id === `w${i + 1}`;
        expect(Object.is(zichtDeel(vh, doel, k, 90), zichtDeelOud(vh, doel, k, 90))).toBe(true);
      }
    const r = maakRaster(vh, CAMERAS[0]!, { raster: 60, mee: () => true, vakken: { x0: 10, x1: 20, y0: 5, y1: 30 } });
    const vak = gevuldeVakken(r)!;
    expect(vak.x0).toBeGreaterThanOrEqual(10);
    expect(vak.x1).toBeLessThanOrEqual(20);
    expect(vak.y0).toBeGreaterThanOrEqual(5);
    expect(vak.y1).toBeLessThanOrEqual(30);
    const vol = maakRaster(vh, CAMERAS[0]!, { raster: 60, mee: () => true });
    for (let c = 0; c < r.winnaar.length; c++) {
      const gx = c % r.nx;
      const gy = Math.floor(c / r.nx);
      expect(r.winnaar[c]).toBe(gx >= 10 && gx <= 20 && gy >= 5 && gy <= 30 ? vol.winnaar[c] : -1);
    }
  });
});

// ------------------------------------------------------------------ SD14 b: het orakel met omhullende rechthoeken

type Opties = { punten?: number; schaal?: number; rand?: number; zaad?: number };

/** `orakel` van v0.8.7, letterlijk. */
function orakelOud(vh: Veelhoek[], volgorde: string[], k: Kijk, opties: Opties = {}): { goed: number; getest: number; deel: number } {
  const n = opties.punten ?? 2000;
  const schaal = opties.schaal ?? 1;
  const rand = (opties.rand ?? 0.3) / schaal;
  const lijst = vh.map((v) => inCamera(v, k)).filter((v) => !v.geest && zichtbaarVanKijker(v));
  const plaats = new Map(volgorde.map((id, i) => [id, i]));
  const p2 = lijst.map((v) => v.punten.map(projecteer));
  const dz = lijst.map(diepteFunctie);
  const om = omhullingOpPapier(lijst);
  let zaad = opties.zaad ?? 12345;
  const willekeurig = () => {
    zaad = (zaad * 1103515245 + 12345) % 2147483648;
    return zaad / 2147483648;
  };
  let goed = 0;
  let getest = 0;
  for (let i = 0; i < n * 4 && getest < n; i++) {
    const x = om.minX + (om.maxX - om.minX) * willekeurig();
    const y = om.minY + (om.maxY - om.minY) * willekeurig();
    let wz = -1;
    let bz = -Infinity;
    let wp = -1;
    let bp = -Infinity;
    let opRand = false;
    for (let j = 0; j < lijst.length; j++) {
      if (!binnenOud(p2[j]!, x, y)) continue;
      if (randAfstand(p2[j]!, x, y) < rand) opRand = true;
      const d = dz[j]!(x, y);
      if (d > bz) {
        bz = d;
        wz = j;
      }
      const pl = plaats.get(lijst[j]!.id) ?? plaats.get(lijst[j]!.deel) ?? -1;
      if (pl > bp) {
        bp = pl;
        wp = j;
      }
    }
    if (wz < 0 || opRand) continue;
    getest++;
    if (wz === wp || (wp >= 0 && lijst[wp]!.deel === lijst[wz]!.deel && dot(lijst[wp]!.normaal, lijst[wz]!.normaal) > 0.999)) goed++;
  }
  return { goed, getest, deel: getest === 0 ? 1 : goed / getest };
}

/** `orakelStukken` van v0.8.7, letterlijk. */
function orakelStukkenOud(vh: Veelhoek[], stukken: Stuk[], k: Kijk, opties: Opties = {}): { goed: number; getest: number; deel: number } {
  const n = opties.punten ?? 2000;
  const rand = (opties.rand ?? 0.3) / (opties.schaal ?? 1);
  const lijst = vh.map((v) => inCamera(v, k)).filter((v) => !v.geest && zichtbaarVanKijker(v));
  const p2 = lijst.map((v) => v.punten.map(projecteer));
  const dz = lijst.map(diepteFunctie);
  const s2 = stukken.map((s) => s.punten.map(projecteer));
  const om = omhullingOpPapier(lijst);
  let zaad = opties.zaad ?? 12345;
  const willekeurig = () => {
    zaad = (zaad * 1103515245 + 12345) % 2147483648;
    return zaad / 2147483648;
  };
  let goed = 0;
  let getest = 0;
  for (let i = 0; i < n * 4 && getest < n; i++) {
    const x = om.minX + (om.maxX - om.minX) * willekeurig();
    const y = om.minY + (om.maxY - om.minY) * willekeurig();
    let wz = -1;
    let bz = -Infinity;
    let opRand = false;
    for (let j = 0; j < lijst.length; j++) {
      if (!binnenOud(p2[j]!, x, y)) continue;
      if (randAfstand(p2[j]!, x, y) < rand) opRand = true;
      const d = dz[j]!(x, y);
      if (d > bz) {
        bz = d;
        wz = j;
      }
    }
    if (wz < 0 || opRand) continue;
    let wp = -1;
    for (let j = stukken.length - 1; j >= 0; j--) {
      if (!stukken[j]!.geest && binnenOud(s2[j]!, x, y)) {
        wp = j;
        break;
      }
    }
    getest++;
    const z = lijst[wz]!;
    const s = wp >= 0 ? stukken[wp]! : undefined;
    if (s && (s.id === z.id || (s.deel === z.deel && dot(s.normaal, z.normaal) > 0.999))) goed++;
  }
  return { goed, getest, deel: getest === 0 ? 1 : goed / getest };
}

describe("SD14 b: het orakel met omhullende rechthoeken geeft dezelfde telling als zonder (G15)", () => {
  it("de beelden van de Naaidoos: orakelStukken (BSP) en orakel (een volgorde), elke telling gelijk", () => {
    const o = nieuwOntwerpVan("o2", "nl", undefined, "o2");
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const beelden = model.stappen.flatMap((s) => s.beelden).slice(0, 10);
    for (const b of beelden) {
      const vh = veelhoekenVan(b);
      const opties = { punten: 800, ...(b.schaal ? { schaal: b.schaal } : {}) };
      const st = bspStukken(vh, b.camera);
      const oud = orakelStukkenOud(vh, st, b.camera, opties);
      expect(oud.getest).toBeGreaterThan(0);
      expect(orakelStukken(vh, st, b.camera, opties)).toEqual(oud);
      // een volgorde die vaak fout is: de ids omgekeerd
      const volgorde = vh.map((v) => v.id).reverse();
      expect(orakel(vh, volgorde, b.camera, opties)).toEqual(orakelOud(vh, volgorde, b.camera, opties));
    }
  });

  it("willekeurige veelhoeken (ook randen precies op de omhullende rechthoek), elke camera", () => {
    const vh = willekeurigeVeelhoeken(30, 11);
    for (const k of CAMERAS) {
      const st = vh.map((v) => inCamera(v, k)).map((v) => ({ id: v.id, deel: v.deel, normaal: v.normaal, punten: v.punten }));
      expect(orakelStukken(vh, st, k, { punten: 1500 })).toEqual(orakelStukkenOud(vh, st, k, { punten: 1500 }));
      const volgorde = vh.map((v) => v.id);
      expect(orakel(vh, volgorde, k, { punten: 1500, rand: 0 })).toEqual(orakelOud(vh, volgorde, k, { punten: 1500, rand: 0 }));
    }
  });
});

// ------------------------------------------------------------------ SD14 c: de botsingen

function matPuntOud(m: Mat, p: Vec3): Vec3 {
  return [0, 1, 2].map((r) => m[r * 4]! * p[0] + m[r * 4 + 1]! * p[1] + m[r * 4 + 2]! * p[2] + m[r * 4 + 3]!) as Vec3;
}
function doosOud(b: Blok3D): { min: Vec3; max: Vec3 } {
  const h = hoekenVan(b);
  return { min: [0, 1, 2].map((i) => Math.min(...h.map((p) => p[i]!))) as Vec3, max: [0, 1, 2].map((i) => Math.max(...h.map((p) => p[i]!))) as Vec3 };
}
function overlapVolumeOud(a: Blok3D, b: Blok3D): number {
  const da = doosOud(a);
  const db = doosOud(b);
  const lo = [0, 1, 2].map((i) => Math.max(da.min[i]!, db.min[i]!));
  const hi = [0, 1, 2].map((i) => Math.min(da.max[i]!, db.max[i]!));
  const d = [0, 1, 2].map((i) => hi[i]! - lo[i]!);
  if (d.some((x) => x <= 1e-9)) return 0;
  const vol = d[0]! * d[1]! * d[2]!;
  const recht = (x: Blok3D) => !x.vorm && !x.prisma;
  if (recht(a) && recht(b)) return vol;
  const la = lichaam(a);
  const lb = lichaam(b);
  const n = 8;
  let in_ = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const p: Vec3 = [lo[0]! + ((i + 0.5) / n) * d[0]!, lo[1]! + ((j + 0.5) / n) * d[1]!, lo[2]! + ((k + 0.5) / n) * d[2]!];
    if (la.every((v) => dot(v.n, p) < v.c - 1e-6) && lb.every((v) => dot(v.n, p) < v.c - 1e-6)) in_++;
  }
  return (vol * in_) / n ** 3;
}

function willekeurigeBlokken(n: number, zaad: number): Blok3D[] {
  const r = lcg(zaad);
  const uit: Blok3D[] = [];
  for (let i = 0; i < n; i++) {
    const min: Vec3 = [Math.round(r() * 60), Math.round(r() * 60), Math.round(r() * 60)];
    const max: Vec3 = [min[0] + 1 + Math.round(r() * 40), min[1] + 1 + Math.round(r() * 40), min[2] + 1 + Math.round(r() * 40)];
    let b: Blok3D = { id: `b${i}`, code: "X", groep: "wand", materiaal: "karton", min, max };
    if (r() < 0.2) b = { ...b, prisma: { as: 1, punten: [[min[0], min[2]], [max[0], min[2]], [min[0], max[2]]] } };
    const keus = r();
    if (keus < 0.3) b = transformeer(b, draaiMat([30, 30, 30], [0, 0, 1], r() * Math.PI));
    else if (keus < 0.5) b = transformeer(b, [1, 0, 0, r() * 5, 0, 1, 0, -0, 0, 0, 1, 0] as unknown as Mat);
    uit.push(b);
  }
  return uit;
}

describe("SD14 c: de botsingen geven dezelfde uitkomst als in v0.8.7 (G15)", () => {
  it("matPunt, doos en overlapVolume: elke waarde gelijk (ook −0)", () => {
    const blokken = willekeurigeBlokken(60, 3);
    const m = draaiMat([1, 2, 3], [0.6, 0, 0.8], 0.7);
    for (const p of [[0, 0, 0], [-0, 1e-12, -5], [123.25, -7.5, 1e9]] as Vec3[]) expect(Object.is(matPunt(m, p)[0], matPuntOud(m, p)[0]) && matPunt(m, p).every((x, i) => Object.is(x, matPuntOud(m, p)[i]))).toBe(true);
    let raak = 0;
    for (const a of blokken) {
      const da = doos(a);
      const oud = doosOud(a);
      expect([...da.min, ...da.max].every((x, i) => Object.is(x, [...oud.min, ...oud.max][i]))).toBe(true);
      for (const b of blokken) {
        const v = overlapVolume(a, b);
        expect(Object.is(v, overlapVolumeOud(a, b))).toBe(true);
        expect(Object.is(overlapMetDozen(a, b, da, doos(b)), v)).toBe(true);
        if (v > 0 && a !== b) raak++;
      }
    }
    expect(raak).toBeGreaterThan(50);
  });
});
