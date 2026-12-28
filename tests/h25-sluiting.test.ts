// Plan 0.8, W8 (H25.6.3–6.4, SN5, SU1–SU3, 14.2): scharnieren, sluiting en lusje.
import { snedenTotRand } from "../src/boxbuilder/kern/sluiting3d";
import { describe, expect, it } from "vitest";
import { bc15 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";

// W1: elk model één keer (de tests lezen het model alleen)
const gemaakt = new Map<string, { r: ReturnType<typeof berekenTemplate> } & ReturnType<typeof maakBeeldmodel>>();
const maak = (id: Parameters<typeof nieuwOntwerpVan>[0]) => {
  if (!gemaakt.has(id)) {
    const o = nieuwOntwerpVan(id, "nl");
    const r = berekenTemplate(o);
    gemaakt.set(id, { r, ...maakBeeldmodel(o, r) });
  }
  return gemaakt.get(id)!;
};

// V894 (O-096-96 d): vóór het lipje op de plaat komt, krijgt het in een eigen beeld de pen (zes handelingen)
describe("14.2, SU2: sluiting in zes handelingen, maten uit r.sluiting", () => {
  it.each(["chitsu", "o4"] as ("chitsu" | "o4" | "bakkentoren")[])("%s", (id) => {
    const { r, model, fouten } = maak(id);
    expect(fouten).toEqual([]);
    const s = model.stappen.find((x) => x.id.includes("sluiting"))!;
    // V922 (0.9.7, stap G, G-7; KH2, OM1): de kast ligt met de binnenkant boven: zij gaat om voor de band en daarna terug
    expect(s.beelden.filter((b) => !b.vanAchter).map((b) => b.zin.sleutel)).toEqual([id === "bakkentoren" ? "beeld.snedenPlaatsHelft" : "beeld.snedenPlaats", "beeld.omdraaien", "beeld.lusDoor", "beeld.draaiTerug", "beeld.lusVast", "beeld.penOpLipje", id === "bakkentoren" ? "beeld.lipjePenHelft" : "beeld.lipjePen", "beeld.sluitProef"]);
    // a. sneden als lijnen, met de afstand van de sneden en de lengte van een snede
    expect(s.beelden[0]!.richtlijnen.length).toBe(2 * r.sluiting!.posities.length);
    // O-096-44 (0.9.7, stap C1; V663): de lengte van een snede is de lusbreedte + 1 (S5); de test nam de breedte van het band
    expect(s.beelden[0]!.maten.slice(0, 2).map((m) => m.waarde)).toEqual([r.sluiting!.lus.afstandSneden, r.sluiting!.lus.snedeLengte]);
    // F7, O-096-74 (5) (0.9.7, stap C2; V800): ook de plaats langs de rand (S3) en de afstand tot de rand (S5)
    expect(s.beelden[0]!.maten.slice(2).map((m) => [m.naam, m.waarde])).toEqual([["p", Math.round(Math.min(...r.sluiting!.posities) * 10) / 10], ["r", Math.round(snedenTotRand(r)!.sneden[0] * 10) / 10]]);
    expect(r.sluiting!.lus.snedeLengte).toBe(r.sluiting!.lus.breedte + 1);
    // b. de hoogte van de lus
    expect(s.beelden[2]!.maten.some((m) => m.waarde === r.sluiting!.lus.hoogte)).toBe(true);
    // d. de pen op het lipje; e. het lipje met de pen komt op zijn plaats (een beweging met een vrije baan)
    expect(s.beelden[5]!.beweging).toBeDefined();
    expect(s.beelden[6]!.beweging).toBeDefined();
  });
});

describe("SU3: lusje in drie handelingen", () => {
  it("o5: snede, door de snede, vastlijmen", () => {
    const { model, fouten } = maak("o5");
    expect(fouten).toEqual([]);
    // V711 (0.9.7, stap C1; O-095-15): ook hier de zin met de hoogte van de snede
    const s = model.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.lusjeSnedeHoogte"));
    expect(s?.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.lusjeSnedeHoogte", "beeld.lusjeDoor", "beeld.lusjeVast"]);
  });
});

describe("SN5, BC15: elke strook die de lezer legt, ligt op de spleet", () => {
  it.each(["o2", "o3", "o3a", "o4", "chitsu", "bakkentoren", "d7"] as const)("%s", (id) => {
    const { r, model } = maak(id);
    expect(bc15(model, r)).toEqual([]);
  });
});

describe("SU2c, SU2d, HM6b (plan 0.8.1, P7, blinde lezer): maat, pijl en zin tonen de handeling", () => {
  const beeldenVan = (id: "o4" | "d7" | "chitsu") => {
    const o = nieuwOntwerpVan(id, "nl", undefined, id);
    return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model.stappen.flatMap((s) => s.beelden);
  };
  it("SU2c: de maat van de lus ligt op de getekende lus, niet op de eindplaats", () => {
    for (const id of ["o4", "chitsu"] as const) {
      const b = beeldenVan(id).find((x) => x.zin.sleutel === "beeld.lusDoor")!;
      const m = b.maten.find((x) => x.naam === "h")!;
      const lus = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
      const binnen = (p: number[]) => [0, 1, 2].every((i) => p[i]! >= Math.min(...lus.map((z) => z.min[i]!)) - 0.5 && p[i]! <= Math.max(...lus.map((z) => z.max[i]!)) + 0.5);
      expect(binnen(m.van) && binnen(m.naar), id).toBe(true);
      expect(Math.hypot(m.van[0] - m.naar[0], m.van[1] - m.naar[1], m.van[2] - m.naar[2])).toBeCloseTo(m.waarde, 0);
    }
  });
  it("SU2d: de proef heeft per lus een pijl die op de boog van de lus eindigt", () => {
    const b = beeldenVan("o4").find((x) => x.zin.sleutel === "beeld.sluitProef")!;
    const bogen = b.delen.map((d) => d.blok).filter((z) => z.code === "lus" && !/[ab]$/.test(z.id));
    expect(bogen.length).toBe(2);
    expect(b.pijlen.length).toBe(2);
    for (const p of b.pijlen) {
      expect(p.soort).toBe("recht");
      expect(p.vast).toBe("eind");
      expect(bogen.some((z) => [0, 1, 2].every((i) => p.naar[i]! >= z.min[i]! - 1e-6 && p.naar[i]! <= z.max[i]! + 1e-6))).toBe(true);
      expect(bogen.some((z) => [0, 1, 2].every((i) => p.van[i]! >= z.min[i]! - 1e-6 && p.van[i]! <= z.max[i]! + 1e-6))).toBe(false);
    }
  });
  it("HM6b: 'Schuif in vak' vóór het vak; 'helemaal in' met een pijl per richting, naar het vak toe", () => {
    const o4 = beeldenVan("o4");
    const voor = o4.find((x) => x.zin.sleutel === "beeld.schuifVoor")!;
    expect(teksten("nl").t(voor.zin.sleutel, { actie: "de lade", nr: "1" })).toBe("Schuif de lade in vak 1.");
    expect(teksten("en").t(voor.zin.sleutel, { actie: "the drawer", nr: "1" })).toBe("Slide the drawer into compartment 1.");
    const inB = o4.find((x) => x.zin.sleutel === "beeld.schuif")!;
    expect(inB.pijlen.length).toBe(1);
    // dezelfde richting als de pijl van het beeld vóór het vak
    const r = (p: { van: number[]; naar: number[] }) => [0, 1, 2].map((i) => p.naar[i]! - p.van[i]!);
    const [a, c] = [r(voor.pijlen[0]!), r(inB.pijlen[0]!)];
    expect(a[0]! * c[0]! + a[1]! * c[1]! + a[2]! * c[2]!).toBeGreaterThan(0.99);
    expect(inB.pijlen[0]!.vast).toBe("eind");
    // D7: twee kappen, twee richtingen (V919: een eigen zin)
    const d7 = beeldenVan("d7").find((x) => x.zin.sleutel === "beeld.kappenRaken")!;
    expect(d7.pijlen.length).toBe(2);
    const [p, q] = [r(d7.pijlen[0]!), r(d7.pijlen[1]!)];
    expect(p[0]! * q[0]! + p[1]! * q[1]! + p[2]! * q[2]!).toBeLessThan(-0.99);
  });
});

describe("SU2e (plan 0.8.1, P7, blinde lezer ronde 3): band en lipje komen haaks op de plaat", () => {
  it.each(["chitsu", "o4", "bakkentoren"] as const)("%s: de beweging staat haaks op de plaat", (id) => {
    const { r, model } = maak(id);
    const s = model.stappen.find((x) => x.id.includes("sluiting"))!;
    const dun = (bid: string) => {
      const z = s.beelden[0]!.delen.find((d) => d.blok.id === bid)!.blok;
      const m = [0, 1, 2].map((i) => z.max[i]! - z.min[i]!);
      return m.indexOf(Math.min(...m));
    };
    const band = s.beelden.find((b) => b.zin.sleutel === "beeld.lusDoor")!;
    expect(Math.abs(band.beweging!.richting[dun(r.sluiting!.lusOp)]!)).toBe(1);
    const lip = s.beelden.find((b) => b.zin.sleutel.startsWith("beeld.lipjePen"))!;
    expect(Math.abs(lip.beweging!.richting[dun(r.sluiting!.penAan)]!)).toBe(1);
  });
  it("bakkentoren: de band begint 15 mm voor zijn plaats, niet boven de toren", () => {
    const { model } = maak("bakkentoren");
    const band = model.stappen.find((x) => x.id.includes("sluiting"))!.beelden.find((b) => b.zin.sleutel === "beeld.lusDoor")!;
    expect(band.beweging!.afstand).toBe(15);
    expect(Math.abs(band.beweging!.richting[1]!)).toBe(0);
  });
});

describe("SU2f (plan 0.8.1, P7, blinde lezer ronde 3): proef met eigen camera, meet na bij de sneden", () => {
  it.each(["chitsu", "o4", "bakkentoren"] as const)("%s", (id) => {
    const { model } = maak(id);
    const s = model.stappen.find((x) => x.id.includes("sluiting"))!;
    const sneden = s.beelden.find((b) => b.zin.sleutel === (id === "bakkentoren" ? "beeld.snedenPlaatsHelft" : "beeld.snedenPlaats"))!;
    expect(sneden.symbolen.map((x) => x.soort)).toContain("meetNa");
    const proef = s.beelden.filter((b) => b.zin.sleutel === "beeld.sluitProef");
    // één beeld: de sluiting is in de eigen camera te zien, geen beeld van achter
    expect(proef.length).toBe(1);
    expect(proef[0]!.vanAchter).toBeFalsy();
    expect(proef[0]!.groep.endsWith(".proef")).toBe(true);
    expect(new Set(s.beelden.filter((b) => b !== proef[0]).map((b) => b.groep)).has(proef[0]!.groep)).toBe(false);
  });
});

describe("SU2g, SU3c, SU3d, SH3h (plan 0.8.1, P7, blinde lezer ronde 4): sneden, lusje en proef", () => {
  const perGeval = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]["stappen"][number]["beelden"]>();
  const stappen = (id: "o3" | "o4" | "o5" | "chitsu" | "bakkentoren", camera: boolean) => {
    const sleutel = `${id}:${camera}`;
    if (!perGeval.has(sleutel)) {
      const o = nieuwOntwerpVan(id, "nl", undefined, id);
      perGeval.set(sleutel, maakBeeldmodel(o, berekenTemplate(o), camera ? {} : { camera: false }).model.stappen.flatMap((s) => s.beelden));
    }
    return perGeval.get(sleutel)!;
  };
  it("SU2g (V877, 0.9.7): twee lussen: de zin telt alle vier de sneden; geen symbool '× 2' dat er acht vraagt", () => {
    for (const id of ["o4", "chitsu", "bakkentoren"] as const) {
      const b = stappen(id, false).find((x) => x.zin.sleutel === (id === "bakkentoren" ? "beeld.snedenPlaatsHelft" : "beeld.snedenPlaats"))!;
      expect(b.zin.waarden!.n, id).toBe(4);
      expect(b.symbolen.filter((x) => x.soort === "herhaal"), id).toEqual([]);
    }
  });
  it("SU3c: de lengte van de snede van het lusje is de hoofdmaat; de loep staat op de snede", () => {
    for (const id of ["o3", "o4", "o5"] as const) {
      const b = stappen(id, true).find((x) => x.zin.sleutel === "beeld.lusjeSnedeHoogte")!;
      const l = b.maten.find((x) => x.naam === "l")!;
      expect(l.hoofd, id).toBe(true);
      // O-096-44 (0.9.7, stap C1; V663): de snede is 6 + 1 = 7 (BV3); de test hield de breedte van het band (6) vast
      expect(l.waarde).toBe(7);
      expect(Math.hypot(l.van[0] - l.naar[0], l.van[1] - l.naar[1], l.van[2] - l.naar[2])).toBeCloseTo(7, 3);
      expect(b.maten.find((x) => x.naam === "p")!.hoofd).toBeFalsy();
      expect(b.loep, id).toBeDefined();
      // V711 (0.9.7, stap C1; O-095-15): de loep toont nu ook de hoogte van de snede (maat "o"): hij staat tussen de snede en de
      // onderrand, met de snede erin (was: op 1 mm van het midden van de snede)
      const o = b.maten.find((x) => x.naam === "o")!;
      const alles = [l.van, l.naar, o.van, o.naar];
      const mid = [0, 1, 2].map((i) => (Math.min(...alles.map((v) => v[i]!)) + Math.max(...alles.map((v) => v[i]!))) / 2);
      expect(Math.hypot(...mid.map((v, i) => v - b.loep!.midden[i]!)), id).toBeLessThan(1);
    }
  });
  it("SU3d: het lusje komt haaks op het front, van buiten", () => {
    for (const id of ["o3", "o4", "o5"] as const) {
      const b = stappen(id, false).find((x) => x.zin.sleutel === "beeld.lusjeDoor")!;
      const front = b.delen.find((d) => d.rol === "gastheer")!.blok;
      const m = [0, 1, 2].map((i) => front.max[i]! - front.min[i]!);
      const dun = m.indexOf(Math.min(...m));
      expect(Math.abs(b.beweging!.richting[dun]!), id).toBe(1);
      // V924 (0.9.7, stap G, G-6; V636): 28 voor het front, zodat de snede te zien is (was 15, HM5)
      expect(b.beweging!.afstand).toBe(28);
    }
  });
  it("SH3h: de proef van de sluiting heeft een loep op één lus met zijn pen", () => {
    for (const id of ["o4", "chitsu", "bakkentoren"] as const) {
      const b = stappen(id, true).find((x) => x.zin.sleutel === "beeld.sluitProef")!;
      expect(b.loepDelen!.length, id).toBeGreaterThan(1);
      expect(b.loep, id).toBeDefined();
      expect(b.loep!.vergroting).toBeGreaterThanOrEqual(2);
      expect(b.loep!.vergroting).toBeLessThanOrEqual(4);
      const boog = b.delen.find((d) => d.blok.id === b.loepDelen![0])!.blok;
      const mb = [0, 1, 2].map((i) => (boog.min[i]! + boog.max[i]!) / 2);
      expect(Math.hypot(...mb.map((v, i) => v - b.loep!.midden[i]!))).toBeLessThan(20);
    }
  });
});
