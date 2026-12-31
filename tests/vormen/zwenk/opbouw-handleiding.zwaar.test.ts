// 27.35 HB1–HB5, BO14–BO18 (0.9.12, fase D): de beeldproef en de PDF van doos 6 (een middenbak, twee zwenkbakken,
// boren): geen tellende melding van de beeldcontroles, en de export in beide talen zonder id, sleutel of open plaats.
// Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../../../src/boxbuilder/kern/instructie/proef";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../../../src/boxbuilder/pdf/handleiding";
import { doos6 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { proef } from "../../helpers/composities";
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

describe("doos 6: de hele handleiding", () => {
  const o = doos6();
  const r = berekenTemplate(o);
  it("geen tellende melding van de beeldcontroles", () => {
    const f = proef({ id: "doos6", kaart: "doos6", variant: "standaard" as never, maak: () => o });
    const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o);
    expect(fouten).toEqual([]);
    expect(Object.entries(f).filter(([c, l]) => !BEELDPROEF.includes(c) && l.length > 0)).toEqual([]);
  }, 180_000);
  it("de export loopt niet vast; geen id, sleutel, tilde of open plaats op een pagina (nl en en); de nieuwe zinnen staan erin", () => {
    for (const taal of ["nl", "en"] as const) {
      const alles = maakHandleidingVan(o, r, taal).paginas.map((p) => p.svg).join("\n");
      expect(alles.match(/>[^<]*~[^<]*</g) ?? [], taal).toEqual([]);
      expect(alles.match(/>(?:deel|onderdeel|samen|stap|lid|beeld|nodig|hulp|hulpmiddel|rolkort|vlak|box|hkop|huitleg)\.[A-Za-z0-9.]+</g) ?? [], taal).toEqual([]);
      expect(alles.match(/>[^<]*\{[a-z]+\}[^<]*</g) ?? [], taal).toEqual([]);
      for (const tekst of taal === "nl" ? ["Gaten boren", "Splitpen 3 mm, been 12 mm, 16 stuks", "Boor 3 mm", "Priem of schroefpons", "Middenbak op de rand lijmen", "8 splitpennen 3 mm, been 12 mm"] : ["Drill the holes", "Split pin 3 mm, leg 12 mm, 16 pieces", "Awl or screw punch", "Centre tray: glue onto the rim"]) expect(alles, `${taal}: ${tekst}`).toContain(`>${tekst}<`);
    }
  }, 240_000);
});
