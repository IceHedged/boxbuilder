// H16.6 (plan 0.5, Y2): vast palet en één penseel in alle templates (PS1–PS7).
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GUM, palet, penseelVoorToets, voegPapierToe, penseelOpVlak } from "../src/boxbuilder/kern/bekleding/palet";
import { alleVlakken, laagVoor } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { TEMPLATES, type Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const PALET_NL = ["Sierpapier 1", "Sierpapier 2", "Sierpapier 3", "Binnenpapier", "Linnen"];

describe("PS1, PS3: vast palet in elk ontwerp", () => {
  it.each(TEMPLATES)("%s: Sierpapier 1–3, Binnenpapier, Linnen", (id) => {
    const o = nieuwOntwerpVan(id, "nl");
    expect(palet(o).slice(0, 5).map((p) => p.naam)).toEqual(PALET_NL);
    expect(palet(o)[4]!.soort).toBe("linnen");
    // elk palet heeft vijf verschillende kleuren
    expect(new Set(palet(o).map((p) => p.kleur)).size).toBe(5);
  });

  it("Engels", () => {
    expect(palet(nieuwOntwerpVan("o1", "en")).map((p) => p.naam)).toEqual(["Decorative paper 1", "Decorative paper 2", "Decorative paper 3", "Lining paper", "Cloth"]);
  });

  it("PS1: \"Papier toevoegen\" maakt Sierpapier 4, 5 …", () => {
    let o = nieuwOntwerpVan("o1", "nl");
    o = voegPapierToe(o).ontwerp;
    o = voegPapierToe(o).ontwerp;
    expect(palet(o).slice(5).map((p) => p.naam)).toEqual(["Sierpapier 4", "Sierpapier 5"]);
    expect(new Set(palet(o).map((p) => p.kleur)).size).toBe(7);
  });

  it("H16.2: de standaardtoewijzing gebruikt Sierpapier 1, Binnenpapier en Linnen", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    const naam = (vlak: string) => o.papiersoorten!.find((p) => p.id === laagVoor(o, vlak)!.papier)!.naam;
    expect(naam("dekselbak.buiten")).toBe("Sierpapier 1");
    expect(naam("bak.binnen")).toBe("Binnenpapier");
    expect(naam("kast.buiten")).toBe("Linnen");
  });
});

describe("PS4: sneltoetsen", () => {
  it("1–5 = rollen, 0 = gum, andere toets niets", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    const p = palet(o);
    expect(penseelVoorToets(o, "1")).toBe(p[0]!.id);
    expect(penseelVoorToets(o, "2")).toBe(p[1]!.id);
    expect(penseelVoorToets(o, "5")).toBe(p[4]!.id);
    expect(penseelVoorToets(o, "0")).toBe(GUM);
    expect(penseelVoorToets(o, "7")).toBeUndefined();
  });
});

describe("PS4–PS6: penseel op een vlak", () => {
  it("rol 2 op de dekselbak; gum = niet bekleden", () => {
    let o = nieuwOntwerpVan("o3", "nl");
    const twee = palet(o)[1]!.id;
    o = penseelOpVlak(o, "dekselbak.buiten", twee);
    expect(laagVoor(o, "dekselbak.buiten")!.papier).toBe(twee);
    o = penseelOpVlak(o, "dekselbak.buiten", GUM);
    expect(laagVoor(o, "dekselbak.buiten")!.papier).toBeNull();
  });

  it("PS6: een scharnier blijft linnen", () => {
    const o = nieuwOntwerpVan("d7", "nl");
    const linnen = laagVoor(o, "scharnier")!.papier;
    const n = penseelOpVlak(o, "scharnier", palet(o)[0]!.id);
    expect(laagVoor(n, "scharnier")!.papier).toBe(linnen);
    expect(laagVoor(penseelOpVlak(o, "scharnier", GUM), "scharnier")!.papier).toBe(linnen);
  });
});

describe("PS7: bestanden van 0.4 openen met dezelfde kleuren", () => {
  const map = "tests/fixtures/0.4";
  const bestanden = readdirSync(map).filter((f) => f.endsWith(".boxbuilder"));

  it("er zijn bestanden van 0.4 voor elke template", () => {
    expect(bestanden.length).toBeGreaterThanOrEqual(45);
  });

  it.each(bestanden)("%s", (f) => {
    const tekst = readFileSync(`${map}/${f}`, "utf8");
    const oud = JSON.parse(tekst) as Ontwerp;
    const gelezen = leesOntwerp(tekst);
    expect(gelezen.ok).toBe(true);
    if (!gelezen.ok) return;
    const nieuw = gelezen.ontwerp;
    // N7 (plan 0.5, 8.6): de vlakken onderbak.* van D7 heten vanaf 0.5 doos.*
    const oudId = (vlak: string) => (oud.template === "d7" ? vlak.replace(/^doos\./, "onderbak.") : vlak);
    const kleurOud = (vlak: string) => oud.papiersoorten?.find((p) => p.id === laagVoor(oud, oudId(vlak))?.papier)?.kleur ?? null;
    const kleurNieuw = (vlak: string) => nieuw.papiersoorten?.find((p) => p.id === laagVoor(nieuw, vlak)?.papier)?.kleur ?? null;
    for (const v of alleVlakken(nieuw)) expect(kleurNieuw(v.id), v.id).toBe(kleurOud(v.id));
    // het vaste palet staat vooraan; andere soorten komen erna, in de bestaande volgorde
    const namen = palet(nieuw).map((p) => p.naam);
    const taal = nieuw.taal === "nl" ? PALET_NL : ["Decorative paper 1", "Decorative paper 2", "Decorative paper 3", "Lining paper", "Cloth"];
    expect(namen.slice(0, 5)).toEqual(taal);
    const anders = (oud.papiersoorten ?? []).filter((p) => !["Sierpapier", "Binnenpapier", "Decorative paper", "Lining paper"].includes(p.naam) && p.soort !== "linnen");
    expect(namen.slice(5)).toEqual(anders.map((p) => p.naam));
  });
});
