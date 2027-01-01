// 27.35 SA1, SA4, N54, K8, V954, V956, FA30 (0.9.12, fase F): de beelden van de kap van doos 1: elk vel om de goede randen, elk spiegelbeeld op
// zijn eigen kopwand, het geplakte papier blijft te zien, de regel van de sluiting, en de lade onder een kap. Zwaar: het beeldmodel.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import type { Beeld } from "../../../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zetEronder } from "../../../src/boxbuilder/vormen/zwenk/eronder";
import { doos1 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const maak = (o0 = doos1()) => { const o = vulBekleding(o0); const r = berekenTemplate(o); return { r, model: maakBeeldmodel(o, r, { camera: false }).model }; };
const D = maak();
const beelden = (x: typeof D, id: string) => x.model.stappen.find((s) => s.id === id)!.beelden;
const kap = D.r.modulair!.zwenk!.kap!;
type Vec = readonly number[];

/** Per omslag: ligt haar midden op een plaat (binnen) bij de rand van het scharnier, of bij de naad? In de assen van het beeld, uit de platen zelf. */
function randen(b: Beeld, romp: string) {
  const blok = (id: string) => b.delen.find((d) => d.blok.id === `${romp}~${id}`)!.blok;
  const [sz, sd] = [blok("SZ"), blok("SD")];
  const dun = (z: typeof sz) => [0, 1, 2].sort((p, q) => z.max[p]! - z.min[p]! - (z.max[q]! - z.min[q]!))[0]!;
  const as = { hoog: dun(sd), diep: dun(sz) };
  const midden = (z: { min: Vec; max: Vec }, i: number) => (z.min[i]! + z.max[i]!) / 2;
  // van het dak af (naar de onderrand) en van de lange wand af (naar de naad): 0 tot en met 1
  const deel = (p: Vec, i: number, van: typeof sz, langs: typeof sz) => { const [a, l] = [midden(van, i), langs.max[i]! - langs.min[i]!]; return Math.abs(p[i]! - a) / l; };
  return b.papier.filter((p) => p.actie && p.rol === "omslag").map((p) => {
    const m = [0, 1, 2].map((i) => (Math.min(...p.punten.map((q) => q[i]!)) + Math.max(...p.punten.map((q) => q[i]!))) / 2);
    return { onder: deel(m, as.hoog, sd, sz), naad: deel(m, as.diep, sz, sd) };
  });
}

describe("SA1, N54, K8, V954: de vouwbeelden van de twee helften", () => {
  for (const s of kap.schalen) {
    const zij = s.rand === "voor" ? "kapVoor" : "kapAchter";
    const lijst = beelden(D, `${s.romp}.buiten:${zij}.buiten`);
    const vouw = lijst.filter((b) => b.zin.sleutel === "beeld.vouwBinnen");
    it(`${zij}: vier vellen, elk met zijn eigen drie beelden (geen "× 2")`, () => {
      expect(lijst).toHaveLength(12);
      expect(new Set(vouw.map((b) => b.zin.vel)).size).toBe(4);
      expect(lijst.flatMap((b) => b.symbolen).filter((y) => y.soort === "herhaal")).toEqual([]);
    });
    it(`${zij}: de lange wand: geen omslag langs de as van het scharnier, wel bij het dak`, () => {
      const r = randen(vouw[0]!, s.romp);
      expect(Math.max(...r.map((x) => x.onder))).toBeLessThan(0.6);
      expect(Math.min(...r.map((x) => x.onder))).toBeLessThan(0.1);
    });
    it(`${zij}: het dak en de kopwanden: de omslag van 10 ligt aan de naad`, () => {
      for (const b of vouw.slice(1)) expect(Math.max(...randen(b, s.romp).map((x) => x.naad)), b.zin.vel).toBeGreaterThan(0.9);
    });
    it(`${zij}: de omslag van de kopwanden gaat om de open onderrand, niet langs het dak`, () => {
      for (const b of vouw.slice(2)) { const r = randen(b, s.romp); expect(Math.max(...r.map((x) => x.onder))).toBeGreaterThan(0.85); expect(Math.min(...r.map((x) => x.onder))).toBeGreaterThan(0.4); }
    });
    it(`${zij}: N56: het doel van elk gespiegeld vel is de kopwand waar het op ligt`, () => {
      const kop = D.r.bekleding.find((v) => v.id === `${zij}.buiten`)!.extra!.polygonen![2]!;
      expect(kop.doel).toEqual((s.rand === "voor" ? [...s.blokken.kop].reverse() : s.blokken.kop).map((x) => [x]));
    });
    it(`${zij}, V956: wat al geplakt is, staat ook in het beeld met het volgende vel`, () => {
      for (const id of [`${s.romp}.buiten:${zij}.buiten`, `${s.romp}.binnen:${zij}.binnen`]) {
        const naast = beelden(D, id).filter((b) => b.zin.sleutel === "beeld.velLijm" || b.zin.sleutel === "beeld.velNaast");
        expect(naast.length).toBeGreaterThan(2);
        for (const b of naast.slice(1)) expect(b.papier.some((p) => !p.actie), `${id} ${b.zin.waarden?.code}`).toBe(true);
      }
    });
  }
});

describe("SA4, FA3, FA30", () => {
  it("de regel van de sluiting noemt de helft van de kap, niet twee keer dezelfde code", () => {
    const n = D.model.stappen.find((s) => s.id === "r5.sluiting")!.nodig.notities!.map((t) => t.sleutel);
    expect(n).toContain("sluiting.regelKap");
    expect(n).not.toContain("sluiting.regel");
  });
  it("een lade onder een kap: in haar beeld zijn de kap en de trap weer dicht", () => {
    const x = maak(zetEronder(doos1(), "ladevak"));
    const b = beelden(x, "beweging").at(-1)!;
    expect(b.zin.sleutel).toBe("beeld.proefBewegingLadeTrapKap");
    const dicht = new Map(x.r.blokken.map((z) => [z.id, z]));
    const zelfde = (id: string) => { const nu = b.delen.find((d) => d.blok.id === id)!.blok; const was = dicht.get(id)!; return [0, 1, 2].every((i) => Math.abs(nu.max[i]! - nu.min[i]! - (was.max[i]! - was.min[i]!)) < 0.01) && !nu.vorm; };
    for (const id of ["r4~SZ", "r5~SZ", "r4~SD", "r5~SD"]) expect(zelfde(id), id).toBe(true);
    const laag = (id: string) => b.delen.find((d) => d.blok.id === id)!.blok.min[1];
    expect(laag("r4~SD")).toBeGreaterThan(laag("r3~A"));
  });
});
