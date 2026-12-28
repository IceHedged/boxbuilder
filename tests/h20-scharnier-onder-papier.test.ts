// H20, N49 (plan 0.8.1, P1; besluit V4 en V16): bij D2, D3 en D4 komen de stroken van linnen op het kale karton, als de
// skeletten klaar zijn, vóór het buiten bekleden van beide delen (BB15, BB16, BB8, BV5); V990: de middenbak van D4 is dan al buiten bekleed. Schotten, kraag en legplanken
// komen daarna in de binnen beklede bak (N24, SC3, GV4 met de uitzondering van N49).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { bc17, bc19, bc20, bc3 } from "../src/boxbuilder/kern/instructie/controle";
import { panelen } from "../src/boxbuilder/kern/bekleding/vouwreeks";
import { bouwKruis } from "../src/boxbuilder/kern/uitslag";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const kruis = { vakindeling: { richting: "lengte" as const, methode: "kruis" as const, rijen: [0, 1].map(() => ({ aandeel: 1, vakken: [0, 1].map(() => ({ aandeel: 1 })) })) } };
const met = (o: Ontwerp, segment: string): Ontwerp => vulBekleding({ ...o, segmenten: { ...(o.segmenten ?? {}), [segment]: kruis } });

const GEVALLEN: [string, () => Ontwerp, string, string[], string[]][] = [
  // naam, ontwerp, het scharnier, de onderdelen aan het scharnier, de inzetten die daarna komen
  ["d2", () => nieuwOntwerpVan("d2", "nl"), "deurenOpRomp", ["romp", "deur"], ["legplankenPlaatsen"]],
  ["d3", () => nieuwOntwerpVan("d3", "nl"), "klepScharnier", ["bak", "klep"], ["kraagPlaatsen"]],
  ["d3 met kruisschotten", () => met(nieuwOntwerpVan("d3", "nl"), "bak"), "klepScharnier", ["bak", "klep"], ["kraagPlaatsen", "schottenPlaatsen.bak"]],
  ["d4", () => nieuwOntwerpVan("d4", "nl"), "schalenScharnier", ["middenbak", "schaal"], []],
  ["d4 met kruisschotten", () => met(nieuwOntwerpVan("d4", "nl"), "middenbak"), "schalenScharnier", ["middenbak", "schaal"], ["schottenPlaatsen.middenbak"]],
];

describe("N49: scharnier onder het papier vóór de inzetten", () => {
  it.each(GEVALLEN)("%s: skeletten → stroken → buiten → binnen → inzetten (V990: bij D4 de middenbak buiten vóór de stroken)", (_naam, maak, scharnier, delen, inzetten) => {
    const o = maak();
    const r = berekenTemplate(o);
    // (geen kring in de bouwvolgorde: handleidingStappen gooit niet)
    const stappen = handleidingStappen(o, r);
    const nr = (f: (s: (typeof stappen)[number]) => boolean) => stappen.find(f)?.nummer ?? -1;
    const strook = nr((s) => s.samenvoeging === scharnier);
    expect(strook).toBeGreaterThan(0);
    for (const d of delen) {
      expect(nr((s) => s.onderdeel === d && s.soort === "bouw"), `skelet ${d}`).toBeLessThan(strook);
      const buiten = nr((s) => s.onderdeel === d && s.fase === 3);
      if (d === "middenbak") expect(buiten, `buiten ${d}`).toBeLessThan(strook);
      else expect(buiten, `buiten ${d}`).toBeGreaterThan(strook);
    }
    const binnen = nr((s) => s.onderdeel === delen[0] && s.fase === 6);
    for (const i of inzetten) expect(nr((s) => s.samenvoeging === i), i).toBeGreaterThan(Math.max(strook, binnen));
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
  });

  it.each(GEVALLEN)("%s: geen strook op een bekleed vlak (BC20), geen harde fout van een recept (HM2)", (_naam, maak) => {
    const o = maak();
    const r = berekenTemplate(o);
    const { model, staat, fouten } = maakBeeldmodel(o, r);
    expect(fouten).toEqual([]);
    expect(bc20(model, { r, staat })).toEqual([]);
  });
});

// H18.5, N50 (besluit gebruiker 1 en 2 dec 2026): D7. De klep MK is geen deel van het skelet; twee stroken linnen; de
// vaste bovenplaten zijn inzetten die op de binnen beklede doos komen (V1, V15).
describe("N50: D7, klep en bovenplaten als eigen onderdelen", () => {
  const hele = (): Ontwerp => {
    const o = nieuwOntwerpVan("d7", "nl");
    o.parameters.heleKlep = { waarde: 1, bron: "gebruiker", status: "vastgezet" };
    return vulBekleding(o);
  };
  it.each([["standaard", () => nieuwOntwerpVan("d7", "nl"), true], ["hele bovenkant als klep", hele, false]] as [string, () => Ontwerp, boolean][])("%s: de volgorde van het besluit", (_naam, maak, bovenplaten) => {
    const o = maak();
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    const nr = (f: (s: (typeof stappen)[number]) => boolean) => stappen.find(f)?.nummer ?? -1;
    const skelet = stappen.find((s) => s.onderdeel === "binnendoos" && s.soort === "bouw")!;
    // 1. skelet zonder MK en zonder BP
    expect(skelet.nieuw.filter((id) => /^(MK|BP)/.test(id))).toEqual([]);
    // 2. buitenstrook → 3. buiten bekleden → 4. binnenstrook → 5. binnen bekleden doos en klep
    const buitenstrook = nr((s) => s.samenvoeging === "klepScharnier");
    const binnenstrook = nr((s) => s.samenvoeging === "klepBinnenScharnier");
    expect(buitenstrook).toBeGreaterThan(skelet.nummer);
    // (N50: één vel voor doos en klep: de klep heeft geen eigen stap "buiten bekleden")
    const buiten = nr((s) => s.onderdeel === "binnendoos" && s.fase === 3);
    expect(buiten).toBeGreaterThan(buitenstrook);
    expect(binnenstrook).toBeGreaterThan(buiten);
    expect(nr((s) => s.onderdeel === "klep" && s.fase === 3)).toBe(-1);
    for (const d of ["binnendoos", "klep"]) expect(nr((s) => s.onderdeel === d && s.fase === 6), `binnen ${d}`).toBeGreaterThan(binnenstrook);
    // V1, V15: de bovenplaten los bekleed, op de doos ná binnen bekleden van de doos
    const op = nr((s) => s.samenvoeging === "bovenplatenOpDoos");
    if (bovenplaten) {
      expect(op).toBeGreaterThan(nr((s) => s.onderdeel === "binnendoos" && s.fase === 6));
      expect(op).toBeGreaterThan(nr((s) => s.onderdeel === "bovenplaat" && s.fase === 3));
    } else expect(op).toBe(-1);
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
  });

  it("geen draaiend deel in een skeletstap (BC17); geen harde fout van een recept", () => {
    const o = nieuwOntwerpVan("d7", "nl");
    const r = berekenTemplate(o);
    const { model, stappen, fouten } = maakBeeldmodel(o, r);
    expect(fouten).toEqual([]);
    expect(bc17(model, { r, stappen })).toEqual([]);
  });
});

// H2 punt 5, G3, N51 (besluit V17): O3. De dekselbak heeft geen bodem; hij komt op K3 vóór hij binnen bekleed wordt.
describe("N51: O3, dekselbak op K3 vóór binnen bekleden", () => {
  it("de volgorde; de binnenstrook K2–K3 ligt onder het kruis (BC20)", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    const nr = (f: (s: (typeof stappen)[number]) => boolean) => stappen.find(f)?.nummer ?? -1;
    const op = nr((s) => s.samenvoeging === "dekselbakOpK3");
    const binnen = nr((s) => s.onderdeel === "dekselbak" && s.fase === 6);
    expect(nr((s) => s.onderdeel === "dekselbak" && s.fase === 3)).toBeLessThan(op);
    expect(nr((s) => s.onderdeel === "kast" && s.fase === 4)).toBeLessThan(op);
    expect(binnen).toBeGreaterThan(op);
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    const { model, staat, fouten } = maakBeeldmodel(o, r);
    expect(fouten).toEqual([]);
    expect(bc20(model, { r, staat })).toEqual([]);
  });
});

// BK2, U7, BV3, N53 (plan 0.8.1, C6): de frontplaat van een lade is een eigen onderdeel: los bekleed, op de lade ná
// buiten bekleden van de lade en vóór het lusje.
describe("N53: frontplaat apart bekleden, dan op de lade", () => {
  const met = (id: "o5" | "d2"): Ontwerp => {
    const o = nieuwOntwerpVan(id, "nl");
    o.parameters.frontplaat = { waarde: 1, bron: "gebruiker", status: "vastgezet" };
    return vulBekleding(o);
  };
  it.each(["o5", "d2"] as const)("%s: lade skelet → lade buiten → frontplaat bekleden → frontplaat op de lade → lusje → lade binnen", (id) => {
    const o = met(id);
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    const nr = (f: (s: (typeof stappen)[number]) => boolean) => stappen.find(f)?.nummer ?? -1;
    const skelet = stappen.find((s) => s.onderdeel === "lade" && s.soort === "bouw")!;
    expect(skelet.nieuw.some((x) => x.startsWith("LF"))).toBe(false);
    const volgorde = [nr((s) => s.onderdeel === "lade" && s.fase === 3), nr((s) => s.onderdeel === "frontplaat" && !!s.vlak), nr((s) => s.samenvoeging === "frontOpLade"), nr((s) => s.soort === "lusje"), nr((s) => s.onderdeel === "lade" && s.fase === 6), nr((s) => s.samenvoeging === "ladePassen")];
    expect(volgorde.every((n) => n > 0)).toBe(true);
    expect([...volgorde].sort((a, b) => a - b)).toEqual(volgorde);
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    // het lusje: het recept (geen reservebeeld), met de frontplaat in het beeld; "frontplaat op de lade": één lade, geen kast
    const { model, fouten } = maakBeeldmodel(o, r, { camera: false });
    expect(fouten).toEqual([]);
    const lusje = model.stappen.find((s) => s.id === "lade.lusje")!;
    expect(lusje.beelden.length).toBeGreaterThan(1);
    expect(lusje.beelden.every((b) => b.delen.some((d) => d.blok.code === "LF"))).toBe(true);
    const op = model.stappen.find((s) => s.id === "samen.frontOpLade")!;
    expect(op.beelden.every((b) => b.delen.filter((d) => d.blok.code === "LF").length === 1 && !b.delen.some((d) => d.blok.groep === "kast"))).toBe(true);
  });
});

// N55 (besluit V19), N54: D2. De deuren hangen aan de achterranden vóór de romp bekleed wordt; de romp krijgt losse
// stukken en het stuk van een zijwand stopt op de achterrand.
describe("N55: D2, de romp buiten in losse stukken", () => {
  it("vijf stukken; de zijwand (wandC) zonder flap op de achterwand: hoogte = diepte + o + t", () => {
    const o = nieuwOntwerpVan("d2", "nl");
    const r = berekenTemplate(o);
    const k = berekenPapier(o, r).flatMap((x) => x.keuzes).find((q) => q.laag === "romp.buiten")!;
    expect(k.optie.methode).toBe("stuk");
    expect(k.optie.delen.map((d) => d.naam)).toEqual(["wandB1", "wandB2", "wandC1", "wandC2", "bodem"]);
    const v = r.bekleding.find((x) => x.id === "romp.buiten")!;
    const [om, t] = [o.instellingen.o ?? 15, o.instellingen.t ?? 2];
    const zij = k.optie.delen.find((d) => d.naam === "wandC1")!;
    const boven = k.optie.delen.find((d) => d.naam === "wandB1")!;
    expect(zij.h).toBeCloseTo(v.maat.Ho + om + t, 6);
    // (de wand boven en onder houdt zijn flap op de achterwand)
    expect(boven.h).toBeCloseTo(v.maat.Ho + 2 * om + t, 6);
  });
  it("ook als de gebruiker kruis kiest: stuk per stuk", () => {
    const o = nieuwOntwerpVan("d2", "nl");
    const met = { ...o, bekleding: (o.bekleding ?? []).map((l) => (l.vlakken === "romp.buiten" ? { ...l, methode: "kruis" as const } : l)) };
    const k = berekenPapier(met, berekenTemplate(met)).flatMap((x) => x.keuzes).find((q) => q.laag === "romp.buiten")!;
    expect(k.optie.methode).toBe("stuk");
  });
});

// H17.7, N54 (besluit V18): D3 en D4. Het vel van een zijwand stopt op de scharnierrand.
describe("N54: geen omslag aan de scharnierrand (d3, d4)", () => {
  // (omslag van een rechthoek: onder, rechts, boven, links)
  const omslag = (o: Ontwerp, vlak: string, doel: string) => berekenTemplate(o).bekleding.find((x) => x.id === vlak)!.extra!.polygonen!.find((d) => d.doel?.[0]?.[0] === doel)!.omslag;
  it("d3, scharnier links: de zijwand van de bak (BZL) boven geen omslag, die van het deksel (DZL) onder niet; rechts houdt beide", () => {
    const o = nieuwOntwerpVan("d3", "nl");
    const om = o.instellingen.o ?? 15;
    expect(omslag(o, "bak.buiten", "BZL")).toEqual([om, 0, 0, 0]);
    expect(omslag(o, "deksel.buiten", "DZL")).toEqual([0, 0, om, 0]);
    expect(omslag(o, "bak.buiten", "BZR")).toEqual([om, 0, om, 0]);
    expect(omslag(o, "deksel.buiten", "DZR")).toEqual([om, 0, om, 0]);
  });
  it("d3, scharnier rechts: de andere zijwand", () => {
    const o = nieuwOntwerpVan("d3", "nl");
    const r = { ...o, parameters: { ...o.parameters, scharnier: { ...o.parameters.scharnier!, waarde: 1 } } };
    const om = o.instellingen.o ?? 15;
    expect(omslag(r, "bak.buiten", "BZR")).toEqual([om, 0, 0, 0]);
    expect(omslag(r, "deksel.buiten", "DZR")).toEqual([0, 0, om, 0]);
    expect(omslag(r, "bak.buiten", "BZL")).toEqual([om, 0, om, 0]);
  });
  it("d4: de zijwand van een schaal heeft onder (de scharnierrand) geen omslag", () => {
    const o = nieuwOntwerpVan("d4", "nl");
    const om = o.instellingen.o ?? 15;
    expect(omslag(o, "schaal.buiten", "SZL")).toEqual([0, om, om, om]);
  });
});

// H18.5, N50 (besluit V13, V14, V21): D7, één buitenvel voor doos en klep.
describe("N50: D7, één buitenvel over doos en klep", () => {
  const m = { Ho: 52, t: 2, o: 15, f: 12 };
  const klep = { breedte: 108, lengte: 114, omslag: 15 };
  it("het kruis met een klep: de arm achter zonder omslag (V21), het paneel van de klep Lm × (t + Wo) met omslag aan drie randen", () => {
    const u = bouwKruis("doos.buiten", 224, 114, m, klep);
    const gewoon = bouwKruis("doos.buiten", 224, 114, m);
    // breedte gelijk; hoogte: de arm achter is Ho hoog (geen t + o), daarboven t + Wo + omslag (V13: geen extra maat)
    expect(u.breedte).toBe(gewoon.breedte);
    expect(u.hoogte).toBe(gewoon.hoogte - (m.t + m.o) + (m.t + klep.lengte + klep.omslag));
    const p = panelen(u).panelen.map((q) => { const xs = q.punten.map((z) => z.x), ys = q.punten.map((z) => z.y); return [Math.round(Math.max(...xs) - Math.min(...xs)), Math.round(Math.max(...ys) - Math.min(...ys))].join("x"); });
    // de bodem blijft één paneel; het paneel van de klep; twee zij-omslagen en één omslag aan de voorrand
    expect(p).toContain("224x114");
    expect(p).toContain("108x116");
    expect(p.filter((x) => x === "15x116")).toHaveLength(2);
    expect(p.filter((x) => x === "108x15")).toHaveLength(1);
    // V14: een rechte snede op de lijn van de naad, aan elke kant van de klep, van de rand van het vel tot de klep
    const naad = (u.sneden ?? []).filter((l) => Math.abs(l.van.y - l.naar.y) < 1e-6);
    expect(naad.map((l) => Math.abs(l.van.x - l.naar.x))).toEqual([15, 15]);
    // een kruis zonder klep verandert niet
    expect(gewoon.sneden).toBeUndefined();
  });
  it.each([["standaard", () => nieuwOntwerpVan("d7", "nl")], ["hele bovenkant als klep", () => { const o = nieuwOntwerpVan("d7", "nl"); o.parameters.heleKlep = { waarde: 1, bron: "gebruiker", status: "vastgezet" }; return o; }]] as [string, () => Ontwerp][])("%s: één vel (altijd kruis), de klep in het verlengde van B1; het vel ligt op doos en klep (BC19, BC3)", (_n, maak) => {
    const o = maak();
    const r = berekenTemplate(o);
    const k = berekenPapier(o, r).flatMap((x) => x.keuzes).find((q) => q.laag === "doos.buiten")!;
    expect(k.optie.methode).toBe("kruis");
    expect(k.optie.delen).toHaveLength(1);
    const { model, fouten } = maakBeeldmodel(o, r);
    expect(fouten).toEqual([]);
    const s = model.stappen.find((x) => x.id.startsWith("binnendoos.buiten"))!;
    // de klep staat rechtop boven B1, met zijn buitenkant in het vlak van de buitenkant van B1
    const blok = (id: string) => s.beelden.at(-1)!.delen.find((d) => d.blok.id === id)!.blok;
    const [mk, b1] = [blok("MK"), blok("B1")];
    expect(mk.min[2]).toBeCloseTo(b1.min[2], 3);
    expect(mk.min[1]).toBeCloseTo(b1.max[1] + (o.instellingen.t ?? 2), 3);
    const stap = { ...model, stappen: [s] };
    expect(bc19(stap)).toEqual([]);
    expect(bc3(stap)).toEqual([]);
    // het vel noemt de klep als doel
    expect(s.beelden.flatMap((b) => b.papier).find((p) => p.doel)!.doel).toContain("MK");
  });
  it("ook als de gebruiker band of stuk per stuk kiest: het kruis", () => {
    const o = nieuwOntwerpVan("d7", "nl");
    const met = { ...o, bekleding: (o.bekleding ?? []).map((l) => (l.vlakken === "doos.buiten" ? { ...l, methode: "stuk" as const } : l)) };
    expect(berekenPapier(met, berekenTemplate(met)).flatMap((x) => x.keuzes).find((q) => q.laag === "doos.buiten")!.optie.methode).toBe("kruis");
  });
});
