// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap D: de bediening van het vrije gat, de acrylspiegel, het
// plateau en het voorwerp (VV5, SPI1–SPI3, BE1–BE3, VM1). Elke keuze gaat door `pasToe` (MK4); een keuze die een kader
// breekt, is grijs met de reden (MB2). V414: het beginvoorstel van een vrij gat. MT50: eerst rood (de functies waren er niet).
import { describe, expect, it } from "vitest";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { celOp } from "../src/boxbuilder/kern/modulair/boom";
import { acrylspiegelKeuzes, gatKeuzes, klepGereedschap, plateauKeuzes, voorwerpKeuzes } from "../src/boxbuilder/kern/modulair/bediening";
import { gatVoorstel } from "../src/boxbuilder/kern/modulair/cellen";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { STANDAARD_VOORWERPEN } from "../src/boxbuilder/kern/voorwerpen";
import { metRuimte, tweeVakken } from "./helpers/ontwerpen-093";

const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const uit = pasToe(o, g, pad);
  if (isWeigering(uit)) throw new Error(uit.reden);
  return uit;
};
const niveau = (o: Ontwerp, pad: string) => celOp(o.modulair!, pad)!.niveau;
const leeg = () => metRuimte("leeg", { vakindeling: tweeVakken([1]), inhoud: {} });
const tweeLeeg = () => metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: {} });

describe("VV5, V414: de keuzes van een vrij gat", () => {
  it("het voorstel: een cirkel Ø 20 midden in het deel van de cel (de Lege basisdoos: B2 204 × 72, midden 102; y op het halve niveau)", () => {
    const g = gatVoorstel(leeg(), "0.0.0", "voor")!;
    expect(g).toMatchObject({ kant: "voor", vorm: { vorm: "cirkel", l: 20, b: 20, x: 102 } });
    expect(g.vorm.y).toBeGreaterThan(30);
    expect(g.vorm.y).toBeLessThan(42);
    // geen schot aan de rand van de doos
    expect(gatVoorstel(leeg(), "0.0.0", "voor", true)).toBeUndefined();
    // twee vakken: rechts van vak 1 is het schot SK1
    expect(gatVoorstel(tweeLeeg(), "0.0.0", "rechts", true)).toMatchObject({ kant: "rechts", schot: true });
  });

  it("vier chips; een klik zet het voorstel als gat erbij (één stap); het gat staat in de lijst met zijn index", () => {
    const k = gatKeuzes(leeg(), "0.0.0")!;
    expect(k.kanten.map((x) => x.waarde)).toEqual(["voor", "achter", "links", "rechts"]);
    expect(k.kanten.every((x) => !x.weigering)).toBe(true);
    const na = doe(leeg(), k.kanten[0]!.gereedschap, "0.0.0");
    expect(niveau(na, "0.0.0").gaten).toHaveLength(1);
    expect(kaderFouten(na)).toEqual([]);
    expect(gatKeuzes(na, "0.0.0")!.gaten).toEqual([{ index: 0, gat: niveau(na, "0.0.0").gaten![0] }]);
    // in een cel met twee vakken: de chip rechts gaat in het schot
    const s = gatKeuzes(tweeLeeg(), "0.0.0")!.kanten.find((x) => x.waarde === "rechts")!;
    expect(s.gereedschap).toMatchObject({ soort: "gat", gat: { kant: "rechts", schot: true } });
  });

  it("MB2, V366: een gat in de wand van een deurtje is grijs met de reden gatDeur", () => {
    const o = doe(leeg(), { soort: "deur", kant: "voor", scharnier: "links" }, "0.0.0");
    const k = gatKeuzes(o, "0.0.0")!.kanten.find((x) => x.waarde === "voor")!;
    expect(k.weigering?.reden).toBe("weiger.gatDeur.reden");
  });
});

describe("SPI1–SPI3: de schakelaar Acrylspiegel", () => {
  it("een klep: aan en uit; de dikte berekend (t) tot zij wordt vastgezet", () => {
    const o = doe(leeg(), klepGereedschap(leeg(), "0.0.0", "klep", "achter"), "0.0.0");
    const k = acrylspiegelKeuzes(o, "0.0.0")!;
    expect(k.aan.aan).toBe(false);
    expect(k.aan.weigering).toBeUndefined();
    const na = doe(o, k.aan.gereedschap, "0.0.0");
    expect(niveau(na, "0.0.0").dek?.acrylspiegel).toEqual({});
    expect(acrylspiegelKeuzes(na, "0.0.0")).toMatchObject({ aan: { aan: true }, dikte: { waarde: 2, vrij: false } });
    const uit = doe(na, acrylspiegelKeuzes(na, "0.0.0")!.aan.gereedschap, "0.0.0");
    expect(niveau(uit, "0.0.0").dek?.acrylspiegel).toBeUndefined();
  });

  it("V369: met een venster grijs (spiegelVenster); geen chip bij een valse bodem of zonder dek; de basis zonder deksel: geen chip", () => {
    const o = doe(doe(leeg(), klepGereedschap(leeg(), "0.0.0", "klep", "achter"), "0.0.0"), { soort: "venster", aan: true }, "0.0.0");
    expect(acrylspiegelKeuzes(o, "0.0.0")!.aan.weigering?.reden).toBe("weiger.spiegelVenster.reden");
    expect(acrylspiegelKeuzes(leeg(), "0.0.0")).toBeNull();
    expect(acrylspiegelKeuzes(leeg(), "")).toBeNull();
  });

  it("V381, V401: de basis scharnier: de acrylspiegel van K3 (pad \"\")", () => {
    const o = doe(leeg(), { soort: "basis", basis: "scharnier" }, "");
    const k = acrylspiegelKeuzes(o, "")!;
    expect(k.aan.weigering).toBeUndefined();
    expect(doe(o, k.aan.gereedschap, "").modulair!.acrylspiegel).toEqual({});
  });
});

describe("BE1–BE3: de keuzes van het plateau", () => {
  it("bed · door en 1 · 2 · 3 lagen; bed met 1 laag grijs (plateauLagen); de maten uit de kern", () => {
    const o = doe(leeg(), { soort: "plateau" }, "0.0.0");
    const k = plateauKeuzes(o, "0.0.0")!;
    expect(k.typen.map((x) => [x.waarde, x.aan])).toEqual([["bed", true], ["door", false]]);
    expect(k.lagen.map((x) => [x.waarde, x.aan])).toEqual([["1", false], ["2", false], ["3", true]]);
    expect(k.lagen[0]!.weigering?.reden).toBe("weiger.plateauLagen.reden");
    expect(k.maten?.steun).toBe(60);
    expect(k.speling).toEqual({ waarde: 1, vrij: false });
    const door = doe(o, k.typen[1]!.gereedschap, "0.0.0");
    expect(plateauKeuzes(door, "0.0.0")!.lagen[0]!.weigering).toBeUndefined();
  });

  it("geen plateau: null", () => {
    expect(plateauKeuzes(leeg(), "0.0.0")).toBeNull();
  });
});

describe("VM1: het voorwerp en de schakelaar Maat van het voorwerp", () => {
  it("zonder voorwerp grijs (voorwerpGeen); met het flesje aan en uit", () => {
    expect(voorwerpKeuzes(leeg(), "0.0.0")!.maat.weigering?.reden).toBe("weiger.voorwerpGeen.reden");
    const o = doe(voorbeeld("naaidoos"), { soort: "voorwerp", voorwerp: STANDAARD_VOORWERPEN[0]! }, "0.1.0");
    const k = voorwerpKeuzes(o, "0.1.0")!;
    expect(k.voorwerp?.naam).toBe(STANDAARD_VOORWERPEN[0]!.naam);
    expect(k.maat.aan).toBe(false);
    const na = doe(o, k.maat.gereedschap, "0.1.0");
    expect(voorwerpKeuzes(na, "0.1.0")!.maat.aan).toBe(true);
  });
});

describe("MU24: de opbouw toont het plateau, het vrije gat en de acrylspiegel", () => {
  it("knopen plateau (bed, 3 lagen), gat (wand voor, cirkel) en acrylspiegel onder de klep", async () => {
    const { opbouwBoom } = await import("../src/boxbuilder/kern/modulair/plaats");
    let o = doe(leeg(), klepGereedschap(leeg(), "0.0.0", "klep", "achter"), "0.0.0");
    o = doe(o, { soort: "acrylspiegel" }, "0.0.0");
    o = doe(o, gatKeuzes(o, "0.0.0")!.kanten[0]!.gereedschap, "0.0.0");
    const plat = (k: { soort: string; kinderen: unknown[] }): { soort: string; kinderen: unknown[] }[] => [k, ...(k.kinderen as { soort: string; kinderen: unknown[] }[]).flatMap(plat)];
    const soorten = plat(opbouwBoom(o) as never).map((k) => k.soort);
    expect(soorten).toContain("acrylspiegel");
    expect(plat(opbouwBoom(o) as never).find((k) => k.soort === "gat")).toMatchObject({ kant: "voor", vorm: "cirkel" });
    const p = doe(leeg(), { soort: "plateau" }, "0.0.0");
    expect(plat(opbouwBoom(p) as never).find((k) => k.soort === "plateau")).toMatchObject({ plateau: { type: "bed", lagen: 3 } });
  });
});

describe("stap D: de kern werkt met het reactieve ontwerp van de UI (een Proxy; structuredClone kan die niet kopiëren)", () => {
  /** Zoals Svelte 5 `$state`: elk object achter een Proxy. */
  const proxy = <T>(x: T): T => (x && typeof x === "object" ? (new Proxy(x as object, { get: (d, k) => proxy((d as Record<string | symbol, unknown>)[k]) }) as T) : x);

  it("een vrij gat, een acrylspiegel op een klep en een plateau: berekenen, de keuzes en elk gereedschap", async () => {
    const { berekenTemplate } = await import("../src/boxbuilder/kern/templates");
    const { klepKeuzes } = await import("../src/boxbuilder/kern/modulair/bediening");
    let o = doe(leeg(), klepGereedschap(leeg(), "0.0.0", "klep", "achter"), "0.0.0");
    o = doe(o, { soort: "acrylspiegel" }, "0.0.0");
    o = doe(o, gatKeuzes(o, "0.0.0")!.kanten[0]!.gereedschap, "0.0.0");
    const p = proxy(o);
    expect(() => berekenTemplate(p)).not.toThrow();
    expect(() => klepKeuzes(p, "0.0.0")).not.toThrow();
    const gat = gatKeuzes(p, "0.0.0")!.gaten[0]!.gat;
    expect(() => pasToe(p, { soort: "gat", gat: { ...gat, vorm: { ...gat.vorm, l: 24 } }, index: 0 }, "0.0.0")).not.toThrow();
    const n = proxy(doe(voorbeeld("naaidoos"), { soort: "voorwerp", voorwerp: STANDAARD_VOORWERPEN[0]! }, "0.1.0"));
    expect(() => pasToe(n, { soort: "voorwerp", voorwerp: proxy(STANDAARD_VOORWERPEN[0]!) }, "0.1.0")).not.toThrow();
    const pl = proxy(doe(leeg(), { soort: "plateau" }, "0.0.0"));
    expect(() => berekenTemplate(pl)).not.toThrow();
    expect(() => pasToe(pl, { soort: "plateau", voorwerp: proxy(STANDAARD_VOORWERPEN[0]!) }, "0.0.0")).not.toThrow();
  });
});
