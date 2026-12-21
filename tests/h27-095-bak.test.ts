// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap C, deel 4 (MT50, MT54): de lade in een losse bak (27.29
// LN1–LN3; V444–V446; besluiten B2, B4, B5, B6). Met de echte code: de Naaidoos, de bak van vak 1 (cel "0.0.1") met 2
// niveaus en een lade rechts op niveau 1 (cel "0.0.1/0.0.0"). LN1: de maten van het voorbeeld, de opening in de wand
// van de bak (niet in de doos), F met de dikte van de bak; LN2: de beweging van de bak omhoog (B4: de formule van
// "Uit elkaar"), de drie fasen van standBij (B5), INV5 met de volgorde (en een negatief geval), INV7, "Uit elkaar"
// neemt de lade mee (B6), het contract en MR24 (de lade vóór de bak); LN3 en LN1: de weigeringen met kleine ontwerpen.
// Zonder lade in een bak verandert niets (G22).
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { invarianten, inv5 } from "../src/boxbuilder/kern/invarianten";
import { celOp, ladeIn, type Lade } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan, doosMaten, type CelMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { contractFouten } from "../src/boxbuilder/kern/modulair/contract";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { uitElkaar, uitElkaarWeg } from "../src/boxbuilder/kern/modulair/plaats";
import { LADE, LOSSE_BAK } from "../src/boxbuilder/kern/modulair/soorten";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { standBij, standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
const stappen = (o: Ontwerp, lijst: [Gereedschap, string][]): Ontwerp => lijst.reduce((x, [g, pad]) => alsOntwerp(pasToe(x, g, pad)), o);
const reden = (o: Ontwerp, g: Gereedschap, pad: string) => {
  const x = pasToe(o, g, pad);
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
const blok = (r: TemplateResultaat, id: string) => {
  const b = r.blokken.find((x) => x.id === id);
  if (!b) throw new Error(`geen blok ${id}; wel: ${r.blokken.map((x) => x.id).join(", ")}`);
  return b;
};
const ladeVan = (o: Ontwerp, pad: string): Lade | undefined => ladeIn(celOp(o.modulair!, pad)?.niveau);
const md5 = (x: unknown) => createHash("md5").update(JSON.stringify(x)).digest("hex");

const p = 0.2;
const BAK = "0.0.1";
const LP = "0.0.1/0.0.0";
const NIVEAU = gr({ soort: "niveau" });
const lade = (kant?: string) => gr(kant ? { soort: "lade", kant } : { soort: "lade" });

// ---- de voorbeelden (elk één keer gebouwd)
const naai = voorbeeld("naaidoos");
// LN1: de bak van vak 1 met 2 niveaus (afgeleid 24) en een lade rechts op niveau 1
const naai2 = stappen(naai, [[NIVEAU, LP]]);
const naaiLade = veilig(() => stappen(naai2, [[lade("rechts"), LP]]));
const r = veilig(() => berekenTemplate(naaiLade));
const lc = veilig(() => cel(naaiLade, LP).lade!);

describe("LN1: de maten van de lade in de bak van de Naaidoos (cel 0.0.1/0.0.0)", () => {
  it("het gereedschap zet de lade rechts; de dichte tussenbodem erboven (LC2)", () => {
    expect(ladeVan(naaiLade, LP)?.kant).toBe("rechts");
    expect(celOp(naaiLade.modulair!, LP)?.niveau.dek?.soort).toBe("vast");
  });
  it("steun 21; het dek van 21,2 tot 23,6 boven de vloer van de bak", () => {
    const c = cel(naaiLade, LP);
    expect(c.dek!.top).toBe(21);
    expect(r6(c.dek!.basis + c.dek!.top + p)).toBe(21.2);
    expect(r6(c.dek!.basis + c.dek!.top + p + 2 + 2 * p)).toBe(23.6);
  });
  it("ladevak 137,8 × 21,2, D 114 (met de dikte van de bak en sl van het ontwerp)", () => {
    expect([r6(lc.vak.lengte), r6(lc.vak.hoogte), r6(lc.vak.diepte)]).toEqual([137.8, 21.2, 114]);
    expect(lc.bak).toEqual({ pad: BAK, dikte: 2, sleutel: expect.any(String) });
  });
  it("lade 136 × 19,5 × 112; bodem 132 × 108; voor en achter 136 × 19,5; zijden 108 × 19,5", () => {
    const l = lc.maten;
    expect([l.lengte, l.hoogte, l.diepte]).toEqual([136, 19.5, 112]);
    expect([l.bodem.lengte, l.bodem.breedte]).toEqual([132, 108]);
    expect([l.voorAchter.lengte, l.voorAchter.breedte, l.zij.lengte, l.zij.breedte]).toEqual([136, 19.5, 108, 19.5]);
  });
  it("de wand C van de bak 143 × 50,5 is een volle opening: strook boven 27, opening 143 × 23,5", () => {
    expect([lc.kant, lc.vol, lc.soort]).toEqual(["rechts", true, "vol"]);
    expect(lc.wand).toEqual({ lengte: 143, hoogte: 50.5 });
    expect([lc.strookOnder, lc.strookBoven]).toEqual([0, 27]);
    expect(lc.opening).toEqual({ z0: 0, z1: 23.5 });
  });
  it("een lade met een eigen dikte: het ladevak en D houden de dikte van de bak (LC3, 27.23)", () => {
    const dik = stappen(naaiLade, [[gr({ soort: "dikte", doel: "module", waarde: 1.5 }), LP]]);
    const x = cel(dik, LP).lade!;
    expect([r6(x.vak.lengte), r6(x.vak.diepte)]).toEqual([137.8, 114]);
  });
});

describe("LN1: bouwen: de opening in de wand van de bak, niet in de doos", () => {
  it("de opening hoort bij de bak (WandOpening.gastheer), met de wand MC1b", () => {
    const op = r.modulair!.openingen!.find((o) => o.pad === LP)!;
    expect(op.gastheer).toEqual({ pad: BAK, blok: "MC1b", vlak: "losseBak", dikte: 2 });
    expect([op.z0, op.z1, op.strookBoven]).toEqual([0, 23.5, 27]);
  });
  it("de wand MC1b wordt een strook boven van 143 × 27; MC1 nog 1 keer; de doos houdt haar wanden", () => {
    expect(r.blokken.some((b) => b.id === "MC1b")).toBe(false);
    const s = blok(r, "MC1b.boven");
    expect(r6(s.max[1] - s.min[1])).toBe(27);
    const regel = r.karton.find((k) => k.code === s.code)!;
    expect([regel.lengte, regel.breedte, regel.aantal]).toEqual([143, 27, 1]);
    expect(r.karton.find((k) => k.code === "MC1")!.aantal).toBe(1);
    for (const id of ["B1", "B2", "C1", "C2"]) expect(r.blokken.some((b) => b.id === id), id).toBe(true);
  });
  it("de bekleding van de bak krijgt de opening; die van de doos niet", () => {
    expect(r.bekleding.find((v) => v.id === "losseBak.buiten")!.openingen).toContainEqual({ wand: "rechts", z0: 0, z1: 23.5 });
    expect(r.bekleding.find((v) => v.id === "bak.buiten")!.openingen ?? []).toEqual([]);
    expect(r.bekleding.find((v) => v.id === "losseBak.binnen")!.extra?.zonderArm).toBe("rechts");
  });
  it("F: het front van de lade ligt gelijk met de buitenkant van de wand van de bak", () => {
    expect(r6(blok(r, "LV1a").max[0])).toBe(r6(blok(r, "MC1b.boven").max[0]));
  });
  it("de lade hoort bij de bak (LadeSoort.gastheer); de stuklijst: LB1 132 × 108, LV1 136 × 19,5, LZ1 108 × 19,5", () => {
    expect(r.modulair!.lades![0]!.gastheer).toBe("losseBak");
    const k = (c: string) => r.karton.find((x) => x.code === c)!;
    expect([k("LB1").lengte, k("LB1").breedte]).toEqual([132, 108]);
    expect([k("LV1").lengte, k("LV1").breedte, k("LZ1").lengte, k("LZ1").breedte]).toEqual([136, 19.5, 108, 19.5]);
  });
  it("MR24: lade passen (in de bak) komt vóór bak passen", () => {
    const { samenvoegingen, fouten } = onderdelenVan(r);
    expect(fouten).toEqual([]);
    const lp = samenvoegingen.find((s) => s.id === "ladePassen")!;
    expect(lp.delen).toEqual(["losseBak", "lade"]);
    expect(samenvoegingen.find((s) => s.id === "bakPassen.losseBak")!.na).toContain("ladePassen");
  });
});

describe("LN2: de beweging (B4, B5, B6)", () => {
  const Hr = doosMaten(naai).Hr;
  const vloer = cel(naai, BAK).vloer;
  it("de bak krijgt een beweging bak.0.0.1 omhoog, na de lade; de lade naBak", () => {
    expect(r.lades!.map((l) => l.id)).toEqual([LP, "bak.0.0.1"]);
    const b = r.lades![1]!;
    expect(b.richting).toEqual([0, 1, 0]);
    expect(r.lades![0]!.naBak).toBe("bak.0.0.1");
    expect(b.naBak).toBeUndefined();
  });
  it("B4: de afstand is die van Uit elkaar (rand − karton van de bodem + 12): 63,9; het document zegt 64,1 (verschil p)", () => {
    const b = r.lades![1]!;
    expect([r6(Hr), r6(vloer)]).toEqual([99.8, 47.7]);
    expect(r6(b.afstand)).toBe(r6(Hr - vloer - p + 12));
    expect(r6(b.afstand)).toBe(63.9);
    expect(r6(uitElkaarWeg(berekenTemplate(naai)))).toBe(63.9);
  });
  it("de blokken van de bak: de bak, de lussen, de steunen en het dek erin; niet de lade", () => {
    const b = new Set(r.lades![1]!.blokken);
    for (const id of ["MA1", "MB1a", "MB1b", "MC1a", "MC1b.boven"]) expect(b.has(id), id).toBe(true);
    expect(r.lades![0]!.blokken.some((id) => b.has(id))).toBe(false);
    const dek = r.modulair!.dekken!.find((d) => d.gastheer === "losseBak")!;
    expect(b.has(dek.blok)).toBe(true);
  });
  it("zonder lade in de bak geen beweging van de bak (G22)", () => {
    expect((berekenTemplate(naai).lades ?? []).some((l) => l.id.startsWith("bak."))).toBe(false);
  });
  it("B5: drie fasen: t = 1/3 de kast open; 2/3 de bak boven; 1 de lade 60 % uit", () => {
    const een = standBij(r, 1 / 3);
    expect([r6(een.open), een.lades["bak.0.0.1"], een.lades[LP]]).toEqual([1, 0, 0]);
    const half = standBij(r, 0.5);
    expect(r6(half.lades["bak.0.0.1"]!)).toBe(0.5);
    const twee = standBij(r, 2 / 3);
    expect([r6(twee.lades["bak.0.0.1"]!), twee.lades[LP]]).toEqual([1, 0]);
    const drie = standBij(r, 1);
    expect([drie.lades["bak.0.0.1"], r6(drie.lades[LP]!)]).toEqual([1, 0.6]);
  });
  it("standVan: de lade schuift met de bak omhoog en dan 0,6 × 112 naar rechts", () => {
    const voor = blok(r, "LV1a");
    const na = standVan(r, 1).find((b) => b.id === "LV1a")!;
    expect(r6(na.min[1] - voor.min[1])).toBe(63.9);
    expect(r6(na.min[0] - voor.min[0])).toBe(r6(0.6 * 112));
    const bodem = standVan(r, 1).find((b) => b.id === "MA1")!;
    expect(r6(bodem.min[1] - blok(r, "MA1").min[1])).toBe(63.9);
  });
  it("G22: zonder naBak is standBij letter voor letter gelijk (de voorbeelden)", () => {
    const voor: Record<string, string> = {
      sieradendoos: "a53cdc5932f043126a7ef245a22e04e7",
      naaidoos: "178ca4a75fc7f12a5b25f4bb0d026c68",
      theedoos: "83e1a48f0a1024d91a92fd4377354a39",
      luikjes: "178ca4a75fc7f12a5b25f4bb0d026c68",
      magneetLade: "a53cdc5932f043126a7ef245a22e04e7",
      schrijfdoos: "178ca4a75fc7f12a5b25f4bb0d026c68",
    };
    for (const [naam, hash] of Object.entries(voor)) {
      const x = berekenTemplate(voorbeeld(naam as "naaidoos"));
      expect(md5([0, 0.2, 1 / 3, 0.5, 2 / 3, 0.8, 1].map((t) => standBij(x, t))), naam).toBe(hash);
    }
  });
  it("MT54: de invarianten (INV1–INV7) dicht: 0 fouten; INV5 (de banen tot open): 0 fouten", () => {
    expect(invarianten(r)).toEqual([]);
  });
  it("MT54: open (t = 1) overlapt niets (INV1 op de open stand)", () => {
    expect(invarianten({ ...r, blokken: standVan(r, 1) }, ["INV1"])).toEqual([]);
  });
  it("MT54, INV5: zonder dat de bak omhoog gaat botst de lade (de volgorde is bewezen)", () => {
    const zonder = { ...r, lades: r.lades!.map((l) => (l.id === "bak.0.0.1" ? { ...l, afstand: 0 } : l)) };
    expect(inv5(zonder).some((f) => f.startsWith(`lade ${LP}:`))).toBe(true);
  });
  it("INV7 rekent de opening in de wand van de bak: zonder de lade beweegt er niets door", () => {
    expect(invarianten(r, ["INV7"])).toEqual([]);
    const zonderLade = { ...r, lades: r.lades!.filter((l) => l.id !== LP) };
    expect(invarianten(zonderLade, ["INV7"]).some((f) => f.fout.includes(`rechts:${LP}`))).toBe(true);
  });
  it("B6: Uit elkaar neemt de lade met de bak mee", () => {
    const uit = uitElkaar(r, r.blokken, 1);
    const dy = (id: string) => r6(uit.find((b) => b.id === id)!.min[1] - blok(r, id).min[1]);
    expect(dy("MA1")).toBe(63.9);
    expect(dy("LV1a")).toBe(63.9);
  });
  it("B6: een bak die al met zijn eigen beweging boven is, tilt Uit elkaar niet nog eens", () => {
    const open = standVan(r, 1);
    const uit = uitElkaar(r, open, 1);
    const y = (lijst: typeof open, id: string) => r6(lijst.find((b) => b.id === id)!.min[1]);
    expect(y(uit, "MA1")).toBe(y(open, "MA1"));
    expect(y(uit, "LV1a")).toBe(y(open, "LV1a"));
  });
  it("het contract: de bak (volgorde 1, alleen zijn eigen blokken) en de lade (volgorde 2)", () => {
    const heeft = (taal: "nl" | "en", s: string) => s in (taal === "nl" ? nl : en);
    const inBak = (o: Ontwerp) => cellenVan(o).some((c) => c.lade?.bak);
    expect(LOSSE_BAK.voorbeelden.some(inBak)).toBe(true);
    expect(LADE.voorbeelden.some(inBak)).toBe(true);
    expect(contractFouten(LOSSE_BAK, { heeftTekst: heeft, bestaat: existsSync })).toEqual([]);
    expect(contractFouten(LADE, { heeftTekst: heeft, bestaat: existsSync })).toEqual([]);
    const bak = LOSSE_BAK.bereken(naaiLade).beweging;
    expect(bak.map((b) => [b.soort === "schuif" ? b.schuif.id : "", b.soort === "schuif" ? b.volgorde : 0])).toEqual([["bak.0.0.1", 1]]);
    const l = LADE.bereken(naaiLade).beweging;
    expect(l.map((b) => [b.soort === "schuif" ? b.schuif.id : "", b.soort === "schuif" ? b.volgorde : 0])).toEqual([[LP, 2]]);
    expect(LOSSE_BAK.tests).toContain("tests/h27-095-bak.test.ts");
  });
});

describe("LN1, LN3: de weigeringen (kleine ontwerpen)", () => {
  it("ladeInBak bestaat niet meer (V454); de nieuwe sleutels staan in nl en en", () => {
    expect("weiger.ladeInBak.reden" in nl).toBe(false);
    expect("weiger.ladeInBak.reden" in en).toBe(false);
  });
  it("LN3 ladeBakDek: één niveau in de bak (de dichte bovenkant 0,7 onder de rand)", () => {
    expect(reden(naai, lade("rechts"), LP)).toBe("weiger.ladeBakDek.reden");
  });
  it("LN3 ladeGreepwand: de lade voor (de korte wand B met de lussen); zonder kant kiest het gereedschap rechts", () => {
    expect(reden(naai2, lade("voor"), LP)).toBe("weiger.ladeGreepwand.reden");
    expect(reden(naai2, lade("achter"), LP)).toBe("weiger.ladeGreepwand.reden");
    expect(ladeVan(alsOntwerp(pasToe(naai2, lade(), LP)), LP)?.kant).toBe("rechts");
  });
  it("LN1 ladeInSchuifbak: de schuifbak van de Schrijfdoos; en de schuif aan na de lade", () => {
    expect(reden(voorbeeld("schrijfdoos"), lade(), "0.0.1/0.0.0")).toBe("weiger.ladeInSchuifbak.reden");
    expect(reden(naaiLade, gr({ soort: "schuif", aan: true }), BAK)).toBe("weiger.ladeInSchuifbak.reden");
  });
  it("LN1 ladeBakDiep: een bak in een bak (B2)", () => {
    expect(reden(voorbeeld("bakInBak"), lade(), "0.0.1/1.0.0/0.0.0")).toBe("weiger.ladeBakDiep.reden");
  });
  it("LN1 ladeLosseWand: een cel naast een losse wand van de bak", () => {
    const wand = stappen(naai, [[gr({ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [1, 1]) }), BAK], [gr({ soort: "losseWand", wand: 0, aan: true }), BAK]]);
    expect(reden(wand, lade("rechts"), LP)).toBe("weiger.ladeLosseWand.reden");
  });
  it("LN3 ladeBakGreep: een bak zonder greep; en de greep geen na de lade", () => {
    const zonder = stappen(naai2, [[gr({ soort: "lussen", aan: false }), BAK]]);
    expect(reden(zonder, lade("rechts"), LP)).toBe("weiger.ladeBakGreep.reden");
    expect(reden(naaiLade, gr({ soort: "greep", greep: "geen" }), BAK)).toBe("weiger.ladeBakGreep.reden");
    expect(reden(naaiLade, gr({ soort: "lussen", aan: false }), BAK)).toBe("weiger.ladeBakGreep.reden");
  });
  it("LN3: een duimuitsparing mag (het dek ten minste de straal onder de rand)", () => {
    const duim = stappen(naai2, [[gr({ soort: "greep", greep: "duim" }), BAK]]);
    expect(reden(duim, lade("rechts"), LP)).toBe("toegestaan");
    expect(reden(stappen(naai, [[gr({ soort: "greep", greep: "duim" }), BAK]]), lade("rechts"), LP)).toBe("weiger.ladeBakDek.reden");
  });
  it("LN3 ladeBakDek ook na een ander gereedschap: het niveau boven de lade weg", () => {
    expect(reden(naaiLade, gr({ soort: "gum" }), "0.0.1/0.0.1")).toBe("weiger.ladeBakDek.reden");
  });
  it("LN3 ladeBakKnop: een knop op de lade", () => {
    expect(reden(naaiLade, gr({ soort: "greep", greep: "knop" }), LP)).toBe("weiger.ladeBakKnop.reden");
  });
  it("LN3 ladeBakOnderDek: de bak onder een vast dek van de doos", () => {
    const duim = stappen(naai2, [[gr({ soort: "greep", greep: "duim" }), BAK]]);
    const dek = stappen(duim, [[gr({ soort: "dek", dek: { soort: "vast" } }), BAK]]);
    expect(reden(dek, lade("rechts"), LP)).toBe("weiger.ladeBakOnderDek.reden");
    const met = stappen(duim, [[lade("rechts"), LP]]);
    expect(reden(met, gr({ soort: "dek", dek: { soort: "vast" } }), BAK)).toBe("weiger.ladeBakOnderDek.reden");
  });
  it("FP1 frontplaatBak: de frontplaat op een echte lade in een bak (deel 3)", () => {
    expect(reden(naaiLade, gr({ soort: "frontplaat" }), LP)).toBe("weiger.frontplaatBak.reden");
  });
  it("LC1 (d) en MR28 gelden niet in een bak: de lade mag rechts naast de kast (basis scharnier) en onder het deksel", () => {
    const deksel = stappen(naaiLade, [[gr({ soort: "basis", basis: "bak" }), ""], [gr({ soort: "deksel", aan: true }), ""]]);
    expect(cel(deksel, LP).lade).toBeDefined();
  });
});
