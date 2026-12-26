// Bouwplan 0.8.6, stap F: de beelden van het dekseltje, de klep en de knop (H27, 27.17, 27.18: KP2, KP4, KP6, GP2,
// GP4). Deze regels kwamen uit de matrix (MT2) van stap F: elk is een regel van het recept, niet van de rekenkern.
// De ontwerpen zijn de composities van stap F (tests/helpers/composities.ts, f086); de beelden zonder camera (snel).
import { describe, expect, it } from "vitest";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { modulaireVoorbeelden } from "./helpers/composities";

/** Eén keer rekenen, bij het eerste gebruik. */
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
const ontwerp = (naam: string): Ontwerp => modulaireVoorbeelden().find((c) => c.id === `modulair-${naam}@standaard`)!.maak();
const model = (naam: string) =>
  eens(() => {
    const o = ontwerp(naam);
    const r = berekenTemplate(o);
    return { o, r, ...maakBeeldmodel(o, r, { camera: false }) };
  });
const klepAchter = model("klep-achter");
const dekseltjeKnop = model("dekseltje-knop");
const klepKnop = model("klep-knop-deksel");
const ladeKnop = model("lade-knop");
const beeldenVan = (m: ReturnType<typeof klepAchter>, stap: RegExp) => m.model.stappen.find((s) => stap.test(s.id))?.beelden ?? [];

describe("KP4: klep plaatsen: lijm alleen op de rug van de scharniersteun, die tegen de wand komt", () => {
  // H27, KP4 (bouwplan 0.8.6): de scharniersteun staat tegen de wand (of het schot), in de cel; de uitleg: "Smeer lijm
  // op de buitenkant van de scharniersteun". MR2: een steun wordt gelijmd tegen de wand; de klep ligt los op de steunen
  // haaks op het scharnier (niet gelijmd), de steun niet op de bodem.
  // V77 (stap M2): naast de doos in de stand van het plaatsbeeld, van achteren gezien (was: een halve slag, +z)
  it("KP4, V77: het lijmbeeld heeft één lijmvlak: de rug van KS1a, naast de doos in de stand van het plaatsbeeld (−z); de zin noemt KS1", () => {
    const [lijmen, plaats] = beeldenVan(klepAchter(), /^samen\.klepPlaatsen\./);
    expect(lijmen?.soort).toBe("lijmen");
    expect(lijmen!.lijm.map((l) => l.blok)).toEqual(["KS1a"]);
    const ks = lijmen!.delen.find((d) => d.blok.id === "KS1a")!.blok;
    const z = lijmen!.lijm[0]!.punten!.map((q) => q[2]);
    expect(Math.max(...z) - Math.min(...z)).toBeLessThan(1e-9);
    expect(z[0]).toBeCloseTo(ks.min[2], 9);
    expect(lijmen!.vanBinnen).toBe(true);
    expect(lijmen!.zin).toMatchObject({ sleutel: "beeld.klepLijm", waarden: { code: "KS1" } });
    // in het plaatsbeeld: dezelfde rug, naar de achterwand (−z)
    const ks2 = plaats!.delen.find((d) => d.blok.id === "KS1a")!.blok;
    expect(plaats!.lijm.map((l) => l.blok)).toEqual(["KS1a"]);
    expect(plaats!.lijm[0]!.punten![0]![2]).toBeCloseTo(ks2.min[2], 9);
  });
  // V77 (stap M2): een rechte pijl op de hoogte van KS1a naar de wand (was: de wrijfpijl boven KS1a)
  it("KP4 (blinde lezer F), V77: aandrukken noemt de scharniersteun; de pijl wijst op KS1a naar de achterwand, niet midden op de klep", () => {
    const aan = beeldenVan(klepAchter(), /^samen\.klepPlaatsen\./).find((b) => b.soort === "aandrukken")!;
    expect(aan.zin).toMatchObject({ sleutel: "beeld.klepAan", waarden: { code: "KS1" } });
    const ks = aan.delen.find((d) => d.blok.id === "KS1a")!.blok;
    const [p] = aan.pijlen.filter((q) => q.soort === "recht");
    expect(p!.naar[2]).toBeCloseTo(ks.max[2], 9);
    expect(p!.van[2]).toBeGreaterThan(ks.max[2]);
    for (const q of [p!.van, p!.naar]) {
      expect(q[1]).toBeGreaterThan(ks.min[1]);
      expect(q[1]).toBeLessThan(ks.max[1]);
    }
  });
  it("KP4: het plaatsbeeld heeft geen aanslagmaat (de steun staat tegen de wand)", () => {
    const plaats = beeldenVan(klepAchter(), /^samen\.klepPlaatsen\./).find((b) => b.soort === "plaatsen")!;
    expect(plaats.zin.sleutel).toBe("beeld.klepPlaats");
    expect(plaats.maten).toEqual([]);
  });
  it("KP4: de klep, de scharniersteun, het lipje en de linnen stroken bewegen samen (actiedeel)", () => {
    const plaats = beeldenVan(klepAchter(), /^samen\.klepPlaatsen\./).find((b) => b.soort === "plaatsen")!;
    const actie = plaats.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id);
    expect(actie).toEqual(expect.arrayContaining(["KL1a", "KS1a", "klep.scharnier:a", "klep.scharnier:b"]));
  });
});

describe("KP4, KP6: de linnen stroken van de klep: het vel van de linnenstap, daarna een deel van de klep", () => {
  // H27, KP4: de klep en de scharniersteun liggen op het linnen (de strook = het vel van die stap). KP6: daarna ligt de
  // klep omgedraaid voor het lipje en de onderzijde, met de scharniersteun aan het linnen (de scharnier gaat niet open).
  it("KP4: de stroken heten 'klep.scharnier:a' en ':b' (de vorm van een scharnierstrook: <scharnier>:<helft>)", () => {
    expect(klepAchter().r.linnenScharnieren?.find((s) => s.id === "klep.scharnier")?.stroken.map((s) => s.id)).toEqual(["klep.scharnier:a", "klep.scharnier:b"]);
  });
  it("KP4: in de linnenstap zijn de stroken geen 3D-blok (het vel); in de stap van het lipje wel", () => {
    const stappen = handleidingStappen(klepAchter().o, klepAchter().r);
    const linnen = stappen.find((s) => s.id.startsWith("klep.binnenlinnen:"))!;
    const lipje = stappen.find((s) => s.id === "klep.lipje")!;
    expect(linnen.zichtbaar.filter((id) => id.startsWith("klep.scharnier:"))).toEqual([]);
    expect(lipje.zichtbaar.filter((id) => id.startsWith("klep.scharnier:")).sort()).toEqual(["klep.scharnier:a", "klep.scharnier:b"]);
  });
  it("KP4 (blinde lezer F): het vel van de scharniersteun gaat om de onderrand (hij hangt onder de klep), niet over de bovenrand", () => {
    const stap = klepAchter().model.stappen.find((s) => s.beelden.some((b) => b.zin.sleutel === "beeld.vouwOverOnderrand"));
    expect(stap?.id).toBe("klep.buiten:klep.scharniersteun");
    expect(klepAchter().model.stappen.filter((s) => s.id.includes("scharniersteun")).flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.vouwOverRand")).toEqual([]);
  });
  it("KP6: de stappen van de klep (onderzijde, lipje, knop) hebben geen scharnier in een stand (de klep ligt plat)", () => {
    const stappen = handleidingStappen(klepKnop().o, klepKnop().r).filter((s) => s.onderdeel === "klep");
    expect(stappen.length).toBeGreaterThan(0);
    for (const s of stappen) expect(s.aanzicht.stand, s.id).toEqual({});
  });
});

describe("GP2: het lipje: één zin van ten hoogste 15 woorden (BC22)", () => {
  // H27, GP2: dubbel gevouwen, 15 mm gelijmd, midden op de vrije rand; 15 mm steekt uit.
  it("GP2: de zin noemt de gelijmde lengte en wat uitsteekt (15 en 15), niet de breedte", () => {
    const [b] = beeldenVan(klepAchter(), /^klep\.lipje$/);
    expect(b?.zin).toMatchObject({ sleutel: "beeld.lipjeLijm", waarden: { l: "15", v: "15" } });
    expect(Object.keys(b!.zin.waarden ?? {}).sort()).toEqual(["l", "v"]);
  });
});

describe("GP4: de knop: het gat vanaf de dichtstbijzijnde randen; beide maten in de zin (BC12)", () => {
  // H27, GP4: "prik een gat en zet de knop vast" (één beeld). Dekseltje: midden; klep: 15 van de vrije rand (V26).
  it("GP4: dekseltje (116 × 147): het gat midden: 58 en 73,5", () => {
    const [b] = beeldenVan(dekseltjeKnop(), /^dekseltje\.knop$/);
    expect(b?.zin).toMatchObject({ sleutel: "beeld.knop", waarden: { a: "58", b: "73,5" } });
    expect(b!.maten.map((m) => m.waarde)).toEqual([58, 73.5]);
  });
  it("GP4: klep (116 breed): het gat midden op de breedte (58) en 15 van de vrije rand", () => {
    const [b] = beeldenVan(klepKnop(), /^klep\.knop$/);
    expect(b?.zin).toMatchObject({ sleutel: "beeld.knop", waarden: { a: "58", b: "15" } });
  });
  it("GP4 (blinde lezer F): de knop hangt boven zijn gat, zodat de maten naar het gat zichtbaar zijn", () => {
    const [b] = beeldenVan(klepKnop(), /^klep\.knop$/);
    const knop = b!.delen.find((d) => d.rol === "actie")!.blok;
    const plaat = b!.delen.find((d) => d.rol === "gastheer")!.blok;
    const voet = b!.maten[0]!.naar;
    expect(knop.min[1]).toBeGreaterThan(plaat.max[1] + 1);
    // (het gat ligt op het papier van de plaat: het karton + het papier)
    expect(voet[1]).toBeGreaterThanOrEqual(plaat.max[1]);
    expect(voet[1]).toBeLessThan(plaat.max[1] + 0.5);
  });
  it("GP4: de knop: geen lijm en geen droogtijd; een meetlat en een priem voor het gat (Nodig, V702)", () => {
    const stap = klepKnop().model.stappen.find((s) => s.id === "klep.knop")!;
    expect(stap.nodig.hulp.map((t) => t.sleutel)).toEqual(["hulp.meetlat", "hulp.priem"]);
    expect(stap.nodig.onderdelen!.map((t) => [t.sleutel, t.waarden!.n])).toEqual([["hulp.knop", "1"]]);
    expect(stap.nodig.drogen).toBeUndefined();
  });
  it("GP4, LC8: de knop van een lade hoort bij het front: in 'lade passen' zijn de frontplaat en de knop het actiedeel", () => {
    const beelden = beeldenVan(ladeKnop(), /^samen\.ladePassen/).filter((b) => b.zonderGeest);
    expect(beelden.length).toBeGreaterThan(0);
    for (const b of beelden) expect(b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id).sort()).toEqual(["LV1a", "knop.LV1a"]);
  });
});

describe("KP2, MR24: een dekseltje in een losse bak past vóór de losse bak in de doos gaat", () => {
  // H27, MR24: de bak is helemaal klaar (ook zijn eigen bakken) voor hij in zijn cel gaat. KP2: zijn dekseltje ook.
  it("KP2: de stap 'dekseltje passen' komt vóór 'bak passen' van de losse bak", () => {
    const o = ontwerp("dekseltje-in-bak");
    const ids = handleidingStappen(o, berekenTemplate(o)).map((s) => s.id);
    const dekseltje = ids.findIndex((id) => id.startsWith("samen.dekseltjePassen."));
    const bak = ids.findIndex((id) => id.startsWith("samen.bakPassen."));
    expect(dekseltje).toBeGreaterThan(-1);
    expect(dekseltje).toBeLessThan(bak);
  });
});
