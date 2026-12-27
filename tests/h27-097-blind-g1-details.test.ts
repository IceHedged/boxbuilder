// Ronde 0.9.7 "omzetten en herzien", stap G (MT57): het herstel na de blinde lezing g1 (docs/0.9.7/blind-g1-punten.json), pakket GB:
// de sluiting (G-4, G-7, G-8), het lusje van een lade (G-6, G-8), de magneten (G-2, G-12), de strook op twee haakse platen (G-10),
// het binnenvel van de kast (G-12, G-25) en kleine dingen die werden afgedekt (G-28).
import { describe, expect, it } from "vitest";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { matPunt, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { KIJK_MAT, projecteer, vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, omgezetteKaarten } from "./helpers/composities";
import { maakBeeldmodel } from "./helpers/eens";

const alle = [...composities(), ...omgezetteKaarten()];
/** Het beeldmodel van een kaart in de standaardmaat (elke kaart één keer per werker). */
const maak = (id: string) => {
  const o = alle.find((c) => c.id === `${id}@standaard`)!.maak();
  const r = berekenTemplate(o);
  return { r, model: maakBeeldmodel(o, r).model };
};
const beelden = (id: string, sleutel: string): Beeld[] => maak(id).model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === sleutel);
const beeld = (id: string, sleutel: string): Beeld => beelden(id, sleutel)[0]!;
const blok = (b: Beeld, id: string): Blok3D => b.delen.find((d) => d.blok.id === id)!.blok;
const mid = (p: Vec3, q: Vec3): Vec3 => [0, 1, 2].map((i) => (p[i]! + q[i]!) / 2) as Vec3;
const ver = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const svg = (id: string, b: Beeld) => beeldSvg(b, tekenInstelling(maak(id).model, teksten("nl"), { x: 0, y: 0, b: 110, h: 75 }));
/** Ligt het punt in de cirkel van de loep (op papier)? */
const inLoep = (b: Beeld, p: Vec3): boolean => {
  const [c, q] = [b.loep!.midden, p].map((x) => projecteer(matPunt(KIJK_MAT[b.camera], x))) as [{ x: number; y: number }, { x: number; y: number }];
  return Math.hypot(c.x - q.x, c.y - q.y) <= b.loep!.straal + 1e-6;
};
/** Wijst deze normaal naar de lezer? */
const naarLezer = (b: Beeld, n: Vec3): boolean => { const m = KIJK_MAT[b.camera]; const v = matPunt(m, n); const o = matPunt(m, [0, 0, 0]); return v[0] - o[0] + v[1] - o[1] + v[2] - o[2] > 0.01; };

describe("V920 (G-2, MG11, HT2 b): de tweede magneet ligt met de stip onder", () => {
  it.each(["magneetdoos", "modulair-magneetLade"])("%s", (id) => {
    const b = beeld(id, "beeld.magneetKlep");
    const stips = b.delen.filter((d) => d.blok.code === "stip");
    expect(stips.length).toBe(b.lijm.length);
    for (const s of stips) {
      expect(s.rol).toBe("actie");
      expect(s.blok.max[1]).toBeCloseTo(blok(b, s.blok.id.replace("-stip", "")).min[1], 6);
    }
    // het label "stip" staat onder de gestreepte stip
    const uit = svg(id, b);
    const y = Number(/M[-\d.]+ ([-\d.]+)[^"]*"[^>]*data-stip-onder/.exec(uit)![1]);
    const label = /<text data-naam="stip"[^>]* y="([-\d.]+)"/.exec(uit) ?? /<text data-naam="stip"[^>]*transform="translate\([-\d.]+[ ,]([-\d.]+)/.exec(uit);
    expect(Number(label![1])).toBeGreaterThan(y);
  });
});

describe("V921 (G-4, S4, S4a, BV4): het lipje ligt met 25 op de plaat met de pen en steekt recht over de rand uit", () => {
  it.each(["chitsu-A", "chitsu-B", "o4", "modulair-magneetPen", "modulair-ladetoren", "bakkentoren", "omgezet-bakkentoren"])("%s", (id) => {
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
  });
  it("de Bakkentoren: helft A open, zin met de pen (O-097-64 b), ten hoogste 15 woorden", () => {
    const b = beeld("bakkentoren", "beeld.lipjePenHelft");
    expect(zinTekst(teksten("nl"), b.zin)).toBe("Helft A: lijm het lipje met de pen 25 mm op WK; 24 mm vrij.");
    expect(zinTekst(teksten("en"), b.zin)).toBe("Half A: glue the tab with the peg 25 mm onto WK; 24 mm free.");
  });
});

describe("V922 (G-7, KH2, OM1, V618): de band door de sneden", () => {
  it.each([["chitsu-A", true], ["chitsu-C", true], ["o4", true], ["bakkentoren", false], ["modulair-magneetPen", false], ["modulair-ladetoren", false]] as const)("%s", (id, om) => {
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
  });
});

describe("V923 (G-8, S3, HS23): de maat van een snede loopt tot haar midden", () => {
  it.each(["chitsu-A", "o4", "bakkentoren", "modulair-magneetPen"])("%s: een hartlijn door elke lus; de maat eindigt erop", (id) => {
    const { r } = maak(id);
    const b = [...beelden(id, "beeld.snedenPlaats"), ...beelden(id, "beeld.snedenPlaatsHelft")][0]!;
    expect(zinTekst(teksten("nl"), b.zin)).toMatch(/midden [\d,]+ van (elk eind|onder\/boven), 10 ertussen\.$/);
    expect(zinTekst(teksten("en"), b.zin)).toMatch(/centre [\d.]+ from (each end|top\/bottom), 10 apart\.$/);
    expect(b.middenlijnen!.length).toBe(r.sluiting!.posities.length);
    for (const [i, x] of b.richtlijnen.entries()) {
      const h = b.middenlijnen![Math.floor(i / 2)]!;
      const m = mid(x.van, x.naar);
      expect(ver(h.van, m) + ver(m, h.naar)).toBeCloseTo(ver(h.van, h.naar), 6);
    }
    const p = b.maten.find((m) => m.naam === "p")!;
    expect(b.middenlijnen!.some((h) => Math.abs(ver(h.van, p.naar) + ver(p.naar, h.naar) - ver(h.van, h.naar)) < 1e-6)).toBe(true);
  });
  it.each(["o5", "d2", "modulair-ladedoos"])("%s: het lusje: 'midden … van opzij', met een hartlijn door de snede", (id) => {
    const b = beeld(id, "beeld.lusjeSnedeHoogte");
    expect(zinTekst(teksten("nl"), b.zin)).toMatch(/^Snijd een snede \(7 mm\) in \w+: midden [\d,]+ van opzij, [\d,]+ van onder\.$/);
    const [p, h, s] = [b.maten.find((m) => m.naam === "p")!, b.middenlijnen![0]!, b.richtlijnen[0]!];
    expect(ver(p.naar, mid(s.van, s.naar))).toBeLessThan(1e-6);
    expect(ver(mid(h.van, h.naar), p.naar)).toBeLessThan(1e-6);
  });
});

describe("V924 (G-6, V636, V637): het lusje van een oude lade", () => {
  it.each(["o3", "o4", "o5", "d2", "d6", "modulair-ladedoos"])("%s: van buiten, 28 ervoor, de pijl 4 voor de snede, de snede in de loep", (id) => {
    const b = beeld(id, "beeld.lusjeDoor");
    const s = b.richtlijnen[0]!;
    const m = mid(s.van, s.naar);
    expect(b.beweging!.afstand).toBeGreaterThanOrEqual(28);
    expect(ver(b.pijlen[0]!.naar, m)).toBeCloseTo(4, 6);
    expect(naarLezer(b, b.beweging!.richting.map((x) => -x) as Vec3)).toBe(true);
    expect(inLoep(b, s.van) && inLoep(b, s.naar)).toBe(true);
    // ook de snede zelf wordt van buiten gemeten
    expect(naarLezer(beeld(id, "beeld.lusjeSnedeHoogte"), b.beweging!.richting.map((x) => -x) as Vec3)).toBe(true);
  });
});

describe("V925 (G-12, SH3b): een maat uit de zin staat in het beeld", () => {
  it.each(["chitsu-A", "chitsu-B", "magneetdoos", "o4"])("%s: het binnenvel 2 van de buitenrand, op een hoek in de loep", (id) => {
    const b = beeld(id, "beeld.velOpKast");
    expect(b.kiesMaten).toBeUndefined();
    expect(b.maten.map((m) => [m.naam, m.waarde, Math.round(ver(m.van, m.naar) * 1000) / 1000])).toEqual([["rand", 2, 2], ["rand", 2, 2]]);
    for (const m of b.maten) expect(inLoep(b, m.van) && inLoep(b, m.naar)).toBe(true);
    // de hoek van het vel zelf, recht eronder
    const hoeken = b.papier.filter((p) => p.actie).flatMap((p) => p.punten);
    expect(hoeken.some((q) => Math.hypot(q[0] - b.maten[0]!.naar[0], q[2] - b.maten[0]!.naar[2]) < 0.01)).toBe(true);
  });
  it.each([["magneetdoos", 5], ["o4", 5], ["veelhoek", 15]] as const)("%s: de overlap van %i", (id, maat) => {
    const b = beeld(id, "beeld.overlap");
    expect(b.maten.map((m) => m.waarde)).toEqual([maat]);
    expect(ver(b.maten[0]!.van, b.maten[0]!.naar)).toBeCloseTo(maat, 1);
    expect(b.maten[0]!.toon || !!b.loep).toBe(true);
    expect(svg(id, b)).toContain('data-maat="overlap"');
  });
  it("de inkeping staat met haar grootte al bij het aftekenen", () => {
    const b = beeld("magneetdoos", "beeld.magneetAftekenen");
    expect(b.maten.filter((m) => m.naam === "inkeping").map((m) => m.waarde)).toEqual([10.5, 10.5]);
    for (const m of b.maten.filter((x) => x.naam === "inkeping")) expect(inLoep(b, mid(m.van, m.naar))).toBe(true);
  });
});

describe("V926 (G-25, BB9): een wrijfpijl in elke spleet", () => {
  it.each([["chitsu-A", 4], ["chitsu-B", 8], ["chitsu-C", 8], ["magneetdoos", 3]] as const)("%s: %i", (id, n) => {
    const b = beeld(id, "beeld.velSpleet");
    expect(b.pijlen.length).toBe(n);
    // elke spleet (het paneel in de actiekleur) heeft haar eigen pijl
    const gleuven = b.papier.filter((p) => p.actie).map((p) => [0, 2].map((i) => [Math.min(...p.punten.map((q) => q[i]!)), Math.max(...p.punten.map((q) => q[i]!))]));
    expect(gleuven.length).toBe(n);
    for (const g of gleuven) expect(b.pijlen.filter((p) => { const m = mid(p.van, p.naar); return m[0] > g[0]![0]! && m[0] < g[0]![1]! && m[2] > g[1]![0]! && m[2] < g[1]![1]!; }).length).toBe(1);
  });
});

describe("V927 (G-10, BB15, KH3): een strook op twee haakse platen", () => {
  it.each(["d2", "d4"])("%s: alleen een maat op een plaat die te zien is; de zin noemt beide platen", (id) => {
    const lijst = [...beelden(id, "beeld.strookBinnenEvenwijdig"), ...beelden(id, "beeld.strookBuitenEvenwijdig")];
    expect(lijst.length).toBe(4);
    for (const b of lijst) {
      const vlakken = b.lijm.map((l) => vlakkenVan(blok(b, l.blok)).find((v) => v.index === l.index)!.normaal);
      const zicht = vlakken.filter((n) => naarLezer(b, n)).length;
      expect(b.maten.map((m) => m.waarde)).toEqual(Array.from({ length: Math.min(2, zicht) }, () => 10));
      for (const m of b.maten) expect(ver(m.van, m.naar)).toBeCloseTo(10, 1);
      const buiten = b.zin.sleutel === "beeld.strookBuitenEvenwijdig";
      // binnen en buiten bij D2: beide platen te zien; buiten bij D4 ligt de tweede plaat onder
      expect(b.maten.length).toBe(id === "d4" && buiten ? 1 : 2);
    }
    expect(zinTekst(teksten("nl"), beeld(id, "beeld.strookBuitenEvenwijdig").zin)).toBe(id === "d2" ? "Lijm strook DZ L–Z L buiten om: 10 mm op DZ L en op R." : "Lijm strook SZ L–C L buiten om: 10 mm op SZ L en op A.");
  });
});

describe("V928 (G-28, HT3, N39): niets kleins wordt afgedekt", () => {
  it.each(["o3a", "o3"])("%s: de getallen in de loep raken elkaar niet; K2 heeft haar code", (id) => {
    const b = beeld(id, "beeld.strookDoor");
    expect(b.codeNaast).toEqual(["K2"]);
    const loep = svg(id, b).split("data-loep=")[1]!;
    const vakken = [...loep.matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="3.3"/g)].map((m) => m.slice(1, 4).map(Number) as [number, number, number]);
    expect(vakken.length).toBeGreaterThanOrEqual(2);
    for (const [i, [x, y, w]] of vakken.entries()) for (const [p, q, v] of vakken.slice(i + 1)) expect(x < p + v && p < x + w && y < q + 3.3 && q < y + 3.3).toBe(false);
  });
  it("O3: de smalle lijmbaan op K3 is een lijn in de kleur van de lijm, zonder contour om K3", () => {
    const b = beelden("o3", "beeld.lijmOp").find((x) => x.lijm.some((l) => l.blok === "K3"))!;
    expect(b.omtrekLijm).toBe(true);
    const uit = svg("o3", b);
    expect(uit).toContain('data-omtrek-lijm="smal"');
    expect(uit).not.toContain('data-actie="1"');
  });
});
