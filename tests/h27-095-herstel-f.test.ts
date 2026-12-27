// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap F (MT53, V456): wat de matrixgroep `lade-*` vond in de nieuwe
// paden, met een test die eerst rood was (MT50).
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { basisdoos, MATRIX092_MATEN, proefLicht, telling } from "./helpers/composities";

const g = (x: Record<string, unknown>) => x as unknown as Gereedschap;
const zet = (o: Ontwerp, lijst: [Record<string, unknown>, string][]): Ontwerp =>
  lijst.reduce((x, [s, pad]) => {
    const n = pasToe(x, g(s), pad);
    if (isWeigering(n)) throw new Error(`${String(s.soort)} op ${pad}: ${n.reden}`);
    return n;
  }, o);
const groot = MATRIX092_MATEN.find((m) => m.id === "groot")!;

/** LN1: een losse bak in vak `bak` (de lade in de bak, onder een niveau van 48), de lade aan de kant `kant`. */
const ladeInBak = (kant: string, bak: string, vakken: number[] | undefined) =>
  zet(basisdoos(groot, "x"), [
    ...(vakken ? [[{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", vakken) }, ""] as [Record<string, unknown>, string]] : []),
    [{ soort: "bak" }, bak],
    [{ soort: "niveau" }, `${bak}/0.0.0`],
    [{ soort: "hoogte", waarde: 48 }, `${bak}/0.0.0`],
    [{ soort: "lade", kant }, `${bak}/0.0.0`],
  ]);

describe("LN1, V444: de opening van een lade in een losse bak ligt in de wand van haar kant (de blokken van de bak: A, B1, C1, B2, C2)", () => {
  it.each([
    ["voor", "0.0.0", undefined, "MB1b"],
    ["achter", "0.0.0", undefined, "MB1a"],
    ["links", "0.0.0", [2], "MC1a"],
    ["rechts", "0.1.0", [2], "MC1b"],
  ] as const)("lade %s: de wand met de opening, en geen overlap of fout (INV1–INV7)", (kant, bak, vakken, wand) => {
    const o = ladeInBak(kant, bak, vakken ? [...vakken] : undefined);
    const r = berekenTemplate(o);
    // de wand van de bak aan de kant van de lade is een plaat met de opening (WU of WG): geen blok met de code van B of C
    // de wand van de bak aan de kant van de lade heeft de opening (zij is de strook erboven geworden), de andere drie niet
    const wanden = r.blokken.filter((b) => /^M[BC]1[ab]/.test(b.id)).map((b) => b.id);
    expect(wanden, kant).toEqual(["MB1a", "MC1a", "MB1b", "MC1b"].map((w) => (w === wand ? `${w}.boven` : w)));
    const c = { id: kant, kaart: kant, variant: "standaard" as const, maak: () => o };
    expect(Object.entries(telling(proefLicht(c).fouten)).filter(([, n]) => n > 0)).toEqual([]);
  });
});

describe("LN1, LC1 (b), MG19: een lade achter in een losse bak naast de rug van de kast blijft geweigerd (LN1 zet alleen LC1 (d) en MR28 uit)", () => {
  const achter = (basis: "scharnier" | "magneet") => {
    const o = zet(basisdoos(groot, "x"), [[{ soort: "basis", basis }, ""], [{ soort: "bak" }, "0.0.0"], [{ soort: "niveau" }, "0.0.0/0.0.0"], [{ soort: "hoogte", waarde: 48 }, "0.0.0/0.0.0"]]);
    return pasToe(o, g({ soort: "lade", kant: "achter" }), "0.0.0/0.0.0");
  };
  it("scharnier: ladeKast (het open deksel staat achter de doos; de lade raakte K3 na 11 mm, INV5)", () => {
    const n = achter("scharnier");
    expect(isWeigering(n) && n.reden).toBe("weiger.ladeKast.reden");
  });
  it("magneet: ladeMagneetRug", () => {
    const n = achter("magneet");
    expect(isWeigering(n) && n.reden).toBe("weiger.ladeMagneetRug.reden");
  });
  it.each([
    ["scharnier", "weiger.ladeKast.reden"],
    ["magneet", "weiger.ladeMagneetRug.reden"],
  ] as const)("MR22: ook na het gereedschap Basis (%s) op een doos met een lade achter in een losse bak", (basis, reden) => {
    const o = zet(basisdoos(groot, "x"), [[{ soort: "bak" }, "0.0.0"], [{ soort: "niveau" }, "0.0.0/0.0.0"], [{ soort: "hoogte", waarde: 48 }, "0.0.0/0.0.0"], [{ soort: "lade", kant: "achter" }, "0.0.0/0.0.0"]]);
    const n = pasToe(o, g({ soort: "basis", basis }), "");
    expect(isWeigering(n) && n.reden).toBe(reden);
  });
  it("zonder lade-kant kiest het gereedschap een kant die mag (niet achter)", () => {
    const o = zet(basisdoos(groot, "x"), [[{ soort: "basis", basis: "scharnier" }, ""], [{ soort: "bak" }, "0.0.0"], [{ soort: "niveau" }, "0.0.0/0.0.0"], [{ soort: "hoogte", waarde: 48 }, "0.0.0/0.0.0"], [{ soort: "lade" }, "0.0.0/0.0.0"]]);
    const lade = o.modulair!.ruimte.inhoud["0.0"]![0]!.module as unknown as { ruimte: { inhoud: Record<string, { module?: { kant?: string } }[]> } };
    expect(lade.ruimte.inhoud["0.0"]![0]!.module?.kant).not.toBe("achter");
  });
});

describe("LK1, B10, HM2: een groep onder een niveau dat blijft (een strook boven de opening): de ladeplank komt door de opening", () => {
  // de doos van de matrix (240 × 150 × 100) met een deksel; 2 lades rechts op niveau 1 en 2, niveau 3 blijft (B10)
  const o = zet(basisdoos(MATRIX092_MATEN[0], "x"), [
    [{ soort: "deksel", aan: true }, ""],
    [{ soort: "niveau" }, "0.0.0"],
    [{ soort: "niveau" }, "0.0.1"],
    [{ soort: "hoogte", waarde: 33 }, "0.0.0"],
    [{ soort: "hoogte", waarde: 33 }, "0.0.1"],
    [{ soort: "lade", kant: "rechts" }, "0.0.0"],
    [{ soort: "lade", kant: "rechts" }, "0.0.1"],
  ]);
  const r = berekenTemplate(o);
  it("een ladeplank tussen de lades en geen bovenplaat; de wand rechts heeft een strook boven de opening", () => {
    expect(r.karton.filter((k) => k.code.startsWith("LG")).map((k) => k.aantal)).toEqual([1]);
    expect(r.blokken.some((b) => b.id === "C2.boven")).toBe(true);
  });
  it("legplanken plaatsen: de plank schuift van rechts door de opening (HM2: de baan van boven is niet vrij)", () => {
    const st = maakBeeldmodel(o, r, { camera: false }).model.stappen.find((s) => s.id === "samen.legplankenPlaatsen")!;
    expect(st, "de stap").toBeDefined();
    const b = st.beelden.find((x) => x.beweging?.actie.includes("LG1"));
    expect(b?.beweging?.richting.map((v) => v + 0)).toEqual([-1, 0, 0]);
  });
});

describe("FP3, HM7 a: bij lijm op het front wacht de frontplaat naast de doos, niet vóór het front (BC2b)", () => {
  // een lade rechts op niveau 1 van 50 (de doos van de matrix) met een frontplaat: het front ligt aan de kant +x
  const o = zet(basisdoos(MATRIX092_MATEN[0], "x"), [
    [{ soort: "niveau" }, "0.0.0"],
    [{ soort: "hoogte", waarde: 50 }, "0.0.0"],
    [{ soort: "lade", kant: "rechts" }, "0.0.0"],
    [{ soort: "frontplaat" }, "0.0.0"],
  ]);
  const r = berekenTemplate(o);
  it("lade rechts: de frontplaat staat voor de doos (rechts ligt het front met de lijm; O-095-21, V796)", () => {
    const st = maakBeeldmodel(o, r, { camera: false }).model.stappen.find((s) => s.id === "samen.frontplaatPassen")!;
    const b = st.beelden.find((x) => x.zin.sleutel === "beeld.frontplaatLijm")!;
    const plaat = b.delen.find((d) => d.blok.code === "LF1")!.blok;
    // was "links ernaast": daar lag zij grotendeels achter de doos
    const doos = Math.max(...b.delen.filter((d) => d.blok.code !== "LF1").map((d) => d.blok.max[2]));
    expect(plaat.min[2]).toBeGreaterThan(doos);
  });
});
