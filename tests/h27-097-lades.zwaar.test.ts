// Het zware deel van h27-097-lades.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { bc3, bc19, bc31 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { materiaalVan, werkstukStaat } from "../src/boxbuilder/kern/instructie/werkstuk";
import { maanRanden, metMaanRanden } from "../src/boxbuilder/kern/modulair/maanrand";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { BEKEND_092, basisdoos, matrix092Materiaal } from "./helpers/composities";
import { reeks } from "./helpers/ladetorens";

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
const maan = maak(ladedoos(5, 26, 140, { greep: "halveMaan" }));
// een gewone modulaire doos met drie lades van 15 hoog met een lusje (Hi = 13: het binnenvel had geen armen)
// mat-007 in de maat klein (matrixgroep materiaal): een lade van 4 dik met een halve maan
const mat007 = maak(matrix092Materiaal().find((c) => c.id === "modulair-mat-007@klein")!.maak());
// mat-015 in de maat klein: een lade links met een halve maan en een front van 46 breed (V682)
const mat015 = maak(matrix092Materiaal().find((c) => c.id === "modulair-mat-015@klein")!.maak());

describe("O-096-51: 'Nodig' van de stap met het lusje noemt het band en het mes", () => {
  it("een stap zonder lusje van een lade noemt het band niet (de sluiting, het bekleden)", () => {
    for (const s of o4.model.stappen.filter((x) => !/\.lusje$/.test(x.id))) expect([...(s.nodig.onderdelen ?? []), ...s.nodig.hulp].map((h) => h.sleutel), s.id).not.toContain("hulp.lusje");
    // een lade met een halve maan heeft geen lusje en geen stap ervoor
    expect(maan.model.stappen.filter((s) => /\.lusje$/.test(s.id))).toEqual([]);
  });
});

describe("O-096-50, V662, V679: het binnenvel van een lage lade met een lusje dekt de einden van het lusje", () => {
  it("een lade met een knop en een frontplaat (het Ladekastje) en een lade met een halve maan houden hun binnenvel", () => {
    const kast = nieuwOntwerpVan("modulair", "nl", "ladekastje");
    const r = berekenTemplate(kast);
    expect(r.bekleding.filter((v) => /lade\d*\.binnen$/.test(v.id)).flatMap((v) => (v.extra?.lades ?? []).map((l) => l.lusje))).toEqual([undefined, undefined]);
    expect(vellen(kast, r, /lade\d*\.binnen$/).map((v) => [v[2], v[3]])).toEqual([[266, 208], [266, 208]]);
    expect(maan.r.bekleding.filter((v) => /lade\d*\.binnen$/.test(v.id)).flatMap((v) => (v.extra?.lades ?? []).map((l) => l.lusje)).every((x) => x === undefined)).toBe(true);
  });
});

describe("O-096-53, V680: een gewone modulaire doos met lades met een halve maan", () => {
  it("BC19: geen fout meer (was: vel 1 voor 0 % op zijn doel, vel 2 niet op de wanden); het model heeft geen fout", () => {
    expect(maan.fouten).toEqual([]);
    expect(bc19(maan.model)).toEqual([]);
    expect(maan.r.blokken.filter((x) => x.prisma).map((x) => [x.max[0] - x.min[0], x.max[1] - x.min[1]])[0]).toEqual([98, 22]);
  });
  it("BK4: het paneel met de boog ligt naast het front (LH); het bodemvel hoort op de bodem", () => {
    const stappen = maan.model.stappen.filter((s) => /lade\d*\.buiten(:|$)/.test(s.id));
    expect(stappen.length).toBeGreaterThanOrEqual(1);
    for (const s of stappen) {
      expect(s.beelden[0]!.papier.filter((x) => x.op?.startsWith("LH")).map((x) => x.punten.length > 4), s.id).toEqual([true]);
      expect(s.beelden.map((x) => x.zin.sleutel), s.id).toEqual(expect.arrayContaining(["beeld.omslagOnderRand", "beeld.boogInsnijden", "beeld.boogOmvouwen"]));
    }
  });
  it("de vellen blijven: een strook en een bodemvel per soort lade (alleen de beelden veranderen)", () => {
    const v = vellen(maan.o, maan.r, /lade\d*\.buiten$/);
    // vijf lades in twee soorten (vier gelijke en de bovenste): per lade een strook en een bodemvel
    expect(v.map((x) => [x[1].replace(/ \(\d\)$/, ""), x[2], x[3]])).toEqual([["strook", 363, 54], ["bodem", 96, 78], ["strook", 363, 54], ["bodem", 96, 78], ["strook", 363, 54], ["bodem", 96, 78], ["strook", 363, 54], ["bodem", 96, 78], ...v.slice(8).map((x) => [x[1], x[2], x[3]])]);
    expect(v.slice(8).map((x) => x[1])).toEqual(["strook", "bodem"]);
  });
});

describe("O-096-53, V682: de beelden van de strook om een lade met een halve maan in een doos met één romp", () => {
  const strook = (m: Beeldmodel) => m.stappen.filter((s) => /lade\d*\.buiten(:|$)/.test(s.id)).flatMap((s) => s.beelden);
  it("BC31: een lade links met een front van 46 breed staat in geen beeld op de rand van haar front (was 1 keer, beeld 7c)", () => {
    expect(mat015.fouten).toEqual([]);
    expect(bc31(mat015.model)).toEqual([]);
    expect(bc19(mat015.model)).toEqual([]);
    expect(bc3(mat015.model)).toEqual([]);
    const front = mat015.r.blokken.find((b) => b.groep === "lade" && b.prisma)!;
    expect(Math.max(front.max[0] - front.min[0], front.max[2] - front.min[2])).toBe(46);
  });
  it("in elk beeld van de strook is, naast het front, ten minste één andere plaat van de lade dicht (geen geest)", () => {
    for (const x of [mat015, maan]) {
      const beelden = strook(x.model).filter((b) => b.soort === "vouwen");
      expect(beelden.length).toBeGreaterThanOrEqual(4);
      for (const b of beelden) expect(b.delen.filter((d) => d.blok.groep === "lade" && !d.blok.prisma && !d.geest).length, b.id).toBeGreaterThanOrEqual(1);
    }
  });
  it("de vlaggen voor de camera staan niet in het beeldmodel (zoals kiesZicht, DI6)", () => {
    for (const b of strook(mat015.model)) for (const k of ["voetVast", "kiesZicht", "buitenGroep"]) expect(k in b, `${b.id} ${k}`).toBe(false);
  });
});

describe("O-096-56, V680: de randen van een front met een halve maan hebben papier, in elke modulaire doos", () => {
  it("metMaanRanden: elke modulaire doos; een oude kaart niet (zij heeft geen halve maan)", () => {
    expect(metMaanRanden(maan.o)).toBe(true);
    expect(metMaanRanden(o4.o)).toBe(false);
  });
  it("WS4: in 'Klaar' is geen zijvlak van een front met een halve maan nog karton (de bovenrand, de koppen en de boog)", () => {
    const eind = werkstukStaat(maan.o, maan.r, handleidingStappen(maan.o, maan.r)).at(-1)!;
    const fronten = maan.r.blokken.filter((b) => b.groep === "lade" && b.prisma);
    expect(fronten).toHaveLength(5);
    for (const b of fronten) expect(vlakkenVan(b).filter((f) => materiaalVan(eind, b.id, f.index).soort === "karton").map((f) => f.index), b.id).toEqual([]);
    // 3D gebruikt dezelfde lijst: elk zijvlak van het prisma buiten de twee kappen
    const buiten = maan.r.bekleding.filter((v) => /lade\d*\.buiten$/.test(v.id));
    const randen = new Map(buiten.flatMap((v) => [...maanRanden(v, maan.r.blokken)]));
    for (const b of fronten) expect(randen.get(b.id)!.length, b.id).toBe(vlakkenVan(b).length - 2);
  });
});

describe("O-092-4 (a), V680: mat-007 in de maat klein (een lade van 4 dik met een halve maan)", () => {
  it("BC3: geen papier meer in karton (was 12 keer, in zes beelden van 'lade buiten bekleden'); BC19 en het model zonder fout", () => {
    expect(mat007.fouten).toEqual([]);
    expect(bc3(mat007.model)).toEqual([]);
    expect(bc19(mat007.model)).toEqual([]);
    const lade = mat007.r.blokken.filter((b) => b.groep === "lade" && !b.prisma && /^LV/.test(b.id));
    expect(Math.min(...lade.map((b) => Math.min(...b.max.map((m, i) => m - b.min[i]!))))).toBe(4);
  });
  // (pakket P4, V664: ook mat-034 is hersteld (O-092-4 (b)); deze test eiste "alleen mat-034 staat er nog")
  it("BEKEND_092 noemt mat-007 niet meer (de lijst is leeg sinds O-092-4 (b), tests/h27-097-lussen.test.ts)", () => {
    expect(Object.keys(BEKEND_092)).not.toContain("modulair-mat-007@klein");
    expect(Object.keys(BEKEND_092)).toEqual([]);
  });
});
