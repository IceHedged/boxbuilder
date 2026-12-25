// H27.31, TO2, LO2, RP5 met 27.32 V633 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G; O-096-61, W16): de beeldproef en
// de PDF van een ontwerp met een klep onder de rand die naar een wand scharniert. De beelden tekenden de klep tot 100°,
// dus in de wand (toren 3 × BC3, ladetoren 6 × BC3). Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../src/boxbuilder/kern/instructie/proef";
import { legeRuimte } from "../src/boxbuilder/kern/modulair/boom";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";
import { proef } from "./helpers/composities";
import { matrix096Klep } from "./helpers/matrix-096";
import { type K, type Stap, dek, doe, vak } from "./helpers/zwenk-inhoud";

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

const N = (pad: string): Stap => [{ soort: "niveau" }, pad];
const BAK = (pad: string): Stap => [{ soort: "bak" }, pad];
const TOREN = voorbeeldRomp("torenDeksel");
const LT = (() => {
  const o = voorbeeldRomp("ladetoren");
  const { rompen: _r, ...m } = o.modulair!;
  void _r;
  return { ...o, modulair: { ...m, ruimte: legeRuimte() } } as Ontwerp;
})();
// (met het papier op elk vlak, zoals de app het ontwerp maakt)
const eigen = (o: Ontwerp, voor: string, kant: K) => vulBekleding(doe(o, [N(`${voor}0.0.0`), vak(`${voor}0.0.0`), dek("klep", `${voor}0.0.0/0.0.0`, kant)]));
const bestand = (naam: string): Ontwerp => {
  const l = leesOntwerp(readFileSync(`tests/fixtures/0.9.6/${naam}.boxbuilder`, "utf8"));
  if (!l.ok) throw new Error(`${naam} opent niet`);
  return l.ontwerp;
};
/** De tellende meldingen van de beeldproef en alles daarbuiten (de invarianten, de export). */
const tellend = (naam: string, o: Ontwerp) => {
  const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
  const r = berekenTemplate(o);
  const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o);
  return [...fouten.map((x) => `${x.code}: ${x.tekst}`), ...Object.entries(f).filter(([c, l]) => !BEELDPROEF.includes(c) && l.length > 0).map(([c, l]) => `${c}: ${l.join("; ")}`)];
};

// (de ladetoren met het scharnier voor of achter staat hier niet: haar scharniersteun van 41 breed staat in de handleiding
// op haar rand, BC31, zoals in elke gewone doos met zo'n smalle klep: O-096-70)
const ONTWERPEN: [string, () => Ontwerp][] = [
  ["het bestand meldingen-toren-klep-wand", () => bestand("meldingen-toren-klep-wand")],
  ["het bestand meldingen-ladetoren-klep-wand", () => bestand("meldingen-ladetoren-klep-wand")],
  ["de toren, bak 2, naar achter", () => eigen(TOREN, "laag2~", "achter")],
  ["de toren, bak 2, naar links", () => eigen(TOREN, "laag2~", "links")],
  ["de ladetoren, de rechter romp, naar links", () => eigen(LT, "rompRechts~", "links")],
  ["de ladetoren, een losse bak onder een hoger niveau, naar links", () => vulBekleding(doe(LT, [N("0.0.0"), BAK("0.0.0"), dek("klep", "0.0.0/0.0.0", "links")]))],
  ...matrix096Klep().map((c): [string, () => Ontwerp] => [c.id, c.maak]),
];

describe("V633 (O-096-61, W16): de handleiding van een klep onder de rand naar een wand", () => {
  it.each(ONTWERPEN)("%s: geen tellende melding (de klep staat niet meer in de wand)", (naam, maak) => {
    expect(tellend(naam, maak())).toEqual([]);
  }, 180_000);
  it.each(ONTWERPEN.slice(0, 2))("%s: de export loopt; geen id, sleutel of tilde op een pagina (nl en en)", (naam, maak) => {
    const o = maak();
    for (const taal of ["nl", "en"] as const) {
      const paginas = maakHandleidingVan(o, berekenTemplate(o), taal).paginas;
      expect(paginas.length, naam).toBeGreaterThan(5);
      const alles = paginas.map((p) => p.svg).join("\n");
      expect(alles.match(/>[^<]*~[^<]*</g) ?? [], naam).toEqual([]);
      expect(alles.match(/>(?:deel|onderdeel|samen|stap|lid|beeld|nodig|hulp|vlak|box|hkop|huitleg)\.[A-Za-z0-9.]+</g) ?? [], naam).toEqual([]);
    }
  }, 240_000);
});
