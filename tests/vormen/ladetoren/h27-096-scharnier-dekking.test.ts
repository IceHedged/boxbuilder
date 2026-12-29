// H27.31, LO1, V625 (0.9.6, stap F): geen kaal karton binnen op de zijwanden NC van het middendeel van de ladetoren. Daar
// ligt het linnen van de romp langs de voorrand en is er geen omslag van het buitenvel (N54, V597); het binnenpapier dekt
// het linnen (N49) tot 2 van de rand. De dekking wordt gemeten aan de gevouwen vellen op het karton, niet aan de kleur.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { armTotScharnier, binnenKruis, RAND_SCHARNIER } from "../../../src/boxbuilder/kern/bekleding/vormen";
import { maanRanden, metMaanRanden } from "../../../src/boxbuilder/kern/modulair/maanrand";
import { maakBeeldmodel } from "../../helpers/eens";
import { eindBeeld, materiaalVan } from "../../../src/boxbuilder/kern/instructie/werkstuk";
import type { Ladetoren } from "../../../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import type { Blok3D, Vec3 } from "../../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { vlakIndexen, vlakkenVan } from "../../../src/boxbuilder/kern/zicht";
import { ladetoren, LEEG, reeks } from "../../helpers/ladetorens";

const metDikte = (o: Ontwerp, t: number): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, t } });
const leeg = (keuze?: Ladetoren, maten?: Record<string, number>, t = 2) => metDikte(ladetoren(LEEG(), LEEG(), keuze, maten), t);

/** Ligt (x, y) in de veelhoek p, of op haar rand? */
const erin = (p: [number, number][], x: number, y: number): boolean => {
  let in_ = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = [p[i]!, p[j]!];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) in_ = !in_;
  }
  return in_;
};
/**
 * De plekken (elke mm vanaf de voorrand) op de binnenkant van een zijwand NC zonder papier: met linnen, of kaal karton.
 */
function zonderPapier(b: Blok3D, papier: Vec3[][], linnen: Blok3D[]): { kaal: number[]; linnen: number[] } {
  const x = Math.abs(b.min[0]) < Math.abs(b.max[0]) ? b.min[0] : b.max[0];
  const op = papier.filter((p) => p.every((q) => Math.abs(q[0] - x) < 0.5)).map((p) => p.map((q) => [q[1], q[2]] as [number, number]));
  const stroken = linnen.filter((s) => s.volgt === b.id);
  const uit = { kaal: new Set<number>(), linnen: new Set<number>() };
  for (let d = 0.5; d < b.max[2] - b.min[2] - (b.max[0] - b.min[0]); d += 1)
    for (let h = b.min[1] + 1.5; h < b.max[1] - 1; h += 8) {
      const z = b.max[2] - d;
      if (op.some((p) => erin(p, h, z))) continue;
      (stroken.some((s) => h > s.min[1] && h < s.max[1] && z > s.min[2] && z < s.max[2]) ? uit.linnen : uit.kaal).add(d);
    }
  return { kaal: [...uit.kaal], linnen: [...uit.linnen] };
}
/** De twee wanden in het laatste beeld van "middendeel binnen bekleden": het geplakte binnenvel en het linnen eronder. */
const meet = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  const stap = maakBeeldmodel(o, r).model.stappen.find((s) => s.id.includes("midden.binnen"))!;
  const beeld = eindBeeld(stap.beelden)!;
  // V903 (0.9.7): "Zet … weer rechtop" toont het deel zoals het nog ligt: hier 90° terug om de breedte-as
  const recht = (q: Vec3): Vec3 => (beeld.kantel?.rechtop ? [q[0], -q[2], q[1]] : q);
  const papier = beeld.papier.filter((p) => typeof p.materiaal === "object" && p.materiaal.vlak === "midden.binnen").map((p) => p.punten.map(recht));
  const linnen = r.linnenScharnieren!.flatMap((s) => (s.zijde === "binnen" ? s.stroken : []));
  return ["NC1", "NC2"].map((id) => {
    const b = r.blokken.find((x) => x.id === id)!;
    // (het middendeel ligt in het beeld recht, alleen verschoven)
    const g = beeld.delen.find((x) => x.blok.id === id)!.blok;
    const [p, q] = [recht(g.min), recht(g.max)];
    const d = p.map((x, i) => Math.min(x, q[i]!) - b.min[i]!);
    return zonderPapier(b, papier.map((p) => p.map((q) => q.map((x, i) => x - d[i]!) as Vec3)), linnen);
  });
};

describe("V625: geen kaal karton op de wand met het scharnier", () => {
  const gevallen: [string, () => Ontwerp][] = [
    ["het voorbeeld van LO1", () => leeg()],
    ["t 1,5", () => leeg(undefined, undefined, 1.5)],
    ["t 3", () => leeg(undefined, undefined, 3)],
    ["een ondiep middendeel (30)", () => leeg({ dm: 30 })],
    ["een diep middendeel (120)", () => leeg({ dm: 120 })],
    ["een lade onderin", () => leeg({ lade: {} })],
    ["een vierkante achterwand (164,5 × 164,5)", () => leeg(undefined, { Hi: 166.5 })],
    ["hoger dan breed", () => leeg(undefined, { Hi: 220 })],
  ];
  it.each(gevallen)("%s: het papier dekt het linnen tot 2 van de voorrand; verder niets kaal", (_naam, maak) => {
    for (const m of meet(maak())) expect(m).toEqual({ kaal: [], linnen: [0.5, 1.5] });
  });
  it("een grote omslag (o 30) bij Dm 30: het kruis heeft alleen armen op de wanden met het linnen", () => {
    const o = leeg({ dm: 30 });
    for (const m of meet({ ...o, instellingen: { ...o.instellingen, o: 30 } })) expect(m).toEqual({ kaal: [], linnen: [0.5, 1.5] });
  });
  it("de maat van het vel: armen van 56 op NC (58 − 2) en 45 op de bodem en het dak (58 − 15 + 2): 276,5 × 220", () => {
    const o = leeg();
    const d = berekenPapier(o, berekenTemplate(o)).flatMap((x) => x.keuzes).find((k) => k.laag === "midden.binnen")!.optie.delen;
    expect(d.map((x) => [x.b, x.h])).toEqual([[164.5 + 2 * 56, 130 + 2 * 45]]);
    expect([armTotScharnier(58), RAND_SCHARNIER]).toEqual([56, 2]);
    // H9.3: wat op de vrije hoeken van het kruis komt, raakt het vel niet: elke hoek ligt buiten de omtrek
    const u = d[0]!.uitslag!;
    const om = u.contour.map((q) => [q.x, q.y] as [number, number]);
    expect(d[0]!.vrij).toHaveLength(4);
    for (const h of d[0]!.vrij!) for (const [i, j] of [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9], [0.5, 0.5]] as const) expect(erin(om, h.x + i * h.b, h.y + j * h.h)).toBe(false);
  });
  it("G22: zonder scharnier onder het papier is het binnenkruis zoals het was (elke arm Hi − o + 2)", () => {
    const u = binnenKruis("x", 164.5, 130, 58, 15, 12);
    expect([u.breedte, u.hoogte]).toEqual([164.5 + 90, 130 + 90]);
  });
});

describe("V625, LK1, BK4: de voorranden in 3D en in Klaar", () => {
  const HALVE_MAAN = { greep: "halveMaan" };
  const o = ladetoren(reeks(3, 40, HALVE_MAAN), reeks(3, 40, HALVE_MAAN));
  const r = berekenTemplate(o);
  /** De richtingen van de zijvlakken van een blok die papier hebben. */
  const bekleed = (id: string, met: boolean) => {
    const b = r.blokken.find((x) => x.id === id)!;
    const uit = new Set(r.bekleding.flatMap((v) => [...(vlakIndexen(v, r.blokken).get(id) ?? []), ...((met && maanRanden(v, r.blokken).get(id)) || [])]));
    return vlakkenVan(b).filter((f) => uit.has(f.index)).map((f) => f.normaal.map((x) => Math.round(x) + 0).join(","));
  };
  it("een ladeplank en de bovenplaat: boven, onder en de rand aan de kant van de naad (links +x, rechts −x)", () => {
    const planken = r.blokken.filter((b) => b.groep === "legplank");
    expect(planken).toHaveLength(6);
    for (const b of planken) expect(bekleed(b.id, false).sort()).toEqual(["0,1,0", "0,-1,0", b.id.startsWith("rompRechts~") ? "-1,0,0" : "1,0,0"].sort());
  });
  it("een ladefront met een halve maan: het vel slaat om elke rand en de boog; in 3D blijft geen zijvlak grijs", () => {
    const fronten = r.blokken.filter((b) => b.groep === "lade" && b.prisma);
    expect(fronten).toHaveLength(6);
    for (const b of fronten) {
      expect(bekleed(b.id, false)).toHaveLength(2);
      expect(bekleed(b.id, true)).toHaveLength(vlakkenVan(b).length);
    }
  });
  // O-096-56 (0.9.7, stap C1; antwoord 8a): de test hield vast dat een gewone doos haar grijze randen hield; dat is hersteld:
  // elke modulaire doos (tests/h27-097-lades.test.ts rekent de gewone doos na)
  it("Klaar: dezelfde randen hebben in de handleiding papier; sinds 0.9.7 ook in een gewone modulaire doos (O-096-56)", () => {
    const klein = ladetoren(reeks(1, 0, HALVE_MAAN), reeks(1, 0, HALVE_MAAN));
    const rk = berekenTemplate(klein);
    const eind = maakBeeldmodel(klein, rk).samengesteld!.geheel.staat.at(-1)!;
    const fronten = rk.blokken.filter((b) => b.groep === "lade" && b.prisma);
    expect(fronten).toHaveLength(2);
    for (const b of fronten) expect(vlakkenVan(b).filter((f) => materiaalVan(eind, b.id, f.index).soort === "karton")).toEqual([]);
    expect(metMaanRanden(klein)).toBe(true);
    expect(metMaanRanden({ modulair: { ...klein.modulair!, basis: "bak" } })).toBe(true);
    expect(metMaanRanden({})).toBe(false);
    expect(metMaanRanden({ modulair: { ...klein.modulair!, basis: "bak", losUit: "ladetoren" } })).toBe(true); // RP5: de losse romp
  });
  it("de rompen: het linnen ligt op de buitenkant van B1 en C, onder het buitenvel; binnen in een romp ligt geen linnen", () => {
    for (const voor of ["", "rompRechts~"]) {
      const b = (id: string) => r.blokken.find((x) => x.id === voor + id)!;
      const [c1, c2] = [b("C1"), b("C2")];
      const ruimte = { min: c1.min.map((x, i) => Math.min(x, c2.min[i]!) + (i === 2 ? 2 : 0)), max: c1.max.map((x, i) => Math.max(x, c2.max[i]!) - (i === 2 ? 2 : 0)) };
      const stroken = r.linnenScharnieren!.flatMap((x) => x.stroken);
      expect(stroken).toHaveLength(8);
      for (const x of stroken) expect([0, 1, 2].some((i) => x.max[i]! <= ruimte.min[i]! + 1e-6 || x.min[i]! >= ruimte.max[i]! - 1e-6)).toBe(true);
    }
  });
});
