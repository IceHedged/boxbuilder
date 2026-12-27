// Het zware deel van h27-097-rest.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { bc3, bc31 } from "../src/boxbuilder/kern/instructie/controle";
import { overlapVolume } from "../src/boxbuilder/kern/instructie/geometrie";
import { maakBeeldmodel } from "./helpers/eens";
import { GROEP_LUS } from "../src/boxbuilder/kern/modulair/modules";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { matrix087Magneet, modulaireVoorbeelden } from "./helpers/composities";

const zoek = (lijst: { id: string; maak: () => Ontwerp }[], id: string): Ontwerp => lijst.find((c) => c.id === id)!.maak();
const maak = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  return { o, r, model, fouten, beelden: model.stappen.flatMap((s) => s.beelden) };
};

const lang = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

describe("O-097-10 (H28, MG8, V386; V811): magneten in een voorwand in stukken", () => {
  const { r, model, fouten } = maak(zoek(matrix087Magneet(), "modulair-mg-032@standaard"));
  const stap = model.stappen.find((s) => s.id === "bak.magneet")!;
  it("de twee paren liggen in twee stukken van de voorwand en krijgen hun stap", () => {
    expect(r.magneet!.plaatsen).toHaveLength(2);
    expect(r.magneet!.wand).toBe("B2-g4");
    expect(stap.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.magneetAftekenen", "beeld.magneetSnijden", "beeld.magneetStip", "beeld.magneetLijmen", "beeld.magneetTweede", "beeld.magneetKlep", "beeld.magneetProef"]);
    expect(fouten).toEqual([]);
    expect(bc3(model)).toEqual([]);
  });
  it("de maten lopen vanaf de rand en de middenlijn van de hele plaat; elke magneet krijgt lijm op zijn eigen stuk", () => {
    const wand = stap.beelden[0]!.delen.map((d) => d.blok).filter((b) => b.stuk === "B2");
    expect(wand).toHaveLength(5);
    const [x0, x1, y0] = [Math.min(...wand.map((b) => b.min[0])), Math.max(...wand.map((b) => b.max[0])), Math.min(...wand.map((b) => b.min[1]))];
    const a = stap.beelden[0]!;
    for (const m of a.maten.filter((q) => q.waarde === 68)) expect(Math.min(Math.abs(m.van[0] - (x0 + x1) / 2), Math.abs(m.naar[0] - (x0 + x1) / 2))).toBeLessThan(1e-6);
    expect(a.maten.some((m) => m.waarde === 50 && Math.abs(m.van[1] - y0) < 1e-6)).toBe(true);
    expect(new Set(stap.beelden.find((b) => b.zin.sleutel === "beeld.magneetLijmen")!.lijm.map((l) => l.blok)).size).toBe(2);
  });
});

describe("O-097-9 (MR20, HZ4, V683; V812): de lussen plat zodra er iets op haar bak ligt", () => {
  /** Het volume van elke lus in karton, over alle beelden. */
  const inKarton = (beelden: ReturnType<typeof maak>["beelden"]) => {
    let v = 0;
    for (const b of beelden) for (const l of b.delen.filter((d) => d.blok.groep === GROEP_LUS)) for (const k of b.delen) if (k.blok.materiaal === "karton" && k.blok.id !== l.blok.volgt) v += overlapVolume(l.blok, k.blok);
    return v;
  };
  // (het rekenen staat buiten de test: W1)
  const drie = maak(zoek(modulaireVoorbeelden(), "modulair-drie-niveaus@standaard"));
  const sieraden = maak(voorbeeld("sieradendoos", "nl"));
  it("drie niveaus zonder klep en zonder deksel: plat onder de volgende bak, staand in de bovenste (was 3,6 mm³ in MA2 en MA3)", () => {
    const { model, beelden } = drie;
    expect(inKarton(beelden)).toBeLessThan(0.01);
    const lussen = model.stappen.at(-1)!.beelden.at(-1)!.delen.filter((d) => d.blok.groep === GROEP_LUS).map((d) => d.blok.id).sort();
    expect(lussen).toEqual(["lus.MB1a:plat", "lus.MB1a:vast", "lus.MB1b:plat", "lus.MB1b:vast", "lus.MB2a:plat", "lus.MB2a:vast", "lus.MB2b:plat", "lus.MB2b:vast", "lus.MB3a", "lus.MB3b"]);
  });
  it("ook in een stap vóór het einde: de lade passen onder een dichte klep (sieradendoos)", () => {
    const { model } = sieraden;
    const stap = model.stappen.find((s) => s.beelden.some((b) => b.zin.sleutel === "beeld.ladeLoopt"))!;
    expect(stap.beelden.some((b) => b.delen.some((d) => d.blok.id.endsWith(":plat")))).toBe(true);
    expect(inKarton(stap.beelden)).toBeLessThan(0.01);
  });
});

describe("O-097-12 (GP4, DH4, V346; V814): de knop op een deurtje dat 110° openstaat", () => {
  const { r, model } = maak(zoek(modulaireVoorbeelden(), "modulair-deur-knop@standaard"));
  const beelden = model.stappen.find((s) => s.id === "deurtje.knop")!.beelden;
  it("15 mm van opzij en 41,5 mm van onder, gelijk aan de plaats in de gesloten stand (was '0,2 en 16,6 mm')", () => {
    expect(beelden).toHaveLength(1);
    expect(zinTekst(teksten("nl"), beelden[0]!.zin)).toBe("Prik een gat: 15 mm van opzij, 41,5 mm van onder. Zet de knop vast.");
    const knop = r.blokken.find((b) => b.id === "knop.DE1a")!;
    const deur = r.blokken.find((b) => b.id === knop.volgt)!;
    const m = [0, 1].map((i) => (knop.min[i]! + knop.max[i]!) / 2);
    expect(Math.min(m[0]! - deur.min[0], deur.max[0] - m[0]!)).toBeCloseTo(15, 6);
    expect(m[1]! - deur.min[1]).toBeCloseTo(41.5, 6);
  });
  it("de maten in het beeld zijn zo lang als hun getal en liggen in het vlak van het deurtje", () => {
    const b = beelden[0]!;
    expect(b.maten.map((m) => m.waarde)).toEqual([15, 41.5]);
    for (const m of b.maten) expect(lang(m.van, m.naar)).toBeCloseTo(m.waarde, 6);
    const pijl = b.pijlen[0]!;
    const n = [0, 1, 2].map((i) => (pijl.van as number[])[i]! - (pijl.naar as number[])[i]!);
    for (const m of b.maten) expect(Math.abs([0, 1, 2].reduce((s, i) => s + n[i]! * (m.naar[i]! - m.van[i]!), 0))).toBeLessThan(1e-6);
  });
});

describe("O-096-70 (BC31, N57, KP4; V816): een smalle klep staat niet op de rand van haar scharniersteun", () => {
  /** De ladetoren met een klep onder de rand (de fixture heeft het scharnier links); hier met het scharnier voor of achter. */
  const metKant = (kant: string): Ontwerp => {
    const o = leesOntwerp(readFileSync("tests/fixtures/0.9.6/meldingen-ladetoren-klep-wand.boxbuilder", "utf8")) as unknown as { ontwerp: Ontwerp };
    const loop = (x: unknown): void => {
      if (!x || typeof x !== "object") return;
      const y = x as { soort?: string; kant?: string };
      if (y.soort === "klep") y.kant = kant;
      Object.values(x).forEach(loop);
    };
    loop(o.ontwerp.modulair);
    return o.ontwerp;
  };
  const modellen = Object.fromEntries(["achter", "voor", "links"].map((k) => [k, maak(metKant(k))])) as Record<string, ReturnType<typeof maak>>;
  it.each(["achter", "voor"])("scharnier %s: klep en steun liggen plat naast elkaar; geen beeld op een rand (was 8 of 9 × BC31)", (kant) => {
    const { model, fouten } = modellen[kant]!;
    expect(fouten).toEqual([]);
    expect(bc31(model)).toEqual([]);
    expect(bc3(model)).toEqual([]);
    const stap = (eind: string) => model.stappen.find((s) => s.id.endsWith(eind))!;
    const dik = (b: { min: readonly number[]; max: readonly number[] }) => b.max[1]! - b.min[1]!;
    for (const s of [stap("klep.boven"), stap("klep.scharniersteun")]) for (const b of s.beelden) {
      const [kl, ks] = ["KL1", "KS1"].map((c) => b.delen.find((d) => d.blok.code === c)!.blok);
      expect([dik(kl!), dik(ks!)].map((x) => Math.round(x * 10) / 10), b.id).toEqual([2, 2]);
      expect(ks!.min[1], b.id).toBeCloseTo(kl!.min[1], 6);
    }
    // de zin noemt nog steeds één plaat bij het vel (de eerste poging noemde klep en steun samen)
    expect(stap("klep.boven").beelden.map((b) => zinTekst(teksten("nl"), b.zin)).filter((z) => / op KL1,/.test(z))).toHaveLength(1);
    expect(stap("klep.scharniersteun").beelden.map((b) => zinTekst(teksten("nl"), b.zin)).filter((z) => / op KS1,/.test(z))).toHaveLength(1);
    // het vel ligt op de kant van de steun die boven ligt
    const op = stap("klep.scharniersteun").beelden.find((b) => b.soort === "plaatsen")!;
    const ks = op.delen.find((d) => d.blok.code === "KS1")!.blok;
    expect(Math.min(...op.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[1])))).toBeGreaterThanOrEqual(ks.max[1] - 0.01);
    // het binnenlinnen: de klep omgedraaid, de steun erbovenop, zoals het was
    const linnen = stap("klep.linnen").beelden.find((b) => b.soort === "lijmen")!;
    const [kl2, ks2] = ["KL1", "KS1"].map((c) => linnen.delen.find((d) => d.blok.code === c)!.blok);
    expect(ks2!.min[1]).toBeGreaterThan(kl2!.min[1]);
  });
  it("een brede klep (scharnier links) verandert niet: de steun hangt onder de klep", () => {
    const { model } = modellen.links!;
    const b = model.stappen.find((s) => s.id.endsWith("klep.boven"))!.beelden[0]!;
    const [kl, ks] = ["KL1", "KS1"].map((c) => b.delen.find((d) => d.blok.code === c)!.blok);
    expect(ks!.max[1]).toBeLessThan(kl!.min[1] + 1);
  });
});
