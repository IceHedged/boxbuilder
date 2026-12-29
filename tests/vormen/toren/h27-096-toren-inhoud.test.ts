// H27, 27.31 TO1–TO3 met RP1, RP3, RP4 en RP5 (V564, V565; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C deel 3):
// de modules IN een bak van de toren. Een bak met inhoud is een romp die de motor uitrekent en die op zijn plaats in de
// toren komt, op dezelfde weg als een romp van de ladetoren en een zwenkbak (`plaatsRomp`). Hier: de delen en de
// stuklijst (TO2, RP5), de beweging in fasen (RP3), KB5 met rode tests (RP4), de spiegeling bij de scharnierhoek voor
// (TO1, M9), de open vragen van TO2 (V564) en wat er niet stuk mag gaan (handleiding, invarianten, 3D, TO3).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { maakBoom, zetLadeGroep, zetScharnieren } from "../../../src/boxbuilder/drie-d/boom";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { uitslagenPerVlak } from "../../../src/boxbuilder/kern/bekleding/uitslagen";
import { kb5, kb5Van, TOREN_DEKSEL } from "../../../src/boxbuilder/kern/botsing-baan";
import { handleidingBlokken, handleidingStappen, handleidingVlakken } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { gatKeuzes } from "../../../src/boxbuilder/kern/modulair/bediening";
import { legeRuimte } from "../../../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { gebouwdeBakken, HELFT_B, torenBakMetInhoud, torenFasen, torenFouten, vrijeHoogte } from "../../../src/boxbuilder/vormen/toren/regels";
import { onderdelenVan } from "../../../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { matPunt, omhulling, type Blok3D, type Vec3 } from "../../../src/boxbuilder/kern/ruimte";
import { aantalFasen, heeftFasen, standInFasen, standMatrices, standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { torenBakPlaats } from "../../../src/boxbuilder/kern/templates/bakkentoren";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const nee = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isW(x)) throw new Error("geen weigering");
  return x;
};
const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
const r3 = (x: number) => Math.round(x * 1000) / 1000 + 0;
const alsToren = (o: Ontwerp): Ontwerp => ({ ...o, template: "modulair", modulair: { basis: "toren", ruimte: legeRuimte() } });
const bta = nieuwOntwerpVan("bakkentoren", "nl", "d1");
const bte = nieuwOntwerpVan("bakkentoren", "nl", "d5");
/** BT-a: 5 bakken van 30 hoog, dak. BT-e: 2 bakken van 62 hoog, deksel. */
const TA = alsToren(bta);
const TE = alsToren(bte);
const voor = (o: Ontwerp): Ontwerp => ({ ...o, parameters: { ...o.parameters, scharnierhoek: par(1) } });
const KLEP: Gereedschap = { soort: "dek", dek: { soort: "klep", kant: "achter" } };
const VAST: Gereedschap = { soort: "dek", dek: { soort: "vast" } };
const ladeIn = (o: Ontwerp): Ontwerp => doe(doe(o, VAST, "0.0.0"), { soort: "lade", kant: "voor" }, "0.0.0");
/** TO2, RP3 (het voorbeeld): BT-e met een klep op bak 2 en een lade voor in bak 1 onder een dichte bovenkant. */
const TE_VOL = ladeIn(doe(TE, KLEP, "laag2~0.0.0"));
const TA_LADE = ladeIn(TA);
const R = berekenTemplate(TE_VOL);
const RA = berekenTemplate(TA_LADE);
const regel = (r: typeof R, code: string) => {
  const k = r.karton.find((x) => x.code === code);
  return k ? [k.lengte, k.breedte, k.aantal] : undefined;
};
const stuklijst = (r: typeof R) => r.karton.map((k) => `${k.code}×${k.aantal}`).join(" ");

describe("TO2, RP1: een bak met inhoud wordt gebouwd, op de weg van de ladetoren en de zwenkniveaus", () => {
  it("welke bak bouwt de basis toren zelf: een bak met een module, een dek of meer niveaus; een lege bak en een bak met alleen vakken niet (TO3)", () => {
    expect(torenBakMetInhoud(legeRuimte())).toBe(false);
    expect([...gebouwdeBakken(TE)]).toEqual([]);
    expect([...gebouwdeBakken(TE_VOL)]).toEqual([1, 2]);
    expect([...gebouwdeBakken(TA_LADE)]).toEqual([1]);
    const vakken = doe(TA, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "laag3~");
    expect(berekenTemplate(vakken).blokken.some((b) => b.groep === "schot" && b.segment === "laag3")).toBe(true);
    expect([...gebouwdeBakken(vakken)]).toEqual([]);
    expect(berekenTemplate(vakken).modulair!.toren).toBeUndefined();
    expect([...gebouwdeBakken(doe(TE, { soort: "niveau" }, "laag2~0.0.0"))]).toEqual([2]);
  });

  it("TO2 (a): BT-e, de klep op bak 2: KL 116,5 × 114,5, de deksteunen 56,5 hoog; de bak zelf A 119,5 × 119,5, B 123,5 × 62, C 119,5 × 62", () => {
    expect(regel(R, "KL1T2")).toEqual([116.5, 114.5, 1]);
    expect(regel(R, "ST1T2")).toEqual([119, 56.5, 2]);
    expect(regel(R, "KS1T2")).toEqual([114, 56.5, 1]);
    expect([regel(R, "AT2"), regel(R, "BT2"), regel(R, "CT2")]).toEqual([[119.5, 119.5, 1], [123.5, 62, 2], [119.5, 62, 2]]);
    // dezelfde maten als de bak van de Bakkentoren (TO1: de bak telt als de doos)
    const kaal = berekenTemplate(TE);
    expect([regel(kaal, "A"), regel(kaal, "B"), regel(kaal, "C")]).toEqual([[119.5, 119.5, 2], [123.5, 62, 4], [119.5, 62, 4]]);
  });

  it("TO2 (b): BT-e, de lade voor in bak 1: deksteun 56,5; lade 112,5 × 55 × 119,5; de voorwand van bak 1 is helemaal opening (B × 1)", () => {
    expect(regel(R, "ST1T1")).toEqual([119, 56.5, 2]);
    // de lade: het front LV 112,5 × 55, de zijden LZ 115,5 × 55 tussen de fronten (115,5 + 2 × 2 = 119,5 diep)
    expect(regel(R, "LV1T1")).toEqual([112.5, 55, 2]);
    expect(regel(R, "LZ1T1")).toEqual([115.5, 55, 2]);
    expect(regel(R, "LZ1T1")![0]! + 2 * 2).toBe(119.5);
    // V523: onder een dichte bovenkant vervalt de strook boven de opening: bak 1 heeft drie wanden
    expect(regel(R, "BT1")).toEqual([123.5, 62, 1]);
    expect(regel(R, "CT1")).toEqual([119.5, 62, 2]);
    expect(R.blokken.filter((b) => b.id.startsWith("laag1~B")).map((b) => b.id)).toEqual(["laag1~B1"]);
  });

  it("TO2 (b): BT-a (hb 30), de lade voor in bak 1: deksteun 24,5; lade 105,5 × 23 × 112,5; ook daar is de voorwand helemaal opening", () => {
    expect(regel(RA, "ST1T1")).toEqual([112, 24.5, 2]);
    expect(regel(RA, "LV1T1")).toEqual([105.5, 23, 2]);
    expect(regel(RA, "LZ1T1")).toEqual([108.5, 23, 2]);
    expect(regel(RA, "LZ1T1")![0]! + 2 * 2).toBe(112.5);
    expect(regel(RA, "BT1")).toEqual([116.5, 30, 1]);
    expect(RA.meldingen).toEqual([]);
  });

  it("RP1: de ids van een bak met inhoud beginnen met zijn naam (ook bak 1); de paden van bak 1 hebben geen voorvoegsel; elk id is uniek", () => {
    const ids = R.blokken.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    const eigen = R.blokken.filter((b) => /^laag\d+~/.test(b.id));
    expect(new Set(eigen.map((b) => b.id.split("~")[0]))).toEqual(new Set(["laag1", "laag2"]));
    // de Bakkentoren bouwt deze bakken niet meer: geen L1A of L2A
    expect(ids.filter((id) => /^L\d/.test(id))).toEqual([]);
    expect(R.modulair!.cellen.map((c) => c.pad)).toEqual(["0.0.0", "laag2~0.0.0"]);
    expect(R.lades!.map((l) => l.id)).toEqual([TOREN_DEKSEL, "0.0.0"]);
    expect(R.scharnieren!.map((s) => s.id)).toEqual([HELFT_B, "laag2~klep.0.0.0"]);
    expect(Object.keys(R.segmenten)).toEqual(expect.arrayContaining(["laag1", "laag2"]));
    // de vlakken van de bak: met zijn naam ervoor
    expect(R.bekleding.some((v) => v.id.startsWith("laag1~"))).toBe(true);
    expect(R.bekleding.some((v) => v.id.startsWith("laag2~"))).toBe(true);
    expect(new Set(R.bekleding.map((v) => v.id)).size).toBe(R.bekleding.length);
  });

  it("TO1: de bak staat op de plaats van de bak van de Bakkentoren (`torenBakPlaats` = het midden van de bodem L{k}A)", () => {
    for (const [o, oud] of [[TA, bta], [TE, bte]] as const) {
      const kaal = berekenTemplate(oud);
      for (let k = 1; k <= kaal.lagen!.length; k++) {
        const a = kaal.blokken.find((b) => b.id === `L${k}A`)!;
        expect(torenBakPlaats(o, k).map(r3), `bak ${k}`).toEqual([(a.min[0] + a.max[0]) / 2, a.min[1], (a.min[2] + a.max[2]) / 2].map(r3));
      }
    }
    // de gebouwde bodem ligt precies waar de bodem van de Bakkentoren lag
    const kaal = berekenTemplate(bte);
    for (const k of [1, 2]) {
      const [oud, nieuw] = [kaal.blokken.find((b) => b.id === `L${k}A`)!, R.blokken.find((b) => b.id === `laag${k}~A`)!];
      expect([nieuw.min.map(r3), nieuw.max.map(r3)], `bak ${k}`).toEqual([oud.min.map(r3), oud.max.map(r3)]);
    }
  });

  it("het plan: de bakken met inhoud, hun helft, hun letter en de cellen op hun plaats in de toren", () => {
    const plan = R.modulair!.toren!;
    expect(plan.bakken.map((b) => [b.romp, b.laag, b.helft, b.voor, b.idVoor, b.letter])).toEqual([["laag1", 1, "A", "", "laag1~", "T1"], ["laag2", 2, "B", "laag2~", "laag2~", "T2"]]);
    for (const c of R.modulair!.cellen) {
      const a = R.blokken.find((b) => b.id === `${c.pad.includes("~") ? "laag2" : "laag1"}~A`)!;
      expect(c.min[1], c.pad).toBeGreaterThan(a.max[1] - 1e-9);
      for (let i = 0; i < 3; i++) expect(c.min[i]!, c.pad).toBeLessThan(c.max[i]!);
    }
  });

  it("(c) een losse bak, een plateau, een inzet, een niveau en een dekseltje in een bak van BT-e: gebouwd, zonder melding en zonder botsing", () => {
    const codes: Record<string, string[]> = { bak: ["MA1", "MB1", "MC1"], plateau: ["PV1"], inzet: [], niveau: ["ST1"] };
    for (const soort of ["bak", "plateau", "inzet", "niveau"] as const) {
      for (const [pad, nr] of [["0.0.0", 1], ["laag2~0.0.0", 2]] as const) {
        const r = berekenTemplate(doe(TE, { soort } as Gereedschap, pad));
        expect(r.meldingen, `${soort} ${pad}`).toEqual([]);
        for (const c of codes[soort]!) expect(r.karton.some((k) => k.code === `${c}T${nr}`), `${c}T${nr}`).toBe(true);
        expect(regel(r, `AT${nr}`), `${soort} ${pad}`).toEqual([119.5, 119.5, 1]);
        expect(regel(r, "A"), `${soort} ${pad}`).toEqual([119.5, 119.5, 1]);
        expect(invarianten(r), `${soort} ${pad}`).toEqual([]);
      }
    }
    const los = berekenTemplate(doe(TE, { soort: "dek", dek: { soort: "los" } }, "laag2~0.0.0"));
    expect(los.karton.some((k) => k.code === "DS1T2")).toBe(true);
    expect(invarianten(los)).toEqual([]);
  });
});

describe("RP5: de stuklijst en de onderdelen van een toren met inhoud", () => {
  it("BT-a met een lade in bak 1: 'Bak 1' met eigen codes (… T1) en 'Bak (× 4)': A × 4, B × 8, C × 8", () => {
    expect(stuklijst(RA)).toBe("WL×2 WK×2 DD×4 A×4 B×8 C×8 AT1×1 BT1×1 CT1×2 ST1T1×2 DK1T1×1 LB1T1×1 LV1T1×2 LZ1T1×2");
    expect(RA.modulair!.toren!.soorten.map((s) => [s.rompen, s.eigen])).toEqual([[["laag1"], true], [["laag2", "laag3", "laag4", "laag5"], false]]);
    const { onderdelen, fouten } = onderdelenVan(RA);
    expect(fouten).toEqual([]);
    expect(onderdelen.map((o) => [o.id, o.soort, o.exemplaren.length])).toEqual([["helftA", "helft", 1], ["helftB", "helft", 1], ["bak", "bak", 4], ["torenbak1", "bak", 1], ["lade", "lade", 1]]);
    expect((nl as Record<string, string>)["onderdeel.bakNr.1"]).toBe("Bak 1");
    expect((en as Record<string, string>)["onderdeel.bakNr.1"]).toBeTruthy();
  });

  it("gelijke bakken met dezelfde inhoud in dezelfde helft: één set met × 2 en dezelfde codes; de bak in de andere helft een eigen soort", () => {
    let o = TA;
    for (const pad of ["0.0.0", "laag3~0.0.0", "laag2~0.0.0"]) o = doe(o, VAST, pad);
    const r = berekenTemplate(o);
    expect(r.modulair!.toren!.soorten.map((s) => s.rompen)).toEqual([["laag1", "laag3"], ["laag2"], ["laag4", "laag5"]]);
    expect(r.modulair!.toren!.bakken.map((b) => [b.romp, b.letter, b.soort])).toEqual([["laag1", "T1", 0], ["laag2", "T2", 1], ["laag3", "T1", 0]]);
    // bak 1 en bak 3: één regel per deel, × 2; bak 2: eigen codes; de lege bakken 4 en 5: de codes van de Bakkentoren
    expect([regel(r, "A"), regel(r, "B"), regel(r, "C")]).toEqual([[112.5, 112.5, 2], [116.5, 30, 4], [112.5, 30, 4]]);
    expect([regel(r, "AT1"), regel(r, "BT1"), regel(r, "CT1"), regel(r, "DK1T1"), regel(r, "ST1T1")]).toEqual([[112.5, 112.5, 2], [116.5, 30, 4], [112.5, 30, 4], [110.5, 110.5, 2], [112, 24.5, 4]]);
    expect([regel(r, "AT2"), regel(r, "DK1T2")]).toEqual([[112.5, 112.5, 1], [110.5, 110.5, 1]]);
    expect(r.karton.some((k) => k.code.endsWith("T3"))).toBe(false);
    expect(r.blokken.find((b) => b.id === "laag3~A")!.code).toBe("AT1");
    const { onderdelen, fouten } = onderdelenVan(r);
    expect(fouten).toEqual([]);
    expect(onderdelen.filter((x) => x.soort === "bak").map((x) => [x.id, x.exemplaren.length])).toEqual([["bak", 2], ["torenbak1", 2], ["torenbak2", 1]]);
  });

  it("het totaal van de bakken klopt: n bodems, 2n lange en 2n korte wanden (min de voorwand die opening is)", () => {
    for (const [r, n, open] of [[R, 2, 1], [RA, 5, 1], [berekenTemplate(doe(TE, { soort: "bak" }, "laag2~0.0.0")), 2, 0]] as const) {
      const som = (letter: string) => r.karton.filter((k) => new RegExp(`^${letter}(T\\d+)?$`).test(k.code)).reduce((s, k) => s + k.aantal, 0);
      expect([som("A"), som("B"), som("C")]).toEqual([n, 2 * n - open, 2 * n]);
    }
  });

  it("de onderdelen van BT-e met klep en lade: de helften, Bak 1, Bak 2, de lade en het deksel; de lade past in Bak 1", () => {
    const { onderdelen, samenvoegingen, fouten } = onderdelenVan(R);
    expect(fouten).toEqual([]);
    expect(onderdelen.map((o) => [o.id, o.soort, o.exemplaren.length])).toEqual([["helftA", "helft", 1], ["helftB", "helft", 1], ["torenbak1", "bak", 1], ["torenbak2", "bak", 1], ["lade", "lade", 1], ["deksel", "deksel", 1]]);
    // (stap E, V588: de lade zit in haar bak vóór de bak in de helft gaat; was: ladePassen als laatste)
    expect(samenvoegingen.map((s) => [s.id, s.verbinding])).toEqual([["ladePassen", "schuif"], ["helftenScharnier", "linnen"], ["bakkenVerlijmen", "lijm"], ["dekselPassen", "schuif"]]);
  });
});

describe("RP3: de beweging van een toren met inhoud in fasen", () => {
  it("BT-e met een klep en een lade heeft 3 fasen: het deksel 56 + 30 = 86 omhoog (1), helft B 120° (2), de klep 100° en de lade (3)", () => {
    expect([heeftFasen(R), aantalFasen(R)]).toEqual([true, 3]);
    expect(torenFasen(TE_VOL)).toEqual({ deksel: 1, helft: 2, modules: 3 });
    expect(R.modulair!.toren!.fasen).toEqual({ deksel: 1, helft: 2, modules: 3 });
    const deksel = R.lades!.find((l) => l.id === TOREN_DEKSEL)!;
    expect([deksel.fase, deksel.afstand, deksel.richting]).toEqual([1, 86, [0, 1, 0]]);
    const helft = R.scharnieren!.find((s) => s.id === HELFT_B)!;
    expect([helft.fase, r3((helft.hoek * 180) / Math.PI), helft.ouder]).toEqual([2, 120, undefined]);
    const klep = R.scharnieren!.find((s) => s.id === "laag2~klep.0.0.0")!;
    expect([klep.fase, r3((klep.hoek * 180) / Math.PI), klep.ouder]).toEqual([3, 100, HELFT_B]);
    const lade = R.lades!.find((l) => l.id === "0.0.0")!;
    expect([lade.fase, lade.afstand, lade.richting, lade.inScharnier]).toEqual([3, 119.5, [0, 0, 1], undefined]);
  });

  it("de schuif: elke fase een derde; de klep en de lade bewegen pas als helft B open is", () => {
    const bij = (t: number) => {
      const s = standInFasen(R, t);
      return [s.lades[TOREN_DEKSEL], s.scharnieren![HELFT_B], s.scharnieren!["laag2~klep.0.0.0"], s.lades["0.0.0"]].map((x) => r3(x!));
    };
    expect(bij(1 / 6)).toEqual([0.5, 0, 0, 0]);
    expect(bij(1 / 3)).toEqual([1, 0, 0, 0]);
    expect(bij(0.5)).toEqual([1, 0.5, 0, 0]);
    expect(bij(2 / 3)).toEqual([1, 1, 0, 0]);
    expect(bij(1)).toEqual([1, 1, 1, 0.6]);
  });

  it("een toren met een dak heeft geen deksel: helft B fase 1, de modules fase 2", () => {
    expect(torenFasen(TA_LADE)).toEqual({ helft: 1, modules: 2 });
    expect(aantalFasen(RA)).toBe(2);
    expect(RA.lades!.map((l) => [l.id, l.fase])).toEqual([["0.0.0", 2]]);
    expect(RA.scharnieren!.map((s) => [s.id, s.fase])).toEqual([[HELFT_B, 1]]);
  });

  it("KB1: elk blok staat in ten hoogste één scharnier; een bak in helft B draait met de helft mee, een bak in helft A staat vast", () => {
    // BT-e met 3 bakken: de bovenste (bak 3) zit in helft A; de klep daarop heeft geen ouder
    const drie: Ontwerp = { ...TE, parameters: { ...TE.parameters, n: par(3) } };
    const o3 = doe(doe(drie, KLEP, "laag3~0.0.0"), { soort: "niveau" }, "laag2~0.0.0");
    const r3e = berekenTemplate(o3);
    for (const r of [R, RA, r3e]) {
      const telling = new Map<string, number>();
      for (const s of r.scharnieren!) for (const id of s.blokken) telling.set(id, (telling.get(id) ?? 0) + 1);
      expect([...telling.values()].every((n) => n === 1)).toBe(true);
      const ids = new Set(r.blokken.map((b) => b.id));
      for (const s of r.scharnieren!) for (const id of s.blokken) expect(ids.has(id), id).toBe(true);
    }
    const inB = new Set(R.scharnieren!.find((s) => s.id === HELFT_B)!.blokken);
    // bak 2 (helft B): zijn karton draait met de helft mee; de plaat van de klep zit in haar eigen scharnier
    expect(["laag2~A", "laag2~B1", "laag2~C1", "laag2~ST1a"].every((id) => inB.has(id))).toBe(true);
    expect(inB.has("laag2~KL1a")).toBe(false);
    expect(R.scharnieren!.find((s) => s.id === "laag2~klep.0.0.0")!.blokken).toContain("laag2~KL1a");
    // bak 1 (helft A): in geen scharnier
    expect(R.blokken.filter((b) => b.id.startsWith("laag1~")).some((b) => R.scharnieren!.some((s) => s.blokken.includes(b.id)))).toBe(false);
    // de klep op bak 3 in helft A: geen ouder; bak 2 (helft B, twee niveaus) draait mee
    expect(r3e.scharnieren!.map((s) => [s.id, s.ouder, s.fase])).toEqual([[HELFT_B, undefined, 2], ["laag3~klep.0.0.0", undefined, 3]]);
    expect(r3e.scharnieren![0]!.blokken).toContain("laag2~A");
    expect(r3e.scharnieren![0]!.blokken).not.toContain("laag3~A");
    expect(invarianten(r3e)).toEqual([]);
  });

  it("rood (KB1): een blok in twee scharnieren is te zien in de telling", () => {
    const dubbel = R.scharnieren!.map((s) => (s.id === HELFT_B ? { ...s, blokken: [...s.blokken, "laag2~KL1a"] } : s));
    const telling = new Map<string, number>();
    for (const s of dubbel) for (const id of s.blokken) telling.set(id, (telling.get(id) ?? 0) + 1);
    expect([...telling.entries()].filter(([, n]) => n > 1).map(([id]) => id)).toEqual(["laag2~KL1a"]);
  });

  it("RP3 (b): de kern en 3D geven dezelfde plaats: de klep draait om haar eigen as en met helft B mee; de lade schuift", () => {
    const model = new THREE.Group();
    const boom = maakBoom(model, new THREE.Group(), R.blokken, R);
    const punt = new Map<string, THREE.Object3D>();
    for (const b of R.blokken) {
      const deel = new THREE.Object3D();
      deel.position.set(b.min[0], b.min[1], b.min[2]);
      boom.plaats(b, deel);
      punt.set(b.id, deel);
    }
    for (const [helft, klep, lade] of [[0.5, 0, 0], [1, 0.5, 0.3], [1, 1, 1]] as const) {
      const stand = { open: 0, deksel: 0, lades: { [TOREN_DEKSEL]: 1, "0.0.0": lade } as Record<string, number>, scharnieren: { [HELFT_B]: helft, "laag2~klep.0.0.0": klep } };
      zetScharnieren(boom, 0, null, stand.scharnieren);
      for (const x of boom.ladeGroepen.values()) zetLadeGroep(x, stand.lades[x.l.id]!);
      model.updateMatrixWorld(true);
      const matrices = standMatrices(R, stand);
      for (const id of ["laag2~A", "laag2~KL1a", "laag2~ST1a", "laag1~A", "laag1~LV1a", "laag1~LB1", "WB1"]) {
        const b = R.blokken.find((x) => x.id === id)!;
        const kern = matPunt(matrices.get(id)!, b.min as Vec3).map(r3);
        const drie = punt.get(id)!.getWorldPosition(new THREE.Vector3());
        expect([r3(drie.x), r3(drie.y), r3(drie.z)], `${id} bij ${helft}/${klep}/${lade}`).toEqual(kern);
      }
    }
  });
});

describe("RP4: KB5 voor de toren, de baan in de ruimte per fase", () => {
  it("een geldige toren met inhoud botst nergens: BT-e met klep en lade, BT-a met lade, ook met de scharnierhoek voor; INV5 loopt door KB5", () => {
    for (const o of [TE_VOL, voor(TE_VOL), TA_LADE, voor(TA_LADE)]) {
      const r = berekenTemplate(o);
      expect(kb5Van(r)).toEqual([]);
      expect(invarianten(r)).toEqual([]);
    }
  });

  it("gemeten voor de grens (V550): ook zonder grens (0) zit in BT-e met klep en lade geen deel in een ander", () => {
    expect(kb5Van(R, { grens: 0 })).toEqual([]);
  });

  it("TO2 (a), V565: het deksel gaat eerst af: het telt mee in de dichte stand en in zijn eigen fase, daarna niet; zonder die regel raakt de klep het deksel dat 86 hoger hangt", () => {
    // zonder `weg`: het deksel blijft 86 boven de toren hangen en de klep (114,5 diep) draait ertegen
    const fout = kb5(R);
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => [f.a, f.b].includes("laag2~KL1a") && /^K/.test(f.a === "laag2~KL1a" ? f.b : f.a))).toBe(true);
    expect(kb5(R, { weg: [TOREN_DEKSEL] })).toEqual([]);
    // rood: een blok in de baan van het deksel (boven de toren) botst in fase 1, ook met `weg`
    const top = omhulling(R.blokken.filter((b) => b.materiaal === "karton")).max[1];
    const paal: Blok3D = { id: "paal", code: "X", groep: "wand", materiaal: "karton", min: [-5, top + 20, -5], max: [5, top + 30, 5] };
    const metPaal = kb5Van({ ...R, blokken: [...R.blokken, paal] })!.filter((f) => f.a === "paal" || f.b === "paal");
    expect(metPaal.map((f) => f.deel)).toEqual(["fase 1"]);
    expect(metPaal.map((f) => [f.a, f.b].find((x) => x !== "paal"))).toEqual(["KA"]);
    // rood: het deksel telt mee in de dichte stand: een blok in het deksel botst
    const kf = R.blokken.find((b) => b.id === "KA")!;
    const erin: Blok3D = { id: "erin", code: "X", groep: "wand", materiaal: "karton", min: [-5, kf.min[1] - 3, -5], max: [5, kf.min[1] + 1, 5] };
    expect(kb5Van({ ...R, blokken: [...R.blokken, erin] })!.some((f) => f.deel === "dicht" && [f.a, f.b].includes("erin") && [f.a, f.b].includes("KA"))).toBe(true);
  });

  it("rood (RP4, het voorbeeld): een klep op de bovenste bak van BT-a onder het dak raakt het dak bij de eerste graad (0,9° volgens de maten)", () => {
    // uit een bestand: het gereedschap weigert dit (torenKlepDak); het bouwen meldt het en KB5 vindt de botsing
    const o: Ontwerp = { ...TA, modulair: { basis: "toren", ruimte: legeRuimte(), rompen: { laag5: { ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } } } } };
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toEqual(["toren-torenKlepDak"]);
    const fout = kb5Van(r)!;
    expect(fout.length).toBeGreaterThan(0);
    const dak = fout.find((f) => [f.a, f.b].includes("laag5~KL1a") && /^D[AB]\d$/.test(f.a === "laag5~KL1a" ? f.b : f.a))!;
    expect(dak).toBeDefined();
    // de klep draait 100° in haar fase: de eerste stap waarin zij in het dak zit, ligt tussen 0,9° en 1,5°
    const graden = dak.bij * 100;
    expect(graden).toBeGreaterThanOrEqual(0.9);
    expect(graden).toBeLessThan(1.5);
    expect(invarianten(r, ["INV5"]).length).toBeGreaterThan(0);
  });

  it("rood: de botsing rechtstreeks in de blokken: de lade tegen een blok in haar baan botst onderweg, in haar fase", () => {
    const f = R.blokken.find((b) => b.id === "laag1~LV1a")!;
    const paal: Blok3D = { id: "paal", code: "X", groep: "wand", materiaal: "karton", min: [-5, f.min[1], f.max[2] + 30], max: [5, f.max[1], f.max[2] + 40] };
    const fout = kb5Van({ ...R, blokken: [...R.blokken, paal] })!.filter((x) => x.a === "paal" || x.b === "paal");
    const eerste = fout.find((x) => x.deel === "lade 0.0.0")!;
    expect(eerste).toBeDefined();
    expect(eerste.bij).toBeGreaterThan(30 / 119.5);
    expect(eerste.bij).toBeLessThanOrEqual(32 / 119.5);
    expect(fout.some((x) => x.deel === "dicht")).toBe(false);
  });

  it("rood: een bak van helft B die 1 mm in de wand van helft A staat, botst in de dichte stand", () => {
    // de wand van helft A rechts: bak 2 (helft B) staat er de speling voor; hier 1 mm erin. Een bak en de wanden van
    // zijn eigen helft zijn één lichaam (KB1): die vergelijkt KB5 niet
    const wand = R.blokken.find((b) => b.id === "WA2")!;
    const zit = R.blokken.map((b) => (b.id === "laag2~A" ? { ...b, max: [wand.min[0] + 1, b.max[1], b.max[2]] as Vec3 } : b));
    const fout = kb5Van({ ...R, blokken: zit })!;
    expect(fout.some((f) => f.deel === "dicht" && [f.a, f.b].includes("laag2~A") && [f.a, f.b].includes(wand.id))).toBe(true);
    expect(R.scharnieren!.find((s) => s.id === HELFT_B)!.blokken).not.toContain(wand.id);
  });

  it("TO3: een toren zonder gebouwde bak heeft geen fasen en loopt niet door KB5 (de oude controle blijft); met een los deksel wel: dat gaat eerst af (V892, O-097-45)", () => {
    for (const [o, deksel] of [[TA, false], [TE, true]] as const) {
      const r = berekenTemplate(o);
      expect(heeftFasen(r)).toBe(deksel);
      expect(kb5Van(r)).toEqual(deksel ? [] : null);
      expect(r.modulair!.toren).toBeUndefined();
    }
  });
});

describe("TO1, TO2: de maten dicht en open met modules; de scharnierhoek voor spiegelt de modules mee (M9)", () => {
  it("de stapelmaten en de buitenmaat dicht veranderen niet door de inhoud", () => {
    for (const [vol, leeg] of [[TE_VOL, TE], [TA_LADE, TA]] as const) {
      const [a, b] = [berekenTemplate(vol), berekenTemplate(leeg)];
      expect(a.buitenmaat).toEqual(b.buitenmaat);
      expect(a.lagen).toEqual(b.lagen);
      expect(a.afgeleid).toEqual(b.afgeleid);
      const karton = (r: typeof a) => omhulling(r.blokken.filter((x) => x.materiaal === "karton"));
      expect(karton(a)).toEqual(karton(b));
    }
    expect(R.buitenmaat).toEqual({ lengte: 134.5, breedte: 134.5, hoogte: 127 });
  });

  it("open: de lade in bak 1 schuift in haar fase 60 % van 119,5 = 71,7 naar voren; in fase 2 staat zij nog dicht", () => {
    const front = (r: typeof R, t: number) => omhulling(standVan(r, standInFasen(r, t), r.blokken.filter((b) => b.id === "laag1~LV1a")));
    const dicht = front(R, 0);
    expect(r3(front(R, 2 / 3).max[2])).toBe(r3(dicht.max[2]));
    expect(r3(front(R, 1).max[2] - dicht.max[2])).toBe(71.7);
    // de omhulling van het karton open: voor steekt de lade uit, links staat helft B, boven hangt het deksel
    const karton = R.blokken.filter((b) => b.materiaal === "karton");
    const open = omhulling(standVan(R, standInFasen(R, 1), karton));
    expect(r3(open.max[2])).toBe(r3(dicht.max[2] + 71.7));
    expect(open.max[1]).toBeGreaterThan(127 + 86 - 1);
    expect(open.min[0]).toBeLessThan(-67.25);
  });

  it("de scharnierhoek voor: elk blok van de bakken is het spiegelbeeld (z → −z); de lade schuift naar achter (−z), de klep scharniert aan de andere kant", () => {
    const rv = berekenTemplate(voor(TE_VOL));
    expect(rv.blokken.map((b) => b.id)).toEqual(R.blokken.map((b) => b.id));
    for (const b of R.blokken.filter((x) => /^laag\d~/.test(x.id))) {
      const s = rv.blokken.find((x) => x.id === b.id)!;
      expect([s.min.map(r3), s.max.map(r3)], b.id).toEqual([[b.min[0], b.min[1], -b.max[2]].map(r3), [b.max[0], b.max[1], -b.min[2]].map(r3)]);
      expect(s.code).toBe(b.code);
    }
    expect(rv.lades!.find((l) => l.id === "0.0.0")!.richting).toEqual([0, 0, -1]);
    const [k, kv] = [R, rv].map((r) => r.scharnieren!.find((s) => s.id === "laag2~klep.0.0.0")!);
    expect(kv!.punt.map(r3)).toEqual([k!.punt[0], k!.punt[1], -k!.punt[2]].map(r3));
    // de draaizin keert om met de spiegeling: de klep gaat ook gespiegeld omhoog open
    expect(kv!.as.map(r3)).toEqual(k!.as.map((x) => r3(-x)));
    const top = (r: typeof R) => omhulling(standVan(r, standInFasen(r, 1), r.blokken.filter((b) => b.id === "laag2~KL1a"))).max[1];
    expect(r3(top(rv))).toBe(r3(top(R)));
    expect(top(R)).toBeGreaterThan(127 + 50);
    // de cellen spiegelen mee; de stuklijst en de buitenmaat zijn gelijk
    expect(rv.modulair!.cellen.map((c) => [c.pad, c.min.map(r3), c.max.map(r3)])).toEqual(R.modulair!.cellen.map((c) => [c.pad, [c.min[0], c.min[1], -c.max[2]].map(r3), [c.max[0], c.max[1], -c.min[2]].map(r3)]));
    expect(stuklijst(rv)).toBe(stuklijst(R));
    expect(rv.buitenmaat).toEqual(R.buitenmaat);
    const open = (r: typeof R) => omhulling(standVan(r, standInFasen(r, 1), r.blokken.filter((b) => b.materiaal === "karton")));
    expect([open(rv).min[2], open(rv).max[2]].map(r3)).toEqual([-open(R).max[2], -open(R).min[2]].map(r3));
  });
});

describe("TO2, V564: de open vragen: de dichte wand, de diepte, de vrije hoogte en de keuzes van de basis", () => {
  it("`torenWand`: een deurtje in een wand van de bak die tegen de toren staat: geweigerd, met reden en remedie (nl en en); aan de open kant mag het", () => {
    // bak 1 zit in helft A: achter en rechts staan tegen de toren
    for (const kant of ["achter", "rechts"] as const) {
      const w = nee(TE, { soort: "deur", kant }, "0.0.0");
      expect([w.reden, w.remedie, w.waarden], kant).toEqual(["weiger.torenWand.reden", "weiger.torenWand.remedie", { bak: 1, kant }]);
    }
    for (const kant of ["voor", "links"] as const) expect(isW(pasToe(TE, { soort: "deur", kant }, "0.0.0")), kant).toBe(false);
    // bak 2 zit in helft B: de wanden ertegenover
    expect(nee(TE, { soort: "deur", kant: "voor" }, "laag2~0.0.0").reden).toBe("weiger.torenWand.reden");
    expect(isW(pasToe(TE, { soort: "deur", kant: "achter" }, "laag2~0.0.0"))).toBe(false);
    for (const t of [nl, en] as Record<string, string>[]) for (const k of ["weiger.torenWand.reden", "weiger.torenWand.remedie", "melding.toren-torenWand"]) expect(t[k], k).toBeTruthy();
    expect((nl as Record<string, string>)["weiger.torenWand.remedie"]).toBe("Kies een wand aan de open kant.");
  });

  it("`torenWand`: ook een vrij gat in zo'n wand; uit een bestand gemeld (`toren-torenWand`), niet geweigerd bij het lezen", () => {
    const kanten = gatKeuzes(TE, "0.0.0")!.kanten;
    const per = Object.fromEntries(kanten.map((k) => [(k.gereedschap as Extract<Gereedschap, { soort: "gat" }>).gat!.kant, k.gereedschap]));
    expect(nee(TE, per.achter!, "0.0.0").reden).toBe("weiger.torenWand.reden");
    expect(isW(pasToe(TE, per.voor!, "0.0.0"))).toBe(false);
    const gat = (per.achter as Extract<Gereedschap, { soort: "gat" }>).gat!;
    const o: Ontwerp = { ...TE, modulair: { basis: "toren", ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ gaten: [gat] }] } } } };
    expect(torenFouten(o).map((f) => [f.code, f.pad, f.waarden])).toEqual([["torenWand", "0.0.0", { bak: 1, kant: "achter" }]]);
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toContain("toren-torenWand");
  });

  it("V566, `torenWand`: een schuifdeksel dat door een wand tegen de toren schuift: geweigerd; aan de open kant mag het en botst het niet", () => {
    const schuif = (kant?: "voor" | "rechts" | "achter" | "links"): Gereedschap => ({ soort: "dek", dek: { soort: "schuif", ...(kant ? { kant } : {}) } });
    // bak 1 zit in helft A (achter en rechts tegen de toren); zonder kant schuift het deksel naar rechts (SF1)
    expect(nee(TE, schuif(), "0.0.0")).toMatchObject({ reden: "weiger.torenWand.reden", remedie: "weiger.torenWand.remedie", waarden: { bak: 1, kant: "rechts" } });
    expect(nee(TE, schuif("achter"), "0.0.0").waarden).toEqual({ bak: 1, kant: "achter" });
    for (const kant of ["voor", "links"] as const) {
      const r = berekenTemplate(doe(TE, schuif(kant), "0.0.0"));
      expect(r.meldingen, kant).toEqual([]);
      expect(r.blokken.some((b) => b.id === "laag1~SH1a"), kant).toBe(true);
      expect(invarianten(r), kant).toEqual([]);
    }
    // bak 2 zit in helft B: de wanden ertegenover (voor en links); zonder kant (rechts) mag het
    expect(nee(TE, schuif("voor"), "laag2~0.0.0").waarden).toEqual({ bak: 2, kant: "voor" });
    expect(nee(TE, schuif("links"), "laag2~0.0.0").reden).toBe("weiger.torenWand.reden");
    expect(invarianten(berekenTemplate(doe(TE, schuif(), "laag2~0.0.0")))).toEqual([]);
    // rood, uit een bestand: het wordt gebouwd en gemeld, en KB5 vindt de botsing met de wand van de toren (INV5)
    const o: Ontwerp = { ...TE, modulair: { basis: "toren", ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "schuif" } }] } } } };
    expect(torenFouten(o).map((f) => [f.code, f.pad, f.waarden])).toEqual([["torenWand", "0.0.0", { bak: 1, kant: "rechts" }]]);
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toEqual(["toren-torenWand"]);
    const bots = kb5Van(r)!;
    expect(bots.length).toBeGreaterThan(0);
    expect(bots.every((f) => [f.a, f.b].includes("laag1~SH1a") && [f.a, f.b].includes("WA2"))).toBe(true);
    for (const t of [nl, en] as Record<string, string>[]) expect(t["melding.toren-torenWand"]).toMatch(/schuifdeksel|sliding lid/);
  });

  it("V566, `torenDeurGreep`: een knop op een deurtje in een open wand van de bak: geweigerd (de wand van de andere helft staat er 1,1 voor); het lipje past", () => {
    // bak 1 (helft A, deurtje voor) en bak 2 (helft B, deurtje achter): het lipje botst niet
    for (const [pad, kant, bak] of [["0.0.0", "voor", 1], ["laag2~0.0.0", "achter", 2]] as const) {
      const deur = doe(TE, { soort: "deur", kant }, pad);
      expect(invarianten(berekenTemplate(deur)), pad).toEqual([]);
      expect(nee(deur, { soort: "greep", greep: "knop" }, pad), pad).toMatchObject({ reden: "weiger.torenDeurGreep.reden", remedie: "weiger.torenDeurGreep.remedie", waarden: { bak } });
      // het gereedschap Greep zonder keuze (de volgende greep is de knop): ook geweigerd
      expect(nee(deur, { soort: "greep" }, pad).reden, pad).toBe("weiger.torenDeurGreep.reden");
    }
    // de plaat van het deurtje ligt bekleed 1,1 achter de wand van de andere helft (bak 1: de voorwand WB1 van helft B)
    const r0 = berekenTemplate(doe(TE, { soort: "deur", kant: "voor" }, "0.0.0"));
    const [plaat, wand] = [r0.blokken.find((b) => b.id === "laag1~DE1a")!, r0.blokken.find((b) => b.id === "WB1")!];
    expect(r3(wand.min[2] - plaat.max[2] - 0.2)).toBe(1.1);
    // rood, uit een bestand: gebouwd en gemeld; de knop zit in de dichte stand in de wand van de andere helft (INV5)
    const o: Ontwerp = { ...TE, modulair: { basis: "toren", ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ deur: { kant: "voor", scharnier: "links", greep: "knop" } }] } } } };
    expect(torenFouten(o).map((f) => [f.code, f.pad])).toEqual([["torenDeurGreep", "0.0.0"]]);
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toEqual(["toren-torenDeurGreep"]);
    expect(kb5Van(r)!.map((f) => [f.a, f.b, f.deel])).toEqual([["WB1", "laag1~knop.DE1a", "dicht"]]);
    // een deurtje in een schot valt er niet onder (het staat niet aan een wand van de bak)
    const schot: Ontwerp = { ...TE, modulair: { basis: "toren", ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ deur: { kant: "rechts", scharnier: "links", greep: "knop", schot: true } }] } } } };
    expect(torenFouten(schot)).toEqual([]);
    for (const t of [nl, en] as Record<string, string>[]) for (const k of ["weiger.torenDeurGreep.reden", "weiger.torenDeurGreep.remedie", "melding.toren-torenDeurGreep"]) expect(t[k], k).toBeTruthy();
    expect((nl as Record<string, string>)["weiger.torenDeurGreep.remedie"]).toBe("Kies een lipje.");
  });

  it("een klep, een dekseltje of een lade op een cel in een LOSSE bak volgt dezelfde regel als in de bak zelf (elke diepte)", () => {
    // BT-e: een losse bak in bak 1 en in bak 2
    const los1 = doe(TE, { soort: "bak" }, "0.0.0");
    const los2 = doe(TE, { soort: "bak" }, "laag2~0.0.0");
    // in de lagere bak: boven de losse bak staat bak 2 (in de andere helft, maar het deksel van de regel is "de bovenste bak")
    expect(nee(los1, KLEP, "0.0.0/0.0.0").reden).toBe("weiger.torenKlepLaag.reden");
    expect(nee(los1, { soort: "dek", dek: { soort: "los" } }, "0.0.0/0.0.0").reden).toBe("weiger.torenKlepLaag.reden");
    // in de bovenste bak mag het, en het wordt gebouwd zonder botsing
    const ok = doe(los2, KLEP, "laag2~0.0.0/0.0.0");
    expect(torenFouten(ok)).toEqual([]);
    const r = berekenTemplate(ok);
    expect(r.meldingen).toEqual([]);
    expect(invarianten(r)).toEqual([]);
    // bij een dak: geweigerd op elke diepte (uit een bestand: de code torenKlepDak met het pad in de losse bak)
    const dak: Ontwerp = { ...TA, modulair: { basis: "toren", ruimte: legeRuimte(), rompen: { laag5: { ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ module: { soort: "bak", lussen: false, ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } } }] } } } } } };
    expect(torenFouten(dak).map((f) => `${f.code}|${f.pad}`)).toContain("torenKlepDak|laag5~0.0.0/0.0.0");
    // een lade in een losse bak in bak 2 (uit een bestand): de regel van de lade (alleen bak 1 in helft A)
    const metLade = (kant: "voor" | "achter"): Ontwerp["modulair"] => {
      const bak = { soort: "bak" as const, lussen: false, ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "vast" as const }, module: { soort: "lade" as const, kant } }, {}] } } };
      return { basis: "toren", ruimte: legeRuimte(), rompen: { laag2: { ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ module: bak }] } } } } };
    };
    expect(torenFouten({ ...TE, modulair: metLade("voor") }).map((f) => `${f.code}|${f.pad}`)).toEqual(["torenLadeLaag|laag2~0.0.0/0.0.0"]);
  });

  it("(c) de vrije hoogte: een losse bak Hi + de bodem + 12, een plateau zijn platen + 12, een inzet haar hoogte + 12", () => {
    // BT-a, bak 2: vrij 30 + 2 = 32; de losse bak 24,5 + 2 + 12 = 38,5: geweigerd
    expect(nee(TA, { soort: "bak" }, "laag2~0.0.0").waarden).toMatchObject({ nodig: 38.5, vrij: 32 });
    // een plateau van 3 lagen: 3 × 2 + 12 = 18 ≤ 32: mag
    expect(isW(pasToe(TA, { soort: "plateau" }, "laag2~0.0.0"))).toBe(false);
    const plateau = doe(TA, { soort: "plateau" }, "laag2~0.0.0");
    expect(torenFouten(plateau)).toEqual([]);
    // BT-a met 12 lagen (12 lage bakken): vrij is 14,4: het plateau van 3 lagen (18) kan er niet uit, dat van 1 laag (2 + 12 = 14) wel
    const laag: Ontwerp = { ...plateau, parameters: { ...plateau.parameters, n: par(12) } };
    const vrij = vrijeHoogte(laag, 2);
    expect(Math.round(vrij * 10) / 10).toBe(14.4);
    expect(torenFouten(laag).map((f) => [f.code, f.pad, f.waarden.nodig, f.waarden.vrij])).toEqual([["torenVrijeHoogte", "laag2~0.0.0", 18, Math.round(vrij * 1e6) / 1e6]]);
    const md = plateau.modulair!.rompen!.laag2!.ruimte.inhoud["0.0"]![0]!.module!;
    if (md.soort !== "plateau") throw new Error("geen plateau");
    expect(md.lagen).toBe(3);
    const een: Ontwerp = { ...laag, modulair: { ...laag.modulair!, rompen: { laag2: { ruimte: { ...laag.modulair!.rompen!.laag2!.ruimte, inhoud: { "0.0": [{ module: { ...md, lagen: 1 } }] } } } } } };
    expect(torenFouten(een)).toEqual([]);
    // een inzet: haar hoogte + 12: in BT-a is zij 13,5 hoog: 25,5 ≤ 32 in bak 2: mag; in bak 5 onder het dak (vrij 1): geweigerd
    expect(torenFouten(doe(TA, { soort: "inzet" }, "laag2~0.0.0"))).toEqual([]);
    expect(nee(TA, { soort: "inzet" }, "laag5~0.0.0")).toMatchObject({ reden: "weiger.torenVrijeHoogte.reden", remedie: "weiger.torenVrijeHoogte.remedie.dak", waarden: { bak: 5, nodig: 25.5, vrij: 1 } });
    // bij een deksel in de bovenste bak: onbeperkt
    for (const soort of ["bak", "plateau", "inzet"] as const) expect(isW(pasToe(TE, { soort } as Gereedschap, "laag2~0.0.0")), soort).toBe(false);
  });

  it("de klepstop en de acrylspiegel van de basis: het gereedschap weigert ze; uit een bestand gemeld (`toren-klepstop`, `toren-acrylspiegel`), niet stil genegeerd", () => {
    expect(isW(pasToe(TE, { soort: "klepstop", klepstop: {} }, ""))).toBe(true);
    expect(isW(pasToe(TE, { soort: "acrylspiegel" }, ""))).toBe(true);
    for (const basis of [TE, TE_VOL]) {
      const o: Ontwerp = { ...basis, modulair: { ...basis.modulair!, klepstop: { hoek: 90 }, acrylspiegel: {} } };
      const r = berekenTemplate(o);
      expect(r.meldingen.map((m) => m.code)).toEqual(["toren-klepstop", "toren-acrylspiegel"]);
      // niet gebouwd: dezelfde delen als zonder
      expect(stuklijst(r)).toBe(stuklijst(berekenTemplate(basis)));
      expect(r.blokken.map((b) => b.id)).toEqual(berekenTemplate(basis).blokken.map((b) => b.id));
    }
    for (const t of [nl, en] as Record<string, string>[]) for (const k of ["melding.toren-klepstop", "melding.toren-acrylspiegel"]) expect(t[k], k).toBeTruthy();
    for (const t of [nl, en] as Record<string, string>[]) expect(t["melding.toren-inhoud"]).toBeUndefined();
  });

  it("elke melding van een toren met inhoud heeft een tekst (nl en en)", () => {
    const dak: Ontwerp = { ...TA, modulair: { basis: "toren", ruimte: legeRuimte(), rompen: { laag5: { ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } } } } };
    for (const o of [dak, TE_VOL, TA_LADE]) for (const m of berekenTemplate(o).meldingen) for (const t of [nl, en] as Record<string, string>[]) expect(t[`melding.${m.code}`], m.code).toBeTruthy();
  });
});

describe("niets gaat stuk: de handleiding, de vlakken, de uitslagen en het papier rekenen op een toren met inhoud", () => {
  it("de handleiding loopt (stap E maakt haar af); de vlakken zijn die van de bekleding; uitslagen en papier rekenen", () => {
    for (const [o, r] of [[TE_VOL, R], [TA_LADE, RA]] as const) {
      expect(handleidingStappen(o, r).length).toBeGreaterThan(10);
      const vlakken = handleidingVlakken(o, r);
      expect(vlakken.map((v) => v.id)).toEqual(r.bekleding.map((v) => v.id));
      expect(uitslagenPerVlak(o, vlakken, handleidingBlokken(r)).length).toBeGreaterThan(0);
      expect(berekenPapier(o, r).length).toBeGreaterThan(0);
      expect(invarianten(r)).toEqual([]);
    }
  });

  it("de Engelse toren rekent hetzelfde", () => {
    const e = alsToren(nieuwOntwerpVan("bakkentoren", "en", "d5"));
    const r = berekenTemplate(ladeIn(doe(e, KLEP, "laag2~0.0.0")));
    expect(stuklijst(r)).toBe(stuklijst(R));
  });
});
