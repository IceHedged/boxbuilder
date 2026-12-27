// Bouwplan 0.8.6, stap I (rode tests, W1): de lade met een gedeeltelijke opening (H27, 27.15: LC1–LC4, LC6; H30: OP2,
// OP3, OP4, OP6, OP7, OP9) in elke cel aan een buitenwand, aan elke kant; de lade op niveau 2 (V53), de spiegels van de
// stroken (V55), het binnenpapier bij een gedeeltelijke opening (V93) en INV7 in de invarianten (V52). De getallen zijn
// de voorbeelden van het regeldocument: Lege basisdoos (200 × 130 × 70) met 3 vakken, niveau 1 van 30, een lade voor in
// vak 2: uitsparing 61 × 29,5, 71,5 van de linkerrand; lade 58,5 × 25,5 × 130 (LC4, OP2). Lades voor in vak 2 en vak 3:
// vak 2 eindigt op 130,5, vak 3 begint op 141 en eindigt op 196 (OP3). t = 2, p = 0,2, ts = 2,4, sl = 1, o = 15.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { bouwLade } from "../src/boxbuilder/kern/bouwstenen/lade";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { invarianten, INV_CODES } from "../src/boxbuilder/kern/invarianten";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

// ---------------------------------------------------------------------------------------------------------------------
// Hulp
// ---------------------------------------------------------------------------------------------------------------------

type Los = Record<string, unknown>;
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
const g = (x: Los) => x as unknown as Gereedschap;
const pasToeAlle = (o: Ontwerp, stappen: [Gereedschap, string][]): Ontwerp => stappen.reduce((x, [gr, pad]) => alsOntwerp(pasToe(x, gr, pad)), o);
const lade = (kant: string) => g({ soort: "lade", kant });
const NIVEAU = g({ soort: "niveau" });
const hoogte = (waarde: number) => g({ soort: "hoogte", waarde });
const indeling = (o: Ontwerp, v: Vakindeling) => alsOntwerp(pasToe(o, { soort: "indeling", vakindeling: v }, ""));
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const heeft = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);

const t = 2;
const p = 0.2;
const sl = 1;

/** De gedeeltelijke openingen van het plan (LC4, OP2): [kant, pad, soort, x0, x1, y0, y1]. */
const openingenVan = (r: TemplateResultaat) =>
  (r.modulair?.openingen ?? []).map((o) => {
    const x = o as unknown as { kant: string; pad: string; soort?: string; gebied?: { x0: number; x1: number; y0: number; y1: number } };
    return [x.kant, x.pad, x.soort, x.gebied?.x0, x.gebied?.x1, x.gebied?.y0, x.gebied?.y1] as const;
  });
const ladeVan = (o: Ontwerp, pad: string) => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c?.lade) throw new Error(`geen lade in ${pad}`);
  return c.lade;
};
const uitslagVan = (o: Ontwerp, r: TemplateResultaat, vlak: string) => {
  const u = uitslagenPerVlak(o, alleVlakken(o, r), pasOnderdelenToe(r.blokken, o.onderdelen)).find((x) => x.vlak.id === vlak);
  if (!u) throw new Error(`geen vlak ${vlak}`);
  return u.opties[0]!.delen.map((d) => {
    if (!d.uitslag) throw new Error(`${vlak}: een deel zonder uitslag`);
    return d.uitslag;
  });
};
const overlap = (a: { min: number[]; max: number[] }, b: { min: number[]; max: number[] }) => [0, 1, 2].reduce((v, i) => v * Math.max(0, Math.min(a.max[i]!, b.max[i]!) - Math.max(a.min[i]!, b.min[i]!)), 1);

// ---------------------------------------------------------------------------------------------------------------------
// De ontwerpen
// ---------------------------------------------------------------------------------------------------------------------

const leeg = voorbeeld("leeg");
const leeg3 = eens(() => indeling(leeg, gelijkeIndeling("lengte", [3])));
/** LC4, OP2: 3 vakken, vak 2 met 2 niveaus (niveau 1 van 30), een lade voor op niveau 1: een uitsparing. */
const uitsp = eens(() => pasToeAlle(leeg3(), [[NIVEAU, "0.1.0"], [hoogte(30), "0.1.0"], [lade("voor"), "0.1.0"]]));
const rUitsp = eens(() => berekenTemplate(uitsp()));
/** OP2: dezelfde, de lade voor op niveau 2: een gat. */
const gat = eens(() => pasToeAlle(leeg3(), [[NIVEAU, "0.1.0"], [hoogte(30), "0.1.0"], [lade("voor"), "0.1.1"]]));
const rGat = eens(() => berekenTemplate(gat()));
/** OP3: lades voor in vak 2 en vak 3, niveau 1 van 30. */
const twee = eens(() => pasToeAlle(leeg3(), [[NIVEAU, "0.1.0"], [hoogte(30), "0.1.0"], [NIVEAU, "0.2.0"], [hoogte(30), "0.2.0"], [lade("voor"), "0.1.0"], [lade("voor"), "0.2.0"]]));
const rTwee = eens(() => berekenTemplate(twee()));
/** Bouwplan 0.8.6, stap I (klaar als): 2 × 2 vakken; een lade links (vak links voor) en een lade achter (vak rechts achter). */
const linksAchter = eens(() => pasToeAlle(indeling(leeg, gelijkeIndeling("lengte", [2, 2])), [[lade("links"), "1.0.0"], [lade("achter"), "0.1.0"]]));
const rLinksAchter = eens(() => berekenTemplate(linksAchter()));
/** V53: de Lege basisdoos met 2 niveaus en een lade voor op niveau 2 (één vak: een volle opening). */
// HS4 (bouwplan 0.8.7): op het bovenste niveau is de strook boven 3 en vervalt zij (< 8); de lade staat daarom op
// niveau 2 van 3 (strook boven 27), zodat er een strook onder en een strook boven is
const niveau2 = eens(() => pasToeAlle(leeg, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.0"], [lade("voor"), "0.0.1"]]));
const rNiveau2 = eens(() => berekenTemplate(niveau2()));
/** V55: de Sieradendoos (een volle opening op niveau 1: een strook boven). */
const sier = eens(() => voorbeeld("sieradendoos" as never));
const rSier = eens(() => berekenTemplate(sier()));

// =====================================================================================================================

describe("OP2, LC4: een gedeeltelijke opening; de app kiest uitsparing of gat", () => {
  // H27, LC4; H30, OP2: Lege basisdoos met 3 vakken, lade in vak 2 op niveau 1: uitsparing 61 × 29,5, 71,5 van links
  it("LC4: het gereedschap Lade zet de lade (geen weigering meer, stap I); de opening is een uitsparing", () => {
    expect(ladeVan(uitsp(), "0.1.0").vol).toBe(false);
    expect(openingenVan(rUitsp())).toEqual([["voor", "0.1.0", "uitsparing", 71.5, 132.5, 0, 29.5]]);
  });
  it("LC4: de lade is 58,5 × 25,5 × 130 (het ladevak 60,13 × 27,2, diepte 132)", () => {
    const l = ladeVan(uitsp(), "0.1.0");
    expect([l.maten.lengte, l.maten.hoogte, l.maten.diepte]).toEqual([58.5, 25.5, 130]);
  });
  it("OP2: op niveau 2 een gat: 8 of meer boven de onderrand en onder de bovenrand (OP3)", () => {
    const [[kant, pad, soort, x0, x1, y0, y1]] = openingenVan(rGat()) as unknown as [[string, string, string, number, number, number, number]];
    expect([kant, pad, soort, x0, x1]).toEqual(["voor", "0.1.1", "gat", 71.5, 132.5]);
    expect(y0).toBeGreaterThanOrEqual(8);
    expect(y1).toBeLessThanOrEqual(72 - 8);
    // de onderkant op de vloer (naar buiten op 0,5): de vloer van niveau 2 boven de onderrand van de wand is t + p + vloer
    const c = cellenVan(gat()).find((x) => x.pad === "0.1.1")!;
    expect(y0).toBe(Math.floor((t + p + c.vloer) * 2) / 2);
  });
  it("LC1, MR26: een lade aan elke kant van een cel die de buitenwand maar voor een deel raakt (2 × 2 vakken)", () => {
    // de volgorde van de lijst is geen regel: gesorteerd op kant
    expect(openingenVan(rLinksAchter()).map(([k, pad, s]) => [k, pad, s]).sort()).toEqual([
      ["achter", "0.1.0", "uitsparing"],
      ["links", "1.0.0", "uitsparing"],
    ]);
  });
});

describe("OP3: tussen twee openingen 10, tot de zijrand 8; de lade volgt de opening", () => {
  // H30, OP3: lades voor in vak 2 en vak 3, niveau 1 van 30: vak 2 eindigt op 130,5, vak 3 begint op 141 en eindigt op 196
  it("OP3: de openingen 71,5 … 130,5 en 141 … 196", () => {
    expect(openingenVan(rTwee()).map(([, pad, , x0, x1]) => [pad, x0, x1])).toEqual([
      ["0.1.0", 71.5, 130.5],
      ["0.2.0", 141, 196],
    ]);
  });
  it("OP3: de lade volgt de opening: het ladevak is de breedte van de opening (59 en 55)", () => {
    const a = ladeVan(twee(), "0.1.0");
    const b = ladeVan(twee(), "0.2.0");
    expect([r6(a.vak.lengte), r6(b.vak.lengte)]).toEqual([59, 55]);
    const l = (vak: number) => bouwLade({ B: vak + 2 * p, H: 27.2 + 2 * p, D: 132, t, p, sl, tf: 0, r: 0 }).lengte;
    expect([a.maten.lengte, b.maten.lengte]).toEqual([l(59), l(55)]);
  });
  it("OP3, MR22: een opening lager dan 20 weigert ('openingLaag', 'Maak de doos hoger'); het ontwerp blijft gelijk", () => {
    // 3 vakken, vak 2 niveau 1 van 44: het gat op niveau 2 loopt van 45,5 tot 64: 18,5 hoog (van 42: 20,5, goed)
    const basis = (h: number) => pasToeAlle(leeg3(), [[NIVEAU, "0.1.0"], [hoogte(h), "0.1.0"]]);
    const o = basis(44);
    const voor = structuredClone(o);
    const uit = pasToe(o, lade("voor"), "0.1.1") as Weigering;
    expect(uit.reden).toBe("weiger.openingLaag.reden");
    expect(uit.remedie).toBe("weiger.openingLaag.remedie");
    expect(uit.waarden).toMatchObject({ maat: 18.5, min: 20 });
    expect(o).toEqual(voor);
    expect(nl["weiger.openingLaag.remedie"]).toBe("Maak de doos hoger.");
    expect(isWeigering(pasToe(basis(42), lade("voor"), "0.1.1"))).toBe(false);
  });
  it("OP3: de lade staat midden voor haar opening (3D)", () => {
    const r = rTwee();
    const ids = new Set(r.lades!.find((x) => x.id === "0.2.0")!.blokken);
    const bl = r.blokken.filter((b) => ids.has(b.id) && /^LV/.test(b.code));
    const midden = (Math.min(...bl.map((b) => b.min[0])) + Math.max(...bl.map((b) => b.max[0]))) / 2;
    // de opening 141 … 196 vanaf de linkerrand van de voorwand (buiten); de wand begint op x = A.min − t (de bak)
    const A = r.blokken.find((b) => b.id === "A")!;
    expect(midden - (A.min[0] - t)).toBeCloseTo((141 + 196) / 2, 6);
  });
});

describe("OP4, OP7: de plaat met een uitsparing of gat (stuklijst, 3D)", () => {
  it("OP4: de voorwand is een eigen plaat 204 × 72 met de uitsparing; de achterwand blijft B 204 × 72", () => {
    const r = rUitsp();
    const met = r.karton.filter((d) => d.uitsparingen?.length);
    expect(met.map((d) => [d.lengte, d.breedte, d.aantal, d.uitsparingen])).toEqual([[204, 72, 1, [{ x: 71.5, y: 0, l: 61, b: 29.5 }]]]);
    expect(r.karton.filter((d) => d.lengte === 204 && d.breedte === 72 && !d.uitsparingen && !d.gaten).map((d) => d.aantal)).toEqual([1]);
  });
  it("OP4: op niveau 2: een plaat met een gat", () => {
    const met = rGat().karton.filter((d) => d.gaten?.length);
    expect(met).toHaveLength(1);
    expect(met[0]!.gaten![0]!.l).toBe(61);
  });
  it("OP7: de voorwand is één stuk zonder naad (blokken met `stuk`); geen karton ligt in de opening", () => {
    const r = rUitsp();
    const delen = r.blokken.filter((b) => b.stuk);
    expect(delen.length).toBeGreaterThan(1);
    expect(new Set(delen.map((b) => b.stuk)).size).toBe(1);
    // de opening in de wereld: x 71,5 … 132,5 vanaf de buitenkant links, y 0 … 29,5 vanaf de onderrand, door de wand
    const A = r.blokken.find((b) => b.id === "A")!;
    const wand = delen[0]!;
    const x0 = A.min[0] - t;
    const y0 = Math.min(...delen.map((b) => b.min[1]));
    const gebied = { min: [x0 + 71.5 + 0.01, y0 + 0.01, wand.min[2]], max: [x0 + 132.5 - 0.01, y0 + 29.5 - 0.01, wand.max[2]] };
    const lade = new Set(r.lades!.flatMap((l) => l.blokken));
    expect(r.blokken.filter((b) => b.materiaal === "karton" && !lade.has(b.id) && overlap(b, gebied) > 0.01).map((b) => b.id)).toEqual([]);
  });
});

describe("OP9, V52: INV7 hoort bij de invarianten", () => {
  it("INV7 staat in INV_CODES; geen fout bij een uitsparing, een gat, twee openingen en de lades links en achter", () => {
    expect(INV_CODES).toContain("INV7");
    for (const r of [rUitsp(), rGat(), rTwee(), rLinksAchter(), rSier()]) expect(invarianten(r, ["INV7" as never])).toEqual([]);
  });
  it("INV7: een ander blok in de opening is een fout", () => {
    const r = rUitsp();
    const A = r.blokken.find((b) => b.id === "A")!;
    const vreemd: Blok3D = { ...A, id: "vreemd", min: [A.min[0] + 90, A.min[1], A.max[2] - 1], max: [A.min[0] + 95, A.min[1] + 10, A.max[2] + 3] };
    expect(invarianten({ ...r, blokken: [...r.blokken, vreemd] }, ["INV7" as never]).length).toBeGreaterThan(0);
  });
});

describe("OP6, V93: bekleden: buiten de opening met flappen; binnen houdt het kruis zijn arm, na drogen gelijk afsnijden", () => {
  it("BK1, MD15: het buitenvel krijgt de opening met x0 en x1 (buitenmaat van de wand)", () => {
    const v = rUitsp().bekleding.find((x) => x.id === "bak.buiten")!;
    expect(v.openingen).toEqual([{ wand: "voor", z0: 0, z1: 29.5, x0: 71.5, x1: 132.5 }]);
  });
  it("V93: het binnenkruis houdt zijn arm voor; zijn uitslag krijgt een snede na drogen rond de opening (61 breed)", () => {
    const v = rUitsp().bekleding.find((x) => x.id === "bak.binnen")!;
    expect(v.extra?.zonderArm).toBeUndefined();
    const [kruis] = uitslagVan(uitsp(), rUitsp(), "bak.binnen");
    const s = kruis!.naDrogenSnijden;
    expect(s).toHaveLength(4);
    const xs = s.flatMap((l) => [l.van.x, l.naar.x]);
    const ys = s.flatMap((l) => [l.van.y, l.naar.y]);
    const maten = [r6(Math.max(...xs) - Math.min(...xs)), r6(Math.max(...ys) - Math.min(...ys))].sort((a, b) => a - b);
    // 61 langs de wand; in de hoogte van de binnenkant van de bodem (t) tot 29,5: 27,5
    expect(maten).toEqual([27.5, 61]);
  });
  it("OP6: op niveau 2 (een gat) krijgt het buitenvel het gat met de flappen; de sneden na drogen (V47)", () => {
    const v = rGat().bekleding.find((x) => x.id === "bak.buiten")!;
    expect(v.openingen?.[0]).toMatchObject({ wand: "voor", x0: 71.5, x1: 132.5 });
    const [strook] = uitslagVan(gat(), rGat(), "bak.buiten");
    expect(strook!.naDrogenSnijden.length).toBeGreaterThanOrEqual(8);
  });
});

describe("V53: een lade op niveau 2 met een volle opening: gat in het buitenvel, omslag om de bovenrand van de strook onder", () => {
  it("V53: het gereedschap zet de lade op niveau 2; de voorwand wordt een strook onder en een strook boven", () => {
    const r = rNiveau2();
    const st = r.karton.filter((d) => /^W[BO]\d+$/.test(d.code));
    expect(st.map((d) => d.code.slice(0, 2)).sort()).toEqual(["WB", "WO"]);
  });
  it("V53: het buitenvel krijgt een gat tussen de zijwanden: vouwlijnen langs de opening, sneden na drogen", () => {
    const o = niveau2();
    const r = rNiveau2();
    const [strook] = uitslagVan(o, r, "bak.buiten");
    const zonder = uitslagVan(leeg, berekenTemplate(leeg), "bak.buiten")[0]!;
    expect(strook!.vouwlijnen.length).toBeGreaterThan(zonder.vouwlijnen.length);
    expect(strook!.naDrogenSnijden.length).toBeGreaterThan(zonder.naDrogenSnijden.length);
  });
  it("V53, LC4: de handleiding heeft een beeld zonder fouten (BC, HM)", () => {
    expect(maakBeeldmodel(niveau2(), rNiveau2(), { camera: false }).fouten).toEqual([]);
  });
  it("V96 (stap J): het gat tussen de stroken krijgt 'papier insnijden' en 'omvouwen', in de doos (op de stroken WO en WB)", () => {
    const stap = maakBeeldmodel(niveau2(), rNiveau2(), { camera: false }).model.stappen.find((s) => s.beelden.some((b) => b.zin.sleutel.startsWith("beeld.papierInsnijden")));
    expect(stap, "een stap met papier insnijden").toBeDefined();
    const [a, b] = stap!.beelden.filter((x) => x.zin.sleutel.startsWith("beeld.papierInsnijden") || x.zin.sleutel === "beeld.papierOmvouwen");
    // V33, V44: boven en onder 10,3 (ten hoogste de halve opening van 20,5), opzij 17 (t + o). (Tot 0.8.7: boven 4 bij
    // een strook boven van 3; die vervalt nu, HS4.)
    expect(a!.zin.sleutel).toBe("beeld.papierInsnijdenTwee");
    expect(a!.maten.map((m) => m.waarde).sort((x, y) => x - y)).toEqual([10.3, 17]);
    expect(b!.zin.sleutel).toBe("beeld.papierOmvouwen");
    // in de doos: de stroken onder en boven, geen losse plaat
    const codes = new Set(a!.delen.map((d) => d.blok.code));
    expect(codes.has("WO1") && codes.has("WB1")).toBe(true);
    expect([...codes].some((x) => x === "B2" || x === "B1")).toBe(false);
    expect(a!.noemt).toEqual(expect.arrayContaining(["WO1", "WB1"]));
  });
});

describe("LC6, V60: het kader van de lade met een volle opening", () => {
  // H27, LC6 (besluit V60): Lege basisdoos van binnen 36 × 130 × 70, één vak, lade voor: lade 29 breed: geweigerd;
  // van binnen 38 breed: 31
  const smal = (Li: number): Ontwerp => {
    const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
    return { ...leeg, parameters: { ...leeg.parameters, Li: par(Li), Wi: par(130), Hi: par(70) } };
  };
  it("LC6: binnen 36 breed: het gereedschap Lade weigert ('lade'), de lade zou 29 breed zijn", () => {
    const uit = pasToe(smal(36), lade("voor"), "0.0.0") as Weigering;
    expect(uit.reden).toBe("weiger.lade.reden");
    expect(uit.waarden).toMatchObject({ lengte: 29, minLengte: 30 });
  });
  it("LC6: binnen 38 breed: een volle opening, de lade is 31 breed", () => {
    const o = pasToe(smal(38), lade("voor"), "0.0.0") as Ontwerp;
    const r = berekenTemplate(o);
    expect(r.modulair?.openingen?.map((x) => x.soort)).toEqual(["vol"]);
    expect(ladeVan(o, "0.0.0").maten.lengte).toBe(31);
  });
  it("LC6: het regeldocument noemt het voorbeeld (V60)", () => {
    const LC6 = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8").split(/\r?\n/).find((r) => r.startsWith("| LC6 |")) ?? "";
    expect(LC6).toMatch(/Met een volle opening \(besluit V60\): Lege basisdoos van binnen 36 × 130 × 70/);
  });
});

describe("V55: een spiegel van binnenpapier op de binnenkant van elke strook bij een volle opening", () => {
  it("V55: Sieradendoos: een vlak van de groep binnen op de binnenkant van de strook boven (WB)", () => {
    const r = rSier();
    const wb = r.blokken.find((b) => /^WB/.test(b.code))!;
    const vlak = r.bekleding.find((v) => v.groep === "binnen" && v.blokken.some((b) => b.id === wb.id && b.zijde === "binnen"));
    expect(vlak, "een spiegel op WB").toBeDefined();
  });
  it("V55: op niveau 2 ook op de strook onder (WO)", () => {
    const r = rNiveau2();
    for (const code of ["WB", "WO"]) {
      const st = r.blokken.find((b) => b.code.startsWith(code))!;
      expect(r.bekleding.some((v) => v.groep === "binnen" && v.blokken.some((b) => b.id === st.id && b.zijde === "binnen")), code).toBe(true);
    }
  });
  it("V55: de spiegel is een eigen stap na het binnenkruis", () => {
    const ids = handleidingStappen(sier(), rSier()).map((s) => s.id);
    const kruis = ids.findIndex((id) => /bak\.binnen/.test(id));
    const spiegel = ids.findIndex((id) => /spiegel/.test(id) && /strook|W[BO]/.test(id));
    expect(kruis).toBeGreaterThan(-1);
    expect(spiegel).toBeGreaterThan(kruis);
  });
  it("V55: het vel heeft één inslag, om de rand bij de opening; de zin zegt dat (niet 'de korte zijden')", () => {
    const st = maakBeeldmodel(sier(), rSier(), { camera: false }).model.stappen.find((s) => /spiegel\.strook/.test(s.id))!;
    const sleutels = st.beelden.map((b) => b.zin.sleutel);
    expect(sleutels).toContain("beeld.inslagOpening");
    expect(sleutels).not.toContain("beeld.omslagKort");
    expect(sleutels).not.toContain("beeld.omslagLang");
  });
});

describe("OP8, OP6: de handleiding: opening snijden, papier insnijden; matrix 0", () => {
  const zinnen = (o: Ontwerp, r: TemplateResultaat) => maakBeeldmodel(o, r, { camera: false }).model.stappen.flatMap((s) => s.beelden.map((b) => b.zin.sleutel));
  it("SH3e: geen loep op het grote uitgesneden stuk van een uitsparing voor een lade (de loep zou één kleur tonen)", () => {
    const karton = maakBeeldmodel(linksAchter(), rLinksAchter(), { camera: false }).model.stappen.find((s) => s.id === "karton")!;
    const snijden = karton.beelden.filter((b) => b.zin.sleutel === "beeld.uitsparingRechthoek");
    expect(snijden).toHaveLength(2);
    for (const b of snijden) expect(b.loepDelen, b.id).toBeUndefined();
  });
  it("OP7: een plaat met twee uitsparingen is één plaat: haar code staat in elk beeld ten hoogste één keer", () => {
    const r = rTwee();
    const codes = new Set(r.blokken.filter((b) => b.stuk).map((b) => b.code));
    expect(codes.size).toBeGreaterThan(0);
    for (const st of maakBeeldmodel(twee(), r, { camera: false }).model.stappen) {
      for (const b of st.beelden) for (const code of codes) expect(b.delen.filter((d) => d.code === code).length, `${b.id} ${code}`).toBeLessThanOrEqual(1);
    }
  });
  it("OP4: een wand met een uitsparing of een gat heeft een naam in beide talen (geen sleutel in Nodig)", () => {
    expect(nl["deel.modulair.WU#"]).toBe("Wand met uitsparing");
    expect(en["deel.modulair.WU#"]).toBeTruthy();
    expect(nl["deel.modulair.WG#"]).toBe("Wand met gat");
    expect(en["deel.modulair.WG#"]).toBeTruthy();
  });
  it("OP6: de omslag om de randen van een uitsparing staat in de zin (het buitenvel)", () => {
    for (const [o, r, sleutel] of [[uitsp(), rUitsp(), "beeld.omslagOnderOpening"], [linksAchter(), rLinksAchter(), "beeld.omslagOnderOpeningen"]] as const) expect(zinnen(o, r)).toContain(sleutel);
  });
  it("OP6, V93: na het binnenvel: het binnenpapier in de opening na het drogen afsnijden (één beeld, de laatste van de stap)", () => {
    const st = maakBeeldmodel(uitsp(), rUitsp(), { camera: false }).model.stappen.find((s) => s.id === "bak.binnen:bak.binnen")!;
    const laatste = st.beelden.at(-1)!;
    expect(laatste.zin.sleutel).toBe("beeld.binnenpapierOpening");
    expect(laatste.papier.filter((q) => q.actie)).toHaveLength(1);
    const twee = maakBeeldmodel(linksAchter(), rLinksAchter(), { camera: false }).model.stappen.find((s) => s.id === "bak.binnen:bak.binnen")!;
    expect(twee.beelden.at(-1)!.zin.sleutel).toBe("beeld.binnenpapierOpeningen");
    expect(twee.beelden.at(-1)!.papier.filter((q) => q.actie)).toHaveLength(2);
  });
  it("OP6, V93: een volle opening (Sieradendoos) heeft dat beeld niet: daar is geen binnenpapier in de opening", () => {
    expect(zinnen(sier(), rSier())).not.toContain("beeld.binnenpapierOpening");
  });
  it("OP8: een uitsparing: een beeld 'uitsparing snijden' met een eigen zin (geen halve maan)", () => {
    const z = zinnen(uitsp(), rUitsp());
    expect(z).toContain("beeld.uitsparingRechthoek");
    expect(heeft("beeld.uitsparingRechthoek")).toBe(true);
  });
  it("OP8, OP6: een gat: 'opening snijden' en 'papier insnijden' (a en b)", () => {
    const z = zinnen(gat(), rGat());
    expect(z).toContain("beeld.openingSnijden");
    expect(z.some((s) => s.startsWith("beeld.papierInsnijden"))).toBe(true);
    expect(z).toContain("beeld.papierOmvouwen");
  });
  /** De wanden waarop een hoofdpaneel van het buitenvel ingekeept is (meer dan 4 hoeken), in het laatste beeld van de stap. */
  const ingekeept = (o: Ontwerp, r: TemplateResultaat): string[] => {
    const st = maakBeeldmodel(o, r, { camera: false }).model.stappen.find((s) => s.id.startsWith("bak.buiten"))!;
    // (het laatste beeld met het hele vel P1 om de bak; een wandpaneel staat rechtop: plat in x of z, hoger dan 20 mm)
    const laatste = st.beelden.filter((b) => b.papier.some((x) => x.id.startsWith("P1:"))).at(-1)!;
    const pap = laatste.papier.filter((x) => /^P1:[^:]+$/.test(x.id));
    const alle = pap.flatMap((x) => x.punten);
    const midden = [0, 2].map((k) => (Math.min(...alle.map((q) => q[k]!)) + Math.max(...alle.map((q) => q[k]!))) / 2);
    const kanten = new Set<string>();
    for (const x of pap) {
      const breed = (k: number) => Math.max(...x.punten.map((q) => q[k]!)) - Math.min(...x.punten.map((q) => q[k]!));
      const vlak = (k: number) => breed(k) < 0.5;
      if (x.punten.length <= 4 || breed(1) < 20) continue;
      if (vlak(2)) kanten.add(x.punten[0]![2]! > midden[1]! ? "voor" : "achter");
      else if (vlak(0)) kanten.add(x.punten[0]![0]! > midden[0]! ? "rechts" : "links");
    }
    return [...kanten].sort();
  };
  it("BK1, OP2: de strook ligt met de naad achter-links; de inkepingen liggen op de wand met de lades (blinde lezer I, 021–026)", () => {
    expect(ingekeept(twee(), rTwee())).toEqual(["voor"]);
    expect(ingekeept(uitsp(), rUitsp())).toEqual(["voor"]);
  });
  // F-2 met O-1 (0.9.7, stap C1; V672): was "de wanden die omhoog gaan zijn de lange wanden" (`beeld.vouwOp` met `rol.langeWand`).
  // De strook gaat om een staande hoek, niet omhoog: de zin noemt nu de lange wand B waar het vel tegenaan komt
  it("BK1 (blinde lezer I2, 3c), F-2 (V672): de strook begint tegen de lange wand B en gaat wand voor wand om (O-095-22, V793)", () => {
    const st = maakBeeldmodel(twee(), rTwee(), { camera: false }).model.stappen.find((s) => s.id.startsWith("bak.buiten"))!;
    expect(st.beelden.filter((b) => b.zin.sleutel === "beeld.vouwOp")).toEqual([]);
    // O-095-22 (0.9.7, stap C2; V793): was één beeld "bandOmHoek" tegen B; de vierde wand zat in "Vouw alle omslagen"
    const wanden = st.beelden.filter((b) => b.zin.sleutel === "beeld.strookWand").map((b) => b.zin.waarden!);
    expect(wanden.map((w) => w.n)).toEqual([2, 3, 4]);
    expect([st.beelden.find((b) => b.zin.sleutel === "beeld.strookBegin")!.zin.waarden!.plaat, ...wanden.map((w) => w.plaat)]).toEqual(["B", "C", "WU1", "C"]);
  });
  it("matrix 0: geen fouten in de beelden van de vijf ontwerpen", () => {
    for (const [o, r] of [[uitsp(), rUitsp()], [gat(), rGat()], [twee(), rTwee()], [linksAchter(), rLinksAchter()]] as const) expect(maakBeeldmodel(o, r, { camera: false }).fouten).toEqual([]);
  });
});
