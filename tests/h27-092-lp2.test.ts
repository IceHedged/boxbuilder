// Bouwplan 0.9, ronde 0.9.1 "materiaal" (versie 0.9.2), stap H: LP2 (regeldocument 27.23, V306, V309). De aftekentekening
// en de indeling tonen de looprichting van elk deel met x of y als een pijl met ≋; het snijoverzicht noemt hem in de
// kolom "Looprichting". Alleen op de kaarten van `herzien` (G22). MT50: eerst rood (`data-looprichting` bestond niet).
import { describe, expect, it } from "vitest";
import { aftekeningen, type Aftekening } from "../src/boxbuilder/kern/aftekenen";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { snijoverzicht } from "../src/boxbuilder/kern/snijoverzicht";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { handleidingDelen } from "../src/boxbuilder/pdf/handleiding";
import { opmaakAftekening, PIJL_KLEIN, PIJL_LENGTE, PIJL_TEKEN, pijlSvg } from "../src/boxbuilder/teken/aftekentekening";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { lijnRaaktKader, overlappen } from "../src/boxbuilder/teken/labels";

/** De pijlen per pagina van de tekeningen (zonder handleiding): [deel, titel, "staand|P1", …]. */
function pijlenPerPagina(o: Ontwerp): { deel: string; titel: string; pijlen: string[]; legenda: string[] }[] {
  const r = berekenTemplate(o);
  return handleidingDelen(o, r, "nl", { aftekening: true, print: false, handleiding: false }).paginas.map((p) => {
    const svg = p.maak();
    const i = svg.indexOf('data-legenda="looprichting"');
    return {
      deel: p.deel,
      titel: p.titel,
      pijlen: [...svg.matchAll(/data-looprichting="(\w+)" data-deel="([^"]+)"/g)].map((m) => `${m[1]}|${m[2]}`),
      // de legenda bovenaan: de pijl en het woord erachter
      legenda: i < 0 ? [] : [...svg.slice(i).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].slice(0, 1).map((m) => m[1]!),
    };
  });
}

const getal = (n: number) => String(n).replace(".", ",");
const opmaak = (a: Aftekening, looprichting: boolean) => opmaakAftekening(a, { getal, recht: "recht", schuin: "schuin", naamBuiten: true, ht6: { voet: "", schaal: (n) => n }, looprichting });

describe("27.23 LP2: de pijl met ≋ op de tekeningen (V306)", () => {
  it("voorbeeld LP2: de Lege basisdoos: op het vel van P1 één pijl langs de y van de uitslag (staand); op de vellen grijsbord geen pijl", () => {
    const paginas = pijlenPerPagina(voorbeeld("leeg"));
    const p1 = paginas.find((p) => p.titel.includes("P1"))!;
    expect(p1.pijlen).toEqual(["staand|P1"]);
    expect(paginas.filter((p) => p.deel === "grijsbord").flatMap((p) => p.pijlen)).toEqual([]);
    // de legenda bovenaan noemt de pijl alleen op een vel met een pijl (stap H)
    expect(p1.legenda).toEqual(["looprichting"]);
    expect(paginas.filter((p) => p.deel === "grijsbord").flatMap((p) => p.legenda)).toEqual([]);
    // het binnenpapier P2 heeft ook een looprichting (H5): één pijl
    expect(paginas.find((p) => p.titel.includes("P2"))!.pijlen).toEqual(["staand|P2"]);
  });

  it("P1 vastgezet op x: de pijl ligt (langs de x van de uitslag)", () => {
    const paginas = pijlenPerPagina({ ...voorbeeld("leeg"), looprichting: { "bak.buiten:kruis": "x" } });
    expect(paginas.find((p) => p.titel.includes("P1"))!.pijlen).toEqual(["liggend|P1"]);
  });

  it("karton A vastgezet op x: op het vel grijsbord één pijl bij A; A ligt gedraaid op A5, dus staand (SM13)", () => {
    const paginas = pijlenPerPagina({ ...voorbeeld("leeg"), looprichting: { "karton:A": "x" } });
    expect(paginas.filter((p) => p.deel === "grijsbord").flatMap((p) => p.pijlen)).toEqual(["staand|A"]);
  });

  it("karton A vastgezet op y: A ligt recht op A4: de pijl staat (y van de plaat is staand)", () => {
    const paginas = pijlenPerPagina({ ...voorbeeld("leeg"), looprichting: { "karton:A": "y" } });
    expect(paginas.filter((p) => p.deel === "grijsbord").flatMap((p) => p.pijlen)).toEqual(["staand|A"]);
  });

  it("V309: een kaart die niet in `herzien` staat, krijgt geen pijl; O1 staat er sinds 0.9.7, stap C2, in en krijgt ze wel", () => {
    const pijlen = () => pijlenPerPagina(nieuwOntwerpVan("o1", "nl")).flatMap((p) => [...p.pijlen, ...p.legenda]);
    expect(zonderHerzien("o1", pijlen)).toEqual([]);
    expect(pijlen()).toContain("looprichting");
  });

  it("V306: 12 mm, ≋ 3 mm; in het deel, raakt geen naam, geen maat en geen andere pijl (BC39)", () => {
    const o = voorbeeld("leeg");
    const r = berekenTemplate(o);
    const lijst = berekenPapier(o, r).flatMap((p) => aftekeningen(p));
    let geteld = 0;
    for (const a of lijst) {
      const m = opmaak(a, true);
      for (const p of m.pijlen) {
        geteld++;
        expect([p.kader.b, p.kader.h].sort((x, y) => x - y)).toEqual([PIJL_TEKEN, PIJL_LENGTE]);
        expect(p.liggend ? p.kader.b : p.kader.h).toBe(PIJL_LENGTE);
        expect(m.namen.some((n) => overlappen(p.kader, n.kader))).toBe(false);
        expect(m.labels.some((l) => overlappen(p.kader, l.kader))).toBe(false);
        expect(m.pijlen.filter((q) => q !== p).some((q) => overlappen(p.kader, q.kader))).toBe(false);
        // in het vel
        expect(p.kader.x).toBeGreaterThanOrEqual(m.vlak.x);
        expect(p.kader.y).toBeGreaterThanOrEqual(m.vlak.y);
        expect(p.naast).toBe(false);
      }
      // zonder de vlag: geen pijl en dezelfde maten (de opmaak van 0.9.1 blijft, G22)
      expect(opmaak(a, false).pijlen).toEqual([]);
    }
    expect(geteld).toBe(2);
  });

  it("V306: een deel kleiner dan 20 mm op papier: de pijl staat naast het label, niet over een ander deel", () => {
    const o = voorbeeld("leeg");
    const r = berekenTemplate(o);
    const a = berekenPapier(o, r).flatMap((p) => aftekeningen(p))[0]!;
    // hetzelfde vel, maar het deel 15 × 15 mm op papier (een vel van 10 × groter: de schaal wordt 10 × kleiner)
    const d = a.delen[0]!;
    const klein: Aftekening = { ...a, vel: { ...a.vel, breedte: a.vel.breedte * 10, hoogte: a.vel.hoogte * 10 } };
    const m = opmaak(klein, true);
    expect(d.breedte * m.schaal).toBeLessThan(PIJL_KLEIN);
    expect(m.pijlen).toHaveLength(1);
    expect(m.pijlen[0]!.naast).toBe(true);
    expect(m.namen.some((n) => overlappen(m.pijlen[0]!.kader, n.kader))).toBe(false);
  });

  it("stap H: geen verwijslijn van een maat door een pijl (Naaidoos, linnen: P10, P11), 1 mm lucht tot elke lijn", () => {
    const o = voorbeeld("naaidoos");
    const r = berekenTemplate(o);
    const linnen = berekenPapier(o, r).find((p) => p.papier.soort === "linnen")!;
    const m = opmaak(aftekeningen(linnen)[0]!, true);
    expect(m.pijlen.map((p) => `${p.label}${p.naast ? " naast" : ""}`)).toEqual(["P9", "P10 naast", "P11 naast"]);
    for (const p of m.pijlen) for (const l of m.labels) if (l.leider) expect(lijnRaaktKader(l.leider.van, l.leider.naar, p.kader), `${p.label} – ${l.tekst}`).toBe(false);
  });

  it("stap H: een strook op een vel van haar eigen maat (Schrijfdoos P1, 19 mm hoog op papier): de pijl naast de naam, onder het vel", () => {
    const o = voorbeeld("schrijfdoos");
    const a = berekenPapier(o, berekenTemplate(o)).flatMap((p) => aftekeningen(p)).find((x) => x.delen.some((d) => d.label === "P1"))!;
    const m = opmaak(a, true);
    const p = m.pijlen.find((x) => x.label === "P1")!;
    expect(p.naast).toBe(true);
    expect(p.kader.y).toBeGreaterThan(m.vlak.y + a.vel.hoogte * m.schaal);
  });

  it("de pijl: twee punten, ≋ als drie golfjes (geen letterteken)", () => {
    const svg = pijlSvg({ label: "P1", midden: { x: 50, y: 50 }, liggend: true, kader: { x: 44, y: 48.5, b: 12, h: 3 }, naast: false });
    expect(svg.match(/ Z" fill="#222"/g)).toHaveLength(2);
    expect(svg.match(/q0\.8 -0\.7 1\.6 0 t1\.6 0/g)).toHaveLength(3);
    expect(svg).not.toContain("≋");
  });
});

describe("27.23 LP2: de kolom Looprichting in het snijoverzicht", () => {
  const regels = (o: Ontwerp, lr?: Ontwerp["looprichting"]) => snijoverzicht(effectieveStuklijst(o, berekenTemplate(o)), lr);

  it("zonder keuze: overal \"–\" (null), zoals 0.9.1", () => {
    const o = voorbeeld("leeg");
    expect(regels(o).map((r) => r.looprichting)).toEqual([null, null, null]);
    expect(regels(o, {}).map((r) => r.looprichting)).toEqual([null, null, null]);
  });

  it("A (200 × 130) vastgezet op x: \"lengte\" (langs); op y: \"breedte\" (dwars); vrij: null", () => {
    const o = voorbeeld("leeg");
    const a = (lr: Ontwerp["looprichting"]) => regels(o, lr).find((r) => r.codes.includes("A"))!.looprichting;
    expect(a({ "karton:A": "x" })).toBe("lengte");
    expect(a({ "karton:A": "y" })).toBe("breedte");
    expect(a({ "karton:A": "vrij" })).toBe(null);
  });

  it("een deel met een looprichting is een eigen regel (niet samen met een deel van dezelfde maat zonder)", () => {
    const o = voorbeeld("leeg");
    const zonder = regels(o);
    const met = regels(o, { "karton:B": "x" });
    expect(met.length).toBe(zonder.length);
    expect(met.find((r) => r.codes.includes("B"))!.looprichting).toBe("lengte");
  });
});
