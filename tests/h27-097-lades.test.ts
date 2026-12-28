// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, pakket P3 (lades): vijf punten van groep M.
// - O-096-44 met O-096-51 (V663): de snede voor een lus en een lusje is de breedte van het band + 1 = 7 (S5, BV3), in de zin, in
//   de maat en in de lijn van het beeld; het band blijft 6 breed. "Nodig" van de stap met het lusje noemt het band en het mes.
// - O-096-50 (V662, V679): het binnenvel van een lage lade met een lusje gaat op de voorwand tot 2 van de rand.
// - O-096-53 (V680): het buitenvel van een lade met een halve maan vouwt in elke modulaire doos als strook met een bodemvel.
// - O-096-56 (V680): de randen van zo'n front hebben papier in "Klaar", ook in een gewone modulaire doos.
// - O-092-4 (a) (V680): mat-007@klein (een lade van 4 dik met een halve maan) heeft geen papier meer in karton (BC3).
// De modellen worden één keer gemaakt, buiten de tests (W1).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { armTotScharnier, binnenKruis, binnenKruisMetArmen, ladeArmTotRand, RAND_SCHARNIER } from "../src/boxbuilder/kern/bekleding/vormen";
import { bouwLade, LUSJE, lusjeEindBoven } from "../src/boxbuilder/kern/bouwstenen/lade";
import { lus, LUS_BREEDTE, SNEDE_SPELING, snedeLengte } from "../src/boxbuilder/kern/bouwstenen/sluiting";
import { bc3, bc19 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { basisdoos } from "./helpers/composities";
import { reeks } from "./helpers/ladetorens";

const tk = teksten("nl");
const zinVan = (b: Beeld) => zinTekst(tk, b.zin);
const lang = (l: { van: readonly number[]; naar: readonly number[] }) => Math.hypot(...l.van.map((v, i) => l.naar[i]! - v));
const maak = (o: Ontwerp): { o: Ontwerp; r: TemplateResultaat; model: Beeldmodel; fouten: string[] } => {
  const r = berekenTemplate(o);
  return { o, r, ...maakBeeldmodel(o, r) };
};
/** De vellen van een laag in de papierstuklijst: [label, naam, b, h]. */
const vellen = (o: Ontwerp, r: TemplateResultaat, laag: RegExp) => berekenPapier(o, r).flatMap((x) => x.keuzes.flatMap((k) => (laag.test(k.laag) ? k.optie.delen.map((d) => [d.label, d.naam, d.b, d.h] as const) : [])));
/** Een gewone modulaire doos (één romp) met n lades boven elkaar aan de voorkant. */
const ladedoos = (n: number, hoogte: number, Hi: number, lade: object = {}): Ontwerp => {
  const o0 = basisdoos({ Li: 100, Wi: 80, Hi }, "Doos met lades");
  const o = { ...o0, bekleding: [], modulair: { ...o0.modulair!, ruimte: reeks(n, hoogte, lade) } } as Ontwerp;
  return vulBekleding(o, berekenTemplate(o));
};

// O4 Kabinet: een oude kaart met pen en lus en een lade met een lusje
const o4 = maak(nieuwOntwerpVan("o4", "nl"));
// een gewone modulaire doos met vijf lage lades met een halve maan (fronten van 98 × 22: het voorbeeld van O-096-53)
// een gewone modulaire doos met drie lades van 15 hoog met een lusje (Hi = 13: het binnenvel had geen armen)
const laag = maak(ladedoos(3, 19, 60));
// mat-007 in de maat klein (matrixgroep materiaal): een lade van 4 dik met een halve maan
// mat-015 in de maat klein: een lade links met een halve maan en een front van 46 breed (V682)

describe("O-096-44, V663: de snede voor een lus en een lusje is de breedte van het band + 1", () => {
  it("S5, BV3: de kern: 6 + 1 = 7; het band blijft 6 breed (S1, LT5)", () => {
    expect([LUS_BREEDTE, LUSJE.breedte, SNEDE_SPELING]).toEqual([6, 6, 1]);
    expect(snedeLengte(LUS_BREEDTE)).toBe(7);
    expect(lus().snedeLengte).toBe(7);
    expect(o4.r.sluiting!.lus).toMatchObject({ breedte: 6, snedeLengte: 7 });
    // de stuklijst: het band van de lus en van het lusje is 6 breed
    expect(o4.r.band!.map((b) => [b.code, b.breedte])).toEqual(expect.arrayContaining([["lusje", 6]]));
    for (const b of o4.r.band!.filter((x) => x.code === "lus" || x.code === "lusje")) expect(b.breedte, b.code).toBe(6);
  });
  it("de lus (pen en lus): de zin noemt sneden van 7, de maat l is 7 en elke snede in het beeld is 7 lang, 0,5 voorbij het band aan elk eind", () => {
    const a = o4.model.stappen.flatMap((s) => s.beelden).find((b) => b.zin.sleutel === "beeld.snedenPlaats")!;
    expect(zinVan(a)).toMatch(/^Snijd \d+ sneden \(7 mm\) in \S+: midden [\d,]+ van elk eind, 10 ertussen\.$/);
    expect(a.maten.find((m) => m.naam === "l")!.waarde).toBe(7);
    expect(a.richtlijnen.length).toBeGreaterThanOrEqual(2);
    for (const l of a.richtlijnen) expect(lang(l)).toBeCloseTo(7, 6);
    // de maat l staat op de snede zelf
    const l = a.maten.find((m) => m.naam === "l")!;
    expect(lang(l)).toBeCloseTo(7, 6);
  });
  it("het lusje van een lade: de zin noemt een snede van 7, de maat l is 7 en de snede in het beeld is 7 lang; de plaats (het midden) blijft", () => {
    const stap = o4.model.stappen.find((s) => s.id === "lade.lusje")!;
    const a = stap.beelden.find((b) => b.soort === "snijden")!;
    // V711 (0.9.7, stap C1; O-095-15): ook de hoogte van de snede
    expect(zinVan(a)).toMatch(/^Snijd het papier bij de gleuf \(7 mm\) in \S+: midden [\d,]+ opzij, [\d,]+ onder\.$/ /* V964 (BV3) */);
    expect(a.maten.find((m) => m.naam === "l")!.waarde).toBe(7);
    expect(lang(a.richtlijnen[0]!)).toBeCloseTo(7, 6);
    // het midden van de snede ligt op het midden van het front (LT1): de plaats is de halve lengte van het front
    const front = o4.r.blokken.find((b) => b.id === "LV2")!;
    expect(a.maten.find((m) => m.naam === "p")!.waarde).toBeCloseTo((front.max[0] - front.min[0]) / 2, 1);
  });
  it("de teksten: geen zin noemt nog een snede van 6; nl en en hebben de waarde {l}", () => {
    for (const t of [nl, en] as Record<string, string>[]) for (const k of ["beeld.sneden", "beeld.snedenPlaats", "beeld.snedenPlaatsHoog", "beeld.snedenLinks", "beeld.lusjeSnede", "beeld.lusjeSnedeHoogte", "beeld.lusjeSnedeFrontplaat"]) expect(t[k], k).toContain("{l}");
    for (const b of o4.model.stappen.flatMap((s) => s.beelden)) expect(zinVan(b), b.id).not.toMatch(/sneden? (van 6|\(6) mm/);
  });
});

describe("O-096-51: 'Nodig' van de stap met het lusje noemt het band en het mes", () => {
  const nodig = (m: Beeldmodel, id: RegExp) => m.stappen.filter((s) => id.test(s.id)).map((s) => [...(s.nodig.onderdelen ?? []), ...s.nodig.hulp].filter((h) => /hulp\.(lusje|mes)$/.test(h.sleutel)).map((h) => [h.sleutel, h.waarden?.maat]));
  it("een oude kaart (O4): het band 80 × 6 uit de stuklijst (LT5) en het mes voor de snede", () => {
    expect(nodig(o4.model, /^lade\.lusje$/)).toEqual([[["hulp.lusje", "80 × 6"], ["hulp.mes", undefined]]]);
    expect(o4.r.band!.find((b) => b.code === "lusje")).toMatchObject({ lengte: 80, breedte: 6 });
  });
  it("nl en en: de tekst heeft de maat", () => {
    for (const t of [nl, en] as Record<string, string>[]) expect(t["hulp.lusje"]).toContain("{maat}");
  });
});

describe("O-096-50, V662, V679: het binnenvel van een lage lade met een lusje dekt de einden van het lusje", () => {
  it("BV3, LT1: het bovenste eind van het lusje ligt op de halve hoogte + 15, min de bodem; een kort lusje op zijn eigen maat", () => {
    expect(lusjeEindBoven({ hoogte: 43 }, 2)).toBe(43 / 2 + 15 - 2);
    expect(lusjeEindBoven({ hoogte: 43 }, 2, { hoogte: 12, boven: 10 })).toBe(20);
  });
  it("laag = de gewone arm (Hi − o + 2, of geen arm) dekt dat eind niet: tot een lade van 56 hoog; daarboven blijft het vel", () => {
    expect([armTotScharnier(41), RAND_SCHARNIER]).toEqual([39, 2]);
    // t = 2, o = 15: lade 55 hoog: eind 40,5 boven de bodem, arm 40; lade 56: eind 41, arm 41
    expect(ladeArmTotRand(55 - 2, 15, lusjeEindBoven({ hoogte: 55 }, 2))).toBe(true);
    expect(ladeArmTotRand(56 - 2, 15, lusjeEindBoven({ hoogte: 56 }, 2))).toBe(false);
    expect(ladeArmTotRand(80 - 2, 15, lusjeEindBoven({ hoogte: 80 }, 2))).toBe(false);
    // geen lusje (een knop, een halve maan, een frontplaat): nooit
    expect(ladeArmTotRand(20, 15, undefined)).toBe(false);
    // geen armen (Hi < 14): met een lusje wel een arm op de voorwand
    expect(binnenKruisMetArmen(13, 15)).toBe(false);
    expect(ladeArmTotRand(13, 15, lusjeEindBoven({ hoogte: 15 }, 2))).toBe(true);
    // H15.3, V682: een arm lager dan 3 komt er niet (Hi − 2 < 3): bij Hi = 5 nog net wel, bij 4,9 niet
    expect(ladeArmTotRand(5, 15, lusjeEindBoven({ hoogte: 7 }, 2))).toBe(true);
    expect(ladeArmTotRand(4.9, 15, lusjeEindBoven({ hoogte: 6.9 }, 2))).toBe(false);
    expect(ladeArmTotRand(2, 15, lusjeEindBoven({ hoogte: 4 }, 2))).toBe(false);
  });
  it("de uitslag: alleen de arm voor is langer (Hi − 2 in plaats van Hi − o + 2 = 11 meer); de zijflappen houden de gewone hoogte", () => {
    const [Li, Wi, Hi, o, f] = [200, 150, 41, 15, 12];
    const oud = binnenKruis("x", Li, Wi, Hi, o, f);
    const nieuw = binnenKruis("x", Li, Wi, Hi, o, f, undefined, undefined, ["voor"]);
    const A = Hi - o + 2;
    expect([oud.breedte, oud.hoogte]).toEqual([Li + 2 * A, Wi + 2 * A]);
    expect([nieuw.breedte, nieuw.hoogte]).toEqual([Li + 2 * A, Wi + A + (Hi - 2)]);
    expect(nieuw.hoogte - oud.hoogte).toBe(o - 4);
    // de bovenste helft (achter, links, rechts) is punt voor punt gelijk
    const boven = (ps: { x: number; y: number }[]) => ps.filter((q) => q.y <= A + Wi + 1e-9).map((q) => `${q.x},${q.y}`).sort();
    expect(boven(nieuw.contour)).toEqual(boven(oud.contour));
    // de arm voor: de onderrand ligt Hi − 2 onder de ribbe, over de hele lengte van de bodem
    const onder = nieuw.contour.filter((q) => Math.abs(q.y - (A + Wi + Hi - 2)) < 1e-9).map((q) => q.x).sort((a, b) => a - b);
    expect(onder).toEqual([A, A + Li]);
    // de zijflappen (vier, zoals het was) eindigen 1 onder de gewone armhoogte: zij liggen onder de korte armen
    expect(nieuw.flappen).toHaveLength(4);
    expect(nieuw.flappen.map((x) => x.naad).sort()).toEqual(oud.flappen.map((x) => x.naad).sort());
    const voorFlappen = nieuw.flappen.filter((x) => x.naad.startsWith("voor"));
    for (const fl of voorFlappen) expect(Math.max(...fl.vorm.map((q) => q.y)) - (A + Wi)).toBeCloseTo(A - 1, 6);
    // geen vouwlijn erbij en geen lijn om na het drogen te snijden
    expect(nieuw.vouwlijnen.length).toBe(oud.vouwlijnen.length);
    expect(nieuw.naDrogenSnijden).toEqual([]);
  });
  it("een lade zonder armen (Hi < o + 1): het vel was alleen de bodem en krijgt één arm, op de voorwand, tot 2 van de rand", () => {
    const oud = binnenKruis("x", 94, 75, 13, 15, 12);
    const nieuw = binnenKruis("x", 94, 75, 13, 15, 12, undefined, undefined, ["voor"]);
    expect([oud.breedte, oud.hoogte]).toEqual([94, 75]);
    expect([nieuw.breedte, nieuw.hoogte]).toEqual([94, 75 + 11]);
    expect(nieuw.flappen).toEqual([]);
  });
  it("de 12 vellen van de vijf oude kaarten: elk 11 langer aan één kant; de breedte blijft (O3, O4, O5, D2, D6)", () => {
    const kaart = (id: "o3" | "o4" | "o5" | "d2" | "d6") => {
      const o = nieuwOntwerpVan(id, "nl");
      return vellen(o, berekenTemplate(o), /^lade\.binnen$/).map((v) => [v[2], v[3]]);
    };
    expect(kaart("o3")).toEqual([[260, 195 + 11]]);
    expect(kaart("o4")).toEqual([[220, 178 + 11]]);
    expect(kaart("o5")).toEqual([[204, 169 + 11], [204, 169 + 11], [204, 169 + 11]]);
    expect(kaart("d2")).toEqual([[204, 167.5 + 11], [204, 167.5 + 11], [204, 167.5 + 11]]);
    expect(kaart("d6")).toEqual([[139, 141 + 11], [139, 141 + 11], [139, 141 + 11], [139, 141 + 11]]);
  });
  it("geen karton verandert en het buitenvel van de lade blijft (O4)", () => {
    const lade = bouwLade({ B: 100, H: 45, D: 100, t: 2, p: 0.2, sl: 1, tf: 0, r: 1.6 });
    expect(lade.lusje).toMatchObject({ breedte: 6, lengte: 80, hoogte: lade.hoogte / 2 });
    expect(vellen(o4.o, o4.r, /^lade\.buiten$/).map((v) => [v[2], v[3]])).toEqual([[288, 246]]);
  });
  it("de handleiding (O4): het model heeft geen fout; in het laatste beeld van 'lade binnen' ligt het papier op de voorwand tot 2 onder de rand, op de achterwand tot 13", () => {
    expect(o4.fouten).toEqual([]);
    expect(bc19(o4.model)).toEqual([]);
    expect(bc3(o4.model)).toEqual([]);
    const stap = o4.model.stappen.find((s) => s.id === "lade.binnen:lade.binnen")!;
    const b = stap.beelden.at(-1)!;
    const blok = (id: string) => b.delen.find((d) => d.blok.id === id)!.blok;
    const [voor, achter] = [blok("LV2"), blok("LV1")];
    // de panelen van het binnenvel die plat op de binnenkant van een wand liggen (z bijna gelijk aan het binnenvlak van de wand).
    // Sinds O4 in de lijst HERZIEN staat (0.9.7, stap C2), toont het beeld ook de omslag van het buitenvel boven het binnenvel
    const vel = b.papier.find((p) => p.actie)!.id.split(":")[0]!;
    const top = (wand: typeof voor, binnen: number) => Math.max(...b.papier.filter((p) => p.id.startsWith(`${vel}:`) && p.punten.every((q) => Math.abs(q[2] - binnen) < 0.5)).flatMap((p) => p.punten.map((q) => q[1])));
    const zMid = (voor.min[2] + achter.max[2]) / 2;
    const binnenVan = (w: typeof voor) => (w.min[2] > zMid ? w.min[2] : w.max[2]);
    expect(voor.max[1] - top(voor, binnenVan(voor))).toBeCloseTo(2, 1);
    expect(achter.max[1] - top(achter, binnenVan(achter))).toBeCloseTo(13, 1);
  });
});

describe("O-096-50, V679: een lade zonder armen in de handleiding (15 hoog, met een lusje)", () => {
  it("het vel: de bodem en één arm van Hi − 2 = 11 (was alleen de bodem)", () => {
    const lades = laag.r.bekleding.filter((v) => /lade\d*\.binnen$/.test(v.id)).flatMap((v) => v.extra?.lades ?? []);
    expect(lades.map((l) => [l.hoogte, l.lusje?.tot])[0]).toEqual([13, 15 / 2 + 15 - 2]);
    const v = vellen(laag.o, laag.r, /^lade1\.binnen$/);
    expect(v.length).toBeGreaterThanOrEqual(1);
    // de bodem (lengte × diepte van binnen) en de arm op de voorwand: Hi − 2 = 11
    for (const x of v) expect([x[2], x[3]]).toEqual([lades[0]!.lengte, lades[0]!.diepte + 11]);
    expect(lades[0]!.lengte).toBe(94);
  });
  it("BC19: het doel van dat vel is de bodem en de voorwand (niet de drie andere wanden: daar dekt de omslag van het buitenvel)", () => {
    expect(laag.fouten).toEqual([]);
    expect(bc19(laag.model)).toEqual([]);
    expect(bc3(laag.model)).toEqual([]);
    const stap = laag.model.stappen.find((s) => /^lade1\.binnen:/.test(s.id))!;
    const doel = new Set(stap.beelden.flatMap((b) => b.papier.flatMap((p) => p.doel ?? [])));
    expect(doel.size).toBe(2);
    // de voorwand is het front met het lusje
    const front = laag.r.bekleding.find((v) => v.id === "lade1.binnen")!.extra!.lades![0]!.lusje!.voorwand;
    expect([...doel]).toContain(front);
  });
});
