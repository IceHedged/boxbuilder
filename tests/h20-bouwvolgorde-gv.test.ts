// H20.9 (plan 0.6.1, W5): gebruiksvriendelijke bouwvolgorde (GV1–GV9) en teksten van de stappen (TX1–TX4).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/kern/bekleding/toewijzing";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../src/kern/handleiding";
import { onderdelenVan } from "../src/kern/onderdelen";
import type { Ontwerp } from "../src/kern/ontwerp";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/kern/templates";
import { vertaal, vul, type Sleutel } from "../src/i18n";

const indeling = (rijen: number, vakken: number) => ({
  vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: Array.from({ length: rijen }, () => ({ aandeel: 1, vakken: Array.from({ length: vakken }, () => ({ aandeel: 1 })) })) },
});
const met = (o: Ontwerp, segmenten: Record<string, ReturnType<typeof indeling>>): Ontwerp => vulBekleding({ ...o, segmenten: { ...(o.segmenten ?? {}), ...segmenten } });
const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

/** Alle kaarten, plus de templates met schotten en met een kraag. */
export function gevallen(): [string, Ontwerp][] {
  const uit: [string, Ontwerp][] = KAARTEN.map((k) => [`${k.template}${k.preset ? ` ${k.preset}` : ""}`, nieuwOntwerpVan(k.template, "nl", k.preset)]);
  uit.push(["o3 met schotten in romp en lade", met(nieuwOntwerpVan("o3", "nl"), { bakBoven: indeling(2, 1), lade1: indeling(2, 2) })]);
  uit.push(["o5 met schotten in de lades", met(nieuwOntwerpVan("o5", "nl"), { lade1: indeling(2, 2), lade2: indeling(2, 2), lade3: indeling(2, 2) })]);
  uit.push(["o4 met schotten", met(nieuwOntwerpVan("o4", "nl"), { bakBoven: indeling(1, 3), lade1: indeling(1, 2) })]);
  uit.push(["bakkentoren met vakken in laag 2", met(nieuwOntwerpVan("bakkentoren", "nl"), { laag2: indeling(1, 2) })]);
  const v = nieuwOntwerpVan("veelhoek", "nl");
  v.parameters.bovenkant = par(2);
  uit.push(["veelhoek met kraag", vulBekleding(v)]);
  return uit;
}

const tekst = (t: { sleutel: string; sleutels?: Record<string, string>; waarden?: Record<string, string> }) =>
  vul(vertaal("nl", t.sleutel as Sleutel), { ...Object.fromEntries(Object.entries(t.sleutels ?? {}).map(([k, s]) => [k, vertaal("nl", s as Sleutel)])), ...(t.waarden ?? {}) });

describe("GV9: volgordetest (GV1, GV2, GV4, GV5, GV8), naast BV6 en HL9", () => {
  for (const [naam, o] of gevallen()) {
    it(naam, () => {
      const r = berekenTemplate(o);
      const stappen = handleidingStappen(o, r);
      expect(gvFouten(o, r, stappen)).toEqual([]);
      expect(volgordeFouten(o, r, stappen)).toEqual([]);
      expect(dekking(o, r, stappen)).toEqual([]);
    });
  }
});

describe("TX4: geen tekst over iets dat het onderdeel niet heeft", () => {
  for (const [naam, o] of gevallen()) {
    it(naam, () => {
      const r = berekenTemplate(o);
      const { onderdelen } = onderdelenVan(r);
      const fouten: string[] = [];
      for (const s of handleidingStappen(o, r)) {
        const x = onderdelen.find((d) => d.id === s.onderdeel);
        if (!x) continue;
        const uitleg = tekst(s.uitleg).toLowerCase();
        const schotten = x.soort === "schotten" || onderdelen.some((d) => d.gastheer?.id === x.id) || (r.template === "d6" && x.id === "romp");
        if (/schot/.test(uitleg) && !schotten) fouten.push(`${s.nummer} ${s.id}: "schot" zonder schotten`);
        if (s.fase === 6 && /buitenkant/.test(uitleg)) fouten.push(`${s.nummer} ${s.id}: binnen bekleden met "buitenkant"`);
        if (x.soort === "kraag" && /schot/.test(uitleg)) fouten.push(`${s.nummer} ${s.id}: kraag met "schot"`);
        if (/lusje/.test(uitleg) && x.soort !== "lade") fouten.push(`${s.nummer} ${s.id}: "lusje" zonder lade`);
        if (s.fase === 4 && /bekleed de buitenkant/.test(uitleg)) fouten.push(`${s.nummer} ${s.id}: linnen als buitenkant`);
      }
      expect(fouten).toEqual([]);
    });
  }
});

describe("GV6: droogtijd", () => {
  it("elke bouw- en bekleedstap heeft een droogtijd; na een lange droogtijd het volgende onderdeel", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    const stappen = handleidingStappen(o, berekenTemplate(o));
    for (const s of stappen.filter((x) => x.soort === "bouw" || x.soort === "bekleed")) expect(s.drogen, s.id).toBeDefined();
    const lang = stappen.find((s) => s.samenvoeging === "rompOpK1")!;
    expect(tekst(lang.drogen!)).toMatch(/^Laat 24 uur drogen onder gewicht/);
  });
});
