// H25.14 (plan 0.9.10, KO1–KO13, 11.6): de handleiding voor de Kobo: pagina's, voorblad, lijst, schaal, grijs en zinnen. Alle
// referentiekaarten staan in h25-kobo.zwaar.test.ts; het bestand zelf (png, zip) in tests/ui/kobo.spec.ts.
import { describe, expect, it } from "vitest";
import { leesReferentie, beeldmodelHash } from "../scripts/referenties";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { breekRegels, verdeelLijst, voegVellenSamen, type Lijstregel } from "../src/boxbuilder/teken/kobolijst";
import { droogBij, koboBron, koboDoos, koboHandleiding, koboZin, type KoboBron } from "../src/boxbuilder/teken/kobopagina";
import { kaarten08, kaarten085 } from "./helpers/kaarten-08";
import { dubbeleAttributen } from "./helpers/svg-geldig";

const kaarten = [...kaarten08(), ...kaarten085()];
const kaart = (naam: string): Ontwerp => kaarten.find((k) => k.naam === naam)!.o;
const bronnen = new Map<string, KoboBron>();
const bron = (naam: string): KoboBron => {
  let b = bronnen.get(naam);
  if (!b) bronnen.set(naam, (b = koboBron(kaart(naam), berekenTemplate(kaart(naam)), "nl")));
  return b;
};

describe("KO2, KO5: de pagina's", () => {
  it("magneetdoos met inzet: voorblad, de lijst en precies één pagina per beeld; het beeldmodel verandert niet", () => {
    const b = bron("modulair-magneetInzet");
    for (const stand of ["staand", "liggend"] as const) {
      const h = koboHandleiding(b, stand);
      expect(h.paginas.map((p) => p.soort)).toEqual(["voorblad", ...h.lijst.map(() => "lijst"), ...Array(57).fill("handeling")]);
      expect(h.paginas.filter((p) => p.beeld).map((p) => p.beeld)).toEqual(b.model.stappen.flatMap((s) => s.beelden.map((x) => x.id)));
      const svg = h.paginas.at(-1)!.maak();
      expect(svg).toContain(stand === "staand" ? 'viewBox="0 0 758 1024"' : 'viewBox="0 0 1024 758"');
      expect(svg).toContain(">57 van 57<");
      expect(svg).toContain(">nog 0<");
    }
    expect(beeldmodelHash(b.model)).toBe(leesReferentie("modulair-magneetInzet").beeldmodel!.hash);
  });
});

describe("KO3, KO4: het voorblad", () => {
  it("de inzet ligt in de bak; in de stap Klaar zweeft hij erboven", () => {
    const b = bron("modulair-magneetInzet");
    const inzet = (d: { blok: { groep: string; min: readonly number[] } }[]) => Math.min(...d.filter((x) => x.blok.groep === "inzet").map((x) => x.blok.min[1]!));
    const dicht = Math.min(...b.r.blokken.filter((x) => x.groep === "inzet").map((x) => x.min[1]));
    expect(inzet(koboDoos(b.r, b.model)!.delen)).toBeCloseTo(dicht, 6);
    expect(inzet(b.model.stappen.at(-1)!.beelden.at(-1)!.delen)).toBeGreaterThan(dicht + 50);
  });
  it("titel, buitenmaat en aantallen; geen codes, pijlen of symbolen in de tekening", () => {
    const svg = koboHandleiding(bron("modulair-magneetInzet"), "staand").paginas[0]!.maak();
    expect(svg).toContain("Buitenmaat: 210,5 × 118,5 × 76,5 mm");
    expect(svg).toContain("12 stappen · 57 handelingen");
    expect(svg.slice(svg.indexOf("data-doos"))).not.toContain("<text");
  });
  it("een bak zonder deksel geeft het ene beeld", () => {
    const b = bron("o1");
    const klaar = b.model.stappen.at(-1)!.beelden.at(-1)!;
    expect(klaar.zin.sleutel).toBe("beeld.klaarBak");
    expect(koboDoos(b.r, b.model)!.delen.map((d) => d.blok)).toEqual(klaar.delen.map((d) => d.blok));
  });
});

describe("KO7, KO8, KO9, KO10", () => {
  it("KO7: gelijke schaal op A4 = gelijke schaal op het scherm, zo groot als past", () => {
    const h = koboHandleiding(bron("modulair-naaidoos"), "staand");
    h.model.stappen.forEach((s, si) => {
      const perSchaal = new Map<number, number[]>();
      h.beelden(si).forEach((k, i) => perSchaal.set(s.beelden[i]!.schaal!, [...(perSchaal.get(s.beelden[i]!.schaal!) ?? []), k.beeld.schaal! / k.factor]));
      for (const l of perSchaal.values()) expect(Math.max(...l) - Math.min(...l), String(s.nummer)).toBeLessThan(1e-9);
    });
  });
  it("KO8: actie is zwart, de papieren hebben elk hun grijs en de kleuren van A4 staan er niet in", () => {
    const b = bron("modulair-magneetInzet");
    expect(new Set(b.grijs.van.values()).size).toBe(b.grijs.van.size);
    const h = koboHandleiding(b, "staand");
    for (const p of h.paginas) {
      const svg = p.maak().toLowerCase();
      // KO7: geen "Schaal 1:n"
      expect(svg).not.toContain("schaal 1:");
      for (const kleur of [b.model.actiekleur, b.model.lijmkleur, ...b.grijs.van.keys()]) expect(svg).not.toContain(kleur.toLowerCase());
    }
  });
  it("KO8 (0.9.14): een tekst met een eigen rand krijgt geen tweede: elke pagina van het kabinet is geldige SVG", () => {
    // stap 9 van het kabinet draait de kubus: haar verborgen letters hebben een eigen rand
    const paginas = koboHandleiding(bron("o4"), "liggend").paginas.map((p) => p.maak());
    expect(paginas.some((svg) => svg.includes('fill="#eeeeee" stroke="#eeeeee"'))).toBe(true);
    for (const svg of paginas) expect(dubbeleAttributen(svg)).toEqual([]);
  });
  it("KO9: Karton snijden verwijst naar de lijst vooraan; de andere zinnen zijn die van A4", () => {
    const b = bron("o1");
    expect(koboZin(b.tk, b.model.stappen[0]!.beelden[0]!)).toBe("Snijd de delen uit het grijsbord, zoals in de lijst vooraan.");
    for (const x of b.model.stappen.flatMap((s) => s.beelden)) expect(koboZin(b.tk, x)).not.toMatch(/snijoverzicht/);
  });
  it("KO9: geen regeleinde tussen een getal en zijn eenheid, of tussen vel en P2", () => {
    for (let b = 60; b < 700; b += 7) {
      const regels = breekRegels("Leg vel P2 op 12,5 mm van de rand, 24 uur, en meet 10 × 20 mm na (× 2).", b, 42);
      for (const r of regels) expect(r).not.toMatch(/(^|\s)(\d[\d,]*|×|vel)$/);
      expect(regels.join(" ")).toBe("Leg vel P2 op 12,5 mm van de rand, 24 uur, en meet 10 × 20 mm na (× 2).");
    }
  });
  it("KO10: de droogtijd bij het symbool drogen, anders bij het laatste beeld", () => {
    const s = structuredClone(bron("o1").model.stappen[1]!);
    const met = s.beelden.findIndex((b) => b.symbolen.some((x) => x.soort === "drogen"));
    expect(met).toBeGreaterThanOrEqual(0);
    expect(s.beelden.map((_, i) => droogBij(s, i))).toEqual(s.beelden.map((_, i) => i === met));
    for (const b of s.beelden) b.symbolen = [];
    expect(s.beelden.map((_, i) => droogBij(s, i))).toEqual(s.beelden.map((_, i) => i === s.beelden.length - 1));
  });
});

describe("KO11: de lijst", () => {
  /** "P7–P9" en "P7, P8" weer uit elkaar. */
  const codes = (c: string) => c.split(", ").flatMap((x) => {
    const m = /^(\D+)(\d+)–\D+(\d+)$/.exec(x);
    return m ? Array.from({ length: Number(m[3]) - Number(m[2]) + 1 }, (_, i) => `${m[1]}${Number(m[2]) + i}`) : [x];
  });
  it("ladetoren: elk deel en elk vel staat precies één keer in de lijst", () => {
    const o = kaart("modulair-ladetoren");
    const r = berekenTemplate(o);
    const vellen = berekenPapier(o, r).flatMap((x) => x.keuzes.flatMap((k) => k.optie.delen.map((d) => d.label!)));
    const delen = effectieveStuklijst(o, r).karton.map((d) => d.label);
    expect(vellen.length).toBe(51);
    const h = koboHandleiding(bron("modulair-ladetoren"), "staand");
    const inLijst = h.lijst.flat().flatMap((g) => (g.regel.soort === "deel" ? [g.regel.code] : []));
    expect(inLijst.slice(0, delen.length)).toEqual(delen);
    expect(inLijst.slice(delen.length).flatMap(codes).sort()).toEqual([...vellen].sort());
  });
  it("vellen na elkaar met dezelfde naam en maat op één regel", () => {
    const v = (code: string, naam = "a", maat = "1 × 2") => ({ code, naam, maat });
    expect(voegVellenSamen([v("P7"), v("P8"), v("P9"), v("P10", "b"), v("P11", "b"), v("P13", "b"), v("P14", "b", "2 × 2")]).map((x) => x.code)).toEqual(["P7–P9", "P10, P11", "P13", "P14"]);
  });
  it("een kopje staat nooit alleen onderaan en komt terug op de volgende pagina", () => {
    const regels: Lijstregel[] = [{ soort: "kop", tekst: "Papier" }, { soort: "soort", tekst: "Rood", rechts: "" }, ...Array.from({ length: 9 }, (_, i): Lijstregel => ({ soort: "deel", code: `P${i}`, tekst: "x", rechts: "1 × 1" })), { soort: "soort", tekst: "Blauw", rechts: "" }, { soort: "deel", code: "P10", tekst: "x", rechts: "" }];
    for (let hoogte = 5; hoogte < 16; hoogte++) {
      const p = verdeelLijst(regels, 700, hoogte);
      for (const blad of p) {
        expect(blad.at(-1)!.regel.soort).toBe("deel");
        expect(blad[0]!.regel).toEqual(regels[0]);
        expect(blad.reduce((n, g) => n + g.hoogte, 0)).toBeLessThanOrEqual(hoogte);
      }
      expect(p.flat().filter((g) => g.regel.soort === "deel").length).toBe(10);
    }
  });
});
