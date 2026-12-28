// Ronde 0.9.7, stap C2, het restpakket. Hoofdstuk 27 (regeldocument 27.34).
// - O-097-15: de pijl naar de tegel erboven raakt de titel niet (V810).
// - O-097-10: de magneten in een voorwand in stukken hebben hun stap (V811).
// - O-097-9: de lussen plat zodra er iets op haar bak ligt, ook zonder klep of deksel (V812).
// - O-097-8: het losse deksel ligt 10 voorbij het lusje van een open lade (V813).
// - O-097-12: de knop op een deurtje dat 110° openstaat: maten in het vlak van het deurtje (V814).
// - O-097-13: de hoogte van de gleuf in een laag front van de ladetoren (V815).
// - O-096-70: een smalle klep ligt plat naast haar scharniersteun (V816).
import { describe, expect, it } from "vitest";
import { bc3 } from "../src/boxbuilder/kern/instructie/controle";
import { overlapVolume } from "../src/boxbuilder/kern/instructie/geometrie";
import { maakBeeldmodel } from "./helpers/eens";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { lusjeBlokken } from "../src/boxbuilder/kern/sluiting3d";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { handleidingDelen, teksten } from "../src/boxbuilder/pdf/handleiding";
import { breedtePt } from "../src/gedeeld/lettertype/maten";
import { composities, matrix092Materiaal } from "./helpers/composities";
import { ladetoren, reeks } from "./helpers/ladetorens";

const zoek = (lijst: { id: string; maak: () => Ontwerp }[], id: string): Ontwerp => lijst.find((c) => c.id === id)!.maak();
const maak = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  return { o, r, model, fouten, beelden: model.stappen.flatMap((s) => s.beelden) };
};

describe("O-097-15 (V810): de pijl naar de tegel erboven", () => {
  it.each(["o1@standaard", "d2@standaard", "kraagdoos@groot"])("%s: titel, pijl en printinstructie op één regel, 1,9 mm of meer uit elkaar", (id) => {
    const o = zoek(composities(), id);
    const { paginas } = handleidingDelen(o, berekenTemplate(o), "nl", { aftekening: true, print: true, handleiding: false });
    let gezien = 0;
    for (const p of paginas.filter((q) => q.formaat)) {
      const t = [...p.maak().matchAll(/<text x="([\d.]+)" y="([\d.]+)"([^>]*)>([^<]*)</g)].map((m) => {
        const g = Number(/font-size="([\d.]+)"/.exec(m[3]!)![1]);
        // (het teken "↑" komt uit DejaVu Sans: 0,838 em)
        const w = breedtePt(m[4]!.replace("↑", ""), m[3]!.includes("bold") ? "Libron-Bold" : "Libron", g) + (m[4]!.includes("↑") ? 0.838 * g : 0);
        return { links: Number(m[1]) - (m[3]!.includes('"end"') ? w : m[3]!.includes('"middle"') ? w / 2 : 0), w, y: m[2], vet: m[3]!.includes("bold"), t: m[4]!, g };
      });
      const pijl = t.find((x) => x.t.startsWith("↑"));
      if (!pijl) continue;
      gezien++;
      const kop = t.find((x) => x.vet && x.y === pijl.y)!;
      const instructie = t.find((x) => x.t === teksten("nl").t("print.instructie"))!;
      expect(kop.links + kop.w + 1.9, p.titel).toBeLessThan(pijl.links);
      expect(pijl.links + pijl.w + 1.9, p.titel).toBeLessThan(instructie.links);
      expect(kop.g, p.titel).toBeGreaterThan(1.7);
    }
    expect(gezien).toBeGreaterThan(0);
  });
});

describe("O-097-8 (LT5, V664; V813): het losse deksel voorbij het lusje", () => {
  const { r, model } = maak(zoek(matrix092Materiaal(), "modulair-mat-034@groot"));
  it("mat-034@groot: in 'klaar, open' ligt het deksel 10 voorbij het lusje; het lusje raakt geen karton (was 7,2 mm³ in KC2)", () => {
    const open = model.stappen.at(-1)!.beelden.find((b) => b.zin.sleutel === "beeld.klaarOpen")!;
    const lusje = open.delen.find((d) => d.blok.id === lusjeBlokken(r)[0]!.id)!.blok;
    const deksel = open.delen.filter((d) => r.blokken.find((b) => b.id === d.blok.id)?.groep === "deksel").map((d) => d.blok);
    expect(Math.min(...deksel.map((b) => b.min[0])) - lusje.max[0]).toBeCloseTo(10, 6);
    for (const b of deksel) expect(overlapVolume(lusje, b)).toBe(0);
    expect(bc3(model)).toEqual([]);
  });
});

describe("O-097-13 (LT1, LO1, V623; V815): de hoogte van de gleuf bij het skelet van een lade", () => {
  const stappen = (hoogte: number) => {
    const o = ladetoren(reeks(2, hoogte), reeks(2, hoogte));
    return handleidingStappen(o, berekenTemplate(o)).filter((s) => /lade1?\.skelet$/.test(s.id)).map((s) => s.uitleg);
  };
  it("een front van 15 hoog: de snede zit op 9 (niet op 7,5): de uitleg noemt 9 mm van onder", () => {
    expect(stappen(19)).toContainEqual({ sleutel: "huitleg.skelet.ladeGleufHoogte", waarden: { h: "9" } });
  });
  it("een front van 22 hoog: de snede zit op 11: 'op halve hoogte' klopt en blijft", () => {
    expect(stappen(26).map((u) => u.sleutel)).toEqual(expect.arrayContaining(["huitleg.skelet.lade"]));
    expect(stappen(26).map((u) => u.sleutel)).not.toContain("huitleg.skelet.ladeGleufHoogte");
  });
});
