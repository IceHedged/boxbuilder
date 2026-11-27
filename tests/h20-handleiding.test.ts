// H20 (plan 0.5, Y12; plan 0.6, Z1–Z5): handleidinggenerator. HL9 dekkingstest en BV6 volgordetest voor alle
// templates (vanaf 0.6 ook de bakkentoren, N16); AZ5 unieke koppen; AZ1 het vlak ≥ 40 % zichtbaar; AZ3 deksel binnen
// omgedraaid; BV1 onderdelen eerst los; 20.3 chitsu A.
import { describe, expect, it } from "vitest";
import { dekking, handleidingStappen, stapBlokken, volgordeFouten, type HStap } from "../src/boxbuilder/kern/handleiding";
import { TEMPLATES, type TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { tekstVan } from "../src/boxbuilder/teken/handleiding";

// HL1: de kraagdoos heeft zijn eigen stappen (de norm)
const TEMPLATES_H20 = TEMPLATES.filter((id) => id !== "kraagdoos");
const gevallen: [TemplateId, string | undefined][] = TEMPLATES_H20.flatMap((id) => [[id, undefined] as [TemplateId, undefined], ...TEMPLATE_INFO[id].presets.map((p) => [id, p.id] as [TemplateId, string])]);
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
const EXTRA = [["o1", { deksel: 1 }], ["veelhoek", { bovenkant: 2 }], ["veelhoek", { bovenkant: 1, hoek: 2 }], ["o5", { n: 3 }]] as const;
const ontwerp = (id: TemplateId, preset?: string, extra: Record<string, number> = {}) => {
  const o = nieuwOntwerpVan(id, "nl", preset);
  for (const [k, w] of Object.entries(extra)) o.parameters[k] = vast(w);
  // een schakelaar of keuze geeft de nieuwe vlakken de standaardtoewijzing (zoals in de app)
  return vulBekleding(o);
};

describe("HL9: dekkingstest", () => {
  it.each(gevallen)("%s %s: elk deel, vlak, scharnier, sluiting en lusje in een stap", (id, preset) => {
    const o = ontwerp(id, preset);
    expect(dekking(o, berekenTemplate(o))).toEqual([]);
  });

  it("met deksel, kraag en lades: O1 met deksel, veelhoek met kraag, O5 met 3 lades", () => {
    for (const [id, extra] of EXTRA) {
      const o = ontwerp(id, undefined, extra);
      expect(dekking(o, berekenTemplate(o)), `${id} ${JSON.stringify(extra)}`).toEqual([]);
    }
  });

  it("de test noemt elk ontbrekend item", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r).filter((s) => s.soort !== "bekleed");
    expect(dekking(o, r, stappen)).toEqual(expect.arrayContaining(["vlak bak.buiten in 0 bekleedstappen", "vlak bak.binnen in 0 bekleedstappen"]));
  });
});

describe("BV6: volgordetest", () => {
  it.each(gevallen)("%s %s", (id, preset) => {
    const o = ontwerp(id, preset);
    expect(volgordeFouten(o, berekenTemplate(o))).toEqual([]);
  });

  it("met deksel, kraag en lades", () => {
    for (const [id, extra] of EXTRA) {
      const o = ontwerp(id, undefined, extra);
      expect(volgordeFouten(o, berekenTemplate(o)), id).toEqual([]);
    }
  });

  it("de test noemt een lusje na de binnenbekleding", () => {
    const o = nieuwOntwerpVan("o5", "nl");
    const r = berekenTemplate(o);
    const s = handleidingStappen(o, r);
    const i = s.findIndex((x) => x.soort === "lusje");
    const j = s.findIndex((x) => x.id === "lade.binnen:lade.binnen");
    const verwisseld = s.map((x, k) => (k === i ? { ...s[j]!, nummer: x.nummer } : k === j ? { ...s[i]!, nummer: x.nummer } : x));
    expect(volgordeFouten(o, r, verwisseld).join(" ")).toContain("lade: lade.lusje");
  });
});

describe("AZ5: unieke kop per stap", () => {
  const tk = teksten("nl");
  it.each([...gevallen, ...EXTRA.map(([id, extra]) => [id, JSON.stringify(extra)] as [TemplateId, string])])("%s %s", (id, x) => {
    const o = x?.startsWith("{") ? ontwerp(id, undefined, JSON.parse(x)) : ontwerp(id, x);
    const koppen = handleidingStappen(o, berekenTemplate(o)).map((s) => tekstVan(tk, s.kop));
    const dubbel = koppen.filter((k, i) => koppen.indexOf(k) !== i);
    expect(dubbel).toEqual([]);
    for (const k of koppen) expect(k).not.toMatch(/\{|onderdeel\.|vlak\.|hkop\.|samen\./);
  });

  it("6.13 veelhoekbak: geen drie keer Deksel lijmen, binnen en binnenbodem elk een eigen kop", () => {
    const o = ontwerp("veelhoek", undefined, { bovenkant: 2 });
    const koppen = handleidingStappen(o, berekenTemplate(o)).map((s) => tekstVan(tk, s.kop));
    expect(koppen.filter((k) => k === "Deksel lijmen")).toEqual([]);
    expect(koppen).toEqual(expect.arrayContaining(["Deksel bouwen", "Deksel buiten bekleden", "Deksel binnen bekleden (omgedraaid)", "Deksel passen"]));
  });
});

describe("AZ1, AZ2: het vlak van elke bekleedstap is ≥ 40 % zichtbaar", () => {
  it.each(gevallen)("%s %s", (id, preset) => {
    const o = ontwerp(id, preset);
    for (const s of handleidingStappen(o, berekenTemplate(o)).filter((x) => x.soort === "bekleed")) {
      expect(s.aanzicht.zicht, `${s.nummer} ${s.id} (${s.aanzicht.kijk})`).toBeGreaterThanOrEqual(0.4);
    }
  });
});

describe("6.2, AZ3: O1 met deksel: eigen pagina's, binnen omgedraaid", () => {
  const o = ontwerp("o1", undefined, { deksel: 1 });
  const r = berekenTemplate(o);
  const s = handleidingStappen(o, r);
  it("deksel bouwen (los), buiten, binnen (omgedraaid), daarna passen", () => {
    expect(s.filter((x) => x.onderdeel === "deksel" || x.samenvoeging === "dekselPassen").map((x) => x.id)).toEqual([
      "deksel.skelet",
      "deksel.buiten:deksel.buiten",
      "deksel.binnen:deksel.binnen",
      "samen.dekselPassen",
    ]);
    const binnen = s.find((x) => x.id === "deksel.binnen:deksel.binnen")!;
    expect(binnen.aanzicht.omgedraaid).toBe(true);
    // omgedraaid: de dekselplaat ligt onder, de wanden staan omhoog
    const b = stapBlokken(r, binnen);
    const plaat = b.find((x) => x.code === "F")!;
    expect(plaat.min[1]).toBeCloseTo(0, 6);
  });
  it("OD2: het deksel wordt los getekend (geen bak in de tekening)", () => {
    const bouw = s.find((x) => x.id === "deksel.skelet")!;
    expect(bouw.zichtbaar.every((id) => !["A", "B1", "C1"].includes(id))).toBe(true);
  });
});

describe("6.3: scharnierdoos", () => {
  const o = nieuwOntwerpVan("o2", "nl");
  const s = handleidingStappen(o, berekenTemplate(o));
  it("volgorde: kast buiten → binnenscharnieren → kast binnen → bak op kast", () => {
    const i = (id: string) => s.findIndex((x) => x.id === id);
    expect(i("kast.buiten:kast.buiten")).toBeLessThan(i("kast.binnenScharnier"));
    expect(i("kast.binnenScharnier")).toBeLessThan(i("kast.binnen:kast.binnen"));
    expect(i("kast.binnen:kast.binnen")).toBeLessThan(i("samen.bakOpKast"));
    expect(s.find((x) => x.id === "kast.binnenScharnier")!.scharnieren).toEqual(["K1-K2.binnen", "K2-K3.binnen"]);
  });
});

describe("6.5, BV1: clamshell met lade", () => {
  const o = nieuwOntwerpVan("o3", "nl");
  const s = handleidingStappen(o, berekenTemplate(o));
  it("romp → dekselbak → kast → romp en dekselbak op de kast → lade (skelet, buiten, lusje, binnen) → lade passen", () => {
    const volgorde = s.map((x) => x.onderdeel ?? x.samenvoeging ?? x.soort).filter((x, i, a) => x !== a[i - 1]);
    expect(volgorde).toEqual(["karton", "romp", "dekselbak", "kast", "rompOpK1", "dekselbakOpK3", "lade", "ladePassen", "klaar"]);
    expect(s.filter((x) => x.onderdeel === "lade").map((x) => x.soort)).toEqual(["bouw", "bekleed", "lusje", "bekleed"]);
  });
  it("de dekselbak binnen is omgedraaid; de lade staat los", () => {
    expect(s.find((x) => x.id === "dekselbak.binnen:dekselbak.binnen")!.aanzicht.omgedraaid).toBe(true);
    const lade = s.find((x) => x.id === "lade.skelet")!;
    expect(lade.zichtbaar.every((id) => !["RA", "K1"].includes(id))).toBe(true);
  });
});

describe("HL8: herhaling", () => {
  it("O5 met 3 lades: de ladestappen één keer met × 3", () => {
    const o = nieuwOntwerpVan("o5", "nl");
    const s = handleidingStappen(o, berekenTemplate(o));
    expect(s.filter((x) => x.id === "lade.skelet").map((x) => x.herhaling)).toEqual([3]);
    expect(s.find((x) => x.soort === "lusje")).toMatchObject({ lusjes: 3, herhaling: 3 });
  });
});

describe("20.3: chitsu A", () => {
  const o = nieuwOntwerpVan("chitsu", "nl", "A");
  const r = berekenTemplate(o);
  const s = handleidingStappen(o, r);
  it("de platen op het linnen (plat), in één stap met het buitenlinnen en de buitenscharnieren", () => {
    const k = s.find((x) => x.vlak === "kast.buiten")!;
    expect(k.bouw).toEqual(["P2", "S1", "S2", "P1", "P3"]);
    expect(k.scharnieren.filter((id) => id.endsWith("buiten"))).toHaveLength(4);
    // plat: alle platen liggen in één vlak (dikte t)
    const blokken = stapBlokken(r, k).filter((b) => ["P1", "S1", "P2", "S2", "P3"].includes(b.id));
    const ys = blokken.map((b) => [b.min[1], b.max[1]]);
    for (const y of ys) expect(y[1]! - y[0]!).toBeCloseTo(2, 6);
    expect(new Set(ys.map((y) => y[0]!.toFixed(3))).size).toBe(1);
  });
  it("het binnenlinnen op S1 en S2 (met de binnenscharnieren), de pen met lipje en de lus", () => {
    const b = s.find((x) => x.vlak === "binnenlinnen")!;
    expect(b.scharnieren).toHaveLength(4);
    const sl = s.find((x) => x.soort === "sluiting")!;
    expect(sl.sluiting).toBe(true);
    expect(sl.nieuw.some((id) => id.startsWith("pen"))).toBe(true);
    expect(sl.nieuw.some((id) => id.startsWith("lip"))).toBe(true);
    expect(sl.nieuw.some((id) => id.startsWith("lus"))).toBe(true);
  });
  it("volgorde CH1–CH6: platen op linnen → binnenlinnen → sluiting → binnenpapier → klaar", () => {
    expect(s.map((x: HStap) => x.vlak ?? x.soort)).toEqual(["karton", "kast.buiten", "binnenlinnen", "sluiting", "kast.binnen", "klaar"]);
  });
});
