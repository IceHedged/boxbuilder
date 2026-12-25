// H16.6 (plan 0.6.1, W3, N26): elke zichtbare kartonzijde hoort bij een bekledingsvlak (PZ3); één bron voor zijden (PZ1, PZ2).
import { describe, expect, it } from "vitest";
import { onbekleedZichtbaar } from "./helpers/zichtbaar";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { VERBORGEN } from "../src/boxbuilder/kern/verborgen";
import { vlakIndexen, vlakkenVan } from "../src/boxbuilder/kern/zicht";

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
