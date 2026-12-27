// Hulp bij h27-097-blind-g1-details.test.ts en het zware deel daarvan (0.9.7, stap G; W1, V906): de Ladetoren staat in het zware deel.
import { expect } from "vitest";
import type { Beeld } from "../../src/boxbuilder/kern/instructie/handeling";
import { matPunt, type Blok3D, type Vec3 } from "../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";
import { KIJK_MAT, projecteer, vlakkenVan } from "../../src/boxbuilder/kern/zicht";
import { teksten } from "../../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../../src/boxbuilder/teken/beeld";
import { tekenInstelling, zinTekst } from "../../src/boxbuilder/teken/stapblad";
import { composities, omgezetteKaarten } from "./composities";
import { maakBeeldmodel } from "./eens";

const alle = [...composities(), ...omgezetteKaarten()];
/** Het beeldmodel van een kaart in de standaardmaat (elke kaart één keer per werker). */
export const maak = (id: string) => {
  const o = alle.find((c) => c.id === `${id}@standaard`)!.maak();
  const r = berekenTemplate(o);
  return { r, model: maakBeeldmodel(o, r).model };
};
export const beelden = (id: string, sleutel: string): Beeld[] => maak(id).model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === sleutel);
export const beeld = (id: string, sleutel: string): Beeld => beelden(id, sleutel)[0]!;
export const blok = (b: Beeld, id: string): Blok3D => b.delen.find((d) => d.blok.id === id)!.blok;
export const mid = (p: Vec3, q: Vec3): Vec3 => [0, 1, 2].map((i) => (p[i]! + q[i]!) / 2) as Vec3;
export const ver = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
export const svg = (id: string, b: Beeld) => beeldSvg(b, tekenInstelling(maak(id).model, teksten("nl"), { x: 0, y: 0, b: 110, h: 75 }));
/** Ligt het punt in de cirkel van de loep (op papier)? */
export const inLoep = (b: Beeld, p: Vec3): boolean => {
  const [c, q] = [b.loep!.midden, p].map((x) => projecteer(matPunt(KIJK_MAT[b.camera], x))) as [{ x: number; y: number }, { x: number; y: number }];
  return Math.hypot(c.x - q.x, c.y - q.y) <= b.loep!.straal + 1e-6;
};
/** Wijst deze normaal naar de lezer? */
export const naarLezer = (b: Beeld, n: Vec3): boolean => { const m = KIJK_MAT[b.camera]; const v = matPunt(m, n); const o = matPunt(m, [0, 0, 0]); return v[0] - o[0] + v[1] - o[1] + v[2] - o[2] > 0.01; };

/** V921 (G-4, S4, S4a, BV4): het lipje met de pen. */
export function lipje(id: string): void {
  const r = maak(id).r as { sluiting: NonNullable<ReturnType<typeof maak>["r"]["sluiting"]> };
  const b = [...beelden(id, "beeld.lipjePen"), ...beelden(id, "beeld.lipjePenHelft"), ...beelden(id, "beeld.lipjePenRechts")][0]!;
  // de lijm ligt alleen op de plaat met de pen, en die kant is te zien
  expect(new Set(b.lijm.map((l) => l.blok))).toEqual(new Set([r.sluiting.penAan]));
  const plaat = blok(b, r.sluiting.penAan);
  const vlak = vlakkenVan(plaat).find((v) => v.index === b.lijm[0]!.index)!;
  expect(naarLezer(b, vlak.normaal)).toBe(true);
  // het lijmvlak ligt binnen de plaat (25 × de breedte van het band), het vrije deel begint op de rand
  for (const l of b.lijm) {
    const p = l.punten!;
    expect([ver(p[0]!, p[1]!), ver(p[1]!, p[2]!)].map((x) => Math.round(x * 10) / 10).sort((x, y) => x - y)).toEqual([r.sluiting.lipje.breedte, 25]);
    for (const q of p) for (const i of [0, 1, 2] as const) {
      const w = vlak.punten.map((x) => x[i]);
      expect(q[i]).toBeGreaterThan(Math.min(...w) - 0.7);
      expect(q[i]).toBeLessThan(Math.max(...w) + 0.7);
    }
  }
  // beide maten in één lijn: 25 op de plaat, daarna het vrije deel van de zin
  const [vast, vrij] = [b.maten.find((m) => m.naam === "lijmvlak")!, b.maten.find((m) => m.naam === "lipje")!];
  expect(vast.waarde).toBe(25);
  expect(ver(vast.naar, vrij.van)).toBeLessThan(0.01);
  expect(ver(vast.van, vrij.naar)).toBeCloseTo(ver(vast.van, vast.naar) + ver(vrij.van, vrij.naar), 6);
  expect(zinTekst(teksten("nl"), b.zin)).toContain(`${teksten("nl").g(vrij.waarde)} mm`);
  // een pijl per lipje
  expect(b.pijlen.length).toBe(r.sluiting.posities.length);
}

/** V922 (G-7, KH2, OM1, V618): de band door de sneden; `om`: de kast gaat eerst om. */
export function band(id: string, om: boolean): void {
  const { r, model } = maak(id);
  const s = model.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.lusDoor"))!;
  const i = s.beelden.findIndex((b) => b.zin.sleutel === "beeld.lusDoor");
  const b = s.beelden[i]!;
  // ligt de plaat plat met de binnenkant boven, dan gaat de kast eerst om en daarna terug
  expect([s.beelden[i - 1]!.zin.sleutel === "beeld.omdraaien", !!b.omgedraaid, s.beelden[i + 1]!.zin.sleutel === "beeld.draaiTerug"]).toEqual([om, om, om]);
  // de lus komt van buiten: haar boog ligt verder van de plaat dan haar poten, aan de kant van de lezer
  const [boog, poot] = [blok(b, "lus1"), blok(b, "lus1a")];
  const weg = b.beweging!.richting.map((x) => -x) as Vec3;
  const d = (z: Blok3D) => { const m = mid(z.min, z.max); return m[0] * weg[0] + m[1] * weg[1] + m[2] * weg[2]; };
  expect(d(boog)).toBeGreaterThan(d(poot));
  expect(naarLezer(b, weg)).toBe(true);
  // de loep: ten hoogste 7 keer, met de lus en haar twee sneden
  expect(b.loep!.vergroting).toBeLessThanOrEqual(7);
  const eerste = b.richtlijnen.slice(0, 2);
  for (const x of eerste) expect(inLoep(b, mid(x.van, x.naar))).toBe(true);
  expect(inLoep(b, mid(boog.min, boog.max))).toBe(true);
  // een pijl per lus, die op de plaat eindigt
  expect(b.pijlen.length).toBe(r.sluiting!.posities.length);
  for (const p of b.pijlen) expect(p.naar.reduce((n, v, k) => n + v * weg[k]!, 0)).toBeCloseTo(b.richtlijnen[0]!.van.reduce((n, v, k) => n + v * weg[k]!, 0), 6);
  // vastlijmen: de loep staat op de twee uiteinden van één lus, en de plaat heeft haar code
  const c = beeld(id, "beeld.lusVast");
  expect(c.loepDelen!.sort()).toEqual(["lus1a-eind", "lus1b-eind"]);
  expect(c.codeNaast).toContain(c.delen.find((x) => x.blok.id === r.sluiting!.lusOp)!.blok.code);
}
