// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, pakket P4 (klaar, open en lussen): groep M.
// - O-095-7 en O-092-4 (b) (V664 draait V486 om, antwoord 9a): in "klaar, open" ligt het losse deksel 10 voorbij elke
//   open lade naar rechts, ook zonder de keuzes van 0.9.5. mat-034@groot: BC3 1 → 0; BEKEND_092 is leeg.
// - O-096-38 met PH-095-18 en V37 (HZ4; V659, V683, antwoord 8a): `lusPlat` staat in de kern; de handleiding legt de
//   lussen van een losse bak plat in "Klaar: de doos dicht", "Deksel passen", het voorblad en de locator, 0,6 dik (MR20),
//   ook bij de basis toren.
// - B-5 (HZ4; V660, V684): het lijmbeeld toont de lus opgetild, met de lijm op de wand als arcering (N40).
// De modellen worden één keer gemaakt, buiten de tests (W1).
import { LUSJE } from "../src/boxbuilder/kern/bouwstenen/lade";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { bc3, bc10 } from "../src/boxbuilder/kern/instructie/controle";
import { overlapVolume } from "../src/boxbuilder/kern/instructie/geometrie";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { LUS_PLAT_DIKTE, lusBron, lusPlat, lussenPlat } from "../src/boxbuilder/kern/modulair/lus";
import { GROEP_LUS, LUS } from "../src/boxbuilder/kern/modulair/module/gedeeld";
import { doosDicht, torenDicht } from "../src/boxbuilder/kern/modulair/romp-los";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { dekselMaten, losDeksel, standBij, standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { voorbladStanden } from "../src/boxbuilder/pdf/handleiding";
import { locator } from "../src/boxbuilder/pdf/handleiding08";
import { BEKEND_092, matrix092Materiaal, modulaireMatrix } from "./helpers/composities";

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
const beeld = (m: Beeldmodel, sleutel: string) => beelden(m).find((b) => b.zin.sleutel === sleutel)!;
const lussenIn = (b: { delen: Beeld["delen"] }) => b.delen.map((d) => d.blok).filter((x) => x.groep === GROEP_LUS);
const raakt = (a: Blok3D, b: Blok3D) => a.min.every((v, i) => v < b.max[i]! - 1e-6 && a.max[i]! > b.min[i]! + 1e-6);
const matrix = modulaireMatrix();
const uitMatrix = (id: string) => matrix.find((c) => c.id === id)!.maak();

// de Naaidoos: een doos met een klep (scharnier) en een losse bak met twee lussen
const naai = maak(voorbeeld("naaidoos"));
// een bak met een los deksel en een losse bak met lussen: de stap "Deksel passen"
const metDeksel = maak(uitMatrix("modulair-bak-deksel-kort-1-een@standaard"));
// dezelfde doos zonder deksel: niets sluit de doos
const zonderDeksel = maak(uitMatrix("modulair-bak-kort-1-een@standaard"));
// de basis toren met een deksel en een losse bak in laag 2
const toren = maak(doe(voorbeeldRomp("torenDeksel"), { soort: "bak" }, "laag2~0.0.0"));
// mat-034 in de maat groot (matrixgroep materiaal): een los deksel en een lade naar rechts zonder de keuzes van 0.9.5
const mat034 = maak(matrix092Materiaal().find((c) => c.id === "modulair-mat-034@groot")!.maak());

describe("O-095-7, O-092-4 (b), V664: in 'klaar, open' ligt het losse deksel voorbij elke open lade naar rechts", () => {
  const { r, model } = mat034;
  const rechts = (r.lades ?? []).filter((l) => l.richting[0] > 0.5);
  const eind = standVan(r, standBij(r, 1));
  const los = new Set(losDeksel(r));
  const lade = new Set(rechts.flatMap((l) => l.blokken));

  it("mat-034@groot: een oude lade naar rechts (zonder `vrijVanDeksel`); het deksel ligt 10 voorbij haar lusje, niet op de bak + 30", () => {
    expect(rechts).toHaveLength(1);
    expect(rechts[0]!.vrijVanDeksel).toBeUndefined();
    const bak = r.blokken.filter((b) => b.groep !== "deksel");
    const breed = Math.max(...bak.map((b) => b.max[0])) - Math.min(...bak.map((b) => b.min[0]));
    // was: de bak + 30 = 354 (V486: het oude gebrek bleef); V664: 432,15 (10 voorbij het front, het lusje stak door het
    // deksel); O-097-8 (0.9.7, stap C2; V813): 12,5 verder, 10 voorbij het lusje
    expect(breed + 30).toBeCloseTo(354, 6);
    expect(dekselMaten(r)!.opzij).toBeCloseTo(444.65, 6);
    const links = Math.min(...eind.filter((b) => los.has(b.id)).map((b) => b.min[0]));
    const reik = Math.max(...eind.filter((b) => lade.has(b.id)).map((b) => b.max[0]));
    expect(links - reik).toBeCloseTo(10 + LUSJE.vrij / 2, 6);
  });
  it("geen karton van het deksel in karton van de lade (was 1093 mm³: KC2 en LL1b, BC3 in beeld 31b)", () => {
    const karton = eind.filter((b) => b.materiaal === "karton");
    let v = 0;
    for (const d of karton.filter((b) => los.has(b.id))) for (const l of karton.filter((b) => lade.has(b.id))) v += overlapVolume(d, l);
    expect(v).toBe(0);
    expect(mat034.fouten).toEqual([]);
    expect(bc3(model)).toEqual([]);
  });
  it("TK9: de hoogte en het optillen van het deksel veranderen niet (alleen de afstand opzij)", () => {
    const m = dekselMaten(r)!;
    expect([m.midden, m.hoogte, m.optil]).toEqual([[0, 102.5, 0], 43, 189.25]);
  });
  it("BEKEND_092 is leeg: mat-007 (V680) en mat-034 (V664) zijn hersteld", () => {
    expect(BEKEND_092).toEqual({});
  });
});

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

  it("vooraf: in de kern staat de lus, 25 boven de rand, en steekt zij door de klep of het deksel (het gebrek)", () => {
    for (const x of [naai, metDeksel]) {
      const dicht = standVan(x.r, 0);
      const lussen = dicht.filter((b) => b.groep === GROEP_LUS);
      expect(lussen).toHaveLength(2);
      for (const l of lussen) {
        const wand = dicht.find((b) => b.id === l.volgt)!;
        expect(l.max[1] - wand.max[1]).toBeCloseTo(25, 9);
        expect(dicht.some((b) => b.materiaal === "karton" && b.id !== wand.id && raakt(l, b)), l.id).toBe(true);
      }
    }
  });
  it("'Klaar: de doos dicht': plat, bij een klep (Naaidoos), een los deksel en de basis toren; geen fout van het model", () => {
    for (const x of [naai, metDeksel, toren]) {
      expect(x.fouten).toEqual([]);
      platEnVrij(beeld(x.model, "beeld.klaarDicht").delen.map((d) => d.blok), 2);
    }
  });
  it("'Klaar: de doos open': de lussen staan (25 boven de rand), zoals het was", () => {
    for (const x of [naai, metDeksel]) {
      const lussen = lussenIn(beeld(x.model, "beeld.klaarOpen"));
      expect(lussen.map((b) => b.id).every((id) => lusBron(id) === id)).toBe(true);
      expect(lussen).toHaveLength(2);
      for (const l of lussen) expect(l.max[1] - l.min[1]).toBeCloseTo(LUS.lijm + LUS.vrij, 6);
    }
  });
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
  it("het voorblad: het beeld 'dicht' heeft de lussen plat, het beeld 'open' heeft ze staand", () => {
    for (const x of [naai, metDeksel, toren]) {
      const { dicht, open } = voorbladStanden(x.o, x.r);
      platEnVrij(dicht, 2);
      expect(open.filter((b) => b.groep === GROEP_LUS).map((b) => lusBron(b.id) === b.id)).toEqual([true, true]);
    }
  });
  it("de locator op elk stapblad: plat; in de stap van de lussen zijn de twee platte delen het actiedeel", () => {
    for (const x of [naai, metDeksel, toren]) {
      for (const s of x.model.stappen) {
        const l = locator(x.o, x.r, s);
        if (!l) continue;
        platEnVrij(l.delen.map((d) => d.blok), 2);
      }
    }
    const stap = naai.model.stappen.find((s) => s.id.endsWith(".lussen"))!;
    const l = locator(naai.o, naai.r, stap)!;
    expect(l.delen.filter((d) => d.blok.groep === GROEP_LUS).map((d) => d.rol)).toEqual(["actie", "actie", "actie", "actie"]);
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
  it("BC10: de platte lus is de lus (`stukken`, HT1): geen 'blokken weg'; zonder `stukken` meldt BC10 de lussen als weg", () => {
    const d = beeld(toren.model, "beeld.klaarDicht").delen.filter((x) => x.blok.groep === GROEP_LUS);
    expect(d.map((x) => x.stukken)).toEqual(d.map((x) => [lusBron(x.blok.id)]));
    for (const x of [naai, metDeksel]) expect(bc10(x.model, { r: x.r, stappen: x.stappen, staat: x.staat, vlakken: handleidingVlakken(x.o, x.r) })).toEqual([]);
    // (de toren met een losse romp: de beeldproef keurt de romp apart, RP5; hier alleen de meldingen over een lus)
    const overLus = (f: string[]) => f.filter((x) => x.includes("lus."));
    expect(overLus(bc10(toren.model, { r: toren.r, stappen: toren.stappen, staat: toren.staat, vlakken: handleidingVlakken(toren.o, toren.r) }))).toEqual([]);
    // de controle is niet ruimer geworden: haal `stukken` van de platte lussen weg en BC10 meldt ze (de toren: 2 beelden van "Klaar")
    const kaal: Beeldmodel = { ...toren.model, stappen: toren.model.stappen.map((s) => ({ ...s, beelden: s.beelden.map((b) => ({ ...b, delen: b.delen.map((x) => (x.blok.groep === GROEP_LUS ? { ...x, stukken: undefined } : x)) })) })) };
    const weg = overLus(bc10(kaal, { r: toren.r, stappen: toren.stappen, staat: toren.staat, vlakken: handleidingVlakken(toren.o, toren.r) }));
    expect(weg.length).toBeGreaterThan(0);
    for (const f of weg) expect(f).toMatch(/2 blokken weg \(laag2~lus\./);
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

describe("B-5 (HZ4; V660, V684): het lijmbeeld toont de lus opgetild, met de lijm op de wand als arcering", () => {
  const stap = naai.model.stappen.find((s) => s.id.endsWith(".lussen"))!;
  const lijm = stap.beelden.filter((b) => b.soort === "lijmen");
  const aan = stap.beelden.find((b) => b.soort === "aandrukken")!;

  it("de stap heeft twee lijmbeelden (per lus één) en één beeld 'aandrukken', zoals het was", () => {
    expect(stap.beelden.map((b) => b.soort)).toEqual(["lijmen", "lijmen", "aandrukken"]);
    expect(lijm.map((b) => b.zin.sleutel)).toEqual(["beeld.lusLijm", "beeld.lusLijmVolgende"]);
  });
  it("de lus hangt recht boven haar plaats, 5 boven de rand van haar wand (HM5: 20 opgetild)", () => {
    for (const b of lijm) {
      const actie = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
      expect(actie).toHaveLength(1);
      const lus = actie[0]!;
      // (de losse bak staat in deze stap op de werkbank: de plaats van de lus is die van het beeld "aandrukken")
      const thuis = aan.delen.find((d) => d.blok.id === lus.id)!.blok;
      const wand = b.delen.find((d) => d.rol === "gastheer")!.blok;
      expect(wand.id).toBe(lus.volgt);
      expect([lus.min[0], lus.min[2], lus.max[0], lus.max[2]]).toEqual([thuis.min[0], thuis.min[2], thuis.max[0], thuis.max[2]]);
      expect(lus.min[1] - thuis.min[1]).toBeCloseTo(20, 9);
      expect(lus.min[1] - wand.max[1]).toBeCloseTo(5, 9);
    }
  });
  it("N40: de arcering ligt op de wand, 15 hoog onder de rand, en de lus bedekt haar niet meer", () => {
    for (const b of lijm) {
      const lus = b.delen.find((d) => d.rol === "actie")!.blok;
      const wand = b.delen.find((d) => d.rol === "gastheer")!.blok;
      expect(b.lijm!.length).toBeGreaterThan(0);
      for (const l of b.lijm!) {
        expect(l.blok).toBe(wand.id);
        const ys = l.punten!.map((p) => p[1]);
        expect([Math.min(...ys), Math.max(...ys)]).toEqual([wand.max[1] - LUS.lijm, wand.max[1]]);
        // de lus hangt helemaal boven het lijmvlak
        expect(lus.min[1]).toBeGreaterThan(Math.max(...ys));
      }
      expect(b.doel!.map((d) => d.blok)).toEqual(b.lijm!.map((l) => l.blok));
    }
  });
  it("de pijl begint aan de lus en wijst recht omlaag naar de lijm; de beweging is 20 omlaag", () => {
    for (const b of lijm) {
      const lus = b.delen.find((d) => d.rol === "actie")!.blok;
      expect(b.pijlen).toHaveLength(1);
      const p = b.pijlen[0]!;
      expect([p.soort, p.vast]).toEqual(["recht", "begin"]);
      expect(p.van[1]).toBeCloseTo(lus.min[1], 9);
      expect([p.naar[0] - p.van[0], p.naar[1] - p.van[1], p.naar[2] - p.van[2]]).toEqual([0, -1, 0]);
      expect(b.beweging).toMatchObject({ actie: [lus.id], richting: [0, -1, 0], afstand: 20 });
    }
  });
  it("geen nieuw teken en geen nieuwe loep: de symbolen en de maat van 15 zijn die van vroeger; de loep die er al was, staat op de lijm", () => {
    expect(lijm.map((b) => b.symbolen.map((s) => s.soort))).toEqual([["lijm"], ["halveSlag", "lijm"]]);
    for (const b of lijm) {
      const wand = b.delen.find((d) => d.rol === "gastheer")!.blok;
      expect(b.maten.map((m) => [m.naam, m.waarde, m.van[1], m.naar[1]])).toEqual([["l", 15, wand.max[1] - 15, wand.max[1]]]);
      expect(b.loepPunten).toBeUndefined();
      expect(b.loepAantal).toBeUndefined();
      // de loep (SH3: de lus is een klein detail) staat op het midden van het lijmvlak: de arcering en de maat staan erin
      expect(b.loep).toBeDefined();
      expect(b.loep!.midden[1]).toBeCloseTo(wand.max[1] - LUS.lijm / 2, 6);
      expect(b.loep!.straal).toBeGreaterThan(LUS.lijm / 2 + 5);
    }
  });
  it("'aandrukken': de lussen staan op hun plaats, 25 boven de rand (zoals het was)", () => {
    const lussen = aan.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
    expect(lussen).toHaveLength(2);
    for (const l of lussen) {
      const wand = aan.delen.find((d) => d.blok.id === l.volgt)!.blok;
      expect([l.min[1] - wand.max[1], l.max[1] - wand.max[1]]).toEqual([-LUS.lijm, LUS.vrij]);
    }
    expect(aan.maten.map((m) => [m.naam, m.waarde])).toEqual([["h", 25]]);
  });
});
