// H27.31, LO1–LO3, RP5 (V596–V600; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de handleiding van de basis
// ladetoren: de volgorde (V596), de vellen op de hoek van het scharnier (V597), de tussenbodem en de lade onderin (V598),
// karton snijden met veel delen (V599) en de sluiting over de naad (V600). De beelden zelf en de PDF:
// tests/h27-096-handleiding-ladetoren.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { eenKeerOpTafel } from "../../../src/boxbuilder/kern/instructie/overig";
import { naamTabel, vellenVanGelijke } from "../../../src/boxbuilder/kern/instructie/rompen";
import { losseRompen } from "../../../src/boxbuilder/kern/modulair/romp-los";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { LADETORENS } from "../../helpers/ladetorens";

const van = (naam: keyof typeof LADETORENS & string) => {
  const o = LADETORENS[naam]!();
  return { o, r: berekenTemplate(o) };
};
const FOTO = van("de foto (5 lades met knoppen, een lade onderin)");
const SLUIT = van("de foto met een knop op de lade onderin en pen en lus");
const LEEG = van("leeg");
const ONGELIJK = van("ongelijk (5 links, 6 rechts met een frontplaat)");
const tk = teksten("nl");
const koppen = ({ o, r }: { o: Ontwerp; r: ReturnType<typeof berekenTemplate> }) => handleidingStappen(o, r).map((s) => tekstVan(tk, s.kop) + (s.herhaling ? ` (× ${s.herhaling})` : ""));
const vellen = ({ o, r }: { o: Ontwerp; r: ReturnType<typeof berekenTemplate> }, laag: string) =>
  berekenPapier(o, r).flatMap((x) => x.keuzes).find((k) => k.laag === laag)!.optie.delen;

describe("V596: de bouwvolgorde", () => {
  it("de doos van de foto: het linnen vóór het bekleden, dan het middendeel, dan de rompen", () => {
    const ids = handleidingStappen(FOTO.o, FOTO.r).map((s) => s.id);
    const plaats = (deel: string) => ids.findIndex((id) => id.includes(deel));
    const volgorde = ["karton", "midden.skelet", "bak~bak.skelet", "samen.rompenOpMidden", "midden.buiten", "midden.binnen", "tussenbodem.buiten", "samen.tussenbodemPlaatsen", "middenlade.skelet", "samen.middenladePassen", "bak~bak.buiten", "bak~bak.binnen", "bak~lade1.skelet", "klaar"].map(plaats);
    expect(volgorde.every((p) => p >= 0)).toBe(true);
    expect(volgorde).toEqual([...volgorde].sort((a, b) => a - b));
  });
  it("elke stap van een romp noemt de romp: gelijke rompen \"Romp\" (× 2), ongelijke \"Romp links\" en \"Romp rechts\"", () => {
    expect(koppen(FOTO)).toContain("Romp: Bak buiten bekleden (× 2)");
    expect(koppen(ONGELIJK)).toEqual(expect.arrayContaining(["Romp links: Bak buiten bekleden", "Romp rechts: Bak buiten bekleden"]));
    expect(koppen(ONGELIJK).filter((k) => k.includes("~"))).toEqual([]);
  });
  it("de binnenstrook ligt op de wand naast de open voorkant en op het middendeel, 10 op elke plaat", () => {
    const binnen = FOTO.r.linnenScharnieren!.filter((s) => s.zijde === "binnen");
    expect(binnen.map((s) => [s.platen, s.breedte])).toEqual([[["C2", "NC1"], 20], [["rompRechts~C1", "NC2"], 20]]);
  });
});

describe("V597: de vellen", () => {
  it("met lades: links geknipt op achter-rechts, rechts op achter-links; elk stuk noemt zijn wanden", () => {
    const links = vellen(FOTO, "bak.buiten");
    const rechts = vellen(FOTO, "rompRechts~bak.buiten");
    expect(links.map((d) => [d.b, d.h])).toEqual([[205, 166], [101, 166], [102, 100]]); // V623: de wanden C lopen door tot de voorrand (+ 2). (Aangepast in 0.9.7, stap C1, O-096-52, V675: het bodemvel was 102 × 82; de omslag om de voorrand van A, 18, kwam erbij)
    expect(rechts.map((d) => [d.b, d.h])).toEqual(links.map((d) => [d.b, d.h]));
    expect(links.slice(0, 2).map((d) => [d.uitslag!.scharnierRand, d.uitslag!.scharnierWanden])).toEqual([["achter-rechts", ["links", "achter"]], ["achter-rechts", ["rechts"]]]);
    expect(rechts.slice(0, 2).map((d) => [d.uitslag!.scharnierRand, d.uitslag!.scharnierWanden])).toEqual([["achter-links", ["achter", "rechts"]], ["achter-links", ["links"]]]);
  });
  it("zonder open wand: één strook met de naad op de hoek van het scharnier, zonder overlap; links en rechts elkaars spiegelbeeld", () => {
    const [l] = vellen(LEEG, "bak.buiten");
    const [r] = vellen(LEEG, "rompRechts~bak.buiten");
    expect([l!.b, l!.h, r!.b, r!.h]).toEqual([376, 166, 376, 166]);
    expect(l!.uitslag!.scharnierWanden).toEqual(["rechts", "voor", "links", "achter"]);
    expect(r!.uitslag!.scharnierWanden).toEqual(["achter", "rechts", "voor", "links"]);
    expect([l!.uitslag!.flappen, l!.uitslag!.naDrogenSnijden]).toEqual([[], []]);
    const punten = (p: { x: number; y: number }[]) => p.map((q) => `${q.x},${q.y}`).sort();
    expect(punten(l!.uitslag!.contour.map((q) => ({ x: 376 - q.x, y: q.y })))).toEqual(punten(r!.uitslag!.contour));
  });
  it("gelijke rompen: elk vel van de linker romp heeft zijn eigen vel rechts (ook de bodem)", () => {
    for (const x of [FOTO, LEEG]) {
      const d = losseRompen(x.o, x.r)[0]!;
      const gelijk = vellenVanGelijke(x.o, x.r, d);
      const n = (laag: string) => vellen(x, laag).map((v) => v.label);
      expect(n("bak.buiten").map((l) => gelijk.get(l!))).toEqual(n("rompRechts~bak.buiten").map((l) => [l]));
      expect(naamTabel(x.o, x.r, d).size).toBeGreaterThan(0);
    }
  });
  it("de strook van een doos met één romp verandert niet (G22): geen scharnierrand", () => {
    const { o, r } = FOTO;
    const zonder = berekenPapier(o, r).flatMap((x) => x.keuzes).filter((k) => !String(k.laag).endsWith("bak.buiten")).flatMap((k) => k.optie.delen);
    expect(zonder.some((d) => d.uitslag!.scharnierRand)).toBe(false);
  });
});

describe("V598: de tussenbodem, de lade onderin en het lusje", () => {
  it("de tussenbodem en de lade zijn eigen stappen; de lade past na de tussenbodem", () => {
    const k = koppen(FOTO);
    expect(k.indexOf("Tussenbodem plaatsen")).toBeLessThan(k.indexOf("Lade in het middendeel passen"));
  });
  it("een lusje-stap alleen bij een lade met een lusje", () => {
    const lusjes = (x: typeof FOTO) => handleidingStappen(x.o, x.r).filter((s) => s.id.endsWith(".lusje")).map((s) => s.id);
    expect(lusjes(FOTO)).toEqual(["middenlade.lusje"]);
    expect(lusjes(SLUIT)).toEqual([]);
  });
});

describe("V599: karton snijden met meer dan 60 delen", () => {
  it("elk deel één keer op de tafel, alleen boven 60 delen", () => {
    const tien = van("10 lades per romp");
    const aantal = (x: typeof FOTO) => x.r.karton.reduce((n, d) => n + d.aantal, 0);
    expect(aantal(LEEG)).toBeLessThanOrEqual(60);
    expect(aantal(tien)).toBeGreaterThan(60);
    expect([eenKeerOpTafel(LEEG), eenKeerOpTafel(tien)]).toEqual([false, true]);
  });
});

describe("V600: de sluiting over de naad", () => {
  it("de pen aan de rechter romp, de lus op de linker; geen melding; het karton verandert niet", () => {
    expect([SLUIT.r.sluiting!.penAan, SLUIT.r.sluiting!.lusOp]).toEqual(["rompRechts~C2", "C1"]);
    expect(SLUIT.r.meldingen).toEqual([]);
    expect(FOTO.r.sluiting).toBeUndefined();
  });
  it("de stap komt na het buitenvel en vóór het binnenvel van de rompen", () => {
    const ids = handleidingStappen(SLUIT.o, SLUIT.r).map((s) => s.id);
    const i = ids.indexOf("bak.sluiting");
    expect([ids[i - 1], ids[i + 1]]).toEqual(["bak~bak.buiten:bak.buiten", "bak~bak.binnen:bak.binnen"]);
    expect(koppen(SLUIT)[i]).toBe("Sluiting over de naad");
  });
});
