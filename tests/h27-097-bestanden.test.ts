// Plan 0.9.7, hoofdstuk 7 (stap A en C3) en bouwplan 0.9, 6.6 (OZ2, G21): de "voor"-stand van elk bestand in
// tests/fixtures/ van de templates O1, O2, O5 en de Bakkentoren, en van hun kaarten. Vastgelegd op de code van 0.9.6
// (main, d054ee8b), vóór elke wijziging van ronde 0.9.6 (versie 0.9.7): tests/fixtures/0.9.7/uitvoer-096.json.
// OZ2: een bestand van zo'n template opent met dezelfde stuklijst en dezelfde maten, ook na het omzetten.
// Opnieuw schrijven mag alleen met een besluit bij een stop (een punt van groep M): UITVOER097=schrijf.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { referentieLicht } from "../scripts/referenties";

const UIT = "tests/fixtures/0.9.7/uitvoer-096.json";
const TEMPLATES = ["o1", "o2", "o5", "bakkentoren"];

function bestanden(map: string): string[] {
  return readdirSync(map)
    .sort()
    .flatMap((n) => {
      const p = join(map, n).replaceAll("\\", "/");
      return statSync(p).isDirectory() ? bestanden(p) : p.endsWith(".boxbuilder") ? [p] : [];
    });
}

/** De invoer van de test: elk bestand van de vier templates, en de zes kaarten met hun standaardmaten. */
function gevallen(): { naam: string; o: Ontwerp }[] {
  const uit: { naam: string; o: Ontwerp }[] = [];
  for (const pad of bestanden("tests/fixtures")) {
    const tekst = readFileSync(pad, "utf8");
    let template: unknown;
    try {
      template = (JSON.parse(tekst) as { template?: unknown }).template;
    } catch {
      continue;
    }
    if (typeof template !== "string" || !TEMPLATES.includes(template)) continue;
    const r = leesOntwerp(tekst);
    if (!r.ok) throw new Error(`${pad} opent niet`);
    uit.push({ naam: pad, o: r.ontwerp });
  }
  const kaart = (t: "o1" | "o2" | "o5" | "bakkentoren", preset?: string) => ({ naam: `kaart:${t}${preset ? `:${preset}` : ""}`, o: nieuwOntwerpVan(t, "nl", preset) });
  uit.push(kaart("o1"), kaart("o1", "pennenbak"), kaart("o2"), kaart("o5"), kaart("bakkentoren"), kaart("bakkentoren", "d5"));
  return uit;
}

/** OZ2: wat gelijk moet blijven. De meldingen staan erbij ter informatie (zij horen niet bij OZ2). */
function uitvoer(o: Ontwerp) {
  const r = referentieLicht(o);
  return { template: o.template, buitenmaat: r.buitenmaat, afgeleid: r.afgeleid, stuklijst: r.stuklijst, meldingen: r.meldingen };
}

describe("OZ2 (plan 0.9.7, stap A): de stuklijst en de maten van elk bestand van O1, O2, O5 en de Bakkentoren", () => {
  const lijst = gevallen();
  if (process.env.UITVOER097 === "schrijf") {
    mkdirSync("tests/fixtures/0.9.7", { recursive: true });
    writeFileSync(UIT, JSON.stringify(Object.fromEntries(lijst.map((g) => [g.naam, uitvoer(g.o)])), null, 1) + "\n");
  }
  const voor = existsSync(UIT) ? (JSON.parse(readFileSync(UIT, "utf8")) as Record<string, ReturnType<typeof uitvoer>>) : {};

  it("13 bestanden (O1 2, O2 5, O5 2, Bakkentoren 4) en 6 kaarten; elk heeft een voor-stand, geen te veel", () => {
    expect(lijst.filter((g) => !g.naam.startsWith("kaart:"))).toHaveLength(13);
    expect(Object.keys(voor).sort()).toEqual(lijst.map((g) => g.naam).sort());
  });

  // O-096-50 (stap C1; antwoord 1a; V662, V679): het enige verschil met 0.9.6 dat akkoord is voor deze bestanden: het binnenvel
  // van een lage lade met een lusje (O5) is 11 langer aan één kant. De voor-stand (0.9.6) blijft staan; de test telt de 11 erbij
  // op precies die vellen en eist dat al het andere gelijk is
  type Deel = { laag: string; naam: string; h: number };
  const metAkkoord = (lijst: ReturnType<typeof uitvoer>["stuklijst"], template: string): typeof lijst =>
    template !== "o5" ? lijst : ({ ...lijst, papier: (lijst.papier as unknown as { delen: Deel[] }[]).map((x) => ({ ...x, delen: x.delen.map((d) => (d.laag === "lade.binnen" ? { ...d, h: d.h + 11 } : d)) })) } as unknown as typeof lijst);
  for (const g of lijst) {
    it(`${g.naam}: buitenmaat, afgeleide maten en stuklijst (karton, papier, linnen, band, hulpmiddelen, sluiting) gelijk aan 0.9.6`, () => {
      const nu = uitvoer(g.o);
      const was = voor[g.naam]!;
      expect(nu.buitenmaat).toEqual(was.buitenmaat);
      expect(nu.afgeleid).toEqual(was.afgeleid);
      expect(nu.stuklijst).toEqual(metAkkoord(was.stuklijst, g.o.template));
      // (het karton, het linnen, het band, de hulpmiddelen en de sluiting: zonder uitzondering gelijk)
      for (const k of ["karton", "vrij", "linnen", "scharnieren", "band", "hulpmiddelen", "sluiting"] as const) expect(nu.stuklijst[k], k).toEqual(was.stuklijst[k]);
    });
  }
  it("O-096-50 (V662): in de drie gevallen van O5 verandert alleen de hoogte van de drie binnenvellen van de lades, elk met 11", () => {
    const o5 = lijst.filter((g) => g.o.template === "o5");
    expect(o5).toHaveLength(3);
    for (const g of o5) {
      const delen = (x: ReturnType<typeof uitvoer>["stuklijst"]) => (x.papier as unknown as { delen: Deel[] }[]).flatMap((p) => p.delen.filter((d) => d.laag === "lade.binnen").map((d) => d.h));
      const [nu, was] = [delen(uitvoer(g.o).stuklijst), delen(voor[g.naam]!.stuklijst)];
      expect(nu, g.naam).toHaveLength(3);
      expect(nu.map((h, i) => h - was[i]!), g.naam).toEqual([11, 11, 11]);
    }
  });
});
