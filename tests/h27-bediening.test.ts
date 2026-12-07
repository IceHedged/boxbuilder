// H27 (modulaire doos), bouwplan 0.8.5 stap I (MU1–MU13): de kern van de bediening, zonder DOM: de cel onder de muis
// (MU2, MU3, MU5), de geest vóór de klik en de weigering (MU4), Vakken op een modulaire ruimte (MU1, MA7), slepen van
// een niveau (MU2, ME1), Uit elkaar (MU9), de maat van de gekozen cel (MU10) en de boom van het venster Opbouw (MU8).
import { describe, expect, it } from "vitest";
import { bewerk } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { bakIn } from "../src/boxbuilder/kern/modulair/boom";
import { cellenOnder, celMaten, geest, opbouwBoom, ouderCel, sleepNiveau, uitElkaar, uitElkaarWeg, zetVakindeling } from "../src/boxbuilder/kern/modulair/plaats";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const r1 = (x: number) => Math.round(x * 10) / 10;
const midden = (c: { min: number[]; max: number[] }) => [(c.min[0]! + c.max[0]!) / 2, (c.min[2]! + c.max[2]!) / 2] as const;

describe("MU2, MU3, MU5: de cellen van een ontwerp in de ruimte", () => {
  it("de Naaidoos heeft 4 cellen: vak 1 niveau 1 en 2, de cel in de losse bak, en vak 2", () => {
    const plan = berekenTemplate(voorbeeld("naaidoos")).modulair!;
    expect(plan.cellen.map((c) => c.pad).sort()).toEqual(["0.0.0", "0.0.1", "0.0.1/0.0.0", "0.1.0"]);
    const c = plan.cellen.find((x) => x.pad === "0.0.1")!;
    // MR1: de doos van een cel is haar netto maat (118,6 × 149,6 × 52,1)
    expect([r1(c.max[0] - c.min[0]), r1(c.max[2] - c.min[2]), r1(c.max[1] - c.min[1])]).toEqual([118.6, 149.6, 52.1]);
    expect([c.vak, c.niveau, c.diepte]).toEqual([1, 1, 0]);
    expect(plan.cellen.find((x) => x.pad === "0.0.1/0.0.0")!.diepte).toBe(1);
  });
  it("ook een lege basisdoos heeft een cel: daar begint het gereedschap", () => {
    const plan = berekenTemplate(voorbeeld("leeg")).modulair!;
    expect(plan.cellen.map((c) => c.pad)).toEqual(["0.0.0"]);
    expect(plan.bakken).toEqual([]);
    expect(plan.steunen).toEqual([]);
  });
  it("MU5: de cellen onder de muis: de binnenste eerst, dan de cel eromheen, dan de cel eronder", () => {
    const plan = berekenTemplate(voorbeeld("naaidoos")).modulair!;
    const inBak = midden(plan.cellen.find((x) => x.pad === "0.0.1/0.0.0")!);
    expect(cellenOnder(plan, inBak[0], inBak[1])).toEqual(["0.0.1/0.0.0", "0.0.1", "0.0.0"]);
    const vak2 = midden(plan.cellen.find((x) => x.pad === "0.1.0")!);
    expect(cellenOnder(plan, vak2[0], vak2[1])).toEqual(["0.1.0"]);
    // op de rand van de losse bak (in de speling): alleen de cellen van de doos
    const c = plan.cellen.find((x) => x.pad === "0.0.1")!;
    expect(cellenOnder(plan, c.min[0] + 0.5, inBak[1])).toEqual(["0.0.1", "0.0.0"]);
    // buiten de doos: niets
    expect(cellenOnder(plan, -500, 0)).toEqual([]);
  });
  it("MU5: Alt + klik kiest de cel eromheen", () => {
    expect(ouderCel("0.0.1/0.0.0")).toBe("0.0.1");
    expect(ouderCel("0.0.1/0.0.0/1.0.0")).toBe("0.0.1/0.0.0");
    expect(ouderCel("0.0.1")).toBeNull();
  });
  it("ME3: elke steun kent de cel waarvan hij de hoogte draagt (zijn eigenaar)", () => {
    const plan = berekenTemplate(voorbeeld("naaidoos")).modulair!;
    expect(plan.steunen[0]!.exemplaren[0]!.map((s) => s.eigenaar)).toEqual(["0.0.0", "0.0.0"]);
  });
});

describe("MU4: de geest vóór de klik en de weigering", () => {
  it("MB1: Bak op vak 2 van de Naaidoos: de geest is de nieuwe losse bak (5 kartondelen)", () => {
    const g = geest(voorbeeld("naaidoos"), { soort: "bak" }, "0.1.0");
    if (isWeigering(g)) throw new Error("geweigerd");
    expect(g.nieuw.filter((b) => b.materiaal === "karton")).toHaveLength(5);
    expect(new Set(g.nieuw.map((b) => b.groep))).toEqual(new Set(["losseBak", "bandlus"]));
    expect(g.weg).toEqual([]);
  });
  it("MB1: Niveau op vak 2: de geest is de twee steunen", () => {
    const g = geest(voorbeeld("naaidoos"), { soort: "niveau" }, "0.1.0");
    if (isWeigering(g)) throw new Error("geweigerd");
    expect(g.nieuw.map((b) => b.groep)).toEqual(["steun", "steun"]);
  });
  it("MB1: Gum op de losse bak: de geest toont wat weggaat", () => {
    const g = geest(voorbeeld("naaidoos"), { soort: "gum" }, "0.0.1");
    if (isWeigering(g)) throw new Error("geweigerd");
    expect(g.nieuw).toEqual([]);
    expect(g.weg.length).toBeGreaterThanOrEqual(5);
  });
  it("MB2: een weigering heeft een reden en een remedie, en geen geest", () => {
    const g = geest(voorbeeld("naaidoos"), { soort: "bak" }, "0.0.1");
    expect(isWeigering(g)).toBe(true);
    expect(g).toMatchObject({ reden: "weiger.celVol.reden", remedie: "weiger.celVol.remedie" });
  });
});

describe("MU1, MA7: Vakken werkt ook op een modulaire ruimte", () => {
  it("de doos: de vakindeling staat in de boom; de inhoud van vak 1 blijft", () => {
    const o = voorbeeld("naaidoos");
    const vi = bewerk(o.modulair!.ruimte.vakindeling, { soort: "vak-erbij", rij: 0 });
    const uit = zetVakindeling(o, "bak", vi);
    if (isWeigering(uit)) throw new Error("geweigerd");
    expect(uit.modulair!.ruimte.vakindeling).toEqual(vi);
    expect(uit.modulair!.ruimte.inhoud["0.0"]).toEqual(o.modulair!.ruimte.inhoud["0.0"]);
    expect(uit.segmenten?.bak?.vakindeling).toBeUndefined();
    expect(Object.keys(berekenTemplate(uit).segmenten.bak!.maten.rijen[0]!.vakken)).toHaveLength(3);
  });
  it("een losse bak: het segment is het pad van de bak", () => {
    const o = voorbeeld("naaidoos");
    const bak = bakIn(o.modulair!.ruimte.inhoud["0.0"]![1])!;
    const vi = bewerk(bak.ruimte.vakindeling, { soort: "vak-erbij", rij: 0 });
    const uit = zetVakindeling(o, "0.0.1", vi);
    if (isWeigering(uit)) throw new Error("geweigerd");
    expect(bakIn(uit.modulair!.ruimte.inhoud["0.0"]![1])!.ruimte.vakindeling).toEqual(vi);
    // de bak krijgt een schot
    expect(berekenTemplate(uit).karton.some((d) => d.code === "MK1")).toBe(true);
  });
  it("MA8 (b): een vak dat te smal wordt, wordt geweigerd", () => {
    let vi = voorbeeld("naaidoos").modulair!.ruimte.vakindeling;
    for (let i = 0; i < 12; i++) vi = bewerk(vi, { soort: "vak-erbij", rij: 0 });
    expect(isWeigering(zetVakindeling(voorbeeld("naaidoos"), "bak", vi))).toBe(true);
  });
  it("een andere template: de vakindeling staat in het segment (H12, ongewijzigd)", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const vi = bewerk(berekenTemplate(o).segmenten.bak!.vakindeling, { soort: "vak-erbij", rij: 0 });
    const uit = zetVakindeling(o, "bak", vi) as Ontwerp;
    expect(uit.segmenten!.bak!.vakindeling).toEqual(vi);
  });
});

describe("MU2, ME1: slepen aan een steun zet de hoogte van het niveau eronder vast", () => {
  it("Naaidoos: van 48 naar 52 (stap 1 mm; Alt: 0,5)", () => {
    const o = voorbeeld("naaidoos");
    const uit = sleepNiveau(o, "0.0.0", 48, 4.2, false) as Ontwerp;
    expect(uit.modulair!.ruimte.inhoud["0.0"]![0]!.hoogte).toEqual({ waarde: 52, bron: "gebruiker", status: "vastgezet" });
    expect((sleepNiveau(o, "0.0.0", 48, 4.3, true) as Ontwerp).modulair!.ruimte.inhoud["0.0"]![0]!.hoogte!.waarde).toBe(52.5);
  });
  it("MR22: een hoogte die niet kan, wordt geweigerd; het ontwerp blijft gelijk", () => {
    const o = voorbeeld("naaidoos");
    expect(isWeigering(sleepNiveau(o, "0.0.0", 48, 40, false))).toBe(true);
    expect(isWeigering(sleepNiveau(o, "0.0.0", 48, -45, false))).toBe(true);
  });
});

describe("MU9: Uit elkaar", () => {
  it("bij 0 staat alles op zijn plaats; bij 1 staat elke losse bak boven de rand van zijn gastheer", () => {
    const r = berekenTemplate(voorbeeld("bakInBak"));
    expect(uitElkaar(r, r.blokken, 0)).toEqual(r.blokken);
    const los = uitElkaar(r, r.blokken, 1);
    const y = (lijst: typeof r.blokken, id: string) => lijst.find((b) => b.id === id)!;
    const rand = y(r.blokken, "B1").max[1];
    // de losse bak staat boven de rand van de doos; de kleine bak boven de rand van de losse bak
    expect(y(los, "MA1").min[1]).toBeGreaterThan(rand);
    expect(y(los, "MA2").min[1]).toBeGreaterThan(y(los, "MB1a").max[1]);
    // wat in de bak zit, gaat mee: het schot en de lussen
    const weg = y(los, "MA1").min[1] - y(r.blokken, "MA1").min[1];
    expect(r1(y(los, "ML1a").min[1] - y(r.blokken, "ML1a").min[1])).toBe(r1(weg));
    expect(r1(y(los, "lus.MB1a").min[1] - y(r.blokken, "lus.MB1a").min[1])).toBe(r1(weg));
    // de basisdoos en zijn steunen blijven staan
    for (const id of ["A", "B1", "K1", "SK1", "ST1a"]) expect(y(los, id).min).toEqual(y(r.blokken, id).min);
    expect(uitElkaarWeg(r)).toBeGreaterThan(0);
  });
  it("halverwege staat de bak halverwege", () => {
    const r = berekenTemplate(voorbeeld("naaidoos"));
    const a = uitElkaar(r, r.blokken, 0.5).find((b) => b.id === "MA1")!.min[1];
    const e = uitElkaar(r, r.blokken, 1).find((b) => b.id === "MA1")!.min[1];
    const b0 = r.blokken.find((b) => b.id === "MA1")!.min[1];
    expect(a - b0).toBeCloseTo((e - b0) / 2, 6);
  });
  it("een doos zonder losse bak heeft niets om uit elkaar te halen", () => {
    expect(uitElkaarWeg(berekenTemplate(voorbeeld("leeg")))).toBe(0);
    expect(uitElkaarWeg(berekenTemplate(nieuwOntwerpVan("o2", "nl")))).toBe(0);
  });
});

describe("MU10: de maat op het model van de gekozen cel", () => {
  it("Naaidoos, de cel van niveau 2 in vak 1: netto 118,6 × 149,6 × 52,1", () => {
    const r = berekenTemplate(voorbeeld("naaidoos"));
    const maten = celMaten(r, "0.0.1");
    expect(maten.map((m) => [m.naam, r1(m.waarde)])).toEqual([["cel.lengte", 118.6], ["cel.breedte", 149.6], ["cel.hoogte", 52.1]]);
    for (const m of maten) expect(r1(Math.hypot(m.naar[0] - m.van[0], m.naar[1] - m.van[1], m.naar[2] - m.van[2]))).toBe(r1(m.waarde));
    expect(celMaten(r, "9.9.9")).toEqual([]);
  });
});

describe("MU8: de boom van het venster Opbouw", () => {
  it("Bak in bak: doos → vak → niveau → bak → vak → niveau → bak …", () => {
    const boom = opbouwBoom(voorbeeld("bakInBak"));
    const plat = (k: typeof boom, d = 0): string[] => [`${"  ".repeat(d)}${k.soort}${k.nummer ? ` ${k.nummer}` : ""}${k.pad ? ` [${k.pad}]` : ""}`, ...k.kinderen.flatMap((x) => plat(x, d + 1))];
    expect(plat(boom)).toEqual([
      "doos",
      "  vak 1",
      "    niveau 1 [0.0.0]",
      "    niveau 2 [0.0.1]",
      "      bak [0.0.1]",
      "        vak 1",
      "          niveau 1 [0.0.1/0.0.0]",
      "        vak 2",
      "          niveau 1 [0.0.1/1.0.0]",
      "            bak [0.0.1/1.0.0]",
      "              vak 1",
      "                niveau 1 [0.0.1/1.0.0/0.0.0]",
      "              vak 2",
      "                niveau 1 [0.0.1/1.0.0/0.1.0]",
      "  vak 2",
      "    niveau 1 [0.1.0]",
    ]);
  });
  it("een bak in een cel: het pad van de knoop is het pad van de cel (een klik kiest de cel)", () => {
    const boom = opbouwBoom(pasToe(voorbeeld("leeg"), { soort: "bak" }, "0.0.0") as Ontwerp);
    expect(boom.kinderen[0]!.kinderen[0]!.kinderen[0]).toMatchObject({ soort: "bak", pad: "0.0.0", schuif: false });
    expect(boom.kinderen[0]!.kinderen[0]!.kinderen[0]!.kinderen[0]!.kinderen[0]).toMatchObject({ soort: "niveau", pad: "0.0.0/0.0.0" });
  });
});

describe("MU6: de maten van een cel voor Eigenschappen › Cel", () => {
  it("Naaidoos: de bak ligt op niveau 2 van vak 1; de cel in de bak is te vinden langs haar pad", async () => {
    const { celMaat } = await import("../src/boxbuilder/kern/modulair/plaats");
    const o = voorbeeld("naaidoos");
    const onder = celMaat(o, "0.0.0")!;
    const boven = celMaat(o, "0.0.1")!;
    // MR18: niveau 1 heeft een hoogte; het bovenste niveau krijgt wat over is
    expect(onder.hoogte).toBe(48);
    expect(boven.hoogte).toBeUndefined();
    expect(boven.bak).toBeDefined();
    expect(celMaat(o, "0.0.1/0.0.0")!.pad).toBe("0.0.1/0.0.0");
    expect(celMaat(o, "9.9.9")).toBeUndefined();
  });
});

describe("MU13: Ongedaan maken per handeling", () => {
  it("een wijziging van de opbouw is een handeling `modulair`", async () => {
    const { handelingVan } = await import("../src/boxbuilder/ui/geschiedenis");
    const o = voorbeeld("naaidoos");
    const na = pasToe(o, { soort: "bak" }, "0.1.0") as Ontwerp;
    expect(handelingVan(o, na)).toEqual({ soort: "modulair" });
    // een nieuwe bak krijgt ook zijn papier (H16.2): nog steeds de handeling van de opbouw
    const { vulBekleding } = await import("../src/boxbuilder/kern/bekleding/toewijzing");
    expect(handelingVan(o, vulBekleding(na))).toEqual({ soort: "modulair" });
  });
});

describe("MU6 (BG9): elke nieuwe parameter heeft een begrip", () => {
  it("niveauhoogte, speling en de pasregels", async () => {
    const { begripVan } = await import("../src/boxbuilder/ui/begrippen");
    expect(begripVan("modulair", "niveauhoogte")).toMatchObject({ groep: "cel", begrip: "y" });
    expect(begripVan("modulair", "speling")).toMatchObject({ groep: "lossebak", begrip: "speling" });
    for (const k of ["losseBak", "schuifbak", "bovenrand"]) expect(begripVan("modulair", `pas.${k}`)).toMatchObject({ groep: "materiaal", begrip: "speling" });
  });
});
