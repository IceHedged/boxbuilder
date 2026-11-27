// H16.6 (plan 0.6.1, W3, N26): elke zichtbare kartonzijde hoort bij een bekledingsvlak (PZ3); één bron voor zijden (PZ1, PZ2).
import { describe, expect, it } from "vitest";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { VERBORGEN, verborgenZijvlakken } from "../src/boxbuilder/kern/verborgen";
import { KIJKEN, vlakIndexen, vlakkenVan, zichtPerZijvlak, zijdenVan, type Vlak3 } from "../src/boxbuilder/kern/zicht";

/** Een plaatrand: een vierhoek met een zijde ≤ 3,5 mm (onder de omslag, H3; AF3). */
const isRand = (v: Vlak3) =>
  v.punten.length === 4 &&
  v.punten.some((p, i) => {
    const q = v.punten[(i + 1) % 4]!;
    return Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) <= 3.5;
  });

/** PZ3: de zichtbare (≥ 5 %, een van de 6 kijkhoeken, dicht of open) kartonzijden zonder vlak. */
export function onbekleedZichtbaar(o: Ontwerp): string[] {
  const r = berekenTemplate(o);
  const gedekt = new Set<string>();
  for (const v of alleVlakken(o, r)) for (const [b, s] of vlakIndexen(v, r.blokken)) for (const i of s) gedekt.add(`${b}#${i}`);
  const bewust = verborgenZijvlakken(r.template);
  const mis = new Set<string>();
  for (const [t, stand] of [[0, "dicht"], [1, "open"]] as const) {
    const blokken = standVan(r, t).filter((b) => b.materiaal === "karton");
    const vlakken = blokken.flatMap(vlakkenVan);
    const perSleutel = new Map(vlakken.map((v) => [`${v.blok}#${v.index}`, v]));
    for (const k of KIJKEN) {
      for (const [sleutel, f] of zichtPerZijvlak(vlakken, k)) {
        const v = perSleutel.get(sleutel)!;
        if (f < 0.05 || gedekt.has(sleutel) || bewust.has(sleutel) || isRand(v)) continue;
        mis.add(`${sleutel} (${zijdenVan(v).join(", ")}) ${stand}`);
      }
    }
  }
  return [...mis].sort();
}

describe("PZ3: elke zichtbare kartonzijde hoort bij een vlak", () => {
  for (const k of KAARTEN) {
    it(`${k.template}${k.preset ? ` ${k.preset}` : ""}`, () => {
      expect(onbekleedZichtbaar(nieuwOntwerpVan(k.template, "nl", k.preset))).toEqual([]);
    });
  }

  it("elke uitzondering heeft een reden", () => {
    for (const lijst of Object.values(VERBORGEN)) for (const v of lijst!) expect(v.reden.length).toBeGreaterThan(20);
  });
});

describe("PZ1, PZ2: één bron voor zijden, prisma per zijvlak", () => {
  it("een prisma (dak van de bakkentoren): buiten de bovenkap, binnen de onderkap (F6c), elk een eigen zijvlak", () => {
    const o = nieuwOntwerpVan("bakkentoren", "nl");
    const r = berekenTemplate(o);
    const vlakken = alleVlakken(o, r);
    const vlakVan = (id: string) => vlakkenVan(r.blokken.find((b) => b.id === "DA2")!).filter((f) => vlakIndexen(vlakken.find((v) => v.id === id)!, r.blokken).get("DA2")?.has(f.index));
    expect(vlakVan("helftA.buiten").some((f) => f.normaal[1] > 0.99)).toBe(true);
    expect(vlakVan("helftA.binnen").map((f) => f.normaal[1])).toEqual([-1]);
    expect(vlakVan("helftA.buiten").some((f) => f.normaal[1] < -0.99)).toBe(false);
  });
});
