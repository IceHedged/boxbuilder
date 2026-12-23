// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap C, deel 5 (MT50, MT54): lades boven elkaar aan dezelfde kant
// (27.29 LK1–LK3; V452–V454; besluiten B9, B10). Met de echte code: de doos van LK1 (een lege basisdoos van binnen
// 160 × 123 × 132, één vak, niveaus 44, 44 en de rest, 3 lades voor). LK1: geen drager onder een lade van de groep
// behalve de onderste, het ladevak, de vloeren, de bovenste lade onder de bovenplaat (B10), één opening over alle lades,
// de ladeplanken LG met hun mal (GV3) en hun vel (zoals de legplank van O5), en het bouwplan; LK2 (zoals LC9): dezelfde
// lades en buitenmaat als de Ladekast (O5); B9: iets ertussen of een deurtje blijven geweigerd (4 lades: zie LO3,
// tests/h27-096-lades.test.ts); LK3: de
// verwijzing in de code en de stand in het regeldocument. Zonder groep verandert niets (G22: de referenties).
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { cellenVan, doosMaten, ladeKetting, type CelMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { contractFouten } from "../src/boxbuilder/kern/modulair/contract";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { LADE } from "../src/boxbuilder/kern/modulair/soorten";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp, Parameter } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
const stappen = (o: Ontwerp, lijst: [Record<string, unknown>, string][]): Ontwerp =>
  lijst.reduce((x, [g, pad]) => {
    const n = pasToe(x, gr(g), pad);
    if (isWeigering(n)) throw new Error(`weigering ${n.reden} bij ${JSON.stringify(g)} op ${pad}`);
    return n;
  }, o);
const reden = (o: Ontwerp, g: Record<string, unknown>, pad: string) => {
  const x = pasToe(o, gr(g), pad);
  return isWeigering(x) ? x.reden : "toegestaan";
};
/** Het bouwen van een voorbeeld mag de hele file niet stoppen (MT50: elke test apart rood of groen). */
const veilig = <T>(f: () => T): T => {
  try {
    return f();
  } catch {
    return undefined as T;
  }
};
const cel = (o: Ontwerp, pad: string): CelMaten => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}`);
  return c;
};
const karton = (r: TemplateResultaat, code: string) => {
  const k = r.karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code}; wel: ${r.karton.map((x) => x.code).join(", ")}`);
  return k;
};

// ---- de doos van LK1: binnen 160 × 123 × 132 (Hr = 131,8), één vak, niveaus 44, 44 en de rest
const t = 2;
const p = 0.2;
const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
const leeg = voorbeeld("leeg");
const basis: Ontwerp = { ...leeg, parameters: { ...leeg.parameters, Li: par(160), Wi: par(123), Hi: par(132) } };
const NIVEAU = { soort: "niveau" };
const LADE_VOOR = { soort: "lade", kant: "voor" };
const drie = stappen(basis, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"], [{ soort: "hoogte", waarde: 44 }, "0.0.0"], [{ soort: "hoogte", waarde: 44 }, "0.0.1"]]);
const lk = veilig(() => stappen(drie, [[LADE_VOOR, "0.0.0"], [LADE_VOOR, "0.0.1"], [LADE_VOOR, "0.0.2"]]));
const PADEN = ["0.0.0", "0.0.1", "0.0.2"];

describe("LK1, B9 (0.9.5): 2 of 3 lades boven elkaar aan dezelfde kant zijn toegestaan; HS3 vervalt voor die lades", () => {
  it("3 lades voor op opeenvolgende niveaus van één vak (elk een volle opening): toegestaan", () => {
    expect(reden(drie, LADE_VOOR, "0.0.0")).toBe("toegestaan");
    expect(lk).toBeDefined();
    for (const pad of PADEN) expect(cel(lk, pad).lade?.vol, pad).toBe(true);
  });
  it("2 lades (de bovenste op het bovenste niveau, de basisdoos van HS3): toegestaan", () => {
    const twee = stappen(basis, [[NIVEAU, "0.0.0"], [LADE_VOOR, "0.0.1"]]);
    expect(reden(twee, LADE_VOOR, "0.0.0")).toBe("toegestaan");
  });
  // LO3, V546 (0.9.6; besluit van de gebruiker bij STOP 1): "2 of 3" in 27.29 vervalt, het aantal is vrij. Deze test eiste
  // de oude regel (B9: 4 lades zijn geen groep, uit een bestand geen ladeGroep) en is daarom met naam en reden veranderd:
  // 4 lades boven elkaar zijn nu een groep. De rest van B9 (opeenvolgend, één vak, volle opening, vast dek) blijft.
  it("B9, LO3 (V546): 4 lades boven elkaar zijn een groep (was: geen groep, openingBoven); uit een bestand: ladeGroep 1 … 4", () => {
    const d = (niveau: number, vak = "0.0") => ({ vak, niveau, lade: true, vol: true, dek: "vast" as const });
    expect(ladeKetting([d(0), d(1)])).toBe(true);
    expect(ladeKetting([d(0), d(1), d(2)])).toBe(true);
    expect(ladeKetting([d(0), d(1), d(2), d(3)])).toBe(true);
    expect(ladeKetting([d(0), d(2)])).toBe(false);
    expect(ladeKetting([d(0), d(1, "0.1")])).toBe(false);
    expect(ladeKetting([d(0), { ...d(1), vol: false }])).toBe(false);
    expect(ladeKetting([d(0), { ...d(1), dek: "klep" }])).toBe(false);
    expect(ladeKetting([d(0), d(1), { vak: "0.0", niveau: 2, lade: false, vol: false }])).toBe(false);
    const lade = { soort: "lade" as const, kant: "voor" as const };
    const m = { ...lk.modulair!, ruimte: { ...lk.modulair!.ruimte, inhoud: { "0.0": [0, 1, 2, 3].map((i) => ({ ...(i < 3 ? { hoogte: par(32) } : {}), dek: { soort: "vast" as const }, module: lade })) } } };
    const vier: Ontwerp = { ...lk, modulair: m };
    expect(cellenVan(vier).map((c) => [c.ladeGroep?.van, c.ladeGroep?.tot, c.ladeGroep?.plank])).toEqual([[0, 3, "tussen"], [0, 3, "tussen"], [0, 3, "tussen"], [0, 3, "boven"]]);
  });
  it("LK1: twee volle openingen met iets ertussen (een niveau zonder lade) blijven openingBoven", () => {
    const o = stappen(drie, [[LADE_VOOR, "0.0.2"]]);
    expect(reden(o, LADE_VOOR, "0.0.0")).toBe("weiger.openingBoven.reden");
  });
  it("LK1, V118: een deurtje naast of boven de groep blijft openingVol", () => {
    const o = stappen(drie, [[LADE_VOOR, "0.0.0"], [LADE_VOOR, "0.0.1"]]);
    expect(reden(o, { soort: "deur", kant: "voor" }, "0.0.2")).toBe("weiger.openingVol.reden");
  });
  it("B9: twee lades aan verschillende kanten blijven gewoon (de groep is per kant)", () => {
    const o = stappen(drie, [[LADE_VOOR, "0.0.0"]]);
    expect(reden(o, { soort: "lade", kant: "links" }, "0.0.1")).toBe("toegestaan");
  });
});

describe("LK1, V452, B10: de maten in de cellen", () => {
  const cellen = veilig(() => PADEN.map((pad) => cel(lk, pad)));
  it("geen drager onder een lade van de groep behalve de onderste: het vak heeft geen steunen", () => {
    expect(doosMaten(lk).vakken[0]!.steunen).toEqual([]);
  });
  it("het ladevak 44 − 2,4 = 41,6 → 41,5; vloer 2 = 43,9, vloer 3 = 87,8; onder de bovenplaat 41,8", () => {
    expect(cellen.map((c) => r6(c.vloer))).toEqual([0, 43.9, 87.8]);
    expect(cellen.map((c) => r6(c.netto.hoogte))).toEqual([41.5, 41.5, 41.8]);
    expect(cellen.map((c) => r6(c.lade!.vak.hoogte))).toEqual([41.5, 41.5, 41.8]);
  });
  it("geen tussenbodem en geen dichte bovenkant op deksteunen (DK3, DK5 vervallen): de cellen hebben geen dek", () => {
    for (const c of cellen) expect(c.dek, c.pad).toBeUndefined();
  });
  it("de cellen weten dat zij een groep zijn: ladeplank, ladeplank, bovenplaat", () => {
    expect(cellen.map((c) => c.ladeGroep?.plank)).toEqual(["tussen", "tussen", "boven"]);
  });
  it("de lades 158 × 40 × 123 (3×)", () => {
    for (const c of cellen) expect([c.lade!.maten.lengte, c.lade!.maten.hoogte, c.lade!.maten.diepte]).toEqual([158, 40, 123]);
  });
  it("de strook boven 134 − (2,2 + 87,8 + 41,8) = 2,2 < 8 vervalt (HS4)", () => {
    expect(cellen[2]!.lade!.strookBoven).toBe(0);
    expect(cellen[2]!.lade!.opening.z1).toBe(134);
  });
});

describe("LK1: bouwen (de ladeplank LG, de bovenplaat, de mal, het vel, één opening)", () => {
  const r = veilig(() => berekenTemplate(lk));
  const lg = () => r.blokken.filter((b) => b.code === "LG1");
  it("één opening over alle lades, zonder strook ertussen (en hier zonder strook boven: de hele wand)", () => {
    const voor = (r.modulair!.openingen ?? []).filter((o) => o.kant === "voor");
    expect(voor.map((o) => [o.z0, o.z1, o.strookOnder, o.strookBoven])).toEqual([[0, 134, 0, 0]]);
    expect(r.karton.filter((k) => /^W[OB]\d/.test(k.code))).toEqual([]);
  });
  it("de ladeplanken en de bovenplaat: LG1 159,5 × 124,5 (3×), dikte t; geen TB of DK", () => {
    const k = karton(r, "LG1");
    expect([k.lengte, k.breedte, k.aantal, k.dikte]).toEqual([159.5, 124.5, 3, undefined]);
    expect(r.karton.filter((x) => /^(TB|DK)\d/.test(x.code))).toEqual([]);
  });
  it("de mal (GV3): (159,6 − 2 → 157,5) × 41,5, één keer", () => {
    expect((r.hulpmiddelen ?? []).filter((h) => h.code === "mal").map((h) => [h.lengte, h.breedte, h.aantal])).toEqual([[157.5, 41.5, 1]]);
  });
  it("de blokken: tussen de beklede wanden, tot de buitenkant van de voorwand; de bovenplaat gelijk met de rand", () => {
    const b = lg();
    expect(b.map((x) => x.id)).toEqual(["LG1", "LG1.2", "LG1.3"]);
    expect(b.every((x) => x.groep === "legplank")).toBe(true);
    const wand = r.blokken.find((x) => x.id === "C1")!;
    const rechts = r.blokken.find((x) => x.id === "C2")!;
    for (const x of b) {
      expect(r6(x.max[0] - x.min[0])).toBe(159.5);
      expect(r6(x.max[1] - x.min[1])).toBe(t);
      expect(r6(x.max[2] - x.min[2])).toBe(124.5);
      // dwars midden tussen de beklede wanden (p papier aan elke kant)
      expect(x.min[0]).toBeGreaterThanOrEqual(wand.max[0] + p - 1e-9);
      expect(x.max[0]).toBeLessThanOrEqual(rechts.min[0] - p + 1e-9);
      // de voorrand (met haar papier, p) gelijk met de buitenkant van de doos
      expect(r6(x.max[2] + p)).toBe(r6(wand.max[2] + t));
    }
    // de bovenplaat: haar karton boven = de bovenrand van de wand (karton)
    expect(r6(b[2]!.max[1])).toBe(r6(wand.max[1]));
    // de ladeplanken: de bovenkant (karton) = de vloer erboven − p
    const oy = r6(wand.min[1] + t + p);
    expect(b.slice(0, 2).map((x) => r6(x.max[1] - oy))).toEqual([r6(43.9 - p), r6(87.8 - p)]);
  });
  it("het vel om de plank: boven, onder en de zichtbare kant (zoals het vlak legplank van O5)", () => {
    const v = r.bekleding.find((x) => x.id === "legplank")!;
    expect(v.type).toBe("legplank");
    // (stap H, paginacontrole: `lade` geeft het vel de naam "Ladeplank" in plaats van "Legplank"; de maten zijn gelijk)
    expect(v.extra?.legplank).toEqual({ lengte: 159.5, diepte: 124.5, t, aantal: 3, lade: true });
    expect(v.blokken.map((b) => [b.id, b.alleen])).toEqual(lg().map((b) => [b.id, ["boven", "onder", "voor"]]));
  });
  it("de invarianten gelden (INV1–INV7)", () => {
    expect(invarianten(r)).toEqual([]);
  });
  it("het bouwplan: het onderdeel legplank; legplanken plaatsen (met de mal) vóór lade passen", () => {
    const { onderdelen, samenvoegingen, fouten } = onderdelenVan(r);
    expect(fouten).toEqual([]);
    expect(onderdelen.find((x) => x.id === "legplank")?.soort).toBe("legplank");
    const lp = samenvoegingen.find((s) => s.id === "legplankenPlaatsen")!;
    expect(lp.delen).toEqual(["bak", "legplank"]);
    expect(lp.uitleg?.waarden).toEqual({ h: "41,5" });
    for (const s of samenvoegingen.filter((x) => x.id.startsWith("ladePassen"))) expect(s.na, s.id).toContain("legplankenPlaatsen");
  });
});

describe("LK2 (MT11, V453): dezelfde lades als de Ladekast (O5), hetzelfde aantal en dezelfde buitenmaat", () => {
  const r = veilig(() => berekenTemplate(lk));
  const o5 = berekenTemplate(nieuwOntwerpVan("o5", "nl"));
  it("LB1 154 × 119 (3×), LV1 158 × 40 (6×), LZ1 119 × 40 (6×) = LB, LV, LZ van O5", () => {
    const modulair = ["LB1", "LV1", "LZ1"].map((c) => [c, karton(r, c).lengte, karton(r, c).breedte, karton(r, c).aantal]);
    const ladekast = ["LB", "LV", "LZ"].map((c) => [`${c}1`, karton(o5, c).lengte, karton(o5, c).breedte, karton(o5, c).aantal]);
    expect(modulair).toEqual(ladekast);
    expect(modulair).toEqual([["LB1", 154, 119, 3], ["LV1", 158, 40, 6], ["LZ1", 119, 40, 6]]);
    expect(r.karton.filter((k) => /^L[BVZ]\d/.test(k.code)).map((k) => k.code).sort()).toEqual(["LB1", "LV1", "LZ1"]);
  });
  it("de buitenmaat 164 × 127 × 134, gelijk aan de Ladekast", () => {
    const m = (x: TemplateResultaat) => [x.buitenmaat.lengte, x.buitenmaat.breedte, x.buitenmaat.hoogte];
    expect(m(r)).toEqual([164, 127, 134]);
    expect(m(r)).toEqual(m(o5));
  });
  it("V453: de ladeplanken 159,5 × 124,5 tegen P 160 × 125 (ongelijk mag: de romp is ronde 0.9.6)", () => {
    expect([karton(o5, "P").lengte - karton(r, "LG1").lengte, karton(o5, "P").breedte - karton(r, "LG1").breedte]).toEqual([0.5, 0.5]);
  });
});

describe("B10: de groep onder een ander niveau houdt de tussenbodem erboven (zoals nu)", () => {
  // één vak, 3 niveaus van 44, 44 en de rest; lades voor op niveau 1 en 2; niveau 3 leeg
  const o = veilig(() => stappen(drie, [[LADE_VOOR, "0.0.0"], [LADE_VOOR, "0.0.1"]]));
  const r = veilig(() => berekenTemplate(o));
  it("tussen de lades een ladeplank LG1 (1×); boven de bovenste lade de tussenbodem TB1 op zijn drager", () => {
    expect([karton(r, "LG1").aantal]).toEqual([1]);
    expect(r.karton.filter((x) => /^TB\d/.test(x.code)).length).toBe(1);
    expect(cel(o, "0.0.1").ladeGroep?.plank).toBeUndefined();
    expect(cel(o, "0.0.1").dek?.tussen).toBe(true);
    expect(r6(cel(o, "0.0.1").vloer)).toBe(43.9);
  });
  it("de steunen op de ladeplank komen ná legplanken plaatsen; de invarianten gelden", () => {
    const { samenvoegingen, fouten } = onderdelenVan(r);
    expect(fouten).toEqual([]);
    const st = samenvoegingen.filter((s) => s.id.startsWith("steunenPlaatsen") || s.id.startsWith("richelsPlaatsen"));
    expect(st.length).toBeGreaterThan(0);
    for (const s of st) expect(s.na ?? [], s.id).toContain("legplankenPlaatsen");
    expect(invarianten(r)).toEqual([]);
  });
});

describe("LK3 (V454) en het contract", () => {
  it("in de code: de verwijzing `// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)`, geen `// BL1` meer", () => {
    const code = readFileSync("src/boxbuilder/kern/modulair/gereedschap.ts", "utf8");
    expect(code).toContain("// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)");
    expect([...code.matchAll(/\/\/ BL1/g)].length).toBe(0);
  });
  it("in het regeldocument: BL1 (27.10 en 30.2) klaar in 0.9.5; HS3 met de stand 0.9.5", () => {
    const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
    const rijen = heel.split(/\r?\n/).filter((r) => r.startsWith("| BL1: lades boven elkaar aan dezelfde kant"));
    expect(rijen.length).toBe(2);
    for (const r of rijen) expect(r).toMatch(/; \*\*klaar in 0\.9\.5\*\* \(LK1–LK3\) \|$/);
    const hs3 = heel.split(/\r?\n/).find((r) => r.startsWith("| HS3 |"))!;
    expect(hs3).toContain("Stand 0.9.5: vervalt voor lades boven elkaar aan dezelfde kant (LK1).");
  });
  it("het contract van de lade heeft een voorbeeld met lades boven elkaar en blijft goed", () => {
    const heeft = (taal: "nl" | "en", s: string) => s in (taal === "nl" ? nl : en);
    expect(LADE.voorbeelden.some((o) => cellenVan(o).some((c) => c.ladeGroep))).toBe(true);
    expect(contractFouten(LADE, { heeftTekst: heeft, bestaat: existsSync })).toEqual([]);
    expect(LADE.tests).toContain("tests/h27-095-boven.test.ts");
  });
});
