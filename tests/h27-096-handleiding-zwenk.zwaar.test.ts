// H27.31, ZN1–ZN4, RP5 (V601–V604; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de beeldproef en de PDF van
// de basis zwenkniveaus: het voorbeeld van ZN1, met inhoud in de doos en in de zwenkbakken, met een andere splitpen en
// met de hoogte van de bakken aan de grenzen. Zwaar (enkele minuten): draait met `npm run test:zwaar:boxbuilder`.
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../src/boxbuilder/kern/instructie/proef";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";
import { proef } from "./helpers/composities";
import { ZWENKDOZEN, ZWENKDOZEN_STOP2 } from "./helpers/zwenkdozen";

beforeAll(() => {
  const { window } = new JSDOM("<!doctype html><html><body></body></html>");
  const g = globalThis as Record<string, unknown>;
  for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
    if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
  }
  const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
  proto.getBBox ??= function (this: { textContent: string | null }) {
    return { x: 0, y: 0, width: (this.textContent?.length ?? 0) * 1.3, height: 2.5 };
  };
});

const ALLE = Object.entries(ZWENKDOZEN);

describe("ZN1–ZN4: de handleiding van de zwenkniveaus", () => {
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
});

// V630 (stap G; de antwoorden 5b en 6a bij STOP 2): een lade in de wand aan de naad, ook met een klep in de doos waar zij
// bij het opentrekken tegen botst (een melding in de app, geen weigering), en een losse bak in de doos: de handleiding
// bouwt ze zonder tellende melding
describe("V630: de handleiding van wat de zwenkdoos toelaat en meldt", () => {
  it.each(Object.entries(ZWENKDOZEN_STOP2))("%s: geen tellende melding, en de export loopt niet vast (nl en en)", (naam, maak) => {
    const o = maak();
    const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
    const r = berekenTemplate(o);
    const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o);
    expect(fouten).toEqual([]);
    // de botsing van V630 is INV5 (de baan): zij is een melding in de app; elke andere controle is schoon
    const mag = naam.includes("een klep in het middelste vak") ? ["INV5"] : [];
    expect(Object.entries(f).filter(([c, l]) => !BEELDPROEF.includes(c) && !mag.includes(c) && l.length > 0)).toEqual([]);
    if (mag.length) expect(f.INV5!.length).toBeGreaterThan(0);
    for (const taal of ["nl", "en"] as const) {
      const alles = maakHandleidingVan(o, r, taal).paginas.map((p) => p.svg).join("\n");
      expect(alles.match(/>[^<]*~[^<]*</g) ?? [], naam).toEqual([]);
      expect(alles.match(/>(?:deel|onderdeel|samen|stap|lid|beeld|nodig|hulp|vlak|box|hkop|huitleg)\.[A-Za-z0-9.]+</g) ?? [], naam).toEqual([]);
    }
  }, 240_000);
});
