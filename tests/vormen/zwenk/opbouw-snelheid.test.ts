// 27.35 AK1, AK3, ZO1 (0.9.12, fase F, nakijkpunt 47): een cijfer typen bij een grote opbouw. Het scherm probeert per cijfer een rij ontwerpen
// die alleen in iets anders verschillen (voetjes, papier), en zoekt bij een te korte doos steeds dezelfde kleinste lengte: dat
// rekent de app één keer. Wat onthouden is, mag nooit een oud antwoord geven.
import { describe, expect, it } from "vitest";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { kleinsteBak, kleinsteDoos, zwenkStellen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { metMaat } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { doos4, doos5 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { metOpbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { rompMaten, zoekdoos } from "../../../src/boxbuilder/vormen/zwenk/zones";

const met = (o: Ontwerp, naam: "Li" | "Wi", waarde: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, [naam]: { ...o.parameters[naam]!, waarde } } });

describe("nakijkpunt 47: dezelfde maten rekent de app één keer", () => {
  it("een ander object met dezelfde maten, ook met andere voetjes, deelt de uitkomst; een andere maat niet", () => {
    const o = doos5();
    const voetjes = { ...structuredClone(o), modulair: { ...structuredClone(o.modulair!), voetjes: { soort: "gekocht" as const } } };
    expect(rompMaten(voetjes)).toBe(rompMaten(o));
    expect(zwenkStellen(voetjes)).toBe(zwenkStellen(o));
    expect(rompMaten(met(o, "Li", 361))).not.toBe(rompMaten(o));
  });
  it("AK1: de volgende lengte zoekt niet opnieuw: de gerekende lengten blijven staan", () => {
    const o = doos5();
    expect(kleinsteDoos(met(o, "Li", 3))).toBe(kleinsteDoos(o));
    expect(zoekdoos(met(o, "Li", 36)).op(300)).toBe(zoekdoos(o).op(300));
    expect(zoekdoos(met(o, "Wi", 170)).op(300)).not.toBe(zoekdoos(o).op(300));
  });
  it("een wijziging in het ontwerp zelf geeft geen oud antwoord, ook niet voor een ander ontwerp met de oude maten", () => {
    const o = doos4();
    const was = structuredClone(rompMaten(o).rompen.map((r) => [r.naam, r.Li, r.Hi, r.knoop?.maten]));
    kleinsteDoos(o);
    o.modulair!.zwenk!.hb = 50;
    o.modulair!.zwenk!.opbouw!.knopen.r1!.maten = { Li: 80 };
    expect(rompMaten(o).rompen.find((r) => r.naam === "r1")!.Li).toBe(80);
    expect(rompMaten(doos4()).rompen.map((r) => [r.naam, r.Li, r.Hi, r.knoop?.maten])).toEqual(was);
    // de kleinste bak met een vastgezette lengte volgt haar lengte en haar armen
    const vast = (Li: number, breedte: number) => {
      const x = metOpbouw(doos4(), metMaat(doos4(), "zwenkLinks", "Li", Li));
      for (const a of Object.values(x.modulair!.zwenk!.opbouw!.armstellen!)) a.breedte = breedte;
      return kleinsteBak(x, zwenkStellen(x).find((s) => s.romp === "zwenkLinks")!);
    };
    expect(vast(100, 25)).toBeGreaterThan(vast(100, 12)!);
  });
});
