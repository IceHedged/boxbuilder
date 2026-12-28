// Ronde 0.9.6 (versie 0.9.7), stap F, pakket V, vraag 8: (i) de code van een vel zonder punt (V887), (ii) schotten met een andere
// maat elk een nummer, overal dezelfde code (O-097-52; V888), (iii) "Steunpapier", "Richelpapier", "Aanslagpapier" (V889),
// (iv) het kraftpapier noemt zijn plaat (V890). Een opgeslagen bestand blijft werken.
import { beforeAll, describe, expect, it } from "vitest";
import { referentieKaarten } from "../scripts/referenties";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { PapierDeel } from "../src/boxbuilder/kern/papier";
import { velCode } from "../src/boxbuilder/kern/bekleding/velnaam";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { kartonLooprichting } from "../src/boxbuilder/kern/plaatnamen";
import { snijoverzicht } from "../src/boxbuilder/kern/snijoverzicht";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten, uitslagdeelNaam } from "../src/boxbuilder/pdf/handleiding";
import { deelNaamVan } from "../src/boxbuilder/teken/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { matrix094VrijeVorm } from "./helpers/composities";
import { maakBeeldmodel } from "./helpers/eens";

const tk = teksten("nl");
const en = teksten("en");
const VV = matrix094VrijeVorm();
const vv = (id: string) => VV.find((c) => c.id === id)!.maak();
const vellen = (o: Ontwerp) => berekenPapier(o, berekenTemplate(o)).flatMap((v) => v.keuzes.flatMap((k) => k.optie.delen));
const schot = (naam: string) => ({ naam, uitslag: { naam: "schot" } }) as unknown as PapierDeel;

describe("V887 (vraag 8, i): de code zonder punt", () => {
  it.each([["SK.1", "SK1"], ["SK2.1", "SK2a"], ["ST1.2", "ST1b"], ["ST1T2.1", "ST1T2a"], ["ST1ZR.2", "ST1ZRb"], ["SK", "SK"], ["KV.1", "KV1"], ["klep.scharnier", "klep.scharnier"]])("%s → %s", (a, b) => expect(velCode(a)).toBe(b));
  it("geen enkel vel van een kaart heeft een code met een punt in zijn naam", () => {
    for (const { naam, o } of referentieKaarten()) for (const d of vellen(o)) for (const letter of [true, false]) expect(uitslagdeelNaam(tk, d, letter), `${naam} ${d.id}`).not.toMatch(/[A-Z]\d*\.\d/);
  });
});

describe("V888 (vraag 8, ii; O-097-52): schotten met een andere maat hebben elk een nummer", () => {
  const o = vv("modulair-vv-003@klein");
  const r = berekenTemplate(o);
  let model: Beeldmodel;
  beforeAll(() => { model = maakBeeldmodel(o, r).model; });
  it("stuklijst en vel: SK1 26 × 78,5 en SK2 91 × 78,5, met één naam", () => {
    const l = effectieveStuklijst(o, r).karton.filter((p) => /^SK/.test(p.code));
    expect(l.map((p) => [p.code, p.lengte, p.breedte, deelNaamVan(tk, o.template, p.code, p.naam)])).toEqual([["SK1", 26, 78.5, deelNaamVan(tk, o.template, "SK")], ["SK2", 91, 78.5, deelNaamVan(tk, o.template, "SK")]]);
    const v = vellen(o).filter((d) => /^SK/.test(d.naam));
    expect(v.map((d) => [uitslagdeelNaam(tk, d), d.b])).toEqual([["Schotpapier SK1", 42], ["Schotpapier SK2", 107]]);
  });
  it("het beeld: elk schotvel ligt bij het schot met zijn eigen code, en de zin noemt die code", () => {
    const beelden = model.stappen.filter((s) => s.id.startsWith("schotten.bak.buiten")).flatMap((s) => s.beelden);
    const codes = new Set(beelden.flatMap((b) => b.delen).filter((d) => d.blok.code.startsWith("SK")).map((d) => d.blok.code));
    expect([...codes].sort()).toEqual(["SK1", "SK2"]);
    const zinnen = beelden.map((b) => zinTekst(tk, b.zin)).filter((z) => /plat op het vel/.test(z));
    expect(zinnen.map((z) => /Leg (\w+) /.exec(z)?.[1])).toEqual(["SL", "SK1", "SK2"]);
  });
  it("één maat: de code blijft SK, ook bij één schot (V726; het minste verschil)", () => {
    for (const { naam, o: k } of referentieKaarten()) {
      const maten = new Set(berekenTemplate(k).karton.filter((p) => /^SK/.test(p.code)).map((p) => `${p.lengte}|${p.breedte}`));
      const codes = new Set(berekenTemplate(k).karton.filter((p) => /^SK/.test(p.code)).map((p) => p.code));
      expect(codes.size, naam).toBe(maten.size);
      if (maten.size === 1) expect([...codes], naam).toEqual(["SK"]);
    }
  });
  it("een bestand van vóór de nummering: het id van het vel, het id van het blok en de looprichting van SK blijven werken", () => {
    expect(vellen(o).filter((d) => /^SK/.test(d.naam)).map((d) => d.id)).toEqual(["schotten:SK", "schotten:SK"]);
    expect(r.blokken.filter((b) => b.code.startsWith("SK")).map((b) => b.id)).toEqual(["SK1", "SK2"]);
    const oud = { ...o, looprichting: { "karton:SK": "y" as const, "schotten:SK": "x" as const } };
    const terug = leesOntwerp(schrijfOntwerp(oud));
    expect(terug.ok).toBe(true);
    if (!terug.ok) return;
    expect(terug.waarschuwingen).toBeUndefined();
    expect(["SK1", "SK2"].map((c) => kartonLooprichting(terug.ontwerp.looprichting, c))).toEqual(["y", "y"]);
    expect(kartonLooprichting({ "karton:SK": "y", "karton:SK2": "x" }, "SK2")).toBe("x");
    const regels = snijoverzicht(effectieveStuklijst(o, r), { "karton:SK": "y" });
    expect(JSON.stringify(regels.filter((x) => JSON.stringify(x).includes("SK")))).not.toContain('"SK"');
  });
});

describe("V889 (vraag 8, iii): het papier heet naar zijn deel", () => {
  it.each([["ST1.1", "Steunpapier ST1a", "Support paper ST1a"], ["RI1.1", "Richelpapier RI1a", "Ledge paper RI1a"], ["AS1", "Aanslagpapier AS1", "Stop paper AS1"], ["SK.1", "Schotpapier SK1", undefined], ["SL", "Schotpapier SL", undefined]])("%s: %s", (naam, nl, engels) => {
    expect(uitslagdeelNaam(tk, schot(naam))).toBe(nl);
    if (engels) expect(uitslagdeelNaam(en, schot(naam))).toBe(engels);
  });
  it("op elke kaart staat Schotpapier alleen bij een schot (SK, SL; in een lade LS, LL; een losse bak MK, ML; een vak CK, CL; met een opening SO)", () => {
    const fout = referentieKaarten().flatMap(({ naam, o }) => vellen(o).map((d) => [naam, uitslagdeelNaam(tk, d)] as const).filter(([, n]) => /^Schotpapier/.test(n) && !/^Schotpapier (S[KL]|L[SL]|M[KL]|C[KL]|SO)\d*[a-z]?$/.test(n)));
    expect(fout).toEqual([]);
  });
});

describe("V890 (vraag 8, iv): het kraftpapier noemt zijn plaat", () => {
  it("Doos met eigen dikten: Kraftpapier voor TB1 (tegenkasjeren), 113 × 144", () => {
    const o = referentieKaarten().find((k) => k.naam === "modulair-materiaal")!.o;
    const h = berekenTemplate(o).hulpmiddelen!.filter((x) => x.code === "kraft");
    expect(h).toEqual([{ code: "kraft", lengte: 113, breedte: 144, aantal: 1, voor: "TB1" }]);
    expect([tk.t("hulpmiddel.kraft"), en.t("hulpmiddel.kraft")]).toEqual(["Kraftpapier voor {deel} (tegenkasjeren)", "Kraft paper for {deel} (counter-lining)"]);
  });
});
