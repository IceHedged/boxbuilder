// Ronde 0.9.7 "omzetten en herzien", stap G (MT57): het herstel na de blinde lezing g1 (docs/0.9.7/blind-g1-punten.json), pakket GB:
// de sluiting (G-4, G-7, G-8), het lusje van een lade (G-6, G-8), de magneten (G-2, G-12), de strook op twee haakse platen (G-10),
// het binnenvel van de kast (G-12, G-25) en kleine dingen die werden afgedekt (G-28).
import { beforeAll, describe, expect, it } from "vitest";
import { type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { band, lipje, beeld, beelden, blok, inLoep, maak, mid, naarLezer, svg, ver } from "./helpers/g1-details";

// W1: de modellen worden één keer gemaakt, buiten de tests (de eerste test per kaart bouwde haar model: tot 1,1 s)
beforeAll(() => {
  for (const id of ["magneetdoos", "modulair-magneetLade", "chitsu-A", "chitsu-B", "chitsu-C", "o4", "modulair-magneetPen", "bakkentoren", "omgezet-bakkentoren", "o5", "d2", "modulair-ladedoos", "o3", "d6", "veelhoek", "d4", "o3a"]) maak(id);
}, 60000);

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
  it.each(["chitsu-A", "chitsu-B", "o4", "modulair-magneetPen", "bakkentoren", "omgezet-bakkentoren"])("%s", (id) => {
    lipje(id);
  });
  it("de Bakkentoren: helft A open, zin met de pen (O-097-64 b), ten hoogste 15 woorden", () => {
    const b = beeld("bakkentoren", "beeld.lipjePenHelft");
    expect(zinTekst(teksten("nl"), b.zin)).toBe("Helft A: lijm het lipje met de pen 25 mm op WK; 24 mm vrij.");
    expect(zinTekst(teksten("en"), b.zin)).toBe("Half A: glue the tab with the peg 25 mm onto WK; 24 mm free.");
  });
});

describe("V922 (G-7, KH2, OM1, V618): de band door de sneden", () => {
  it.each([["chitsu-A", true], ["chitsu-C", true], ["o4", true], ["bakkentoren", false], ["modulair-magneetPen", false]] as const)("%s", (id, om) => {
    band(id, om);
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
    expect(zinTekst(teksten("nl"), b.zin)).toMatch(/^Snijd het papier bij de gleuf \(7 mm\) in \w+: midden [\d,]+ opzij, [\d,]+ onder\.$/ /* V964 (BV3) */);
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
    const lijst = [...beelden(id, "beeld.strookBinnenSmal"), ...beelden(id, "beeld.strookBuitenEvenwijdig"), ...beelden(id, "beeld.strookBuitenOnder")];
    expect(lijst.length).toBe(4);
    for (const b of lijst) {
      const vlakken = b.lijm.map((l) => vlakkenVan(blok(b, l.blok)).find((v) => v.index === l.index)!.normaal);
      const zicht = vlakken.filter((n) => naarLezer(b, n)).length;
      expect(b.maten.map((m) => m.waarde)).toEqual(Array.from({ length: Math.min(2, zicht) }, () => 10));
      for (const m of b.maten) expect(ver(m.van, m.naar)).toBeCloseTo(10, 1);
      // (V1002: het getal bij de binnenstrook is 9: zij gaat ook over de rand van een plaat)
      expect(b.maten.map((m) => m.getoond)).toEqual(b.maten.map(() => (b.zin.sleutel === "beeld.strookBinnenSmal" ? 9 : undefined)));
      const buiten = b.zin.sleutel !== "beeld.strookBinnenSmal";
      // binnen en buiten bij D2: beide platen te zien; buiten bij D4 ligt de tweede plaat onder
      expect(b.maten.length).toBe(id === "d4" && buiten ? 1 : 2);
    }
    expect(zinTekst(teksten("nl"), beeld(id, id === "d2" ? "beeld.strookBuitenEvenwijdig" : "beeld.strookBuitenOnder").zin)).toBe(id === "d2" ? "Lijm strook DZ L–Z L buiten om: 10 mm op DZ L en op R." : "Lijm strook SZ L–C L buiten: 10 mm op SZ L en onder de doos.");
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
