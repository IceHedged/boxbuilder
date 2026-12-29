// H27.31, LO1–LO3, RP5 (V596 en verder; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de beeldproef en de PDF van
// de basis ladetoren. De doos van de foto (5 lades met knoppen per romp en een lade onderin het middendeel) liep vast bij
// de export. Zwaar (enkele minuten): draait met `npm run test:zwaar:boxbuilder`.
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { bc2b } from "../../../src/boxbuilder/kern/instructie/controle";
import { BEELDPROEF, splitsBekend } from "../../../src/boxbuilder/kern/instructie/proef";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../../../src/boxbuilder/pdf/handleiding";
import { composities, proef } from "../../helpers/composities";
import { LADETORENS, ladetoren, reeks } from "../../helpers/ladetorens";
import { getBBoxLibron } from "../../helpers/dom";

beforeAll(() => {
  const { window } = new JSDOM("<!doctype html><html><body></body></html>");
  const g = globalThis as Record<string, unknown>;
  for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
    if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
  }
  const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
  proto.getBBox ??= getBBoxLibron;
});

const ALLE = Object.entries(LADETORENS);

describe("LO1–LO3: de handleiding van de ladetoren", () => {
  it.each(ALLE)("%s: geen tellende melding", (naam, maak) => {
    const o = maak();
    const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
    const r = berekenTemplate(o);
    const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o);
    expect(fouten).toEqual([]);
    expect(Object.entries(f).filter(([c, l]) => !BEELDPROEF.includes(c) && l.length > 0)).toEqual([]);
  }, 180_000);
  it.each(ALLE)("%s: de export loopt niet vast; geen id, sleutel of tilde op een pagina (nl en en)", (naam, maak) => {
    const o = maak();
    for (const taal of ["nl", "en"] as const) {
      const alles = maakHandleidingVan(o, berekenTemplate(o), taal).paginas.map((p) => p.svg).join("\n");
      expect(alles.match(/>[^<]*~[^<]*</g) ?? [], naam).toEqual([]);
      expect(alles.match(/>(?:deel|onderdeel|samen|stap|lid|beeld|nodig|hulp|vlak|box|hkop|huitleg)\.[A-Za-z0-9.]+</g) ?? [], naam).toEqual([]);
    }
  }, 240_000);
  // V623, V614, KH5a: de gedraaide wand van de open romp stond voor de lade onderin (58 %); zij is nu laag afgesneden
  it("de kaart op groot formaat: in elk beeld van een samenvoeging is het doel ten minste 60 % te zien", () => {
    const o = composities().find((c) => c.id === "modulair-ladetoren@groot")!.maak();
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const stappen = model.stappen.filter((s) => s.id === "samen.middenladePassen");
    expect(stappen).toHaveLength(1);
    expect(bc2b({ ...model, stappen })).toEqual([]);
    expect(stappen[0]!.beelden[1]!.delen.filter((d) => d.doorsnede).map((d) => d.blok.id)).toContain("rompRechts~C1");
  }, 60_000);
  // LO1, LT5, BV3, V623: de maten staan op de pagina zelf (de uitleg van een stap staat alleen in de app)
  it("op de pagina: het front 1 achter de voorrand, de lengte van het lusje, hoe ver het buiten blijft en zijn lijmeinden (nl en en)", () => {
    const o = ladetoren(reeks(5, 26), reeks(5, 26));
    const r = berekenTemplate(o);
    const tekst = (taal: "nl" | "en") =>
      maakHandleidingVan(o, r, taal).paginas.map((p) => [...p.svg.matchAll(/<text[^>]*>(.*?)<\/text>/gs)].map((m) => m[1]!.replace(/<[^>]*>/g, " ")).join(" ").replace(/\s+/g, " "));
    const nl = tekst("nl");
    const passen = nl.filter((t) => /Lade \d passen/.test(t));
    expect(passen.length).toBeGreaterThan(0);
    for (const t of passen) expect(t).toMatch(/niveau [\d en–tm]+: 1 mm achter de voorrand\./); // V900 (O-097-50): ten hoogste 15 woorden
    const lusje = nl.filter((t) => /Lade \d: lusje/.test(t));
    expect(lusje).toHaveLength(2);
    expect(lusje[0]).toContain(", 11 onder." /* V964 */);
    expect(lusje[0]).toContain("Steek het lusje (44,5 mm) dubbel door de snede: ± 10 mm blijft buiten.");
    expect(lusje[0]).toContain("Lijm het lusje binnen vast: 11 mm boven en 9 mm onder de snede.");
    expect(lusje[1]).toContain("(49 mm)");
    const en = tekst("en").join("\n");
    expect(en).toContain(": 1 mm behind the edge.");
    expect(en).toContain("(44.5 mm)");
  }, 240_000);
});
