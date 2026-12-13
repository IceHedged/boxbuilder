// Bouwplan 0.8.7, stap H (MT31): het recept van de ladevanger (MG10 per paar, MG25) in de beelden. Meer dan 1 s per
// ontwerp (het beeldmodel, W1): daarom zwaar (ZWAAR=1, npm run test:zwaar:boxbuilder).
import { describe, expect, it } from "vitest";
import type { Lade, ModuleMagneet } from "../src/boxbuilder/kern/modulair/boom";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { matrix087Vanger } from "./helpers/composities";

const tk = teksten("nl");
const gemaakt = new Map<string, ReturnType<typeof maakBeeldmodel> & { r: ReturnType<typeof berekenTemplate> }>();
const maak = (naam: string, o: () => Ontwerp) => {
  if (!gemaakt.has(naam)) {
    const ontwerp = o();
    const r = berekenTemplate(ontwerp);
    gemaakt.set(naam, { r, ...maakBeeldmodel(ontwerp, r) });
  }
  return gemaakt.get(naam)!;
};
const metPaar = (paar: ModuleMagneet["paar"]): Ontwerp => {
  const o = voorbeeld("sieradendoosVanger", "nl");
  const lade = o.modulair!.ruimte.inhoud["0.0"]![0]!.module as Lade;
  lade.vanger = { ...lade.vanger!, paar };
  return o;
};
const standaard = () => maak("standaard", () => voorbeeld("sieradendoosVanger", "nl"));
const staal = () => maak("staal", () => metPaar("staal"));
const vangerStappen = (x: ReturnType<typeof standaard>) => x.model.stappen.filter((s) => s.id.startsWith("vanger"));

describe("MG10, MG25: het recept van de ladevanger, per paar", () => {
  it("MG25: 2 paren: 2 stappen van 7 handelingen (a–g), één per beeld; geen beeldfout", () => {
    const x = standaard();
    expect(x.fouten).toEqual([]);
    const stappen = vangerStappen(x);
    expect(stappen.map((s) => s.id)).toEqual(["vanger1.1", "vanger1.2"]);
    for (const s of stappen) {
      expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.vangerAftekenen", "beeld.vangerSnijden", "beeld.vangerStip", "beeld.vangerLijmen", "beeld.vangerTweede", "beeld.vangerLade", "beeld.vangerProef"]);
      expect(s.beelden.map((b) => b.letter)).toEqual(["a", "b", "c", "d", "e", "f", "g"]);
    }
    expect(zinTekst(tk, stappen[0]!.kop)).toBe("Lade: ladevanger, paar 1");
  });

  it("MG9, MG10 (a): de maten uit het midden en vanaf de onderrand; de zin noemt ze; B-1: het symbool 'merk'", () => {
    const a = vangerStappen(standaard())[0]!.beelden[0]!;
    // lade 253 lang: 0,22 × 253 = 55,66 → 56: 126,5 − 56 = 70,5 uit het midden; hoog 18,5 (V176)
    expect(a.maten.map((m) => m.waarde)).toEqual(expect.arrayContaining([70.5, 18.5]));
    expect(zinTekst(tk, a.zin)).toContain("70,5");
    expect(zinTekst(tk, a.zin)).toContain("18,5");
    expect(zinTekst(tk, a.zin)).toMatch(/^Teken op B en LA1 /);
    expect(a.symbolen.map((s) => s.soort)).toContain("merk");
    expect(a.richtlijnen).toHaveLength(8);
    for (const m of a.maten) expect(Math.hypot(m.van[0] - m.naar[0], m.van[1] - m.naar[1], m.van[2] - m.naar[2])).toBeCloseTo(m.waarde, 6);
  });

  it("MG10 (d), (f): lijm in de inkeping van B en van LA1; (e): B-2, het symbool 'merk'; (g): B-3, geen rechte pijl", () => {
    const b = vangerStappen(standaard())[0]!.beelden;
    expect(b[3]!.lijm.map((l) => l.blok)).toEqual(["B1"]);
    expect(b[5]!.lijm.map((l) => l.blok)).toEqual(["LA1"]);
    for (const i of [3, 5]) expect(b[i]!.beweging).toBeDefined();
    expect(b[4]!.symbolen.map((s) => s.soort)).toContain("merk");
    // B-3: de lijm in LA1 staat in de loep
    const f = b[5]!;
    const c = f.lijm[0]!.punten!.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4, a[2] + q[2] / 4], [0, 0, 0]);
    expect(Math.hypot(c[0] - f.loep!.midden[0], c[1] - f.loep!.midden[1], c[2] - f.loep!.midden[2])).toBeLessThan(f.loep!.straal);
    expect(b[6]!.pijlen.filter((p) => p.soort === "recht")).toEqual([]);
    // blinde lezer 0.8.7, K-3 (besluit STOP 3): de zin zegt controleren: geen symbool "aandrukken". G18, HS22 (bouwplan
    // 0.8.8, stap G): wel het symbool "controleer" (was: geen symbool)
    expect(b[6]!.symbolen.map((x) => x.soort)).toEqual(["controleer"]);
  });

  it("MG10, BC7: een loep waar de magneet kleiner is dan 8 mm op papier", () => {
    for (const b of vangerStappen(standaard())[0]!.beelden.filter((x) => ["beeld.vangerStip", "beeld.vangerLijmen", "beeld.vangerTweede", "beeld.vangerLade"].includes(x.zin.sleutel))) {
      expect(10 * b.schaal!, b.id).toBeLessThan(8);
      expect(b.loep, b.id).toBeDefined();
    }
  });

  it("MG10, MG3: bij magneet + staalplaatje vervallen (c) en (e); (b) noemt beide maten", () => {
    const x = staal();
    expect(x.fouten).toEqual([]);
    const s = vangerStappen(x)[0]!;
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.vangerAftekenen", "beeld.vangerSnijdenStaal", "beeld.vangerLijmenStaal", "beeld.vangerLadeStaal", "beeld.vangerProef"]);
    expect(zinTekst(tk, s.beelden[1]!.zin)).toMatch(/10,5 × 10,5.*14,5 × 14,5/);
  });

  it("MG5a: de magneten van de ladevanger staan alleen in hun eigen stappen", () => {
    const { model } = standaard();
    const met = model.stappen.filter((s) => s.beelden.some((b) => b.delen.some((d) => d.blok.code === "magneet" || d.blok.code === "staal")));
    expect(met.map((s) => s.id)).toEqual(["vanger1.1", "vanger1.2"]);
  });

  it("MG10: de teksten staan in beide talen", () => {
    const en = teksten("en");
    for (const b of vangerStappen(standaard())[0]!.beelden) {
      expect(zinTekst(en, b.zin), b.zin.sleutel).not.toBe(zinTekst(tk, b.zin));
      expect(zinTekst(en, b.zin)).not.toMatch(/\{\w+\}|beeld\./);
    }
  });
});

describe("Matrix (bouwplan 0.8.7, stap H): de reeks met een ladevanger", () => {
  it("matrix087Vanger: elk ontwerp heeft een ladevanger, of (de lade werd later te laag, MG6) de melding met de remedie", () => {
    const reeks = matrix087Vanger();
    expect(reeks.length).toBeGreaterThan(20);
    const zonder = reeks.filter((c) => {
      const r = berekenTemplate(c.maak());
      return !r.vangers?.length && !r.meldingen.some((m) => m.code === "magneet-lade-laag");
    }).map((c) => c.id);
    expect(zonder).toEqual([]);
  });
});

