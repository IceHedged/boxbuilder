// H20.9 (plan 0.6.1, W5): gebruiksvriendelijke bouwvolgorde (GV1–GV9) en teksten van de stappen (TX1–TX4).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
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
        // H27.25, LI2 (0.9.3): een valse bodem en een losse wand hebben een lusje van lint (een blok "lusjeLint.…")
        const lusjeLint = x.blokken.some((id) => id.startsWith("lusjeLint."));
        if (/lusje/.test(uitleg) && x.soort !== "lade" && !lusjeLint) fouten.push(`${s.nummer} ${s.id}: "lusje" zonder lade of lusje van lint`);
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

// GV7 (plan 0.6.1): aantal stukken papier per kaart, gemeten met de code van 0.6.0 (standaardontwerp van elke kaart).
// Het aantal mag niet stijgen, behalve met de stukken van een vlak dat 0.6.0 niet had (nieuwe dekking, PZ3); het daalt
// voor de ladekast en D2 (romp binnen in één stuk, N27).
const STUKKEN_060: Record<string, number> = { kraagdoos: 8, o1: 7, "o1-pennenbak": 3, o2: 9, o3a: 7, o3: 9, o4: 15, o5: 22, "chitsu-A": 8, "chitsu-B": 14, "chitsu-C": 14, bakkentoren: 21, "bakkentoren-d5": 13, d2: 35, d3: 25, d4: 20, d6: 14, d7: 27, veelhoek: 4 };
/** Nieuwe vlakken in 0.6.1: bakkentoren dak en bodem binnen (F6c, 4 driehoeken), D6 koker.binnen (F7b, 4 vakken). */
// BB15 (plan 0.8, besluit gebruiker): D4 heeft per schaal ook een binnenstrook van linnen (+2)
// N50 (plan 0.8.1, besluit gebruiker): D7 heeft naast de buitenstrook een binnenstrook van linnen aan de klep (+1)
// 0.8.5 (H28, MG14): de Magneetdoos is een nieuwe kaart (niet in 0.6.0): 7 stukken, 2 minder dan de scharnierdoos met schot
const NIEUW: Record<string, number> = { bakkentoren: 4, d6: 4, d4: 2, d7: 1, magneetdoos: 7 };

describe("GV7: minder stukken papier", () => {
  // de vergelijking is met 0.6.0: de 19 kaarten van toen (de kaarten van 0.8.5 bestonden niet)
  const kaartNaam = (k: (typeof KAARTEN)[number]) => `${k.template}${k.preset ? `-${k.preset}` : ""}`;
  it("alle 19 kaarten van 0.6.0 staan in KAARTEN", () => {
    expect(Object.keys(STUKKEN_060).filter((n) => !KAARTEN.some((k) => kaartNaam(k) === n))).toEqual([]);
    expect(Object.keys(STUKKEN_060)).toHaveLength(19);
  });
  for (const k of KAARTEN.filter((x) => kaartNaam(x) in STUKKEN_060)) {
    const naam = kaartNaam(k);
    it(naam, () => {
      const o = nieuwOntwerpVan(k.template, "nl", k.preset);
      const n = berekenPapier(o, berekenTemplate(o)).flatMap((x) => x.keuzes).reduce((s, x) => s + x.optie.delen.length, 0);
      expect(n).toBeLessThanOrEqual((STUKKEN_060[naam] ?? 0) + (NIEUW[naam] ?? 0));
      if (naam === "o5" || naam === "d2") expect(n).toBeLessThan(STUKKEN_060[naam]!);
    });
  }
});
