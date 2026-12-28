// H27, 27.31 LO3 (V546; bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap C): een vrij aantal lades boven
// elkaar aan dezelfde kant, in elke modulaire doos. Met de echte kern: 4, 5 en 6 lades; het voorbeeld van LO3 (een romp
// van binnen 100 × 80 × 132, niveaus 26, 26, 26, 26 en de rest); zes lades van 15 bij niveaus van 19; het kader van 3
// niveaus per vak (MA8 d) blijft voor al het andere (een reeks lades telt als één niveau); het gereedschap Lade "boven
// elkaar" voegt het niveau en de lade in één stap toe; LK2 (de gelijkheid met de Ladekast O5) voor n = 4, 5 en 6; de
// handleiding van een doos met 5 lades loopt zonder fout. Een oude doos verandert niet (G22).
import { describe, expect, it } from "vitest";
import { ladeBovenKeuze } from "../src/boxbuilder/kern/modulair/bediening";
import { KADERS } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan, doosMaten, ladeKetting, telNiveaus, type CelMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { kaderFouten, LADE_KADER } from "../src/boxbuilder/kern/modulair/kaders";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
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
const karton = (r: TemplateResultaat, code: string) => {
  const k = r.karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code}; wel: ${r.karton.map((x) => x.code).join(", ")}`);
  return k;
};
const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
const leeg = voorbeeld("leeg");
const doos = (Li: number, Wi: number, Hi: number): Ontwerp => ({ ...leeg, parameters: { ...leeg.parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi) } });
const NIVEAU = { soort: "niveau" };
const LADE_VOOR = { soort: "lade", kant: "voor" };
const BOVEN = { soort: "lade", boven: true };
const paden = (n: number) => Array.from({ length: n }, (_, i) => `0.0.${i}`);
/**
 * LO3: n lades voor boven elkaar in het ene vak, zoals de gebruiker het doet: Lade op de cel, daarna n − 1 keer Lade
 * "boven elkaar" (het niveau en de lade in één stap). Met `hoogte`: na de tweede lade het onderste niveau vastgezet; de
 * volgende lades nemen die hoogte over (de reeks gaat door met gelijke lades).
 */
const reeks = (basis: Ontwerp, n: number, hoogte?: number): Ontwerp => {
  let o = stappen(basis, [[LADE_VOOR, "0.0.0"]]);
  for (let i = 1; i < n; i++) {
    o = stappen(o, [[BOVEN, `0.0.${i - 1}`]]);
    if (i === 1 && hoogte !== undefined) o = stappen(o, [[{ soort: "hoogte", waarde: hoogte }, "0.0.0"]]);
  }
  return o;
};

const t = 2;
const p = 0.2;
const ts = r6(t + 2 * p);
// de doos van LK1 (27.29): binnen 160 × 123 × 132
const LK = doos(160, 123, 132);
// de romp van de Ladetoren (LO1, LO2): binnen 100 × 80 × 132
const ROMP = doos(100, 80, 132);

describe("LO3, V546: een vrij aantal lades boven elkaar aan dezelfde kant", () => {
  it("LO3: de keten van lades heeft geen grootste aantal meer (2 of meer; was 2 of 3)", () => {
    const d = (niveau: number, vak = "0.0") => ({ vak, niveau, lade: true, vol: true, dek: "vast" as const });
    expect(ladeKetting([d(0)])).toBe(false);
    for (const n of [2, 3, 4, 5, 6, 8, 12]) expect(ladeKetting(Array.from({ length: n }, (_, i) => d(i))), `${n}`).toBe(true);
    // alles van 27.29 blijft: opeenvolgend, hetzelfde vak, elk een volle opening, een vast dek of geen
    expect(ladeKetting([d(0), d(1), d(2), d(4)])).toBe(false);
    expect(ladeKetting([d(0), d(1), d(2), d(3, "0.1")])).toBe(false);
    expect(ladeKetting([d(0), d(1), d(2), { ...d(3), vol: false }])).toBe(false);
    expect(ladeKetting([d(0), d(1), d(2), { ...d(3), dek: "klep" as const }])).toBe(false);
    expect(ladeKetting([d(0), d(1), d(2), d(3), { vak: "0.0", niveau: 4, lade: false, vol: false }])).toBe(false);
  });

  for (const n of [4, 5, 6]) {
    const o = veilig(() => reeks(LK, n));
    it(`${n} lades boven elkaar: één groep over de niveaus 1 … ${n}, ${n - 1} ladeplanken en de bovenplaat, geen steunen`, () => {
      expect(o).toBeDefined();
      const cellen = cellenVan(o);
      expect(cellen.map((c) => c.pad)).toEqual(paden(n));
      for (const c of cellen) {
        expect(c.lade?.kant, c.pad).toBe("voor");
        expect(c.lade?.vol, c.pad).toBe(true);
        expect([c.ladeGroep?.kant, c.ladeGroep?.van, c.ladeGroep?.tot], c.pad).toEqual(["voor", 0, n - 1]);
      }
      expect(cellen.map((c) => c.ladeGroep?.plank)).toEqual([...Array.from({ length: n - 1 }, () => "tussen"), "boven"]);
      expect(doosMaten(o).vakken[0]!.steunen).toEqual([]);
      // LO3, LC6: elke lade ten minste 15 hoog
      for (const c of cellen) expect(c.lade!.maten.hoogte, c.pad).toBeGreaterThanOrEqual(LADE_KADER.hoogte);
    });
    it(`${n} lades boven elkaar: geen kader, geen fout in het contract of de invarianten; LB1 … en LG1 × ${n}`, () => {
      expect(kaderFouten(o)).toEqual([]);
      const r = berekenTemplate(o);
      expect(invarianten(r)).toEqual([]);
      expect(onderdelenVan(r).fouten).toEqual([]);
      // LK1: de ladeplanken en de bovenplaat zijn samen LG1 (n − 1 + 1)
      expect(karton(r, "LG1").aantal).toBe(n);
      // de lades: de onderste n − 1 zijn gelijk (LB1 × n − 1 of × n), elk met 2 × LV en 2 × LZ
      const lb = r.karton.filter((k) => /^LB\d+$/.test(k.code));
      expect(lb.reduce((s, k) => s + k.aantal, 0)).toBe(n);
      expect(r.karton.filter((k) => /^LV\d+$/.test(k.code)).reduce((s, k) => s + k.aantal, 0)).toBe(2 * n);
      expect(r.karton.filter((k) => /^LZ\d+$/.test(k.code)).reduce((s, k) => s + k.aantal, 0)).toBe(2 * n);
    });
  }

  it("het voorbeeld van LO3: een romp van binnen 100 × 80 × 132, niveaus 26, 26, 26, 26 en de rest", () => {
    const o = reeks(ROMP, 5, 26);
    const cellen = cellenVan(o);
    // LO3, LK1: het ladevak = 26 − (t + 2p) = 23,6 → 23,5; de vloer erboven = de vloer + 23,5 + 2,4
    expect(cellen.slice(0, 4).map((c) => r6(c.netto.hoogte))).toEqual([23.5, 23.5, 23.5, 23.5]);
    expect(cellen.map((c) => r6(c.vloer))).toEqual([0, 25.9, 51.8, 77.7, 103.6]);
    // LO3, H11.5: lades 98 × 22 × 80 (23,5 − 1,4 = 22,1 → 22), 4 per romp
    for (const c of cellen.slice(0, 4)) expect([c.lade!.maten.lengte, c.lade!.maten.hoogte, c.lade!.maten.diepte], c.pad).toEqual([98, 22, 80]);
    // LO3, LK1: de bovenste in de rest, onder de bovenplaat: Hr + p − (t + 2p) − de vloer = 131,8 + 0,2 − 2,4 − 103,6 = 26;
    // de lade 26 − 1,4 = 24,6 → 24,5
    const boven = cellen[4]!;
    expect(r6(boven.netto.hoogte)).toBe(26);
    expect([boven.lade!.maten.lengte, boven.lade!.maten.hoogte, boven.lade!.maten.diepte]).toEqual([98, 24.5, 80]);
    // LO3, RP5: per romp 4 ladeplanken en 1 bovenplaat van 99,5 × 81,5 (twee rompen: 8 en 2)
    const r = berekenTemplate(o);
    const lg = karton(r, "LG1");
    expect([lg.lengte, lg.breedte, lg.aantal]).toEqual([99.5, 81.5, 5]);
    expect(cellen.filter((c) => c.ladeGroep?.plank === "tussen").length).toBe(4);
    expect(cellen.filter((c) => c.ladeGroep?.plank === "boven").length).toBe(1);
    // de 4 gelijke lades zijn één deel (× 4), de bovenste een eigen deel
    const lb = r.karton.filter((k) => /^LB\d+$/.test(k.code)).map((k) => [k.lengte, k.breedte, k.aantal]);
    expect(lb.reduce((s, k) => s + k[2]!, 0)).toBe(5);
    expect(kaderFouten(o)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
  });

  it("zes lades van 15 bij niveaus van 19 (LC6): 15 + 1,4 = 16,4 → ladevak 16,5; 16,5 + 2,4 = 18,9 → 19", () => {
    // de bovenste onder de bovenplaat: Hr + p − (t + 2p) − 5 × 18,9 = 113,3 + 0,2 − 2,4 − 94,5 = 16,6 → lade 15
    const o = reeks(doos(160, 123, 113.5), 6, 19);
    const cellen = cellenVan(o);
    expect(cellen.map((c) => r6(c.netto.hoogte))).toEqual([16.5, 16.5, 16.5, 16.5, 16.5, 16.6]);
    expect(cellen.map((c) => c.lade!.maten.hoogte)).toEqual([15, 15, 15, 15, 15, 15]);
    expect(kaderFouten(o)).toEqual([]);
    // één lager (18): het ladevak 15,5, de lade 14: geweigerd (LC6)
    expect(reden(o, { soort: "hoogte", waarde: 18 }, "0.0.0")).toBe("weiger.lade.reden");
  });
});

describe("LO3, MA8 (d): het kader van 3 niveaus per vak blijft voor al het andere", () => {
  it("KADERS.niveaus blijft 3; een reeks lades telt als één niveau", () => {
    expect(KADERS.niveaus).toBe(3);
    const vak = (o: Ontwerp) => doosMaten(o).vakken[0]!.niveaus;
    expect(telNiveaus(vak(reeks(LK, 5)))).toBe(1);
    expect(telNiveaus(vak(stappen(LK, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"]])))).toBe(3);
    // 2 lades en een leeg niveau erboven: 2
    expect(telNiveaus(vak(stappen(LK, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"], [LADE_VOOR, "0.0.0"], [LADE_VOOR, "0.0.1"]])))).toBe(2);
  });
  it("een vierde gewoon niveau blijft geweigerd (weiger.niveaus)", () => {
    const drie = stappen(LK, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"]]);
    expect(reden(drie, NIVEAU, "0.0.2")).toBe("weiger.niveaus.reden");
    const w = pasToe(drie, gr(NIVEAU), "0.0.2");
    expect(isWeigering(w) && w.waarden).toEqual({ max: 3 });
    // ook met één lade erin (geen reeks)
    expect(reden(stappen(drie, [[LADE_VOOR, "0.0.0"]]), NIVEAU, "0.0.2")).toBe("weiger.niveaus.reden");
    // en met een reeks van 2 lades en een leeg niveau erboven: 2 → 3 kan, 3 → 4 niet
    const twee = stappen(drie, [[LADE_VOOR, "0.0.0"], [LADE_VOOR, "0.0.1"]]);
    expect(reden(twee, NIVEAU, "0.0.2")).toBe("toegestaan");
    expect(reden(stappen(twee, [[NIVEAU, "0.0.2"]]), NIVEAU, "0.0.3")).toBe("weiger.niveaus.reden");
  });
  it("boven een reeks van 5 lades kunnen nog 2 gewone niveaus (1 + 2 = 3), het derde niet", () => {
    const vijf = reeks(doos(160, 123, 200), 5, 20);
    const zes = stappen(vijf, [[NIVEAU, "0.0.4"]]);
    expect(cellenVan(zes).length).toBe(6);
    const zeven = stappen(zes, [[NIVEAU, "0.0.5"]]);
    expect(telNiveaus(doosMaten(zeven).vakken[0]!.niveaus)).toBe(3);
    expect(kaderFouten(zeven)).toEqual([]);
    expect(reden(zeven, NIVEAU, "0.0.6")).toBe("weiger.niveaus.reden");
    // LO3: een lade boven elkaar erbij kan nog wel (zij hoort bij de reeks): het niveau boven de reeks is leeg
    expect(reden(zeven, BOVEN, "0.0.0")).toBe("toegestaan");
  });
  it("uit een bestand: 4 niveaus zonder reeks geven het kader niveaus; 4 lades boven elkaar niet", () => {
    const drie = stappen(LK, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"]]);
    const vier: Ontwerp = { ...drie, modulair: { ...drie.modulair!, ruimte: { ...drie.modulair!.ruimte, inhoud: { "0.0": [{ drager: "kort" }, { drager: "kort" }, { drager: "kort" }, { drager: "kort" }] } } } };
    expect(kaderFouten(vier).filter((f) => f.code === "niveaus").map((f) => f.waarden)).toEqual([{ vak: 1, max: 3 }]);
    const lade = { soort: "lade" as const, kant: "voor" as const };
    const lades: Ontwerp = { ...drie, modulair: { ...drie.modulair!, ruimte: { ...drie.modulair!.ruimte, inhoud: { "0.0": [0, 1, 2, 3].map((i) => ({ ...(i < 3 ? { hoogte: par(32) } : {}), dek: { soort: "vast" as const }, module: lade })) } } } };
    expect(kaderFouten(lades).filter((f) => f.code === "niveaus")).toEqual([]);
    expect(cellenVan(lades).map((c) => c.ladeGroep?.tot)).toEqual([3, 3, 3, 3]);
    // de reeks breken (een lade aan een andere kant) zou 4 gewone niveaus geven: geweigerd
    expect(reden(lades, { soort: "lade", kant: "links" }, "0.0.1")).not.toBe("toegestaan");
  });
  it("G22: een oude doos met 3 niveaus zonder lades verandert niet", () => {
    const drie = stappen(LK, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"]]);
    expect(drie.modulair!.ruimte.inhoud).toEqual({ "0.0": [{}, { drager: "kort" }, { drager: "kort" }] });
    const cellen = cellenVan(drie);
    expect(cellen.map((c) => c.ladeGroep)).toEqual([undefined, undefined, undefined]);
    // MR18: (131,8) ÷ 3 = 43,9 → 43; steun 42,5, vloer 42,7
    expect(cellen.map((c) => r6(c.vloer))).toEqual([0, 42.7, 85.7]);
    expect(kaderFouten(drie)).toEqual([]);
    const r = berekenTemplate(drie);
    expect(r.karton.filter((k) => /^(LG|LB)\d/.test(k.code))).toEqual([]);
  });
});

describe("LO3: het gereedschap Lade \"boven elkaar\" voegt het niveau en de lade in één stap toe", () => {
  it("op een lade op het bovenste niveau: één niveau erbij met een lade aan dezelfde kant", () => {
    const een = stappen(LK, [[{ soort: "lade", kant: "rechts" }, "0.0.0"]]);
    const twee = stappen(een, [[BOVEN, "0.0.0"]]);
    expect(cellenVan(twee).map((c) => [c.pad, c.lade?.kant, c.ladeGroep?.plank])).toEqual([["0.0.0", "rechts", "tussen"], ["0.0.1", "rechts", "boven"]]);
    // het ontwerp van vóór de stap blijft gelijk (MR22)
    expect(cellenVan(een).length).toBe(1);
  });
  it("de nieuwe lade neemt de vastgezette hoogte van de reeks over; zonder vastgezette hoogte blijft alles afgeleid (MR18)", () => {
    const vast = reeks(ROMP, 4, 26);
    expect(vast.modulair!.ruimte.inhoud["0.0"]!.map((n) => n.hoogte?.waarde)).toEqual([26, 26, 26, undefined]);
    expect(reeks(ROMP, 4).modulair!.ruimte.inhoud["0.0"]!.map((n) => n.hoogte)).toEqual([undefined, undefined, undefined, undefined]);
  });
  it("de vierde, vijfde en zesde lade: elk één stap; op welke lade van de reeks dan ook", () => {
    let o = reeks(LK, 3);
    for (const [n, pad] of [[4, "0.0.2"], [5, "0.0.0"], [6, "0.0.3"]] as const) {
      o = stappen(o, [[BOVEN, pad]]);
      expect(cellenVan(o).map((c) => c.ladeGroep?.tot)).toEqual(Array.from({ length: n }, () => n - 1));
    }
  });
  it("is er boven de reeks al een leeg niveau, dan komt de lade daarin (geen nieuw niveau)", () => {
    const o = stappen(LK, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"], [LADE_VOOR, "0.0.0"]]);
    const na = stappen(o, [[BOVEN, "0.0.0"]]);
    expect(cellenVan(na).map((c) => c.lade?.kant)).toEqual(["voor", "voor", undefined]);
  });
  it("geweigerd met reden en remedie: geen lade in de cel; het niveau boven de reeks is bezet; de lade te laag (LC6)", () => {
    expect(reden(LK, BOVEN, "0.0.0")).toBe("weiger.ladeBovenElkaar.reden");
    const bezet = stappen(LK, [[NIVEAU, "0.0.0"], [LADE_VOOR, "0.0.0"], [{ soort: "bak" }, "0.0.1"]]);
    expect(reden(bezet, BOVEN, "0.0.0")).toBe("weiger.celVol.reden");
    // een lade aan een andere kant op het niveau erboven wordt niet stil omgezet
    const anders = stappen(LK, [[NIVEAU, "0.0.0"], [LADE_VOOR, "0.0.0"], [{ soort: "lade", kant: "links" }, "0.0.1"]]);
    expect(reden(anders, BOVEN, "0.0.0")).toBe("weiger.ladeBovenElkaar.reden");
    // LC6: een doos van binnen 40 hoog: 2 lades (niveau 19: ladevak 16,5, lade 15) passen, de derde niet
    const laag = doos(160, 123, 40);
    const twee = reeks(laag, 2);
    expect(reden(twee, BOVEN, "0.0.1")).toBe("weiger.lade.reden");
    for (const taal of [nl, en] as Record<string, string>[]) for (const k of ["weiger.ladeBovenElkaar.reden", "weiger.ladeBovenElkaar.remedie", "box.lade.bovenElkaar"]) expect(taal[k], k).toBeTruthy();
  });
  it("geen volle opening (twee vakken naast elkaar): geen reeks, dus het vierde niveau wordt geweigerd", () => {
    const twee = stappen(doos(200, 123, 132), [[{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, ""]]);
    const vakken = cellenVan(twee).map((c) => c.pad);
    expect(vakken.length).toBe(2);
    let o = stappen(twee, [[LADE_VOOR, vakken[0]!]]);
    const stam = vakken[0]!.slice(0, -1);
    // zonder volle opening zijn lades boven elkaar geen reeks (OP2: gedeeltelijke openingen): zij tellen elk als niveau
    o = stappen(o, [[BOVEN, `${stam}0`], [BOVEN, `${stam}1`]]);
    expect(cellenVan(o).filter((c) => c.pad.startsWith(stam)).map((c) => [c.lade?.vol, c.ladeGroep])).toEqual([[false, undefined], [false, undefined], [false, undefined]]);
    expect(reden(o, BOVEN, `${stam}2`)).toBe("weiger.niveaus.reden");
    expect(reden(o, NIVEAU, `${stam}2`)).toBe("weiger.niveaus.reden");
  });
  it("de bediening: de keuze Lade boven elkaar op een lade van de doos, met de weigering van pasToe", () => {
    expect(ladeBovenKeuze(LK, "0.0.0")).toBeUndefined();
    const een = stappen(LK, [[LADE_VOOR, "0.0.0"]]);
    const k = ladeBovenKeuze(een, "0.0.0")!;
    expect(k.gereedschap).toEqual({ soort: "lade", boven: true });
    expect(k.weigering).toBeUndefined();
    const laag = reeks(doos(160, 123, 40), 2);
    expect(ladeBovenKeuze(laag, "0.0.1")?.weigering?.reden).toBe("weiger.lade.reden");
  });
});

describe("LO3, LK2 (MT11, V453): de gelijkheid met de Ladekast (O5) geldt voor elk aantal", () => {
  const o5basis = nieuwOntwerpVan("o5", "nl");
  for (const n of [4, 5, 6]) {
    // de Ladekast met Bi 160, D 125, n lades en Hk 42 (het ladevak 41,5 komt uit niveaus van 44)
    const o5 = veilig(() => berekenTemplate({ ...o5basis, parameters: { ...o5basis.parameters, n: par(n) } as Ontwerp["parameters"] }));
    // de modulaire doos: binnen 160 × 123, n niveaus van 44 (het bovenste de rest): Hr + p − (t + 2p) − (n − 1) × 43,9 = 41,8
    const Hi = r6(41.8 + ts + (n - 1) * 43.9);
    const o = veilig(() => reeks(doos(160, 123, Hi), n, 44));
    const r = veilig(() => berekenTemplate(o));
    it(`n = ${n}: LB1 154 × 119 (${n}×), LV1 158 × 40 (${2 * n}×), LZ1 119 × 40 (${2 * n}×) = LB, LV, LZ van O5`, () => {
      const modulair = ["LB1", "LV1", "LZ1"].map((c) => [c, karton(r, c).lengte, karton(r, c).breedte, karton(r, c).aantal]);
      const ladekast = ["LB", "LV", "LZ"].map((c) => [`${c}1`, karton(o5, c).lengte, karton(o5, c).breedte, karton(o5, c).aantal]);
      expect(modulair).toEqual(ladekast);
      expect(modulair).toEqual([["LB1", 154, 119, n], ["LV1", 158, 40, 2 * n], ["LZ1", 119, 40, 2 * n]]);
      expect(r.karton.filter((k) => /^L[BVZ]\d/.test(k.code)).map((k) => k.code).sort()).toEqual(["LB1", "LV1", "LZ1"]);
    });
    it(`n = ${n}: dezelfde buitenmaat als de Ladekast; ${n} platen LG1 159,5 × 124,5 (P: 160 × 125)`, () => {
      const m = (x: TemplateResultaat) => [x.buitenmaat.lengte, x.buitenmaat.breedte, x.buitenmaat.hoogte];
      // LK2: lengte en breedte zijn gelijk. De hoogte: de Ladekast is n × (Hk + t) + t = 44n + 2 hoog; de modulaire doos
      // met hetzelfde ladevak (41,5; de ladeplank is bekleed: 2,4) 43,9(n − 1) + 41,8 + 2,4 + 2 = 43,9n + 2,3: 0,1 per
      // lade lager. Tot en met n = 5 is dat na het afronden op 0,5 gelijk; bij n = 6 is de doos 265,5 en de Ladekast 266
      // (gemeld als open punt bij LO3: "de gelijkheid geldt voor elk aantal")
      expect(m(r).slice(0, 2)).toEqual(m(o5).slice(0, 2));
      expect(r6(Hi + t)).toBe(r6(43.9 * n + 2.3));
      expect(o5.buitenmaat.hoogte).toBe(44 * n + 2);
      expect(r6(o5.buitenmaat.hoogte - r.buitenmaat.hoogte)).toBe(n < 6 ? 0 : 0.5);
      expect([karton(r, "LG1").lengte, karton(r, "LG1").breedte, karton(r, "LG1").aantal]).toEqual([159.5, 124.5, n]);
      expect([karton(o5, "P").lengte - karton(r, "LG1").lengte, karton(o5, "P").breedte - karton(r, "LG1").breedte]).toEqual([0.5, 0.5]);
    });
  }
});

// LO3, V546, MA8 (d), MR30 (0.9.6, stap C, O-096-6): de gum op de bovenste lade van een reeks, en "Lade erboven" met een
// vastgezette hoogte die niet meer past.
describe("LO3, O-096-6: de gum op de bovenste lade van een reeks; Lade erboven valt terug op de afgeleide hoogte", () => {
  const HOOG = doos(160, 123, 200);
  /** 2 gewone niveaus en daarboven een reeks van n lades voor (het kader MA8 d is vol: 2 + 1 = 3). */
  // 0.9.7, stap C1 (V667, V692; O-096-4): het gereedschap weigert een NIEUWE reeks die boven een gewoon niveau begint en
  // tot het bovenste niveau reikt (`ladeReeksOnder`; de bovenplaat ligt dan in de opening, INV7). Een bestand dat haar al
  // heeft, wordt gebouwd zoals het was, en de gum en "Lade erboven" werken er als voorheen: de tweede lade van de reeks
  // komt hier daarom "uit een bestand" (het niveau dat "Lade erboven" tot 0.9.6 maakte), de volgende met het gereedschap
  const uitBestand = (o: Ontwerp): Ontwerp => {
    expect(reden(o, BOVEN, `0.0.${o.modulair!.ruimte.inhoud["0.0"]!.length - 1}`)).toBe("weiger.ladeReeksOnder.reden");
    return { ...o, modulair: { ...o.modulair!, ruimte: { ...o.modulair!.ruimte, inhoud: { "0.0": [...o.modulair!.ruimte.inhoud["0.0"]!, { drager: "kort", dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] } } } } as Ontwerp;
  };
  const tweeEnReeks = (n: number): Ontwerp => {
    let o = stappen(HOOG, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"], [LADE_VOOR, "0.0.2"]]);
    if (n > 1) o = uitBestand(o);
    for (let i = 2; i < n; i++) o = stappen(o, [[BOVEN, `0.0.${i + 1}`]]);
    return o;
  };
  const niveaus = (o: Ontwerp) => o.modulair!.ruimte.inhoud["0.0"]!;
  const GUM = { soort: "gum" };

  it("2 gewone niveaus en een reeks van 3 lades: het kader telt 3; alleen de bovenste lade weghalen zou 4 geven", () => {
    const o = tweeEnReeks(3);
    expect(niveaus(o).length).toBe(5);
    expect(telNiveaus(doosMaten(o).vakken[0]!.niveaus)).toBe(3);
    expect(kaderFouten(o).filter((f) => f.code === "niveaus")).toEqual([]);
    // alleen de lade weg (zoals de gum vóór dit herstel): 2 gewone niveaus, een reeks van 2 en een leeg niveau = 4
    const alleenLade: Ontwerp = { ...o, modulair: { ...o.modulair!, ruimte: { ...o.modulair!.ruimte, inhoud: { "0.0": niveaus(o).map((n, i) => (i === 4 ? { drager: n.drager!, dek: n.dek! } : n)) } } } };
    expect(telNiveaus(doosMaten(alleenLade).vakken[0]!.niveaus)).toBe(4);
    expect(kaderFouten(alleenLade).filter((f) => f.code === "niveaus").map((f) => f.waarden.max)).toEqual([KADERS.niveaus]);
  });

  it("de gum op de bovenste lade van de reeks haalt de lade, haar dek en het niveau in één stap weg", () => {
    const o = tweeEnReeks(3);
    const na = stappen(o, [[GUM, "0.0.4"]]);
    expect(niveaus(na).length).toBe(4);
    // de rest van het vak is letterlijk gelijk; het niveau dat nu het bovenste is, heeft geen hoogte (MA5)
    expect(niveaus(na).slice(0, 3)).toEqual(niveaus(o).slice(0, 3));
    expect(niveaus(na)[3]).toEqual({ drager: "kort", dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } });
    expect(niveaus(na)[3]!.hoogte).toBeUndefined();
    expect(cellenVan(na).map((c) => !!c.lade)).toEqual([false, false, true, true]);
    expect(telNiveaus(doosMaten(na).vakken[0]!.niveaus)).toBe(3);
    expect(kaderFouten(na)).toEqual([]);
    // het ontwerp van vóór de stap blijft gelijk (MR22)
    expect(niveaus(o).length).toBe(5);
    // nog een keer: de reeks van 2 wordt één lade; daarna is het geen reeks meer en haalt de gum alleen de lade weg (MR30)
    const een = stappen(na, [[GUM, "0.0.3"]]);
    expect(niveaus(een).map((n) => n.module?.soort)).toEqual([undefined, undefined, "lade"]);
    const geen = stappen(een, [[GUM, "0.0.2"]]);
    expect(niveaus(geen).length).toBe(3);
    expect(niveaus(geen)[2]).toEqual({ drager: "kort", dek: { soort: "vast" } });
  });

  it("een vastgezette hoogte op het niveau onder de bovenste lade blijft; die van het nieuwe bovenste niveau vervalt (MA5)", () => {
    let o = tweeEnReeks(3);
    o = stappen(o, [[{ soort: "hoogte", waarde: 30 }, "0.0.2"], [{ soort: "hoogte", waarde: 30 }, "0.0.3"]]);
    const na = stappen(o, [[GUM, "0.0.4"]]);
    expect(niveaus(na).map((n) => n.hoogte?.waarde)).toEqual([niveaus(o)[0]!.hoogte?.waarde, niveaus(o)[1]!.hoogte?.waarde, 30, undefined]);
  });

  it("stap D (V580): de gum op de bovenste lade van een reeks haalt altijd de lade, haar dek en het niveau in één stap weg (het spiegelbeeld van Lade erboven)", () => {
    // een reeks van 3 lades op niveau 1 … 3: geen dicht, leeg niveau boven de reeks (dat was nergens meer weg te halen)
    const drie = reeks(LK, 3);
    const na = stappen(drie, [[GUM, "0.0.2"]]);
    expect(na.modulair!.ruimte.inhoud["0.0"]!.map((n) => n.module?.soort)).toEqual(["lade", "lade"]);
    // 1 gewoon niveau en een reeks van 2: de bovenste lade weg met haar niveau
    let o = stappen(HOOG, [[NIVEAU, "0.0.0"], [LADE_VOOR, "0.0.1"]]);
    o = uitBestand(o);
    const weg = stappen(o, [[GUM, "0.0.2"]]);
    expect(niveaus(weg).map((n) => n.module?.soort)).toEqual([undefined, "lade"]);
    // van 6 lades terug naar 1, lade voor lade: nooit een weigering, nooit een leeg niveau (de blinde gebruiker liep vast bij 4)
    let zes = reeks(LK, 6);
    for (let n = 6; n > 1; n--) {
      zes = stappen(zes, [[GUM, `0.0.${n - 1}`]]);
      expect(zes.modulair!.ruimte.inhoud["0.0"]!.map((x) => x.module?.soort)).toEqual(Array.from({ length: n - 1 }, () => "lade"));
    }
    // één lade (geen reeks): de gum haalt alleen de lade weg (MR30, ongewijzigd)
    const leeg = stappen(zes, [[GUM, "0.0.0"]]);
    expect(leeg.modulair!.ruimte.inhoud["0.0"]!.length).toBe(1);
    expect(leeg.modulair!.ruimte.inhoud["0.0"]![0]!.module).toBeUndefined();
  });

  it("stap D (V580, O-096-4): de gum op de onderste lade van een reeks van drie of meer is geweigerd met reden en remedie (`gumReeksOnder`); bij twee lades mag het", () => {
    const zes = reeks(LK, 6);
    const w = pasToe(zes, gr(GUM), "0.0.0");
    expect(isWeigering(w) && [w.reden, w.remedie]).toEqual(["weiger.gumReeksOnder.reden", "weiger.gumReeksOnder.remedie"]);
    for (const taal of [nl, en] as Record<string, string>[]) for (const k of ["weiger.gumReeksOnder.reden", "weiger.gumReeksOnder.remedie"]) expect(taal[k], k).toBeTruthy();
    // twee lades: de onderste weg laat één lade op niveau 2 (geen reeks; zoals 0.9.5)
    const twee = reeks(LK, 2);
    expect(isWeigering(pasToe(twee, gr(GUM), "0.0.0"))).toBe(false);
  });

  it("een lade midden in de reeks blijft geweigerd (met reden en remedie); alleen de bovenste op het bovenste niveau gaat in één stap", () => {
    const o = tweeEnReeks(3);
    for (const pad of ["0.0.2", "0.0.3"]) {
      const w = pasToe(o, gr(GUM), pad);
      expect(isWeigering(w), pad).toBe(true);
      if (isWeigering(w)) for (const taal of [nl, en] as Record<string, string>[]) for (const k of [w.reden, w.remedie]) expect(taal[k], k).toBeTruthy();
    }
    // de reeks onderin met 2 gewone niveaus erboven: de bovenste lade ligt niet op het bovenste niveau: geweigerd
    const onder = stappen(reeks(HOOG, 3, 20), [[NIVEAU, "0.0.2"], [NIVEAU, "0.0.3"]]);
    expect(telNiveaus(doosMaten(onder).vakken[0]!.niveaus)).toBe(3);
    expect(reden(onder, GUM, "0.0.2")).not.toBe("toegestaan");
  });

  it("Lade erboven neemt de vastgezette hoogte van de reeks over als die past", () => {
    const o = reeks(ROMP, 4, 26);
    expect(niveaus(o).map((n) => n.hoogte?.waarde)).toEqual([26, 26, 26, undefined]);
    expect(niveaus(stappen(o, [[BOVEN, "0.0.3"]])).map((n) => n.hoogte?.waarde)).toEqual([26, 26, 26, 26, undefined]);
  });

  it("past de vastgezette hoogte niet, dan komt de lade er met de afgeleide hoogte (MR18), zonder weigering", () => {
    // de romp van LO2: binnen 132 hoog, niveaus 44, 44 en de rest (41,8): een vierde lade met 44 laat 0 over
    const drie = reeks(ROMP, 3, 44);
    expect(niveaus(drie).map((n) => n.hoogte?.waarde)).toEqual([44, 44, undefined]);
    // met de overgenomen hoogte past het niet: het niveau van 44 erbij laat voor de bovenste lade te weinig over (LC6)
    const metVast: Ontwerp = { ...drie, modulair: { ...drie.modulair!, ruimte: { ...drie.modulair!.ruimte, inhoud: { "0.0": [...niveaus(drie).map((n, i) => (i === 2 ? { ...n, hoogte: par(44) } : n)), { drager: "kort" as const, dek: { soort: "vast" as const }, module: { soort: "lade" as const, kant: "voor" as const } }] } } } };
    expect(kaderFouten(metVast).length).toBeGreaterThan(0);
    // het gereedschap valt terug op de afgeleide hoogte: het derde niveau blijft afgeleid
    const vier = stappen(drie, [[BOVEN, "0.0.2"]]);
    expect(niveaus(vier).map((n) => n.hoogte?.waarde)).toEqual([44, 44, undefined, undefined]);
    expect(cellenVan(vier).map((c) => !!c.lade)).toEqual([true, true, true, true]);
    expect(cellenVan(vier).map((c) => c.ladeGroep?.tot)).toEqual([3, 3, 3, 3]);
    expect(kaderFouten(vier)).toEqual([]);
    for (const c of cellenVan(vier)) expect(c.lade!.maten.hoogte).toBeGreaterThanOrEqual(LADE_KADER.hoogte);
    // de vastgezette niveaus van de reeks zijn niet veranderd
    expect(niveaus(vier).slice(0, 2)).toEqual(niveaus(drie).slice(0, 2));
  });

  it("past ook de afgeleide hoogte niet, dan de weigering van de lade (LC6), met reden en remedie", () => {
    const vier = stappen(reeks(ROMP, 3, 44), [[BOVEN, "0.0.2"]]);
    const w = pasToe(vier, gr(BOVEN), "0.0.3");
    expect(isWeigering(w) && w.reden).toBe("weiger.lade.reden");
    if (isWeigering(w)) for (const taal of [nl, en] as Record<string, string>[]) for (const k of [w.reden, w.remedie]) expect(taal[k], k).toBeTruthy();
    // de bediening toont dezelfde weigering
    expect(ladeBovenKeuze(vier, "0.0.3")?.weigering?.reden).toBe("weiger.lade.reden");
  });
});
