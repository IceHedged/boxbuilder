// Plan 0.9.7, hoofdstuk 7 (stap A en C3) en bouwplan 0.9, 6.6 (OZ2, G21): de "voor"-stand van elk bestand in
// tests/fixtures/ van de templates O1, O2, O5 en de Bakkentoren, en van hun kaarten. Vastgelegd op de code van 0.9.6
// (main, d054ee8b), vóór elke wijziging van ronde 0.9.6 (versie 0.9.7): tests/fixtures/0.9.7/uitvoer-096.json.
// OZ2: een bestand van zo'n template opent met dezelfde stuklijst en dezelfde maten, ook na het omzetten.
// Stap C3 (OZ1–OZ3, EK4; V643–V652): het openen en het menu zetten een ontwerp van O1, O2 en de Bakkentoren om (zetOm). De
// omgezette stand is dan wat hier wordt vergeleken; de oude template (EK4: die houdt een bestand in de vrije modus) ook.
// Daarna de 35 gevallen van de proef en de 52 van de nakijker (docs/0.9.7/stap-b/proef-omzetten.md, bijlage B en C).
// Opnieuw schrijven mag alleen met een besluit bij een stop (een punt van groep M): UITVOER097=schrijf.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { INVARIANTEN, INV_CODES } from "../src/boxbuilder/kern/invarianten";
import { houdtOudeTemplate, zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, kaartNaam, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { referentieLicht } from "../scripts/referenties";
import { omgezetteKaarten, OMGEZETTE_TEMPLATES, schaal } from "./helpers/composities";
import { extraGevallen, lastigeGevallen, metHs, metPar, metVak } from "./helpers/omzetten";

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
function gevallen(): { naam: string; o: Ontwerp; oud: Ontwerp }[] {
  const uit: { naam: string; o: Ontwerp; oud: Ontwerp }[] = [];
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
    // EK4 (V647): in de vrije modus houdt hetzelfde bestand de oude template; daarna weer de eigen modus
    const vrij = leesOntwerp(JSON.stringify({ ...(JSON.parse(tekst) as object), modus: "vrij" }));
    if (!r.ok || !vrij.ok) throw new Error(`${pad} opent niet`);
    uit.push({ naam: pad, o: r.ontwerp, oud: { ...vrij.ontwerp, modus: r.ontwerp.modus } });
  }
  const kaart = (t: "o1" | "o2" | "o5" | "bakkentoren", preset?: string) => {
    const oud = nieuwOntwerpVan(t, "nl", preset);
    return { naam: `kaart:${t}${preset ? `:${preset}` : ""}`, o: zetOm(oud), oud };
  };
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
    writeFileSync(UIT, JSON.stringify(Object.fromEntries(lijst.map((g) => [g.naam, uitvoer(g.oud)])), null, 1) + "\n");
  }
  const voor = existsSync(UIT) ? (JSON.parse(readFileSync(UIT, "utf8")) as Record<string, ReturnType<typeof uitvoer>>) : {};

  it("13 bestanden (O1 2, O2 5, O5 2, Bakkentoren 4) en 6 kaarten; elk heeft een voor-stand, geen te veel", () => {
    expect(lijst.filter((g) => !g.naam.startsWith("kaart:"))).toHaveLength(13);
    expect(Object.keys(voor).sort()).toEqual(lijst.map((g) => g.naam).sort());
  });

  // O-096-50 (stap C1; antwoord 1a; V662, V679): het enige verschil met 0.9.6 dat akkoord is voor deze bestanden: het binnenvel
  // van een lage lade met een lusje (O5) is 11 langer aan één kant. De voor-stand (0.9.6) blijft staan; de test telt de 11 erbij
  // op precies die vellen en eist dat al het andere gelijk is
  // V1000 (0.9.7, stap H; STOP 3, vraag 11; O-097-85): de mal voor de legplanken van O5 staat er twee keer (3 lades), uit een extra stuk karton
  type Deel = { laag: string; naam: string; h: number };
  const metAkkoord = (lijst: ReturnType<typeof uitvoer>["stuklijst"], template: string): typeof lijst =>
    template !== "o5" ? lijst : ({ ...lijst, hulpmiddelen: (lijst.hulpmiddelen as unknown as { code: string }[]).map((h) => (h.code === "mal" ? { ...h, aantal: 2, extra: true } : h)), papier: (lijst.papier as unknown as { delen: Deel[] }[]).map((x) => ({ ...x, delen: x.delen.map((d) => (d.laag === "lade.binnen" ? { ...d, h: d.h + 11 } : d)) })) } as unknown as typeof lijst);
  for (const g of lijst) {
    it(`${g.naam}: buitenmaat, afgeleide maten en stuklijst (karton, papier, linnen, band, hulpmiddelen, sluiting) gelijk aan 0.9.6`, () => {
      const nu = uitvoer(g.o);
      const was = voor[g.naam]!;
      expect(nu.buitenmaat).toEqual(was.buitenmaat);
      expect(nu.afgeleid).toEqual(was.afgeleid);
      expect(nu.stuklijst).toEqual(metAkkoord(was.stuklijst, g.o.template));
      // (het karton, het linnen, het band en de sluiting: zonder uitzondering gelijk; de hulpmiddelen op de mal van O5 na, V1000)
      for (const k of ["karton", "vrij", "linnen", "scharnieren", "band", "hulpmiddelen", "sluiting"] as const) expect(nu.stuklijst[k], k).toEqual((k === "hulpmiddelen" ? metAkkoord(was.stuklijst, g.o.template) : was.stuklijst)[k]);
    });
  }
  // EK4: ook de oude template (een bestand in de vrije modus) houdt haar maten en stuklijst
  for (const g of lijst.filter((x) => x.o !== x.oud && x.oud.template !== "o5")) {
    it(`${g.naam}: de oude template (${g.oud.template}) geeft hetzelfde als 0.9.6, en de omgezette is modulair`, () => {
      expect(OMGEZETTE_TEMPLATES).toContain(g.oud.template);
      expect(g.o.template).toBe("modulair");
      const { meldingen: _m, ...oud } = uitvoer(g.oud);
      void _m;
      const { meldingen: _n, ...was } = voor[g.naam]!;
      void _n;
      expect(oud).toEqual(was);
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

/** Sleutels gesorteerd, zonder undefined: de vergelijking hangt niet af van de volgorde van de velden. */
function vast(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(vast);
  if (x !== null && typeof x === "object") return Object.fromEntries(Object.entries(x).filter(([, w]) => w !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, w]) => [k, vast(w)]));
  return x;
}
const js = (x: unknown) => JSON.stringify(vast(x));

/** Alles wat OZ3 en V651 gelijk noemen, in volle lengte: ook de blokken, de vlakken en de plaats van elk deel op het vel. */
function volledig(o: Ontwerp) {
  const r = berekenTemplate(o);
  const { meldingen: _m, ...stuklijst } = effectieveStuklijst(o, r);
  void _m;
  return {
    buitenmaat: r.buitenmaat,
    afgeleid: r.afgeleid,
    blokken: r.blokken,
    bekleding: r.bekleding.map((v) => v.id),
    stuklijst,
    papier: berekenPapier(o, r).map((p) => ({ ...p, meldingen: null })),
    overig: [r.linnen, r.linnenScharnieren, r.band, r.hulpmiddelen, r.sluiting],
    invarianten: INV_CODES.map((c) => INVARIANTEN[c](r).length),
  };
}
/** De codes van de meldingen, geteld. */
const codes = (o: Ontwerp) => {
  const t: Record<string, number> = {};
  for (const m of berekenTemplate(o).meldingen) t[m.code] = (t[m.code] ?? 0) + 1;
  return t;
};

describe("OZ2, OZ3 (stap C3): zetOm houdt de maten, de stuklijst en het papier gelijk (bijlage B en C van de proef)", () => {
  const alle = [...extraGevallen(), ...lastigeGevallen()];
  it("35 eigen gevallen en 52 lastige gevallen; drie houden de oude template (EK4)", () => {
    expect([extraGevallen().length, lastigeGevallen().length]).toEqual([35, 52]);
    expect(alle.filter((g) => g.houdt).map((g) => g.naam.split(" ")[0])).toEqual(["N39", "N40", "N41"]);
  });
  for (const g of alle.filter((x) => !x.houdt && !x.naam.startsWith("N51"))) {
    it(`${g.naam}: gelijk vóór en na, met papier, vellen, blokken en invarianten; heen en terug door het bestand`, () => {
      const invoer = JSON.stringify(g.o);
      const om = zetOm(g.o);
      expect(JSON.stringify(g.o), "zuiver").toBe(invoer);
      expect(om.template).toBe("modulair");
      expect(om.naam).toBe(g.o.naam);
      const [a, b] = [volledig(g.o), volledig(om)];
      expect(b.buitenmaat).toEqual(a.buitenmaat);
      expect(b.afgeleid).toEqual(a.afgeleid);
      for (const k of Object.keys(a) as (keyof typeof a)[]) expect(js(b[k]) === js(a[k]), k).toBe(true);
      // OZ3, G16: een melding komt er hooguit bij: het kader van de modulaire doos naast `vak-te-klein`, even vaak
      const [ca, cb] = [codes(g.o), codes(om)];
      const kader = ca["vak-te-klein"] ? { [g.o.template === "bakkentoren" ? "toren-kader-breedte" : "kader-vak"]: ca["vak-te-klein"] } : {};
      expect(cb).toEqual({ ...ca, ...kader });
      // G21: bewaren en openen geeft het omgezette ontwerp, zonder waarschuwing; het oude bestand openen ook
      const terug = leesOntwerp(schrijfOntwerp(om));
      expect(terug.ok && js(terug.ontwerp)).toBe(js(om));
      expect(terug.ok && terug.waarschuwingen).toBeUndefined();
      const oud = leesOntwerp(schrijfOntwerp(g.o));
      expect(oud.ok && js(oud.ontwerp)).toBe(js(om));
    });
  }
  it("N51: een toren zonder de parameter n rekent na het omzetten met de standaard van 5 bakken", () => {
    const { o } = lastigeGevallen().find((g) => g.naam.startsWith("N51"))!;
    expect(berekenTemplate(zetOm(o)).buitenmaat).toEqual(berekenTemplate(nieuwOntwerpVan("bakkentoren", "nl")).buitenmaat);
  });
  for (const g of alle.filter((x) => x.houdt)) {
    it(`EK4 (V647), ${g.naam}: hetzelfde object terug, ook na bewaren en openen`, () => {
      expect(houdtOudeTemplate(g.o)).toBe(true);
      expect(zetOm(g.o)).toBe(g.o);
      const terug = leesOntwerp(schrijfOntwerp(g.o));
      expect(terug.ok && terug.ontwerp.template).toBe(g.o.template);
      expect(terug.ok && js(terug.ontwerp)).toBe(js(g.o));
    });
  }
  it("EK4: de voorwaarde geldt bij elk openen: is de vrije modus verlaten zonder eigen onderdelen, dan wordt het bestand omgezet", () => {
    const o: Ontwerp = { ...nieuwOntwerpVan("o1", "nl"), modus: "vrij", wijzigingslog: [], onderdelen: {} };
    expect(zetOm(o)).toBe(o);
    const na = leesOntwerp(schrijfOntwerp({ ...o, modus: "parametrisch" }));
    expect(na.ok && na.ontwerp.template).toBe("modulair");
  });
  it("een andere template en een omgezet ontwerp: hetzelfde object terug", () => {
    for (const k of KAARTEN.filter((x) => !OMGEZETTE_TEMPLATES.includes(x.template))) {
      const o = nieuwOntwerpVan(k.template, "nl", k.preset);
      expect(zetOm(o), k.template).toBe(o);
    }
    const m = zetOm(nieuwOntwerpVan("o1", "nl"));
    expect(zetOm(m)).toBe(m);
  });
  it("wat verhuist (V645): de vakindeling, de standaard van de template en het deksel van O1", () => {
    const o1 = nieuwOntwerpVan("o1", "nl");
    const { segmenten: _s, ...kaal } = o1;
    void _s;
    expect(zetOm(kaal).modulair).toEqual({ basis: "bak", ruimte: { vakindeling: gelijkeIndeling("lengte", [3, 3]), inhoud: {} } });
    const met = zetOm(metHs(metPar(o1, { deksel: 1 }), "bak", 20));
    expect(met.modulair!.deksel).toBe(true);
    expect("deksel" in met.parameters).toBe(false);
    expect(met.segmenten).toEqual({ bak: { schotHoogte: { waarde: 20, bron: "gebruiker", status: "vastgezet" } } });
    const t = zetOm(metVak(metVak(nieuwOntwerpVan("bakkentoren", "nl"), "laag1", gelijkeIndeling("lengte", [2])), "laag3", gelijkeIndeling("breedte", [2, 2])));
    expect(t.modulair).toEqual({ basis: "toren", ruimte: { vakindeling: gelijkeIndeling("lengte", [2]), inhoud: {} }, rompen: { laag3: { ruimte: { vakindeling: gelijkeIndeling("breedte", [2, 2]), inhoud: {} } } } });
    expect(t.segmenten).toBeUndefined();
  });
  it("antwoord 5b (V645): de vakindeling van laag 7 in een toren met n = 5 vervalt; haar schothoogte blijft staan", () => {
    const vak = gelijkeIndeling("lengte", [2]);
    const o = metHs(metVak(metVak(nieuwOntwerpVan("bakkentoren", "nl"), "laag7", vak), "laag13", vak), "laag7", 12);
    const om = zetOm(o);
    expect(om.modulair).toEqual({ basis: "toren", ruimte: expect.anything() });
    expect(JSON.stringify(om)).not.toContain('"laag13"');
    expect(om.segmenten).toEqual({ laag7: { schotHoogte: { waarde: 12, bron: "gebruiker", status: "vastgezet" } } });
    expect(js(volledig(om).stuklijst)).toBe(js(volledig(o).stuklijst));
  });
  it("antwoord 6b (V649, V650): geen veld `kaart`, geen melding; het ontwerp heet Modulaire doos en houdt zijn eigen naam", () => {
    for (const k of KAARTEN.filter((x) => OMGEZETTE_TEMPLATES.includes(x.template))) {
      const tekst = schrijfOntwerp({ ...nieuwOntwerpVan(k.template, "nl", k.preset), naam: "Voor oma" });
      const r = leesOntwerp(tekst);
      expect(r.ok && r.waarschuwingen).toBeUndefined();
      if (!r.ok) continue;
      expect("kaart" in r.ontwerp).toBe(false);
      expect(r.ontwerp.naam).toBe("Voor oma");
      expect(kaartNaam(r.ontwerp)).toBe("template.modulair");
      expect(r.ontwerp.schema).toBe(2);
    }
  });
  it("de vijf kaarten in drie maten: de maat en dan omzetten geeft hetzelfde als de oude kaart in die maat, en als omzetten en dan de maat", () => {
    const lijst = omgezetteKaarten();
    expect(lijst).toHaveLength(15);
    for (const c of lijst) {
      const k = KAARTEN.find((x) => `omgezet-${x.template}${x.preset ? `-${x.preset}` : ""}` === c.kaart)!;
      const factor = { klein: 0.8, standaard: 1, groot: 1.3 }[c.variant];
      const oud = schaal(nieuwOntwerpVan(k.template, "nl", k.preset), factor);
      const a = volledig(oud);
      // (de hulp `schaal` neemt bij de basis toren ook de vaste bakhoogte hb mee, bij de Bakkentoren niet: D5 alleen omgekeerd)
      const paren = [volledig(zetOm(oud)), ...(k.preset === "d5" && factor !== 1 ? [] : [volledig(c.maak())])];
      for (const b of paren) for (const w of Object.keys(a) as (keyof typeof a)[]) expect(js(b[w]) === js(a[w]), `${c.id}: ${w}`).toBe(true);
    }
  });
});
