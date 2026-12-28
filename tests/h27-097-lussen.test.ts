// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, pakket P4 (klaar, open en lussen): groep M.
// - O-095-7 en O-092-4 (b) (V664 draait V486 om, antwoord 9a): in "klaar, open" ligt het losse deksel 10 voorbij elke
//   open lade naar rechts, ook zonder de keuzes van 0.9.5. mat-034@groot: BC3 1 → 0; BEKEND_092 is leeg.
// - O-096-38 met PH-095-18 en V37 (HZ4; V659, V683, antwoord 8a): `lusPlat` staat in de kern; de handleiding legt de
//   lussen van een losse bak plat in "Klaar: de doos dicht", "Deksel passen", het voorblad en de locator, 0,6 dik (MR20),
//   ook bij de basis toren.
// - B-5 (HZ4; V660, V684): het lijmbeeld toont de lus opgetild, met de lijm op de wand als arcering (N40).
// De modellen worden één keer gemaakt, buiten de tests (W1).
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { LUS_PLAT_DIKTE, lusBron, lusPlat, lussenPlat } from "../src/boxbuilder/kern/modulair/lus";
import { GROEP_LUS, LUS } from "../src/boxbuilder/kern/modulair/module/gedeeld";
import { doosDicht, torenDicht } from "../src/boxbuilder/kern/modulair/romp-los";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { voorbladStanden } from "../src/boxbuilder/pdf/handleiding";
import { modulaireMatrix } from "./helpers/composities";

const maak = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  return { o, r, ...maakBeeldmodel(o, r) };
};
const doe = (o: Ontwerp, g: unknown, pad: string): Ontwerp => {
  const x = pasToe(o, g as Gereedschap, pad);
  if ("reden" in x) throw new Error(`weigering: ${x.reden}`);
  return vulBekleding(x, berekenTemplate(x));
};
const beelden = (m: Beeldmodel) => m.stappen.flatMap((s) => s.beelden);
const lussenIn = (b: { delen: Beeld["delen"] }) => b.delen.map((d) => d.blok).filter((x) => x.groep === GROEP_LUS);
const raakt = (a: Blok3D, b: Blok3D) => a.min.every((v, i) => v < b.max[i]! - 1e-6 && a.max[i]! > b.min[i]! + 1e-6);
const matrix = modulaireMatrix();
const uitMatrix = (id: string) => matrix.find((c) => c.id === id)!.maak();

// de Naaidoos: een doos met een klep (scharnier) en een losse bak met twee lussen
// een bak met een los deksel en een losse bak met lussen: de stap "Deksel passen"
const metDeksel = maak(uitMatrix("modulair-bak-deksel-kort-1-een@standaard"));
// dezelfde doos zonder deksel: niets sluit de doos
const zonderDeksel = maak(uitMatrix("modulair-bak-kort-1-een@standaard"));
// de basis toren met een deksel en een losse bak in laag 2
const toren = maak(doe(voorbeeldRomp("torenDeksel"), { soort: "bak" }, "laag2~0.0.0"));
// mat-034 in de maat groot (matrixgroep materiaal): een los deksel en een lade naar rechts zonder de keuzes van 0.9.5

describe("HZ4 (MR20; V659): `lusPlat` staat in de kern en is 0,6 dik", () => {
  const wand: Blok3D = { id: "wand", code: "B", groep: "bak", min: [0, 0, 0], max: [2, 50, 100], materiaal: "karton" };
  const staand: Blok3D = { id: "lus.wand", code: "lus", groep: GROEP_LUS, min: [2, 50 - LUS.lijm, 47], max: [2.3, 50 + LUS.vrij, 53], materiaal: "papier", volgt: "wand" };

  it("de functie staat in kern/modulair/lus.ts; drie-d/lus.ts bestaat niet meer en 3D gebruikt dezelfde functie", () => {
    expect(existsSync("src/boxbuilder/drie-d/lus.ts")).toBe(false);
    expect(readFileSync("src/boxbuilder/drie-d/weergave.ts", "utf8")).toContain('import { lusPlat } from "../kern/modulair/lus";');
    // de kern heeft geen DOM en geen Three.js
    expect(readFileSync("src/boxbuilder/kern/modulair/lus.ts", "utf8")).not.toMatch(/from "three|document\.|window\./);
  });
  it("MR20: dubbel band, 2 × 0,3 = 0,6, binnen de 1,0 van MS3; het vrije deel ligt 25 naar binnen op de rand", () => {
    expect(LUS_PLAT_DIKTE).toBe(0.6);
    expect(LUS_PLAT_DIKTE).toBeLessThan(1.0);
    const [vast, plat] = lusPlat(staand, wand);
    expect([vast!.id, plat!.id]).toEqual(["lus.wand:vast", "lus.wand:plat"]);
    expect([vast!.min[1], vast!.max[1]]).toEqual([35, 50]);
    expect([plat!.min[1], plat!.max[1]]).toEqual([50, 50.6]);
    expect([plat!.min[0], plat!.max[0]]).toEqual([2.3, 27.3]);
    expect([lusBron(vast!.id), lusBron(plat!.id), lusBron("B1")]).toEqual(["lus.wand", "lus.wand", "B1"]);
  });
  it("`lussenPlat`: elke staande lus wordt twee blokken op haar plaats in de lijst; zonder lussen dezelfde lijst (G22)", () => {
    const ander: Blok3D = { id: "A", code: "A", groep: "bak", min: [0, -2, 0], max: [100, 0, 100], materiaal: "karton" };
    expect(lussenPlat([ander, wand, staand]).map((b) => b.id)).toEqual(["A", "wand", "lus.wand:vast", "lus.wand:plat"]);
    const zonder = [ander, wand];
    expect(lussenPlat(zonder)).toBe(zonder);
    // de wand staat niet in de lijst, wel in `alle`: ook dan plat; zonder wand blijft de lus staan
    expect(lussenPlat([staand], [wand]).map((b) => b.id)).toEqual(["lus.wand:vast", "lus.wand:plat"]);
    expect(lussenPlat([staand])).toEqual([staand]);
    // twee keer plat leggen verandert niets meer
    const een = lussenPlat([wand, staand]);
    expect(lussenPlat(een)).toEqual(een);
  });
});

describe("O-096-38, PH-095-18, V37 (HZ4; V659, V683): de lussen liggen plat in elk beeld dat de doos dicht toont", () => {
  /** Elke lus in de lijst ligt plat: geen staand blok, per lus een deel ":vast" en een deel ":plat" van 0,6 op de rand, en niets raakt karton. */
  const platEnVrij = (blokken: Blok3D[], aantal: number) => {
    const lussen = blokken.filter((b) => b.groep === GROEP_LUS);
    expect(lussen.map((b) => b.id.slice(b.id.lastIndexOf(":")))).toEqual(Array.from({ length: aantal }, () => [":vast", ":plat"]).flat());
    const karton = blokken.filter((b) => b.materiaal === "karton");
    for (const l of lussen) {
      const wand = blokken.find((b) => b.id === l.volgt)!;
      expect(karton.filter((b) => raakt(l, b)).map((b) => b.id), l.id).toEqual([]);
      expect(l.max[1], l.id).toBeLessThanOrEqual(wand.max[1] + 0.6 + 1e-9);
      if (l.id.endsWith(":plat")) expect(l.max[1] - l.min[1], l.id).toBeCloseTo(0.6, 9);
    }
  };
  it("'Deksel passen': plat in elk beeld van de stap, bij een los deksel en bij de basis toren", () => {
    for (const x of [metDeksel, toren]) {
      const stap = x.model.stappen.find((s) => s.id.includes("dekselPassen"))!;
      expect(stap.beelden.length).toBeGreaterThan(0);
      for (const b of stap.beelden) {
        const rest = b.delen.filter((d) => d.rol !== "actie").map((d) => d.blok);
        platEnVrij(rest, 2);
        expect(lussenIn(b).some((l) => lusBron(l.id) === l.id), b.id).toBe(false);
      }
    }
  });
  it("de basis toren vouwt de lus van een bak om (was: haar eigen lengte naar beneden); het lusje van een lade schuift nog naar binnen", () => {
    const alle = standVan(toren.r, 0);
    const dicht = doosDicht(toren.o, toren.r, alle);
    const lus = alle.find((b) => b.groep === GROEP_LUS)!;
    const wand = alle.find((b) => b.id === lus.volgt)!;
    const plat = dicht.find((b) => b.id === `${lus.id}:plat`)!;
    expect([plat.min[1], plat.max[1]]).toEqual([wand.max[1], wand.max[1] + 0.6]);
    // `torenDicht` alleen raakt de lus van een bak niet meer aan
    expect(torenDicht(toren.o, toren.r, alle).find((b) => b.id === lus.id)).toBe(lus);
  });
  it("V683: zonder klep en zonder deksel sluit niets de doos: de lussen staan, ook in 'Klaar' en in de locator (zoals 3D, B6)", () => {
    const { o, r, model, fouten } = zonderDeksel;
    expect(fouten).toEqual([]);
    expect((r.scharnieren ?? []).length).toBe(0);
    expect(r.blokken.some((b) => b.groep === "deksel")).toBe(false);
    const alle = standVan(r, 0);
    expect(doosDicht(o, r, alle)).toBe(alle);
    for (const b of beelden(model).filter((x) => x.zin.sleutel.startsWith("beeld.klaar"))) expect(lussenIn(b).every((l) => lusBron(l.id) === l.id), b.id).toBe(true);
    expect(voorbladStanden(o, r).dicht.filter((b) => b.groep === GROEP_LUS).map((b) => b.id.includes(":"))).toEqual([false, false]);
  });
  it("G22: een doos zonder lussen houdt haar lijst (dezelfde blokken, hetzelfde beeld)", () => {
    const o = voorbeeld("ladedoos");
    const r = berekenTemplate(o);
    const alle = standVan(r, 0);
    expect(doosDicht(o, r, alle)).toBe(alle);
  });
});
