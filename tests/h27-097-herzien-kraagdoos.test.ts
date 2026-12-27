// Ronde 0.9.7, stap C2 (HZ1, HZ2; V775, V776): de Kraagdoos in de lijst HERZIEN. De binnenbodem gaat tussen de wanden
// (2d: de wanden ervoor laag afgesneden, BC2b), de lijm voor de kraag staat op de wanden van de bak (7a) en de zin zegt "in de bak"
// (7b). Geen maat verandert.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { bc2b, bc2c, bc23, bc41 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { zonderHerzien } from "./helpers/zonder-herzien";

const kraagdoos = () => nieuwOntwerpVan("kraagdoos", "nl", undefined, "Kraagdoos");
const model = (o: Ontwerp, camera = true): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o), camera ? {} : { camera: false }).model;
// W1: de modellen één keer, buiten de tijd van de tests
const NIEUW = model(kraagdoos());
const OUD = zonderHerzien("kraagdoos", () => model(kraagdoos(), false));
const stap = (m: Beeldmodel, id: string) => m.stappen.find((s) => s.id === id)!;
const zinnen = (m: Beeldmodel, id: string) => stap(m, id).beelden.map((b) => zinTekst(teksten("nl"), b.zin));
/** De bevindingen van BC2b buiten de bekleedstappen (die staan in de nullijn). */
const inStap = (id: string) => bc2b(NIEUW).filter((f) => new RegExp(`^beeld ${stap(NIEUW, id).nummer}[a-z]`).test(f));

describe("V775: een liggende plaat tussen de staande wanden (BC2b, MR20)", () => {
  it("2d 'Lijm BB plat op A': geen wand is doorzichtig, de wanden ervoor zijn laag afgesneden en het lijmvlak is te zien", () => {
    expect(HERZIEN).toContain("kraagdoos");
    const b = stap(NIEUW, "bak.skelet").beelden.find((x) => x.delen.some((d) => d.rol === "actie" && d.blok.id.startsWith("binnenbodem")))!;
    expect(zinTekst(teksten("nl"), b.zin)).toBe("Lijm BB plat op A.");
    expect(b.inBak).toBe(true);
    expect(b.delen.filter((d) => d.geest)).toEqual([]);
    expect(b.delen.filter((d) => d.doorsnede).length).toBe(2);
    expect(inStap("bak.skelet")).toEqual([]);
  });
  it("alleen de plaat tussen de wanden: de bodem zelf en de wanden houden hun beeld", () => {
    const beelden = NIEUW.stappen.filter((s) => s.id.endsWith(".skelet")).flatMap((s) => s.beelden);
    expect(beelden.filter((b) => b.inBak)).toHaveLength(1);
  });
});

describe("V776: de kraag in de bak: de lijm op de vier wanden, en 'in de bak'", () => {
  it("7a: de vier wanden krijgen lijm op hun binnenkant, niet hoger dan de wand; de binnenbodem niet", () => {
    const a = stap(NIEUW, "samen.kraagInBak").beelden[0]!;
    expect(a.soort).toBe("lijmen");
    const wanden = a.lijm.map((l) => a.delen.find((d) => d.blok.id === l.blok)!.blok);
    // (een korte wand raakt de kraag met E en met de kopse kanten van D1 en D2)
    expect([...new Set(wanden.map((z) => z.id))].sort()).toEqual(["B1", "B2", "C1", "C2"]);
    a.lijm.forEach((l, i) => {
      const y = l.punten!.map((p) => p[1]);
      expect(Math.max(...y)).toBeLessThanOrEqual(wanden[i]!.max[1] + 1e-6);
      expect(Math.max(...y) - Math.min(...y)).toBeGreaterThan(40);
    });
    // zonder `herzien`: de lijm alleen op de rand van de binnenbodem
    expect(stap(OUD, "samen.kraagInBak").beelden[0]!.lijm.map((l) => l.blok).every((x) => x.startsWith("binnenbodem"))).toBe(true);
  });
  it("7b: 'Zet de kraag in de bak' (was 'op de bak')", () => {
    expect(zinnen(NIEUW, "samen.kraagInBak")).toEqual(["Smeer lijm op de bak, op de plaats van de kraag.", "Zet de kraag in de bak.", "Druk de kraag aan en laat drogen onder een gewicht."]);
    expect(zinnen(OUD, "samen.kraagInBak")[1]).toBe("Zet de kraag op de bak.");
    expect(inStap("samen.kraagInBak")).toEqual([]);
  });
});

describe("V776 en V766 samen: een liggende plaat die rondom iets raakt, ligt op haar vlak", () => {
  it("D2 13: 'Zet MD1 op de romp, 2 mm van de voorrand', met de lijm op P1, niet 'in de romp'", () => {
    const m = model(nieuwOntwerpVan("d2", "nl", undefined, "D2"), false);
    const b = stap(m, "samen.middendriehoekOpRomp").beelden;
    expect(b.map((x) => x.zin.sleutel)).not.toContain("beeld.inzet");
    expect(b.filter((x) => x.zin.sleutel === "beeld.plaatsVoor").map((x) => x.lijm.map((l) => l.blok).filter((id) => /^P/.test(id)))).toEqual([["P1"], ["P4"]]);
  });
});

describe("HZ2: de Kraagdoos heeft de beeldtaal van nu (G22 omgedraaid)", () => {
  it("vouwsymbolen in elk vouwbeeld met een vouw, geen BC41; het deksel past met een pijl (BC23); BC2c vindt niets", () => {
    expect(NIEUW.stappen.flatMap((s) => s.beelden).filter((b) => (b.vouwen ?? []).length > 0).length).toBeGreaterThan(5);
    expect(bc41(NIEUW)).toEqual([]);
    expect(bc23(NIEUW)).toEqual([]);
    expect(bc2c(NIEUW)).toEqual([]);
  });
  it("laag 1: de stuklijst, de meldingen, de buitenmaat en de vellen zijn gelijk met en zonder `herzien`", () => {
    const laag = () => {
      const o = kraagdoos();
      const r = berekenTemplate(o);
      return JSON.stringify([effectieveStuklijst(o, r), r.buitenmaat, r.meldingen, berekenPapier(o, r)]);
    };
    expect(laag()).toBe(zonderHerzien("kraagdoos", laag));
  });
});
