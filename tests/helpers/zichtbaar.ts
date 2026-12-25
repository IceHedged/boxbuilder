// H16.6 (plan 0.6.1, W3, N26): PZ3, elke zichtbare kartonzijde hoort bij een bekledingsvlak. Uit
// tests/h16-zichtbare-zijden.test.ts (0.9.5, stap F: ook voor de frontplaat in tests/h27-095-kaart.test.ts).
import { alleVlakken } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { standVan } from "../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";
import { verborgenZijvlakken } from "../../src/boxbuilder/kern/verborgen";
import { KIJKEN, vlakIndexen, vlakkenVan, zichtPerZijvlak, zijdenVan, type Vlak3 } from "../../src/boxbuilder/kern/zicht";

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
