// H12.9 (plan 0.6.1, W4, N23, N24): schotten per segment, met hun gastheer uit de geometrie (SC1–SC8), OD1 als harde fout.
import { describe, expect, it } from "vitest";
import { dekking, handleidingStappen, stapBlokken, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { omhulling } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { vertaal, vul, type Sleutel } from "../src/i18n";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";

const indeling = (rijen: number, vakken: number) => ({
  vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: Array.from({ length: rijen }, () => ({ aandeel: 1, vakken: Array.from({ length: vakken }, () => ({ aandeel: 1 })) })) },
});
const met = (o: Ontwerp, segmenten: Record<string, ReturnType<typeof indeling>>): Ontwerp => vulBekleding({ ...o, segmenten: { ...(o.segmenten ?? {}), ...segmenten } });
const tekst = (t: { sleutel: string; sleutels?: Record<string, string>; waarden?: Record<string, string> }) =>
  vul(vertaal("nl", t.sleutel as Sleutel), { ...Object.fromEntries(Object.entries(t.sleutels ?? {}).map(([k, s]) => [k, vertaal("nl", s as Sleutel)])), ...(t.waarden ?? {}) });
const koppen = (o: Ontwerp) => handleidingStappen(o, berekenTemplate(o)).map((s) => `${tekst(s.kop)}${s.herhaling ? ` (× ${s.herhaling})` : ""}`);
const index = (lijst: string[], kop: string) => {
  const i = lijst.indexOf(kop);
  expect(i, `${kop} in ${lijst.join(" | ")}`).toBeGreaterThanOrEqual(0);
  return i;
};

/** SC2: elk schot ligt binnen de omhulling van (een exemplaar van) zijn gastheer. */
function binnenGastheer(r: TemplateResultaat): string[] {
  const fouten: string[] = [];
  const { onderdelen } = onderdelenVan(r);
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  for (const s of onderdelen.filter((x) => x.gastheer)) {
    const g = onderdelen.find((x) => x.id === s.gastheer!.id)!;
    for (const id of s.blokken) {
      const b = perId.get(id)!;
      const c = [0, 1, 2].map((i) => (b.min[i]! + b.max[i]!) / 2);
      const ok = g.exemplaren.some((ex) => {
        const h = omhulling(ex.map((x) => perId.get(x)!).filter((x) => x && x.materiaal === "karton"));
        return [0, 1, 2].every((i) => c[i]! >= h.min[i]! - 0.5 && c[i]! <= h.max[i]! + 0.5);
      });
      if (!ok) fouten.push(`${id} niet in ${g.id}`);
    }
  }
  return fouten;
}

describe("SC-a … SC-c: testgevallen", () => {
  it("SC-a (AF4): clamshell met lade, vakken in de romp en in de lade: twee onderdelen, elk met zijn vakdiagram; plaatsen vóór de samenvoeging", () => {
    const o = met(nieuwOntwerpVan("o3", "nl"), { bakBoven: indeling(2, 1), lade1: indeling(2, 2) });
    const r = berekenTemplate(o);
    const { onderdelen } = onderdelenVan(r);
    const schotten = onderdelen.filter((x) => x.soort === "schotten").map((x) => `${x.id}@${x.gastheer!.id}`);
    expect(schotten).toEqual(["schotten.bakBoven@romp", "schotten.lade1@lade"]);
    const stappen = handleidingStappen(o, r);
    expect(stappen.filter((s) => s.id.startsWith("samen.schottenPlaatsen")).map((s) => s.segment)).toEqual(["bakBoven", "lade1"]);
    const k = koppen(o);
    expect(index(k, "Schotten in de romp plaatsen")).toBeLessThan(index(k, "Romp op K1"));
    expect(index(k, "Schotten in de lade plaatsen")).toBeLessThan(index(k, "Lade passen"));
    expect(binnenGastheer(r)).toEqual([]);
    // SC4: elk schottenonderdeel een eigen bekleedstap met een eigen vlak; HL9 en BV6 blijven gedekt
    expect(stappen.filter((s) => s.soort === "bekleed" && s.onderdeel?.startsWith("schotten.")).map((s) => s.vlak)).toEqual(["schotten.bakBoven", "schotten.lade1"]);
    expect(dekking(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
  });

  it("SC4: schotten bekleden toont één schot per soort, plat", () => {
    const o = met(nieuwOntwerpVan("o1", "nl"), { bak: indeling(2, 3) });
    const r = berekenTemplate(o);
    const s = handleidingStappen(o, r).find((x) => x.soort === "bekleed" && x.onderdeel === "schotten.bak")!;
    const b = stapBlokken(r, s);
    expect(b.map((x) => x.code).sort()).toEqual(["SK", "SL"]);
    for (const x of b) expect(x.max[1] - x.min[1]).toBeCloseTo(2, 5);
  });

  it("SC-b: ladekast O5 met 3 lades, elk 2 × 2 vakken: “Schotten in de lade plaatsen (× 3)” vóór “Lade passen”; geen blok zonder onderdeel", () => {
    const o = met(nieuwOntwerpVan("o5", "nl"), { lade1: indeling(2, 2), lade2: indeling(2, 2), lade3: indeling(2, 2) });
    const r = berekenTemplate(o);
    expect(onderdelenVan(r).fouten).toEqual([]);
    const k = koppen(o);
    expect(index(k, "Schotten in de lade plaatsen (× 3)")).toBeLessThan(index(k, "Lade passen (× 3)"));
    expect(binnenGastheer(r)).toEqual([]);
  });

  it("SC-c: bakkentoren met vakken in laag 2: “Schotten in bak 2 plaatsen” vóór “Bakken verlijmen”", () => {
    const o = met(nieuwOntwerpVan("bakkentoren", "nl"), { laag2: indeling(1, 2) });
    const r = berekenTemplate(o);
    expect(onderdelenVan(r).fouten).toEqual([]);
    const k = koppen(o);
    expect(index(k, "Schotten in bak 2 plaatsen")).toBeLessThan(k.findIndex((x) => x.startsWith("Bakken verlijmen")));
    expect(binnenGastheer(r)).toEqual([]);
  });
});

describe("SC-d, OD1: een blok zonder onderdeel is een harde fout", () => {
  const gevallen: [string, Ontwerp][] = KAARTEN.map((k) => [`${k.template}${k.preset ? ` ${k.preset}` : ""}`, nieuwOntwerpVan(k.template, "nl", k.preset)]);
  gevallen.push(["o5 met vakken", met(nieuwOntwerpVan("o5", "nl"), { lade1: indeling(2, 2), lade2: indeling(1, 3) })]);
  gevallen.push(["d2 met vakken", met(nieuwOntwerpVan("d2", "nl"), { lade1: indeling(2, 2) })]);
  gevallen.push(["d6 met vakken", met(nieuwOntwerpVan("d6", "nl"), { lade3: indeling(1, 2) })]);
  gevallen.push(["o4 met vakken", met(nieuwOntwerpVan("o4", "nl"), { lade1: indeling(1, 2) })]);
  for (const [naam, o] of gevallen) {
    it(naam, () => {
      const r = berekenTemplate(o);
      expect(onderdelenVan(r).fouten).toEqual([]);
      expect(r.meldingen.map((m) => m.code)).not.toContain("blok-zonder-onderdeel");
      expect(binnenGastheer(r)).toEqual([]);
    });
  }

  it("de export weigert met een melding", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const r = berekenTemplate(o);
    const kapot = { ...r, meldingen: [...r.meldingen, { code: "blok-zonder-onderdeel", waarden: { blokken: "X1" } }] };
    expect(() => maakHandleidingVan(o, kapot, "nl")).toThrow(/X1/);
  });
});
