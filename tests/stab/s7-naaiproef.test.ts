// Plan 0.7, S7, N4 (4.5): naaiproeven bij het patroon, zonder scherm.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { proefUitkomst, proevenVan, STARTPROEVEN, stelMargesVoor, voegProefToe, type Naaiproef } from "../../src/stab/kern/naaiproef";

const tekstVan = (n: string) => readFileSync(`tests/stab/referentie/patronen/${n}.json`, "utf8");
const patroon = (tekst: string) => {
  const r = leesPatroon(tekst);
  if (!r.ok) throw new Error(r.fouten.join());
  return r.patroon as Patroon;
};
const tortoiseProef: Naaiproef = { date: "2026-11-27", size: 99, thickness: 3, cut: 100, left: 40, trimmed: 5, hidden_knot: false, note: "" };

describe("N4: naaiproef bewaren", () => {
  it("NP6: tortoise 99 (dikte 3, gesneden 100, rest 40, afgeknipt 5) → gebruikt 55 cm; berekend 70 cm; verschil zichtbaar", () => {
    const u = proefUitkomst(patroon(tekstVan("tortoise-99")), tortoiseProef);
    expect(u.gebruikt).toBe(55);
    expect(u.berekend).toBe(70);
    expect(u.verschilCm).toBe(-15);
    expect(u.verschilPct).toBeCloseTo(-21.4, 1);
    expect(u.kleur).toBe("rood");
  });

  it("NP3: groen binnen 5 %, oranje 5–15 %, rood daarboven", () => {
    const p = patroon(tekstVan("tortoise-99"));
    const met = (used: number) => proefUitkomst(p, { ...tortoiseProef, cut: used, left: 0, trimmed: 0 }).kleur;
    expect(met(70)).toBe("groen");
    expect(met(67)).toBe("groen");
    expect(met(63)).toBe("oranje");
    expect(met(80)).toBe("oranje");
    expect(met(50)).toBe("rood");
  });

  it("NP2: de proef komt in sewn_tests; de rest van het bestand blijft letter voor letter; een oud bestand zonder lijst blijft geldig", () => {
    const oud = tekstVan("tortoise-99");
    expect(proevenVan(patroon(oud))).toEqual([]);
    const nieuw = voegProefToe(oud, tortoiseProef);
    expect(leesPatroon(nieuw).ok).toBe(true);
    expect(proevenVan(patroon(nieuw))).toEqual([tortoiseProef]);
    const twee = voegProefToe(nieuw, { ...tortoiseProef, date: "2026-11-28" });
    expect(proevenVan(patroon(twee)).map((p) => p.date)).toEqual(["2026-11-27", "2026-11-28"]);
    // de volgorde van de andere sleutels (en de getal-sleutels van holes) blijft
    expect(Object.keys(JSON.parse(twee))).toEqual([...Object.keys(JSON.parse(oud)), "sewn_tests"]);
    expect(JSON.parse(twee).holes).toEqual(JSON.parse(oud).holes);
  });

  it("NP5: de bestaande proeven gaan mee (tortoise 99 en kraakteken 210, uit thread_calibration.json)", () => {
    expect(STARTPROEVEN.map((s) => [s.naam, s.proef.size, s.proef.thickness, s.proef.cut - s.proef.left - s.proef.trimmed])).toEqual([
      ["tortoise", 99, 3, 55],
      ["kraakteken", 210, 9.5, 187],
    ]);
    for (const s of STARTPROEVEN) expect(leesPatroon(JSON.stringify(s.patroon)).ok).toBe(true);
  });

  it("NP4: met minder dan 3 proeven geen voorstel; met 3 of meer de marges met het kleinste verschil (nooit automatisch)", () => {
    const pool = STARTPROEVEN.map((s) => ({ patroon: s.patroon, proef: s.proef }));
    expect(stelMargesVoor(pool.slice(0, 2), {})).toBeNull();
    const t = patroon(tekstVan("tortoise-99"));
    const v = stelMargesVoor([...pool, { patroon: t, proef: { ...tortoiseProef, date: "2026-11-28", cut: 110, left: 50, trimmed: 4 } }], {})!;
    expect(v).not.toBeNull();
    // het voorstel maakt het verschil kleiner dan de huidige marges
    expect(v.na.gemiddeldPct).toBeLessThan(v.voor.gemiddeldPct);
    expect(v.marges.SLACK).toBeGreaterThanOrEqual(0);
    // elke staart ten minste 3 cm (om te kunnen knopen)
    expect(v.marges.START_TAIL).toBeGreaterThanOrEqual(3);
    expect(v.marges.END_TAIL).toBeGreaterThanOrEqual(3);
    // de staarten houden hun verhouding (6 : 10), afgerond op een halve cm
    const som = v.marges.START_TAIL + v.marges.END_TAIL;
    expect(Math.abs(v.marges.START_TAIL - som * (6 / 16))).toBeLessThanOrEqual(0.25);
  });
});
