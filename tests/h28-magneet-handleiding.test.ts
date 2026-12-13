// Bouwplan 0.8.5, stap H (MM5, MM7, MM8, MM11, MM12); regeldocument H28 (MG5a, MG8–MG11): de magneet in de
// handleiding (stap, recept, beelden, beeldcontrole), op het voorblad, op de aftekentekening en op de print 1:1.
import { describe, expect, it } from "vitest";
import { MAGNEET_STANDAARD } from "../src/boxbuilder/kern/bouwstenen/magneet";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import type { Ontwerp, Sluiting } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { verdeelInTegels, tegelsMetInhoud } from "../src/boxbuilder/kern/tegels";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { grijsbordPaginas, teksten } from "../src/boxbuilder/pdf/handleiding";
import { inkepingenOpVel } from "../src/boxbuilder/teken/aftekentekening";
import { voorbladTemplate } from "../src/boxbuilder/teken/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { inhoudVan } from "../src/boxbuilder/teken/tegel";

const nieuw = (): Ontwerp => nieuwOntwerpVan("magneetdoos", "nl", undefined, "Magneetdoos");
const met = (s: Partial<Sluiting>): Ontwerp => ({ ...nieuw(), sluiting: { aantal: "auto", penLengte: 30, ...s } });
const tk = teksten("nl");

// W1: elk model één keer
const gemaakt = new Map<string, { o: Ontwerp; r: ReturnType<typeof berekenTemplate> } & ReturnType<typeof maakBeeldmodel>>();
const maak = (naam: string, o: () => Ontwerp) => {
  if (!gemaakt.has(naam)) {
    const ontwerp = o();
    const r = berekenTemplate(ontwerp);
    gemaakt.set(naam, { o: ontwerp, r, ...maakBeeldmodel(ontwerp, r) });
  }
  return gemaakt.get(naam)!;
};
const standaard = () => maak("standaard", nieuw);
const staal = () => maak("staal", () => met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, paar: "staal" } }));
const geen = () => maak("geen", () => met({ soort: "geen" }));

describe("MG8, MM7: de magneet komt vóór het bekleden van zijn plaat (fase 2 van BV2)", () => {
  it("MG8: één stap van de soort sluiting bij de bak: na het skelet, vóór 'bak buiten bekleden' en vóór K4 op het linnen komt", () => {
    const o = nieuw();
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    const magneet = stappen.filter((s) => s.magneet);
    expect(magneet).toHaveLength(1);
    const s = magneet[0]!;
    expect([s.id, s.soort, s.fase, s.onderdeel]).toEqual(["bak.magneet", "sluiting", 2, "bak"]);
    const nr = (id: string) => stappen.find((x) => x.id === id)!.nummer;
    expect(s.nummer).toBeGreaterThan(nr("bak.skelet"));
    expect(s.nummer).toBeLessThan(nr("bak.buiten:bak.buiten"));
    // K4 komt op het linnen in de stap "kast buiten" (snijden en bekleden in één stap)
    const kast = stappen.find((x) => x.onderdeel === "kast" && x.vlak === "kast.buiten")!;
    expect(kast.bouw).toContain("K4");
    expect(s.nummer).toBeLessThan(kast.nummer);
    // de binnenbekleding van de kast (over de magneet in K4) komt nog later
    expect(nr("kast.binnen:kast.binnen")).toBeGreaterThan(kast.nummer);
    expect(dekking(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    expect(gvFouten(o, r, stappen)).toEqual([]);
  });

  it("MG8: de soort 'geen' heeft geen magneetstap; de stappen zijn verder gelijk", () => {
    const o = met({ soort: "geen" });
    const zonder = handleidingStappen(o, berekenTemplate(o)).map((s) => s.id);
    const mee = handleidingStappen(nieuw(), berekenTemplate(nieuw())).map((s) => s.id);
    expect(zonder).not.toContain("bak.magneet");
    expect(mee.filter((id) => id !== "bak.magneet")).toEqual(zonder);
  });

  it("MG5a: in de handleiding bestaat de magneet alleen in zijn eigen stap; 'Klaar' toont geen magneet", () => {
    const { model } = standaard();
    const metMagneet = model.stappen.filter((s) => s.beelden.some((b) => b.delen.some((d) => d.blok.code === "magneet" || d.blok.code === "staal")));
    expect(metMagneet.map((s) => s.id)).toEqual(["bak.magneet"]);
  });
});

describe("MG10, MM8: het recept van de magneet", () => {
  const sleutels = (x: ReturnType<typeof standaard>) => x.model.stappen.find((s) => s.id === "bak.magneet")!.beelden.filter((b) => !b.vanAchter).map((b) => b.zin.sleutel);

  it("MG10: zeven handelingen (a–g), één per beeld", () => {
    const x = standaard();
    expect(x.fouten).toEqual([]);
    expect(sleutels(x)).toEqual(["beeld.magneetAftekenen", "beeld.magneetSnijden", "beeld.magneetStip", "beeld.magneetLijmen", "beeld.magneetTweede", "beeld.magneetKlep", "beeld.magneetProef"]);
    const stap = x.model.stappen.find((s) => s.id === "bak.magneet")!;
    expect(stap.beelden.map((b) => b.letter).slice(0, 7)).toEqual(["a", "b", "c", "d", "e", "f", "g"]);
    expect(zinTekst(tk, stap.kop)).toBe("Bak: magneten");
  });

  it("MG10: de maten in beeld (a): 57 vanaf de middenlijn en 11 vanaf de onderrand; in K4 10,5 vanaf de vrije rand", () => {
    const a = standaard().model.stappen.find((s) => s.id === "bak.magneet")!.beelden[0]!;
    const waarden = a.maten.map((m) => m.waarde);
    expect(waarden).toEqual(expect.arrayContaining([57, 11, 10.5]));
    const zin = zinTekst(tk, a.zin);
    expect(zin).toContain("57");
    expect(zin).toContain("11");
    expect(zin).toContain("10,5");
    // de omtrek van elke inkeping staat als lijnen op de plaat (4 per inkeping, 2 platen × 2 paren)
    expect(a.richtlijnen).toHaveLength(16);
    // elke maat is zo lang als haar waarde
    for (const m of a.maten) expect(Math.hypot(m.van[0] - m.naar[0], m.van[1] - m.naar[1], m.van[2] - m.naar[2])).toBeCloseTo(m.waarde, 6);
  });

  it("MG10: (b) noemt de inkeping 10,5 × 10,5 en de diepte 1,5; (d) en (f) lijmen met een lijmvlak in de inkeping", () => {
    const beelden = standaard().model.stappen.find((s) => s.id === "bak.magneet")!.beelden;
    expect(zinTekst(tk, beelden[1]!.zin)).toMatch(/10,5 × 10,5.*1,5/);
    for (const i of [3, 5]) {
      const b = beelden[i]!;
      expect(b.symbolen.some((s) => s.soort === "lijm")).toBe(true);
      expect(b.lijm).toHaveLength(2);
      expect(b.beweging).toBeDefined();
      expect(b.pijlen).toHaveLength(2);
    }
    expect(beelden[3]!.lijm.every((l) => l.blok === "B2")).toBe(true);
    expect(beelden[5]!.lijm.every((l) => l.blok === "K4")).toBe(true);
    // (g): K4 staat tegen de voorwand: de proef vóór het bekleden
    const g = beelden[6]!;
    expect(g.soort).toBe("controleren");
    const blok = (id: string) => g.delen.find((d) => d.blok.id === id)!.blok;
    expect(blok("K4").min[2]).toBeCloseTo(blok("B2").max[2], 6);
  });

  it("Blinde lezer 0.8.6, B-1, B-2 (bouwplan 0.8.7, stap H): aftekenen (a) en de stip (e) hebben het symbool 'merk'", () => {
    const beelden = standaard().model.stappen.find((s) => s.id === "bak.magneet")!.beelden;
    expect(beelden[0]!.symbolen.map((x) => x.soort)).toContain("merk");
    expect(beelden[4]!.symbolen.map((x) => x.soort)).toContain("merk");
  });

  it("Blinde lezer 0.8.6, B-3: (f) de lijm in K4 staat in de loep; (g) geen rechte pijl; K-3 (0.8.7) en HS22 (0.8.8): alleen het symbool 'controleer'", () => {
    const beelden = standaard().model.stappen.find((s) => s.id === "bak.magneet")!.beelden;
    const f = beelden[5]!;
    expect(f.loep).toBeDefined();
    for (const l of f.lijm) {
      const pt = l.punten!;
      const c = pt.reduce((a, q) => [a[0] + q[0] / pt.length, a[1] + q[1] / pt.length, a[2] + q[2] / pt.length], [0, 0, 0]);
      const m = f.loep!.midden;
      if (l === f.lijm[0]) expect(Math.hypot(c[0] - m[0], c[1] - m[1], c[2] - m[2])).toBeLessThan(f.loep!.straal);
    }
    const g = beelden[6]!;
    expect(g.pijlen.filter((x) => x.soort === "recht")).toEqual([]);
    // G18, HS22 (bouwplan 0.8.8, stap G): het proefbeeld van de magneten heeft nu het symbool "controleer" (was: geen
    // symbool, K-3); de winkelhaak blijft weg
    expect(g.symbolen.map((x) => x.soort)).toEqual(["controleer"]);
  });

  it("MG10: een loep waar de magneet kleiner is dan 8 mm op papier (BC7)", () => {
    const beelden = standaard().model.stappen.find((s) => s.id === "bak.magneet")!.beelden;
    for (const b of beelden.filter((x) => ["beeld.magneetStip", "beeld.magneetLijmen", "beeld.magneetTweede", "beeld.magneetKlep"].includes(x.zin.sleutel))) {
      expect(10 * b.schaal!, b.id).toBeLessThan(8);
      expect(b.loep, b.id).toBeDefined();
    }
  });

  it("MG10, MG3: bij magneet + staalplaatje vervallen (c) en (e)", () => {
    const x = staal();
    expect(x.fouten).toEqual([]);
    expect(sleutels(x)).toEqual(["beeld.magneetAftekenen", "beeld.magneetSnijdenStaal", "beeld.magneetLijmenStaal", "beeld.magneetKlepStaal", "beeld.magneetProef"]);
    const b = x.model.stappen.find((s) => s.id === "bak.magneet")!.beelden[1]!;
    expect(zinTekst(tk, b.zin)).toMatch(/10,5 × 10,5.*14,5 × 14,5/);
  });

  it("MG10, BC14: geen opvulbeeld en geen reservebeeld: elke stap heeft zijn recept", () => {
    for (const x of [standaard(), staal(), geen()]) {
      expect(x.fouten).toEqual([]);
      const reserve = x.model.stappen.flatMap((s) => s.beelden).filter((b) => /^h(uitleg|kop)\./.test(b.zin.sleutel));
      expect(reserve.map((b) => b.id)).toEqual([]);
    }
  });

  it("MG10: de teksten staan in beide talen", () => {
    const en = teksten("en");
    for (const b of standaard().model.stappen.find((s) => s.id === "bak.magneet")!.beelden) {
      expect(zinTekst(en, b.zin), b.zin.sleutel).not.toBe(zinTekst(tk, b.zin));
      expect(zinTekst(en, b.zin)).not.toMatch(/\{\w+\}|beeld\./);
    }
  });
});

// MM12, MT6: de hele beeldcontrole op de Magneetdoos (3 maatvarianten en andere magneten) duurt 1 tot 2 s per ontwerp
// (W1) en staat in tests/h28-magneet.zwaar.test.ts (ZWAAR=1). De matrix: GEVAL=magneetdoos ZWAAR=1 npx vitest run
// tests/composities.zwaar.test.ts.

describe("MG11, MM11: de veiligheidsregel op het voorblad", () => {
  const voorblad = (o: Ontwerp) => {
    const r = berekenTemplate(o);
    return voorbladTemplate(o.naam, r, { dicht: [], open: [] }, tk, "voet", effectieveStuklijst(o, r), []);
  };
  const regel = "Houd magneten weg van kinderen (inslikken), van een pacemaker en van een bankpas.";

  it("MG11: de Magneetdoos met 2 paren: 1 regel; dezelfde doos met de soort 'geen': 0 regels", () => {
    expect(tk.t("magneet.veiligheid")).toBe(regel);
    expect(voorblad(nieuw()).split(regel).length - 1).toBe(1);
    expect(voorblad(met({ soort: "geen" }))).not.toContain("magneten weg");
    // een kaart zonder magneten heeft de regel niet
    expect(voorblad(nieuwOntwerpVan("o2", "nl"))).not.toContain("magneten weg");
  });

  it("MG4, MM6: het voorblad noemt de magneten onder Hulpmiddelen", () => {
    expect(voorblad(nieuw())).toContain("4 magneten blok 10 × 10 × 1,5");
    expect(voorblad(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, paar: "staal" } }))).toContain("2 staalplaatjes 14 × 14 × 1,5");
  });
});

describe("MG9, MM5: de inkeping op de aftekentekening en op de print 1:1", () => {
  const o = nieuw();
  const r = berekenTemplate(o);
  const stuklijst = effectieveStuklijst(o, r);
  const vellen = grijsbordPerDikte(stuklijst).flatMap((x) => x.vellen);

  it("MG9: elke inkeping met haar maat: langs de lengte vanaf de middenlijn, in de hoogte vanaf de onderrand of de vrije rand", () => {
    const alle = vellen.flatMap((v) => inkepingenOpVel(v.aftekening, stuklijst));
    expect(alle.map((i) => i.label).sort()).toEqual(["B2", "B2", "K4", "K4"]);
    expect(alle.filter((i) => i.label === "B2").map((i) => [i.vanMidden, i.vanRand])).toEqual([[57, 11], [57, 11]]);
    expect(alle.filter((i) => i.label === "K4").map((i) => [i.vanMidden, i.vanRand])).toEqual([[57, 10.5], [57, 10.5]]);
    for (const v of vellen) {
      for (const i of inkepingenOpVel(v.aftekening, stuklijst)) {
        // de omtrek is 10,5 × 10,5 en ligt binnen zijn plaat op het vel
        const xs = i.omtrek.map((p) => p.x);
        const ys = i.omtrek.map((p) => p.y);
        expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(10.5, 6);
        expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(10.5, 6);
        const d = v.aftekening.delen.find((x) => x.label === i.label)!;
        expect(Math.min(...xs)).toBeGreaterThanOrEqual(d.x);
        expect(Math.max(...xs)).toBeLessThanOrEqual(d.x + d.breedte);
        expect(Math.min(...ys)).toBeGreaterThanOrEqual(d.y);
        expect(Math.max(...ys)).toBeLessThanOrEqual(d.y + d.hoogte);
        // de maatlijnen zijn zo lang als hun waarde
        expect(Math.hypot(i.maatMidden.van.x - i.maatMidden.naar.x, i.maatMidden.van.y - i.maatMidden.naar.y)).toBeCloseTo(i.vanMidden, 6);
        expect(Math.hypot(i.maatRand.van.x - i.maatRand.naar.x, i.maatRand.van.y - i.maatRand.naar.y)).toBeCloseTo(i.vanRand, 6);
      }
    }
  });

  it("MG9: de aftekentekening van het grijsbord toont de omtrek, de middenlijn en de twee maten per inkeping", () => {
    const paginas = grijsbordPaginas(stuklijst, tk, { aftekening: true, print: false }, 2).inhoud.map((p) => p.maak("voet"));
    const svg = paginas.join("\n");
    expect(svg.split('data-inkeping="omtrek"').length - 1).toBe(4);
    expect(svg.split('data-inkeping="middenlijn"').length - 1).toBe(2);
    expect([...svg.matchAll(/data-inkeping-maat="midden"[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(["57", "57", "57", "57"]);
    expect([...svg.matchAll(/data-inkeping-maat="rand"[^>]*>([^<]*)</g)].map((m) => m[1]).sort()).toEqual(["10,5", "10,5", "11", "11"]);
    // zonder magneten: dezelfde tekening zonder inkepingen
    const zonder = met({ soort: "geen" });
    const kaal = grijsbordPaginas(effectieveStuklijst(zonder, berekenTemplate(zonder)), tk, { aftekening: true, print: false }, 2).inhoud.map((p) => p.maak("voet")).join("\n");
    expect(kaal).not.toContain("data-inkeping");
    expect(svg.replace(/<[^>]*data-inkeping[^>]*>[^<]*(<\/text>)?/g, "").length).toBeGreaterThan(0);
  });

  it("MG9: de kartonindeling verandert niet door de inkepingen", () => {
    const zonder = met({ soort: "geen" });
    const kaal = grijsbordPerDikte(effectieveStuklijst(zonder, berekenTemplate(zonder))).flatMap((x) => x.vellen);
    const plaats = (lijst: typeof vellen) => lijst.map((v) => [v.naam, v.aftekening.delen.map((d) => [d.label, d.x, d.y, d.draai])]);
    expect(plaats(vellen)).toEqual(plaats(kaal));
  });

  it("MG9: de print 1:1 toont de omtrek van elke inkeping", () => {
    const print = grijsbordPaginas(stuklijst, tk, { aftekening: false, print: true }, 2).print.map((p) => p.maak("voet"));
    // de overzichtspagina's tellen niet mee: alleen de tegels
    const tegels = print.filter((svg) => !svg.includes("data-tegel="));
    const omtrekken = tegels.join("\n").split('data-inkeping="omtrek"').length - 1;
    // elke inkeping staat op ten minste één tegel (een inkeping op een naad staat op twee tegels)
    expect(omtrekken).toBeGreaterThanOrEqual(4);
    // en precies zo veel tegels als de indeling zonder inkepingen heeft
    const n = vellen.reduce((s, v) => {
      const ind = verdeelInTegels(v.aftekening.vel);
      return s + tegelsMetInhoud(ind, inhoudVan(v.aftekening)).length;
    }, 0);
    expect(tegels.length).toBe(n);
  });
});
