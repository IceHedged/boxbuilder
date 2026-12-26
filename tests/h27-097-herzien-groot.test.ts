// H27.33, HZ1–HZ3 (ronde 0.9.6 "omzetten en herzien", versie 0.9.7, stap C2): de Vleugelkubus (D4), de Dubbele deuren
// (D2) en de Chitsu in de lijst HERZIEN. O-097-6, O-097-10 en O-097-11 (het deel van D4). V762 en verder (27.34).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { herzien } from "../src/boxbuilder/kern/herzien";
import { bc15, bc2b } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities } from "./helpers/composities";

const maak = (id: string): Ontwerp => composities().find((c) => c.id === id)!.maak();
const stap = (m: Beeldmodel, id: string) => m.stappen.find((s) => s.id === id)!;

describe("D4, V762 (O-097-11, O-097-6; H18.3, BB15): twee stroken per schaal bij elke maat", () => {
  // de bak is op 0,5 afgerond, de schaal staat op de exacte maat: tot 0,25 speling per kant
  it("Mx van 90 tot 100 in stappen van 0,1: buiten- en binnenstrook, elk met zijn helften 10 op zijn plaat", () => {
    let speling = 0;
    for (let i = 0; i <= 100; i++) {
      const o = maak("d4@standaard");
      const mx = Math.round((90 + i / 10) * 10) / 10;
      o.parameters.Mx = { ...o.parameters.Mx!, waarde: mx };
      const r = berekenTemplate(o);
      const s = r.linnenScharnieren!;
      expect(s.map((x) => x.id), `Mx ${mx}`).toEqual(["SZL-C1.buiten", "SZL-C1.binnen", "SZR-C2.buiten", "SZR-C2.binnen"]);
      expect(s.every((x) => x.evenwijdig)).toBe(true);
      for (const x of s.filter((y) => y.zijde === "binnen")) {
        const [a, b] = x.stroken;
        const [pa, pb] = x.platen.map((id) => r.blokken.find((z) => z.id === id)!);
        const links = pa!.min[0] < 0;
        // de helft op de schaal ligt op zijn binnenkant, de helft op de bak op de kant van C
        expect(links ? a.min[0] : a.max[0]).toBeCloseTo(links ? pa!.max[0] : pa!.min[0], 9);
        expect(links ? b.max[0] : b.min[0]).toBeCloseTo(links ? pb!.min[0] : pb!.max[0], 9);
        for (const h of [a, b]) expect(h.max[1] - h.min[1]).toBeCloseTo(10, 9);
        speling = Math.max(speling, Math.abs(links ? pb!.min[0] - pa!.max[0] : pa!.min[0] - pb!.max[0]));
      }
    }
    expect(speling).toBeGreaterThan(0.05); // (de oude grens: hier viel de binnenstrook weg)
    expect(speling).toBeLessThanOrEqual(0.25 + 1e-6);
  });
  it.each(["klein", "groot"])("%s: elk vel van het snijvel staat in precies één stap (P21 en P22 ook), en de stroken liggen goed", (maat) => {
    const o = maak(`d4@${maat}`);
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r, { camera: false });
    const vellen = berekenPapier(o, r).flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen.map((d) => d.label!))).sort();
    const genoemd = model.stappen.flatMap((s) => s.nodig.papier.flatMap((p) => p.codes)).filter((c) => /^P\d+$/.test(c)).sort();
    expect(genoemd).toEqual(vellen);
    expect(stap(model, "samen.schalenScharnier").nodig.papier.flatMap((p) => p.codes)).toEqual(expect.arrayContaining(["P19", "P20", "P21", "P22"]));
    expect(bc15(model, r)).toEqual([]);
    expect(model.stappen.flatMap((s) => s.beelden).map((b) => b.zin.sleutel)).not.toContain("beeld.strookLijm");
  });
});

describe("D4, V763 en V764 (O-097-10; H18.3, M5): het lint en de maat van de binnenstrook", () => {
  const o = maak("d4@standaard");
  const r = berekenTemplate(o);
  const { model } = maakBeeldmodel(o, r);
  it.each([["nl", ["1× lint 588 × 10 (sluiting)"], "onder de middenbak"], ["en", ["1× ribbon 588 × 10 (closure)"], "under the centre box"]] as const)("%s: de laatste stap voor Klaar noemt het lint met de maat uit de stuklijst, en waar het komt", (taal, regel, waar) => {
    const tk = teksten(taal);
    const n = model.stappen.at(-2)!.nodig;
    expect((n.onderdelen ?? []).map((t) => zinTekst(tk, t))).toEqual(regel);
    expect((n.notities ?? []).map((t) => zinTekst(tk, t)).join(" ")).toContain(waar);
    expect(r.band).toEqual([{ code: "lint", lengte: 588, breedte: 10, aantal: 1 }]);
  });
  it("met pen en lus: geen lint", () => {
    const p = maak("d4@standaard");
    p.parameters.sluiting = { ...p.parameters.sluiting!, waarde: 1 };
    const m = maakBeeldmodel(p, berekenTemplate(p), { camera: false }).model;
    expect(m.stappen.flatMap((s) => (s.nodig.onderdelen ?? []).map((t) => t.sleutel))).not.toContain("hulp.lintSluiting");
  });
  it.each(["schaal.binnen", "schaal.buiten"])("zonder papier op %s staat het lint ook één keer, in de laatste stap vóór Klaar (KD-L3)", (vlak) => {
    const p = maak("d4@standaard");
    p.bekleding = p.bekleding!.map((l) => (l.vlakken === vlak ? { ...l, papier: null } : l));
    const m = maakBeeldmodel(p, berekenTemplate(p), { camera: false }).model;
    expect(m.stappen.map((s) => s.id).some((id) => id.endsWith(vlak))).toBe(false);
    expect(m.stappen.flatMap((s, i) => (s.nodig.onderdelen ?? []).filter((t) => t.sleutel === "hulp.lintSluiting").map(() => m.stappen.length - i))).toEqual([2]);
  });
  it("de binnenstrook meet 10, zoals de zin (was 8)", () => {
    const b = stap(model, "samen.schalenScharnier").beelden.filter((x) => x.zin.sleutel === "beeld.strookBinnenEvenwijdig");
    expect(b).toHaveLength(2);
    for (const x of b) expect(x.maten.map((m) => m.waarde)).toEqual([10]);
  });
  it("antwoord 3a: het vangnet van de camera: elke strook is te zien, zonder een beeld erbij", () => {
    expect(herzien(r)).toBe(true);
    const s = stap(model, "samen.schalenScharnier");
    expect(s.beelden).toHaveLength(8);
    expect(bc2b(model).filter((x) => x.startsWith(`beeld ${s.nummer}`))).toEqual([]);
  });
});
