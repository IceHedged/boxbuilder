// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap G (MT57, MH13): het herstel na de blinde lezer
// (docs/0.9.5/blinde-lezer.md, G-1 … G-8). Eerst rood (MT50). Alleen de nieuwe keuzes van 0.9.5 (een frontplaat, een
// ruimte in een lade, een lade in een losse bak, een LK-groep) veranderen; oude ontwerpen houden hun beelden (G22).
// Zwaar: het beeldmodel van elk ontwerp > 1 s (in test:zwaar:boxbuilder).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { matrix095Lades } from "./helpers/composities";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const uitReeks = (id: string) => () => matrix095Lades().find((c) => c.id === id)!.maak();
const bron: Record<string, () => Ontwerp> = {
  ladekastje: () => voorbeeld("ladekastje", "nl"),
  "in-bak": () => nieuweOntwerpen095().find(([n]) => n === "lade in een bak met een ruimte")![1],
  "lade-012": uitReeks("modulair-lade-012@klein"),
  "lade-008": uitReeks("modulair-lade-008@klein"),
  "lade-016": uitReeks("modulair-lade-016@klein"),
  sieradendoos: () => voorbeeld("sieradendoos", "nl"),
};
const cache = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const model = (naam: string) => {
  if (!cache.has(naam)) {
    const o = vulBekleding(bron[naam]!());
    cache.set(naam, maakBeeldmodel(o, berekenTemplate(o)).model);
  }
  return cache.get(naam)!;
};
const beelden = (naam: string, stap: RegExp): Beeld[] => {
  const st = model(naam).stappen.filter((s) => stap.test(s.id));
  expect(st.length, `${naam}: ${String(stap)}`).toBeGreaterThan(0);
  return st.flatMap((s) => s.beelden);
};
const min = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lengte = (a: Vec3) => Math.hypot(...a);
const blok = (b: Beeld, test: (code: string, id: string) => boolean) => b.delen.find((d) => !d.geest && test(d.blok.code ?? "", d.blok.id))!.blok;

describe("G-1: de lade in de losse bak helemaal in: de pijl duwt tegen het front, niet tegen het lusje (LN1)", () => {
  it("lade in een bak: het actiedeel is alleen het front; de pijl eindigt op het front, naast het lusje", () => {
    const b = beelden("in-bak", /^samen\.ladePassen$/).find((x) => x.zin.sleutel === "beeld.schuifIn")!;
    const actie = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
    expect(actie.map((z) => z.code)).toEqual(["LV1"]);
    const lusje = blok(b, (_c, id) => id.startsWith("lusje-"));
    const p = b.pijlen[0]!.naar;
    // (de lade opent naar rechts: het front ligt haaks op x; langs z ligt de pijl ten minste 10 van het lusje)
    expect(p[0]).toBeCloseTo(actie[0]!.max[0], 1);
    expect(Math.max(lusje.min[2] - p[2], p[2] - lusje.max[2])).toBeGreaterThan(10);
  }, 60000);
});

describe("G-2: het lusje door de gleuf (LT4, B8): de pijl eindigt op de gleuf, de gleuf is te zien", () => {
  it.each(["lade-012", "in-bak"])("%s: pijl van het lusje tot in het midden van de gleuf; het lusje hangt ten minste 20 van het front", (naam) => {
    const b = beelden(naam, /\.lusje$/).find((x) => x.zin.sleutel === "beeld.lusjeDoor")!;
    const gleuf = b.richtlijnen[0]!;
    const midden = gleuf.van.map((v, i) => (v + gleuf.naar[i]!) / 2) as Vec3;
    const pijl = b.pijlen[0]!;
    expect(pijl.vast).toBe("eind");
    expect(lengte(min(pijl.naar, midden))).toBeLessThan(1.5);
    expect(b.beweging!.afstand).toBeGreaterThanOrEqual(20);
    // de loep (als die er is) toont het lusje én de gleuf
    expect(b.loepPunten?.length ?? 0).toBeGreaterThan(0);
  }, 60000);
  it.each(["lade-012", "in-bak", "lade-016"])("%s: het front met de gleuf staat naar de kijker, bij het snijden en bij het insteken", (naam) => {
    for (const b of beelden(naam, /\.lusje$/).filter((x) => /lusjeSnede|lusjeDoor/.test(x.zin.sleutel))) {
      const weg = beelden(naam, /\.lusje$/).find((x) => x.zin.sleutel === "beeld.lusjeDoor" && x.id.slice(0, -1) === b.id.slice(0, -1))!.beweging!.richting;
      const kijk: Vec3 = [b.camera.includes("rechts") ? -1 : 1, 0, b.camera.includes("voor") ? -1 : 1];
      // (de beweging gaat naar het front, dus van de kijker af)
      expect(weg[0] * kijk[0] + weg[1] * kijk[1] + weg[2] * kijk[2], b.id).toBeGreaterThan(0.1);
    }
  }, 60000);
  it("lade-012: de gleuf door plaat en front heeft twee maten: van de zijrand en van de onderrand", () => {
    const b = beelden("lade-012", /\.lusje$/)[0]!;
    expect(b.zin.sleutel).toBe("beeld.lusjeSnedeFrontplaat");
    const plaat = blok(b, (c) => c === "LF1");
    const onder = b.maten.find((m) => m.naam === "o")!;
    expect(onder.waarde).toBeCloseTo(b.richtlijnen[0]!.van[1] - plaat.min[1], 1);
    expect(String(b.zin.waarden!.o)).toBe(String(onder.waarde).replace(".", ","));
    for (const t of [nl, en] as Record<string, string>[]) expect(t["beeld.lusjeSnedeFrontplaat"]).toContain("{o}");
  }, 60000);
});

describe("G-3: hoeken afknippen van de frontplaat (FP3, V479): de maat ligt in het vlak van het vel, van de hoek naar buiten", () => {
  it.each([["ladekastje", 4.2], ["lade-008", 5.7], ["lade-016", 2.1]] as [string, number][])("%s: %d mm, haaks op de knip", (naam, maat) => {
    const b = beelden(naam, /^frontplaat1\.front:/).find((x) => x.zin.sleutel === "beeld.hoeken")!;
    const m = b.maten[0]!;
    expect(m.waarde).toBe(maat);
    const lf = blok(b, (c) => c.startsWith("LF"));
    const dun = [0, 1, 2].reduce((a, i) => (lf.max[i]! - lf.min[i]! < lf.max[a]! - lf.min[a]! ? i : a), 0);
    const r = min(m.naar, m.van);
    // in het vlak van de plaat, onder 45°
    expect(Math.abs(r[dun]!)).toBeLessThan(1e-6);
    const [u, v] = [0, 1, 2].filter((i) => i !== dun) as [number, number];
    expect(Math.abs(r[u]!)).toBeCloseTo(Math.abs(r[v]!), 6);
    // van een hoek van de plaat naar buiten: een bovenhoek (die is in elke camera te zien, ook als het vel achter het karton ligt)
    expect(r[1]).toBeGreaterThan(0);
    for (const i of [u, v]) {
      const hoog = r[i]! > 0;
      expect(m.van[i]!).toBeCloseTo(hoog ? lf.max[i]! : lf.min[i]!, 6);
    }
  }, 60000);
});

describe("G-4: het buitenvel van een LK-groep en van een losse bak met een lade: het vel, niet de wand", () => {
  it.each(["lade-016", "ladekastje"])("%s: elk beeld van de strook heeft de P-code van het vel, in het beeld en in de zin", (naam) => {
    const bs = beelden(naam, /^bak\.buiten:bak\.buiten/).filter((x) => /strook/i.test(x.zin.sleutel));
    expect(bs.length).toBeGreaterThan(1);
    for (const b of bs) {
      expect(b.actieNaam?.code, b.id).toMatch(/^P\d+$/);
      expect(b.zin.vel, b.id).toBe(b.actieNaam!.code);
    }
  }, 60000);
  it("in-bak: de band om de losse bak gaat om de hoek, niet omhoog", () => {
    const z = beelden("in-bak", /^losseBak1\.buiten:/).map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.bandOmHoek");
    expect(z).not.toContain("beeld.vouwOp");
    for (const t of [nl, en] as Record<string, string>[]) expect(t["beeld.bandOmHoek"]).toContain("{plaat}");
  }, 60000);
});

describe("G-5: de losse hoekjes bij een opening (45°, BK1) blijven na het insmeren niet op de tafel liggen", () => {
  it.each([["ladekastje", /^bak\.buiten:bak\.buiten/], ["in-bak", /^losseBak1\.buiten:/]] as [string, RegExp][])("%s: na het eerste beeld geen los driehoekje", (naam, stap) => {
    const bs = beelden(naam, stap);
    const vel = bs[0]!.papier.find((p) => p.lijm)!.id.split(":")[0]!;
    const hoekjes = (b: Beeld) => b.papier.filter((p) => p.id.startsWith(`${vel}:`) && !p.geest && p.punten.length === 3 && lengte(min(p.punten[1]!, p.punten[0]!)) < 20 && lengte(min(p.punten[2]!, p.punten[0]!)) < 20).map((p) => p.id);
    expect(bs.slice(1).flatMap((b) => hoekjes(b).map((id) => `${b.id} ${id}`))).toEqual([]);
  }, 60000);
});

describe("G-6: het vel om de ladeplank gaat om de voorrand (LK1), niet over de bovenrand", () => {
  it("ladekastje", () => {
    const z = beelden("ladekastje", /^legplank\.buiten:/).map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.vouwOmVoorrand");
    expect(z).not.toContain("beeld.vouwOverRand");
  }, 60000);
});

describe("G-7: de frontplaat aandrukken: het lijmvlak van het front blijft te zien naast de plaat (FP3)", () => {
  it.each(["ladekastje", "lade-008"])("%s: de plaat hangt ten minste 35 van het front", (naam) => {
    const b = beelden(naam, /^samen\.frontplaatPassen/).find((x) => x.zin.sleutel === "beeld.frontplaatDrukken")!;
    expect(b.beweging!.afstand).toBeGreaterThanOrEqual(35);
  }, 60000);
});

describe("G22: een oude kaart met een lade houdt haar beelden", () => {
  it("sieradendoos: de oude zinnen en de oude pijlen", () => {
    const alle = model("sieradendoos").stappen.flatMap((s) => s.beelden);
    const sleutels = new Set(alle.map((b) => b.zin.sleutel));
    for (const s of ["beeld.bandOmHoek", "beeld.vouwOmVoorrand"]) expect(sleutels.has(s)).toBe(false);
    const lusje = alle.find((b) => b.zin.sleutel === "beeld.lusjeDoor")!;
    expect(lusje.pijlen[0]!.vast).toBe("begin");
    expect(alle.find((b) => b.zin.sleutel === "beeld.schuif")!.delen.filter((d) => d.rol === "actie").length).toBe(2);
  }, 60000);
});
