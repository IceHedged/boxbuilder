// 27.35 HB1–HB5, BO14–BO18 (0.9.12, fase D): de beeldproef en de PDF van doos 6 (een middenbak, twee zwenkbakken,
// boren): geen tellende melding van de beeldcontroles, en de export in beide talen zonder id, sleutel of open plaats.
// Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../../../src/boxbuilder/kern/instructie/proef";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../../../src/boxbuilder/pdf/handleiding";
import { doos2, doos6, metMaten, uitneembaar } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { proef } from "../../helpers/composities";
import { maakBeeldmodel } from "../../helpers/eens";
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

/** De voorbeelden, een doos met alleen een vaste of alleen een losse romp (KL1, KL2), en een armstel met een eigen splitpen, breedte en lagen (AK7). */
const K = { Li: 300, Wi: 150, Hi: 60, hb: 60 };
const metArmstel = (gaten?: "boren"): Ontwerp => {
  const o = structuredClone(doos6());
  const z = o.modulair!.zwenk!;
  z.opbouw!.armstellen = { ...z.opbouw!.armstellen, a2: { soort: "ketting", lagen: 3, breedte: 20, splitpen: 4 } };
  if (!gaten) delete z.gaten;
  return o;
};
const ONTWERPEN: Record<string, () => Ontwerp> = {
  doos6,
  doos2,
  uitneembaar,
  "alleen vast, midden": () => metMaten(K, { knopen: { r1: { plaats: { op: "midden" }, koppeling: { soort: "vast" } } } }),
  "alleen vast, links": () => metMaten(K, { knopen: { r1: { plaats: { op: "links" }, koppeling: { soort: "vast" } } } }),
  "alleen vast, hele rand": () => metMaten(K, { knopen: { r1: { plaats: { op: "heleRand" }, koppeling: { soort: "vast" } } } }),
  "alleen los": () => metMaten(K, { knopen: { r1: { plaats: { op: "links" }, koppeling: { soort: "los" } } } }),
  "twee armstellen, boren": () => metArmstel("boren"),
  "twee armstellen, prikken": () => metArmstel(),
};
describe("HB1–HB9, KL1, KL2, AK7: geen tellende melding van de beeldcontroles", () => {
  for (const [naam, maak] of Object.entries(ONTWERPEN)) {
    it(naam, () => {
      const o = vulBekleding(maak());
      const r = berekenTemplate(o);
      const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
      const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o);
      expect(fouten).toEqual([]);
    }, 240_000);
  }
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

// (CW1: uit opbouw-handleiding.test.ts; het beeldmodel kost meer dan 1 s)
describe("KL1, HB9: de beelden van doos 6", () => {
  const o = doos6();
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  it("geen fout in de beelden, elke stap heeft een beeld", () => {
    expect(fouten).toEqual([]);
    for (const s of model.stappen) expect(s.beelden.length, s.id).toBeGreaterThan(0);
  });
  it("de middenbak: lijm op de rand van de lange wanden, plaatsen, aandrukken", () => {
    const beelden = model.stappen.find((x) => x.id === "samen.vastOpRand.r1")!.beelden;
    expect(beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.lijmOp", "beeld.plaats", "beeld.aandrukken"]);
    expect(beelden[0]!.lijm.map((l) => l.blok).sort()).toEqual(["B1", "B2"]);
  });
});
