// H27.31, LO1, LO2, V623 (0.9.6, stap F; besluit van de gebruiker, 24 december 2026): geen naad in de ladetoren bij
// linnen lusjes of uitsparingen als greep. De naad per greep, het ladefront dat terug ligt, het lusje in de dichte stand
// (KB5 slaat lusjes over), de sluiting met pen en lus en de zin in de handleiding.
import { describe, expect, it } from "vitest";
import { DIKTE_LUSJE, LUSJE_KORT, LUSJE_TERUG } from "../src/boxbuilder/kern/bouwstenen/lade";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { kb5Van, overlapDiepte } from "../src/boxbuilder/kern/botsing-baan";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { BASIS, BASISSEN } from "../src/boxbuilder/kern/modulair/basis";
import { alleRuimteMaten, doosMaten, spelingVanDek } from "../src/boxbuilder/kern/modulair/cellen";
import type { Ladetoren, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { ladetorenMaten, ladetorenStand, ladeUitsteek } from "../src/boxbuilder/kern/modulair/ladetoren";
import { losseRompen } from "../src/boxbuilder/kern/modulair/romp-los";
import { bc19 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { alleRompen } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { omhulling, type Blok3D } from "../src/boxbuilder/kern/ruimte";
import { lusjeBlokken } from "../src/boxbuilder/kern/sluiting3d";
import { standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { ladetoren, LEEG, reeks } from "./helpers/ladetorens";

const r3 = (x: number) => Math.round(x * 1000) / 1000 + 0;
/** Een ladetoren met deze ruimten (zonder het papier: dat is hier niet nodig). */
const toren = (links: Ruimte, rechts: Ruimte, keuze?: Ladetoren, Wi = 80): Ontwerp => {
  const o = voorbeeldRomp("ladetoren");
  return { ...o, parameters: { ...o.parameters, Wi: { ...o.parameters.Wi!, waarde: Wi } }, modulair: { ...o.modulair!, ruimte: links, rompen: { rompRechts: { ruimte: rechts } }, ...(keuze ? { ladetoren: keuze } : {}) } };
};
const twee = (lade: object, laatste: object = {}) => toren(reeks(3, 40, lade, laatste), reeks(3, 40, lade, laatste));
const deur = (greep: string): Ruimte => ({ ...LEEG(), inhoud: { "0.0": [{ dek: { soort: "vast" }, deur: { soort: "deur", kant: "voor", scharnier: "links", greep } }] } }) as unknown as Ruimte;
const rechts = (b: Blok3D) => b.id.startsWith("rompRechts~");
/** De naad gemeten in de ruimte: tussen de beklede wanden van de rompen (het karton + p per kant), dicht. */
const gemeten = (r: TemplateResultaat): number => {
  const romp = r.blokken.filter((b) => b.groep === "bak");
  return r3(omhulling(romp.filter(rechts)).min[0]! - omhulling(romp.filter((b) => !rechts(b))).max[0]! - 0.4);
};
/** Een gewone doos met drie lades (voor 0.9.6). */
const oudeDoos = (): Ontwerp => {
  const o = voorbeeldRomp("ladetoren");
  const { ladetoren: _l, rompen: _r, ...m } = o.modulair! as unknown as Record<string, unknown>;
  return { ...o, modulair: { ...m, basis: "bak", ruimte: reeks(3, 40) } } as unknown as Ontwerp;
};
const torenMetLade = (): Ontwerp => {
  const o = voorbeeldRomp("toren");
  return { ...o, modulair: { ...o.modulair!, ruimte: { ...LEEG(), inhoud: { "0.0": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] } } as unknown as Ruimte } };
};
const zwenkMetLade = (): Ontwerp => {
  const o = voorbeeldRomp("zwenk");
  return { ...o, modulair: { ...o.modulair!, ruimte: { ...LEEG(), inhoud: { "0.0": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "rechts" } }] } } as unknown as Ruimte } };
};
const HALVE_MAAN = { greep: "halveMaan" };
const KNOP = { greep: "knop" };
const PLAAT = { frontplaat: { dikte: 3 } };

describe("LO1, V623: de naad per greep", () => {
  const gevallen: [string, () => Ontwerp, number, number][] = [
    ["geen lades", () => toren(LEEG(), LEEG()), 0, 0],
    ["halve manen", () => twee(HALVE_MAAN), 0, 0],
    ["lusjes", () => twee({}), 0, 0],
    ["lusjes links, halve manen rechts", () => toren(reeks(3, 40), reeks(3, 40, HALVE_MAAN)), 0, 0],
    ["één knop tussen lusjes en halve manen (genoeg voor het geheel)", () => toren(reeks(3, 40, {}, KNOP), reeks(3, 40, HALVE_MAAN)), 10.2, 21.4],
    ["frontplaten van 3 met een halve maan: 2 × 3,4, zonder 1", () => twee({ ...PLAAT, ...HALVE_MAAN }), 3.4, 6.8],
    ["frontplaten van 3 met een lusje: 2 × (3,4 + 0,6), zonder 1", () => twee(PLAAT), 4, 8],
    ["frontplaten van 3 met een knop: zoals het was", () => twee({ ...PLAAT, ...KNOP }), 13.6, 28.2],
    ["frontplaten van 3 met een etiketvak: zoals het was (V538)", () => twee({ ...PLAAT, etiketvak: { venster: { b: 20, h: 10 }, rand: 5 } }), 4.8, 10.6],
    ["deurtjes met een lipje: 2 × 0,6, zonder 1", () => toren(deur("lipje"), deur("lipje")), 0.6, 1.2],
    ["deurtjes met een knop: zoals het was (V570)", () => toren(deur("knop"), deur("knop")), 10.2, 21.4],
  ];
  it.each(gevallen)("%s", (_naam, maak, uitsteek, naad) => {
    const o = maak();
    const m = ladetorenMaten(o);
    expect([ladeUitsteek(o), m.naadFormule]).toEqual([uitsteek, naad]);
    // H1.1: gebouwd nooit krapper dan de formule en minder dan 0,5 ruimer; de blokken staan er ook zo
    expect(m.naad - naad).toBeGreaterThanOrEqual(0);
    expect(m.naad - naad).toBeLessThan(0.5);
    const r = berekenTemplate(o);
    expect(gemeten(r)).toBe(r3(m.naad));
    // de rompen sluiten tegen elkaar en draaien toch vrij: KB5 (grens 0,05) vindt over de hele baan geen botsing
    expect(kb5Van(r)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
  });

  it("een andere maat van de romp (Wi 80,5 en 95,5, H1.1): de naad blijft 0 tot 0,4 en er botst niets", () => {
    for (const Wi of [80.5, 95.5]) {
      const o = toren(reeks(1, 0), reeks(1, 0), undefined, Wi);
      expect(ladetorenMaten(o).naad, String(Wi)).toBeGreaterThanOrEqual(0);
      expect(ladetorenMaten(o).naad, String(Wi)).toBeLessThanOrEqual(0.4);
      expect(kb5Van(berekenTemplate(o)), String(Wi)).toEqual([]);
    }
  });
});

describe("LO1, V623: een lade met een lusje ligt 1 terug en is 1 korter", () => {
  it("LUSJE_TERUG = 0,6 naar boven op 0,5 = 1; alleen de ladetoren heeft de kolom `lusjeTerug`", () => {
    expect([DIKTE_LUSJE, LUSJE_TERUG]).toEqual([0.6, 1]);
    expect(BASISSEN.filter((b) => BASIS[b].lusjeTerug !== undefined)).toEqual(["ladetoren"]);
  });

  it("het front ligt 1 achter de voorrand; de achterwand, de ladeplank en het ladevak staan waar zij bij een halve maan staan", () => {
    const lus = berekenTemplate(twee({}));
    const maan = berekenTemplate(twee(HALVE_MAAN));
    const x = (r: TemplateResultaat, id: string) => { const b = r.blokken.find((q) => q.id === id)!; return [r3(b.min[0]), r3(b.max[0])]; };
    const rand = r3(omhulling(lus.blokken.filter((b) => b.groep === "bak" && !rechts(b))).max[0]!);
    expect(x(lus, "LV1a")[1]).toBe(rand - 1);
    expect(x(maan, "LH1")[1]).toBe(rand);
    expect(x(lus, "LV1b")).toEqual(x(maan, maan.blokken.find((b) => b.code === "LV1" && !rechts(b))!.id));
    expect(x(lus, "LG1")).toEqual(x(maan, "LG1"));
    const diep = (r: TemplateResultaat) => r.karton.find((k) => k.code === "LZ1")!.lengte;
    expect([diep(maan), diep(lus)]).toEqual([76, 75]);
    // het vel van de lade volgt de kortere lade (H11.5, BK2)
    const vel = (r: TemplateResultaat) => r.bekleding.find((v) => v.id === "lade1.buiten")!.maat.Wo;
    expect(vel(maan) - vel(lus)).toBe(1);
  });

  it("ook bij een smallere opening (OP3, twee vakken) en in de eigen ruimte van een cel (MR27)", () => {
    const lade = (soort: object = {}) => ({ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor", ...soort } });
    const naast = (soort: object) => ({ ...LEEG(), vakindeling: gelijkeIndeling("lengte", [2]), inhoud: { "0.0": [lade(soort)], "0.1": [lade(soort)] } }) as unknown as Ruimte;
    const eigen = (soort: object) => ({ ...LEEG(), inhoud: { "0.0": [{ ruimte: naast(soort) }] } }) as unknown as Ruimte;
    for (const ruimte of [naast, eigen]) {
      const [lus, maan] = [{}, HALVE_MAAN].map((s) => berekenTemplate(toren(ruimte(s), LEEG())));
      const front = (r: TemplateResultaat) => r3(Math.max(...r.lades!.flatMap((l) => r.blokken.filter((b) => l.blokken.includes(b.id)).map((b) => b.max[0]))));
      expect(lus!.lades!.length).toBe(2);
      expect(front(maan!) - front(lus!)).toBe(1);
      expect([invarianten(lus!), kb5Van(lus!)]).toEqual([[], []]);
      // OP3: de lade die op de smallere opening is teruggerekend, is ook 1 korter (`plaatsLadeOpeningen`)
      const zijwand = (r: TemplateResultaat) => r.karton.filter((k) => /^LZ\d/.test(k.code)).map((k) => k.lengte);
      expect([zijwand(maan!), zijwand(lus!)]).toEqual([[76], [75]]);
      // (de voorwand blijft staan, met twee uitsparingen of gaten: de wanden C zijn niet langer, de buitenmaat klopt)
      expect(lus!.karton.find((k) => k.code === "C")!.lengte).toBe(80);
    }
  });

  it("G22: in een gewone doos, een toren en een zwenkdoos ligt het front gelijk met de wand (geen `terug`)", () => {
    for (const basis of ["bak", "toren", "zwenk"] as const) {
      const o0 = basis === "bak" ? nieuwOntwerpVan("modulair", "nl", "ladekastje") : voorbeeldRomp(basis);
      const o: Ontwerp = basis === "bak" ? o0 : { ...o0, modulair: { ...o0.modulair!, ruimte: { ...LEEG(), inhoud: { "0.0": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: basis === "zwenk" ? "rechts" : "voor" } }] } } as unknown as Ruimte } };
      const lades = alleRompen(o).flatMap((x) => alleRuimteMaten(doosMaten(x.ontwerp)).flatMap((y) => y.vakken.flatMap((v) => v.niveaus))).filter((c) => c.lade);
      expect(lades.length, basis).toBeGreaterThan(0);
      for (const c of lades) expect(c.lade!.terug, basis).toBeUndefined();
      // de lade: de diepte van haar vak − 1,8, naar beneden op 0,5 (H11.5), zonder de 1
      for (const c of lades) expect(c.lade!.maten.diepte, basis).toBe(Math.floor((c.lade!.vak.diepte - 1.8 + 1e-9) * 2) / 2);
    }
  });
});

describe("LO1, V623: de wanden van de rompen sluiten tegen elkaar (`wandenDoor`)", () => {
  const maten = (r: TemplateResultaat, codes: string[]) => r.karton.filter((k) => codes.includes(k.code)).map((k) => [k.code, k.lengte, k.breedte, k.aantal]);
  it("lades als hele voorkant: C en A zijn t dieper (82) en eindigen op de voorrand; ook in de losse romp van de handleiding", () => {
    expect(BASISSEN.filter((b) => BASIS[b].wandenDoor)).toEqual(["ladetoren"]);
    const o = twee(HALVE_MAAN);
    const r = berekenTemplate(o);
    expect(maten(r, ["A", "B", "C"])).toEqual([["A", 100, 82, 2], ["B", 104, 134, 2], ["C", 82, 134, 4]]);
    const los = losseRompen(o, r)[0]!.r;
    expect(maten(los, ["A", "B", "C"])).toEqual([["A", 100, 82, 1], ["B", 104, 134, 1], ["C", 82, 134, 2]]);
    // het bodemvel ligt 1 binnen de onderkant (102 × 82) en het vel op C is 82 breed (27.29)
    expect(los.bekleding.filter((v) => /^bak\./.test(v.id)).map((v) => [v.id, v.maat.Wo])).toEqual([["bak.buiten", 86], ["bak.binnen", 82]]);
  });
  it("de losse romp van de handleiding heeft dezelfde lades als het geheel (79 diep)", () => {
    const o = twee({});
    const r = berekenTemplate(o);
    const lades = (x: TemplateResultaat) => x.karton.filter((k) => /^L[BVZ]\d/.test(k.code)).map((k) => [k.code, k.lengte, k.breedte]);
    expect(lades(losseRompen(o, r)[0]!.r)).toEqual(lades(r));
  });
  it("van boven: het vaste dek boven een lade loopt door tot de voorrand; de bovenplaten van de rompen liggen dicht tegen elkaar", () => {
    // (één lade per romp: het dek DK1, was 6,5 open; meer lades: de bovenplaat LG van LK1)
    const boven = (r: TemplateResultaat) => { const l = r.blokken.filter((b) => /^(DK|LG)\d/.test(b.code)); const y = Math.max(...l.map((b) => b.max[1])); return l.filter((b) => b.max[1] > y - 0.01); };
    for (const soort of [{}, HALVE_MAAN]) for (const o of [toren(reeks(1, 0, soort), reeks(1, 0, soort)), twee(soort)]) {
      const r = berekenTemplate(o);
      const [links, recht] = [boven(r).filter((b) => !rechts(b)), boven(r).filter(rechts)];
      expect([links.length, recht.length]).toEqual([1, 1]);
      const wand = (kant: boolean) => omhulling(r.blokken.filter((b) => b.groep === "bak" && rechts(b) === kant));
      // het dek ligt p achter de voorrand (zijn papier maakt het gelijk), aan beide kanten; samen 0,9 karton tot karton
      expect([r3(wand(false).max[0]! - links[0]!.max[0]), r3(recht[0]!.min[0] - wand(true).min[0]!)]).toEqual([0.2, 0.2]);
      expect(r3(recht[0]!.min[0] - links[0]!.max[0])).toBe(0.9);
      expect([invarianten(r), kb5Van(r)]).toEqual([[], []]);
      // de losse doos van de handleiding heeft hetzelfde dek, en het paneel toont de speling van de andere zijden (MS7)
      const dek = (x: TemplateResultaat) => { const k = x.karton.find((y) => y.code === boven(r)[0]!.code)!; return [k.lengte, k.breedte]; };
      expect(dek(losseRompen(o, r)[0]!.r)).toEqual(dek(r));
      if (!boven(r)[0]!.code.startsWith("DK")) continue;
      const cel = doosMaten(alleRompen(o)[0]!.ontwerp).vakken[0]!.niveaus.at(-1)!;
      expect([cel.dek!.door, spelingVanDek(cel.dek!)]).toEqual([2.2, 0.5]);
    }
  });
  it("G22: in een gewone doos met één lade blijft het dek 0,5 van elke zijde", () => {
    const o = oudeDoos();
    const r = berekenTemplate({ ...o, modulair: { ...o.modulair!, ruimte: reeks(1, 0) } });
    const dek = r.blokken.find((b) => /^DK\d/.test(b.code))!;
    expect(r3(dek.max[2] - dek.min[2])).toBe(78);
    expect(r.modulair!.cellen!.every((c) => (c as { dek?: { door?: number } }).dek?.door === undefined)).toBe(true);
  });
  it("een lade onder een open vak: de strook WB ligt tussen de wanden C (100), de buitenmaat en het vel blijven", () => {
    const half = (): Ruimte => ({ ...LEEG(), inhoud: { "0.0": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" }, hoogte: { waarde: 40, bron: "gebruiker", status: "vastgezet" } }, {}] } }) as unknown as Ruimte;
    const r = berekenTemplate(toren(half(), half()));
    expect(maten(r, ["A", "C"])).toEqual([["A", 100, 80, 2], ["C", 82, 134, 4]]);
    const wb = r.blokken.find((b) => b.id === "B2.boven")!;
    expect(r.karton.find((k) => k.code === wb.code)!.lengte).toBe(100);
    expect(r.bekleding.find((v) => v.id === "bak.buiten")!.maat).toEqual({ Lo: 104, Wo: 84, Ho: 134 });
    expect([gemeten(r), kb5Van(r), invarianten(r)]).toEqual([0.1, [], []]);
  });
  it("SI3: het etiketvak ligt op de frontplaat (p ertussen), ook nu A tot de voorrand loopt", () => {
    const r = berekenTemplate(twee({ ...PLAAT, ...KNOP, etiketvak: { venster: { b: 20, h: 10 }, rand: 5 } }));
    const links = r.blokken.filter((b) => !rechts(b));
    const plaat = links.find((b) => b.code.startsWith("LF"))!;
    const bord = links.find((b) => b.code.startsWith("EV"))!;
    expect(r3(bord.min[0] - plaat.max[0])).toBe(0.2);
  });
  it("G22: dezelfde lades in een gewone doos: C blijft Wi (LC4)", () => {
    const o = voorbeeldRomp("ladetoren");
    const { ladetoren: _l, rompen: _r, ...m } = o.modulair!;
    void [_l, _r];
    const gewoon: Ontwerp = { ...o, modulair: { ...m, basis: "bak", ruimte: reeks(3, 40) } };
    expect(maten(berekenTemplate(gewoon), ["A", "C"])).toEqual([["A", 100, 80, 1], ["C", 80, 134, 2]]);
  });
});

describe("LO1, LO2, V623: het lusje in de dichte stand, met de lengte uit de stuklijst (KB5 slaat lusjes over, V550)", () => {
  const vanRechts = (b: Blok3D) => b.id.startsWith("lusje-rompRechts~");
  const lade = (r: TemplateResultaat, lus: Blok3D) => r.lades!.find((l) => `lusje-${l.id}` === lus.id)!;
  /** Zo ver steekt een band van deze lengte buiten de snede uit: de lengte − de lijmeinden − twee keer door het front (en de frontplaat), dubbel. */
  const buiten = (r: TemplateResultaat, lus: Blok3D, lengte: number): number => {
    const m = lade(r, lus).lusje!;
    const plaat = r.blokken.find((b) => b.id === lus.volgt && b.code.startsWith("LF"));
    return r3((lengte - m.boven - m.onder - 2 * (2.4 + (plaat ? plaat.max[0] - plaat.min[0] + 0.4 : 0))) / 2);
  };
  /** De lusjes plat voor hun front, zo ver omlaag als hun band lang is (`lengte`; ontbreekt = die van de stuklijst). */
  const lusjesVan = (r: TemplateResultaat, lengte?: number): Blok3D[] =>
    lusjeBlokken(r, {}, true).map((b) => {
      const l = lengte ?? lade(r, b).lusje!.lengte;
      if (lengte === undefined) expect(r.band!.some((x) => x.code === "lusje" && x.lengte === l), `${b.id}: ${l} staat in de stuklijst`).toBe(true);
      return { ...b, min: [b.min[0], r3(b.max[1] - buiten(r, b, l)), b.min[2]] as Blok3D["min"] };
    });
  /** De diepste overlap van een lusje met een ander deel (ladeplank, bodem, dak, front, middendeel) of met een ander lusje. */
  const diepst = (r: TemplateResultaat, stand: "dicht" | "open", lusjes = lusjesVan(r)): number => {
    const delen = standVan({ ...r, blokken: [...r.blokken, ...lusjes] }, ladetorenStand(r, stand));
    let uit = 0;
    for (const a of delen.filter((b) => b.code === "lusje")) for (const b of delen) if (a.id !== b.id && b.id !== a.volgt) uit = Math.max(uit, overlapDiepte(a, b, 0));
    return r3(uit);
  };
  const gevallen: [string, () => Ontwerp, number[]][] = [
    ["5 lades per romp (de fronten 22 en 24,5 hoog)", () => toren(reeks(5, 26), reeks(5, 26)), [44.5, 49]],
    ["3 lades per romp", () => twee({}), [68.5, 80]],
    ["6 lage lades (15 hoog): de snede op 9 in plaats van 7,5, het lusje steekt 8 uit", () => toren(reeks(6, 19), reeks(6, 19)), [33.5, 65.5]],
    ["één hoge lade: het lusje van LT5", () => toren(reeks(1, 0), reeks(1, 0)), [80]],
    ["lusjes links, halve manen rechts", () => toren(reeks(5, 26), reeks(5, 26, HALVE_MAAN)), [44.5, 49]],
    ["lusjes op frontplaten van 3", () => toren(reeks(4, 33, PLAAT), reeks(4, 33, PLAAT)), [66.5, 68.5, 69.5]],
    ["een lade onderin het middendeel", () => toren(LEEG(), LEEG(), { lade: { hoogte: 20 } }), [36.5]],
  ];
  it.each(gevallen)("%s: het lusje blijft op zijn eigen front en raakt dicht en open niets", (_naam, maak, lengten) => {
    const r = berekenTemplate(maak());
    expect(r.band!.filter((b) => b.code === "lusje").map((b) => b.lengte).sort((a, b) => a - b)).toEqual(lengten);
    const lusjes = lusjesVan(r);
    expect(lusjes.length).toBe(r.band!.filter((b) => b.code === "lusje").reduce((n, b) => n + b.aantal, 0));
    expect([diepst(r, "dicht", lusjes), diepst(r, "open", lusjes)]).toEqual([0, 0]);
    for (const [i, b] of lusjes.entries()) {
      const front = r.blokken.find((x) => x.id === b.volgt)!;
      // ten minste 1 boven de onderrand van het front, en ten minste ongeveer 8 om vast te pakken
      expect(b.min[1] - front.min[1], b.id).toBeGreaterThanOrEqual(LUSJE_KORT.rand - 1e-6);
      expect(b.max[1] - b.min[1], b.id).toBeGreaterThanOrEqual(LUSJE_KORT.pak - 0.25);
      // 3D tekent dezelfde maat
      const in3d = lusjeBlokken(r, {}, true)[i]!;
      expect([r3(in3d.min[1]), r3(in3d.max[1])], b.id).toEqual([r3(b.min[1]), r3(b.max[1])]);
      // de lijmeinden blijven op het front van de lade: tot de bovenrand en tot de ladebodem (BV3: ten hoogste 15)
      const m = lade(r, b).lusje!;
      const v = r.blokken.find((x) => lade(r, b).blokken.includes(x.id) && /^N?LV/.test(x.code))!;
      const snede = b.max[1] - v.min[1];
      expect([m.boven <= Math.min(15, r3(v.max[1] - b.max[1])), m.onder <= Math.min(15, r3(snede - 2))], b.id).toEqual([true, true]);
      expect(m.boven + m.onder, b.id).toBeGreaterThanOrEqual(13);
    }
  });

  it("rood met het lusje van LT5 (80): het hangt voor de ladeplank en voor bodem A langs, en onder de toren uit", () => {
    const r = berekenTemplate(toren(reeks(5, 26), reeks(5, 26)));
    const lt5 = lusjesVan(r, 80);
    expect(diepst(r, "dicht", lt5)).toBeGreaterThan(0.05);
    expect(Math.min(...lt5.map((b) => b.min[1]))).toBeLessThan(0);
    const midden = berekenTemplate(toren(LEEG(), LEEG(), { lade: { hoogte: 20 } }));
    expect(Math.min(...lusjesVan(midden, 80).map((b) => b.min[1]))).toBeLessThan(0);
  });

  it("het lusje blijft binnen de voorrand van zijn eigen romp; ligt het front niet terug, dan steken de lusjes in elkaar", () => {
    const r = berekenTemplate(twee({}));
    const rand = omhulling(r.blokken.filter((b) => b.groep === "bak" && !rechts(b))).max[0]!;
    for (const b of lusjesVan(r).filter((x) => !vanRechts(x))) expect(r3(rand - b.max[0]), b.id).toBe(0.4);
    const schuif = lusjesVan(r).map((b) => { const d = vanRechts(b) ? -LUSJE_TERUG : LUSJE_TERUG; return { ...b, min: [b.min[0] + d, b.min[1], b.min[2]] as Blok3D["min"], max: [b.max[0] + d, b.max[1], b.max[2]] as Blok3D["max"] }; });
    expect(diepst(r, "dicht", schuif)).toBeGreaterThan(0.05);
  });

  it("GP2: het lipje van een deurtje (15 vrij) ligt om de rand van zijn eigen deurtje: dicht raakt het de andere romp niet", () => {
    const r = berekenTemplate(toren(deur("lipje"), deur("lipje")));
    const lipjes = r.blokken.filter((b) => b.code === "lipje");
    expect(lipjes.length).toBeGreaterThan(0);
    for (const a of lipjes) for (const b of r.blokken.filter((x) => rechts(x) !== rechts(a))) expect(r3(overlapDiepte(a, b, 0)), `${a.id} ${b.id}`).toBe(0);
  });

  it("G22: elke andere doos houdt het lusje van LT5 (80) op de halve hoogte", () => {
    for (const o of [oudeDoos(), torenMetLade(), zwenkMetLade()]) {
      const r = berekenTemplate(o);
      expect(r.lades!.some((l) => l.lusje)).toBe(false);
      expect(r.band!.filter((b) => b.code === "lusje").map((b) => b.lengte)).toEqual([80]);
    }
  });
});

describe("LO1, V600, V623: de sluiting en de handleiding", () => {
  it("de sluiting met pen en lus telt de kleine naad: karton 0,5 → het lipje 12 + 0,5 + 12 = 24,5 vrij; met knoppen 22 (de naad 21,6) meer", () => {
    const vrij = (o: Ontwerp) => berekenTemplate(o).sluiting!.vrijeLengte;
    expect(vrij(toren(reeks(3, 40), reeks(3, 40), { sluiting: "penLus" }))).toBe(24.5);
    expect(vrij(toren(reeks(3, 40, KNOP), reeks(3, 40, KNOP), { sluiting: "penLus" }))).toBe(46);
  });

  it("lade passen zegt hoever het front terug ligt, alleen bij een lusje; nl en en", () => {
    const uitleg = (o: Ontwerp) => [...new Set(handleidingStappen(o, berekenTemplate(o)).filter((s) => s.samenvoeging?.startsWith("ladePassen")).map((s) => s.uitleg?.sleutel))];
    expect(uitleg(twee({}))).toEqual(["samen.ladePassen.uitlegTerug"]);
    expect(uitleg(twee(HALVE_MAAN))).toEqual(["samen.ladePassen.uitleg"]);
    for (const t of [nl, en] as Record<string, string>[]) expect(t["samen.ladePassen.uitlegTerug"]).toContain("{r} mm");
  });

  it("de beelden: het front 1 achter de voorrand (zin en maat), en het lusje met zijn echte lengte en lijmeinden", () => {
    const o = toren(reeks(1, 0), reeks(1, 0), undefined);
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const beeld = (sleutel: string) => model.stappen.filter((s) => s.id.startsWith("bak~")).flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === sleutel);
    const passen = beeld("beeld.schuifTerug");
    expect(passen.map((b) => [b.zin.waarden!.r, b.maten.map((m) => [m.naam, m.waarde])])).toEqual([["1", [["r", 1]]]]);
    expect(beeld("beeld.lusjeDoorKort").map((b) => [b.zin.waarden!.l, b.zin.waarden!.v])).toEqual([["80", "23"]]);
    expect(beeld("beeld.lusjeVastKort").map((b) => b.maten.map((m) => [m.naam, m.waarde]))).toEqual([[["b", 15], ["o", 15]]]);
  });

  it("LT5: beide lijmeinden van het lusje staan heel in de loep, ook op een frontplaat (SH3h)", () => {
    const o = toren(reeks(3, 40, PLAAT), LEEG());
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const beelden = model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.lusjeVastKort");
    expect(beelden.length).toBeGreaterThan(0);
    for (const b of beelden) for (const p of b.maten.flatMap((m) => [m.van, m.naar])) expect(Math.hypot(...p.map((v, i) => v - b.loep!.midden[i]!)), b.id).toBeLessThan(b.loep!.straal);
  });

  it("BV3, O-096-51: de stap van het korte lusje heeft de uitleg met zijn maten, en noemt het band en het mes onder Nodig; nl en en", () => {
    const o = twee({});
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r).filter((s) => s.soort === "lusje");
    expect(stappen.map((s) => [s.uitleg!.sleutel, s.uitleg!.waarden])).toEqual([
      ["huitleg.lusjeKort", { l: "68,5", v: "17", b: "15", o: "15" }],
      ["huitleg.lusjeKort", { l: "80", v: "23", b: "15", o: "15" }],
    ]);
    const nodig = maakBeeldmodel(o, r).model.stappen.filter((s) => /\.lusje$/.test(s.id)).map((s) => [...(s.nodig.onderdelen ?? []), ...s.nodig.hulp].filter((h) => /lusje|mes/.test(h.sleutel)).map((h) => [h.sleutel, h.waarden?.maat]));
    expect(nodig).toEqual([[["hulp.lusje", "68,5 × 6"], ["hulp.mes", undefined]], [["hulp.lusje", "80 × 6"], ["hulp.mes", undefined]]]);
    for (const t of [nl, en] as Record<string, string>[]) for (const w of ["{l}", "{v}", "{b}", "{o}"]) expect(t["huitleg.lusjeKort"]).toContain(w);
    // G22: elke andere doos houdt de oude uitleg. O-096-51 (0.9.7, stap C1; antwoord 8a): "Nodig" noemt nu ook daar het band
    // (LT5: 80 × 6) en het mes; de test hield vast dat de lijst leeg bleef
    const oud = oudeDoos();
    const rOud = berekenTemplate(oud);
    expect(handleidingStappen(oud, rOud).filter((s) => s.soort === "lusje").every((s) => s.uitleg!.sleutel === "huitleg.lusje")).toBe(true);
    expect(maakBeeldmodel(oud, rOud).model.stappen.filter((s) => /\.lusje$/.test(s.id)).map((s) => [...(s.nodig.onderdelen ?? []), ...s.nodig.hulp].filter((h) => /lusje|mes/.test(h.sleutel)).map((h) => [h.sleutel, h.waarden?.maat]))).toEqual([[["hulp.lusje", "80 × 6"], ["hulp.mes", undefined]], [["hulp.lusje", "80 × 6"], ["hulp.mes", undefined]]]);
  });

  it("LT5: bij lusjes van meer lengten noemt de stuklijst bij elke lengte de fronten; met één lengte niet", () => {
    const band = (o: Ontwerp) => berekenTemplate(o).band!.map((b) => [b.lengte, b.aantal, b.bij]);
    expect(band(toren(reeks(5, 26), reeks(5, 26), { lade: {} }))).toEqual([[44.5, 8, ["LV1"]], [49, 2, ["LV2"]], [72.5, 1, ["NLV"]]]);
    expect(band(toren(reeks(5, 26), reeks(3, 40)))).toEqual([[44.5, 4, ["LV1"]], [49, 1, ["LV2"]], [68.5, 2, ["LV1R"]], [80, 1, ["LV2R"]]]);
    expect(band(toren(reeks(1, 0), reeks(1, 0)))).toEqual([[80, 2, undefined]]);
  });

  // (vijf lage fronten: was "Handleiding: 2 fouten"; één hoog front: de strook lag een halve slag gedraaid, zonder melding)
  it.each([["vijf lage lades", 5, 26, 2], ["één hoge lade", 1, 0, 1]] as const)("BK4, BC19, O-096-53: %s met een halve maan: de boog van het buitenvel bij het front, het bodemvel op de bodem", (_naam, n, hoogte, soorten) => {
    const o = ladetoren(reeks(n, hoogte, HALVE_MAAN), LEEG()); // (met papier op elk vlak: één lade heet `lade`)
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    expect(bc19(model)).toEqual([]);
    const stappen = model.stappen.filter((s) => /lade\d*\.buiten(:|$)/.test(s.id));
    expect(stappen.length).toBe(soorten);
    // het vel naast de lade: het paneel dat het front (LH) draagt is dat met de boog (meer dan vier hoeken)
    for (const s of stappen) expect(s.beelden[0]!.papier.filter((x) => x.op?.startsWith("LH")).map((x) => x.punten.length > 4), s.id).toEqual([true]);
  });

  it("HL8: twee gelijke lades met een halve maan per romp: elk beeld van het buitenvel draagt \"× 4\", ook de boog", () => {
    const o = toren(reeks(3, 33, HALVE_MAAN), reeks(3, 33, HALVE_MAAN));
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r);
    const stap = model.stappen.find((s) => s.id === "bak~lade1.buiten:lade1.buiten")!;
    const aantal = r.karton.find((k) => k.code === "LH1")!.aantal;
    expect([stap.herhaling, aantal]).toEqual([4, 4]);
    expect(stap.beelden.map((b) => b.zin.sleutel)).toEqual(expect.arrayContaining(["beeld.boogInsnijden", "beeld.boogOmvouwen"]));
    for (const b of stap.beelden) expect(b.symbolen.filter((x) => x.soort === "herhaal").map((x) => x.tekst), b.id).toEqual([`× ${aantal}`]);
  });
});
