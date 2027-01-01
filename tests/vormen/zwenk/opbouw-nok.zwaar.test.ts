// 27.35 FA24, AT7, BN1 (0.9.12, fase E, na STOP 2): een trap zonder stopnok en een kleine trap door de matrix: de invarianten, KB5 over de
// hele baan, geen twee rompen door elkaar, de gaten, en de beeldproef. Zwaar: draai dit bestand met ZWAAR=1.
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../../../src/boxbuilder/kern/instructie/proef";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import type { Armstel } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { proef } from "../../helpers/composities";
import { getBBoxLibron } from "../../helpers/dom";
import { blokkenZonderPlaat, codeFouten, cricutFouten, doorElkaar, gatFouten, penFouten, STANDEN_OPBOUW } from "../../helpers/matrix-opbouw";

beforeAll(() => {
  const { window } = new JSDOM("<!doctype html><html><body></body></html>");
  const g = globalThis as Record<string, unknown>;
  for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
    if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
  }
  const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
  proto.getBBox ??= getBBoxLibron;
});

const trap = (n: number, [Li, Wi, Hi, hb]: [number, number, number, number], a: Partial<Armstel> = {}): Ontwerp =>
  metMaten({ Li, Wi, Hi, hb }, { knopen: Object.fromEntries(Array.from({ length: n }, (_, i) => [`r${i + 1}`, { plaats: { op: "heleRand" as const }, koppeling: { soort: "zwenk" as const, armstel: "a1" } }])), armstellen: { a1: { soort: "trap", ...a } } });
const prikken = (o: Ontwerp): Ontwerp => { const uit = structuredClone(o); delete uit.modulair!.zwenk!.gaten; return uit; };
const U = { nok: false } as const;
/** Met de stopnok uit, en de kleine trappen van AT7 (ook met de stopnok aan). `beeld`: ook de beeldproef. */
const ONTWERPEN: Record<string, { maak: () => Ontwerp; beeld?: true }> = {
  "proefstuk, nok uit": { maak: () => trap(3, [240, 120, 50, 30], U), beeld: true },
  "proefstuk, nok uit, prikken": { maak: () => prikken(trap(3, [240, 120, 50, 30], U)), beeld: true },
  "nok uit, de kleinste lengte": { maak: () => trap(3, [209, 120, 50, 30], U) },
  "nok uit, 4 bakjes": { maak: () => trap(4, [320, 120, 50, 30], U) },
  "nok uit, open hoek 90": { maak: () => trap(3, [240, 120, 50, 30], { ...U, openHoek: 90 }) },
  "nok uit, open hoek 120": { maak: () => trap(3, [240, 120, 50, 30], { ...U, openHoek: 120 }) },
  "nok uit, strip 25 breed": { maak: () => trap(2, [300, 120, 50, 27], { ...U, breedte: 25 }) },
  "klein met nok": { maak: () => trap(2, [153, 60, 30, 25]), beeld: true },
  "klein zonder nok": { maak: () => trap(2, [139, 60, 30, 25], U), beeld: true },
  "de kleinste met nok": { maak: () => trap(2, [136.5, 60, 24, 24], { breedte: 10 }), beeld: true },
  "de kleinste zonder nok": { maak: () => trap(2, [125.5, 60, 24, 24], { ...U, breedte: 10 }), beeld: true },
};

describe("FA24, AT7, BN1: de trap zonder stopnok en de kleine trap", () => {
  for (const [naam, { maak, beeld }] of Object.entries(ONTWERPEN)) {
    it(naam, () => {
      const o = vulBekleding(maak());
      const r = berekenTemplate(o);
      expect(r.modulair!.zwenk!.trappen).toHaveLength(1);
      expect([invarianten(r), kb5Van(r), blokkenZonderPlaat(r), gatFouten(r), codeFouten(r), penFouten(r), cricutFouten(o, r)]).toEqual([[], [], [], [], [], [], []]);
      for (const stand of STANDEN_OPBOUW) expect(doorElkaar(r, stand), stand).toEqual([]);
      if (!beeld) return;
      const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
      expect(splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o).fouten).toEqual([]);
    }, 240_000);
  }
});
