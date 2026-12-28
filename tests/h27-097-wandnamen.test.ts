// Ronde 0.9.6 (versie 0.9.7), stap F, pakket V, vraag 4 (O-096-85, O-095-10, PH-095-12; V883): "Lange wand" en "Korte wand"
// volgen bij elke bak de lengte van de plaat, in de stuklijst, op het snijvel, in de zin, in het beeld en in de app. Codes, maten
// en volgorde blijven.
import { describe, expect, it } from "vitest";
import { referentieKaarten } from "../scripts/referenties";
import { contextVan, optiesVoorVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { isKorteWand, wandPaar } from "../src/boxbuilder/kern/plaatnamen";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten, uitslagdeelNaam } from "../src/boxbuilder/pdf/handleiding";
import { deelNaamVan } from "../src/boxbuilder/teken/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { maakBeeldmodel } from "./helpers/eens";

const tk = teksten("nl");
const KAARTEN = referentieKaarten();
const kaart = (naam: string) => {
  const o = KAARTEN.find((k) => k.naam === naam)!.o;
  const r = berekenTemplate(o);
  const naamVan = (code: string) => { const p = r.karton.find((x) => x.code === code)!; return deelNaamVan(tk, o.template, code, p.naam); };
  return { o, r, naamVan };
};

describe("V883: de naam volgt de lengte", () => {
  it.each(KAARTEN.map((k) => k.naam))("%s: van elk paar heet de langste plaat nooit Korte wand, de kortste nooit Lange wand", (naam) => {
    const { o, r } = kaart(naam);
    for (const p of effectieveStuklijst(o, r).karton) {
      const paar = wandPaar(p.code);
      const ander = paar && r.karton.find((q) => q.code === paar.ander);
      if (!ander || Math.abs(ander.lengte - p.lengte) < 0.05) continue;
      expect(deelNaamVan(tk, o.template, p.code, p.naam), `${p.code} ${p.lengte}, ${ander.code} ${ander.lengte}`).not.toMatch(p.lengte > ander.lengte ? /^Korte wand/ : /^Lange wand/);
    }
  });
  it("Naaidoos: MB1 (116) heet Korte wand en MC1 (143) heet Lange wand; code, maat en volgorde blijven", () => {
    const { r, naamVan } = kaart("modulair-naaidoos");
    expect(r.karton.filter((p) => /^M[BC]1$/.test(p.code)).map((p) => [p.code, p.lengte])).toEqual([["MB1", 116], ["MC1", 143]]);
    expect(naamVan("MB1")).toMatch(/^Korte wand/);
    expect(naamVan("MC1")).toMatch(/^Lange wand/);
  });
  it("Zwenkdoos: BZ (121) kort, CZ (150) lang; de zin bij het bouwen noemt dezelfde codes", () => {
    const { o, r, naamVan } = kaart("modulair-zwenkdoos");
    expect([naamVan("BZ").slice(0, 10), naamVan("CZ").slice(0, 10)]).toEqual(["Korte wand", "Lange wand"]);
    const uitleg = maakBeeldmodel(o, r).stappen.map((s) => zinTekst(tk, s.uitleg));
    expect(uitleg.filter((z) => /korte wanden BZ/.test(z) && /lange wanden CZ/.test(z)).length).toBeGreaterThan(0);
    expect(uitleg.filter((z) => /lange wanden BZ|korte wanden CZ/.test(z))).toEqual([]);
  });
  it("gelijke lengte: B en MB zijn de lange (zoals het was); een code zonder paar heeft geen naam die wisselt", () => {
    const { r } = kaart("kraagdoos");
    const vierkant = r.karton.map((p) => (p.code === "C" ? { ...p, lengte: r.karton.find((x) => x.code === "B")!.lengte } : p));
    expect([isKorteWand(vierkant, "B"), isKorteWand(vierkant, "C"), isKorteWand(vierkant, "A")]).toEqual([false, true, undefined]);
    expect(["MB1", "CZ", "B1ZR", "C1T2", "WK1", "BB"].map((c) => wandPaar(c)?.ander)).toEqual(["MC1", "BZ", "C1ZR", "B1T2", "WL1", undefined]);
  });
  it("beeld: het binnenvel op de korte kraagwand E zegt 'de korte wand' (was 'de lange wand')", () => {
    const { o, r } = kaart("kraagdoos");
    const zinnen = maakBeeldmodel(o, r).model.stappen.flatMap((s) => s.beelden).map((b) => zinTekst(tk, b.zin));
    // (V896: een stap voor twee gelijke wanden noemt beide vellen)
    // (V955: het kraagvel heeft geen wand; wat over de bovenrand gaat, zegt dat)
    expect(zinnen).toContain("Vouw vel P5, P6 over de bovenrand en wrijf aan.");
    expect(zinnen).not.toContain("Druk de korte wand van vel P5, P6 aan tegen de wand.");
    expect(zinnen).not.toContain("Druk de lange wand van vel P5, P6 aan tegen de wand.");
  });
  it("snijvel: methode stuk per stuk op een bak die breder is dan lang: het vel van de langste wand heet Lange wand", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    o.parameters.Li = { ...o.parameters.Li!, waarde: 80 };
    o.parameters.Wi = { ...o.parameters.Wi!, waarde: 140 };
    const r = berekenTemplate(o);
    const delen = r.bekleding.flatMap((v) => optiesVoorVlak(v, { methode: "stuk" }, contextVan(o, r.blokken)).opties.filter((x) => x.methode === "stuk").flatMap((x) => x.delen)).filter((d) => d.uitslag && /^wand[BC]$/.test(d.uitslag.naam));
    expect(delen.length).toBeGreaterThan(0);
    const per = new Map<string, typeof delen>();
    for (const d of delen) per.set(d.uitslag!.laag, [...(per.get(d.uitslag!.laag) ?? []), d]);
    for (const l of per.values()) {
      const [lang, kort] = ["Lange wand", "Korte wand"].map((n) => l.filter((d) => uitslagdeelNaam(tk, d).startsWith(n)));
      expect(Math.min(...lang!.map((d) => d.b))).toBeGreaterThan(Math.max(...kort!.map((d) => d.b)));
    }
  });
});
