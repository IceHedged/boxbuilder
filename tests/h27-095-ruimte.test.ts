// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap C, deel 2 (MT50): de ruimte in een lade (27.29 LR1–LR3; V447,
// V448; besluiten B1 en B3). De voorbeelden van LR1–LR3 met de echte code: de maten van de ruimte na de plaatsing van de
// opening (OP3), het gereedschap (B1: een lade krijgt een ruimte bij een niveau of een bakje; de vakindeling verhuist
// mee), de weigeringen `ladeRuimte` en `ladeVakindeling`, de melding `ladeInhoud` (één per lade), de stuklijst en 3D
// (de inhoud schuift mee; LB1, LV1, LZ1 blijven) en het contract van de module lade.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { celOp, ladeIn, type Lade, type Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan, doosMaten, alleRuimteMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { contractFouten } from "../src/boxbuilder/kern/modulair/contract";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { LADE } from "../src/boxbuilder/kern/modulair/soorten";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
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
const stappen = (o: Ontwerp, lijst: [Gereedschap, string][]): Ontwerp => lijst.reduce((x, [g, pad]) => alsOntwerp(pasToe(x, g, pad)), o);
const reden = (o: Ontwerp, g: Gereedschap, pad: string) => {
  const x = pasToe(o, g, pad);
  return isWeigering(x) ? x.reden : "toegestaan";
};
const cel = (o: Ontwerp, pad: string) => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}; wel: ${cellenVan(o).map((x) => x.pad).join(", ")}`);
  return c;
};
const karton = (r: TemplateResultaat, code: string) => {
  const k = r.karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code}; wel: ${r.karton.map((x) => x.code).join(", ")}`);
  return k;
};
const ladeVan = (o: Ontwerp, pad = "0.0.0"): Lade => ladeIn(celOp(o.modulair!, pad)!.niveau)!;
const NIVEAU: Gereedschap = { soort: "niveau" };
const BAK: Gereedschap = { soort: "bak" };
const meldingen = (r: TemplateResultaat, code: string) => r.meldingen.filter((m) => m.code === code);

/** Het bouwen van een voorbeeld mag de hele file niet stoppen (MT50: elke test apart rood of groen). */
const veilig = <T>(f: () => T): T => {
  try {
    return f();
  } catch {
    return undefined as T;
  }
};

// ---- de voorbeelden van LR1–LR3 (elk één keer gebouwd)
const sier = voorbeeld("sieradendoos");
// B1: een bakje in een cel van de lade geeft de lade een ruimte (één vak)
const eenBakje = veilig(() => stappen(sier, [[BAK, "0.0.0/0.0.0"]]));
// LR1 (a): twee vakken in één rij (Vakken op de lade werkt op haar ruimte, LR3), in elk vak een bakje
const tweeVakken = veilig(() => stappen(eenBakje, [[{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0"], [BAK, "0.0.0/0.1.0"]]));
const rTwee = veilig(() => berekenTemplate(tweeVakken));
// LR2: twee afgeleide niveaus in de lade
const tweeNiveaus = veilig(() => stappen(sier, [[NIVEAU, "0.0.0/0.0.0"]]));
const rNiveaus = veilig(() => berekenTemplate(tweeNiveaus));
// LR2: het niveau van de doos op 50 (vast); twee niveaus in de lade en een bakje op niveau 2
const hoog = veilig(() => stappen(sier, [[{ soort: "hoogte", waarde: 50 }, "0.0.0"], [NIVEAU, "0.0.0/0.0.0"], [BAK, "0.0.0/0.0.1"]]));
const rHoog = veilig(() => berekenTemplate(hoog));
const rSier = berekenTemplate(sier);

describe("LR1: de ruimte van de lade (netto = de lade binnen − 2p, Hr = H − t − p)", () => {
  it("B1: een bakje in een cel van de lade geeft de lade een ruimte met één vak; de lade houdt geen vakindeling", () => {
    const l = ladeVan(eenBakje);
    expect(l.ruimte?.vakindeling).toEqual(gelijkeIndeling("lengte", [1]));
    expect(l.vakindeling).toBeUndefined();
    expect(ladeIn(celOp(eenBakje.modulair!, "0.0.0/0.0.0")!.niveau)).toBeUndefined();
  });
  it("de Sieradendoos: lade 253 × 37,5 × 160; de ruimte netto 248,6 × 155,6, Hr 35,3", () => {
    const lc = cel(eenBakje, "0.0.0").lade!;
    expect([lc.maten.lengte, lc.maten.hoogte, lc.maten.diepte]).toEqual([253, 37.5, 160]);
    expect(lc.ruimte).toBeDefined();
    expect([r6(lc.ruimte!.netto.lengte), r6(lc.ruimte!.netto.breedte), r6(lc.ruimte!.Hr)]).toEqual([248.6, 155.6, 35.3]);
    // MA7: de ruimte is een segment met het pad van de lade; zij telt als laag (B3, MA8 a)
    expect([lc.ruimte!.pad, lc.ruimte!.segment, lc.ruimte!.diepte]).toEqual(["0.0.0", "0.0.0", 1]);
  });
  it("(a) twee vakken van 123,1 × 155,6; schot LS1 155,5 × 34; bakje binnen 116,5 × 149 × 32, speling 1,1", () => {
    const rm = cel(tweeVakken, "0.0.0").lade!.ruimte!;
    expect(rm.vakken.map((v) => [r6(v.b), r6(v.h)])).toEqual([
      [123.1, 155.6],
      [123.1, 155.6],
    ]);
    const ls = karton(rTwee, "LS1");
    expect([ls.lengte, ls.breedte, ls.aantal]).toEqual([155.5, 34, 1]);
    for (const pad of ["0.0.0/0.0.0", "0.0.0/0.1.0"]) {
      const b = cel(tweeVakken, pad).bak!;
      expect([b.maten.Li, b.maten.Wi, b.maten.Hi]).toEqual([116.5, 149, 32]);
      expect(r6(b.maten.speling.lengte)).toBe(1.1);
      // LR1, V447: een bakje: geen schuifbak, geen lussen, standaard een duimuitsparing
      expect([b.bron.schuif, b.bron.lussen, b.bron.duim]).toEqual([undefined, false, true]);
    }
    expect(meldingen(rTwee, "ladeInhoud")).toEqual([]);
  });
  it("V447: de ruimte volgt de lade: het niveau van de doos op 50 maakt de lade 45,5 hoog en Hr 43,3", () => {
    const lc = cel(hoog, "0.0.0").lade!;
    expect([lc.maten.lengte, lc.maten.hoogte, lc.maten.diepte]).toEqual([253, 45.5, 160]);
    expect(r6(lc.ruimte!.Hr)).toBe(43.3);
  });
});

describe("LR2: de kaders in de lade en de melding `ladeInhoud` (één per lade)", () => {
  it("twee afgeleide niveaus: niveau 1 is 17, steun 16,5, vloer 16,7 (< 18,2): één melding `ladeInhoud`", () => {
    const v = cel(tweeNiveaus, "0.0.0").lade!.ruimte!.vakken[0]!;
    expect(v.niveaus.map((n) => n.pad)).toEqual(["0.0.0/0.0.0", "0.0.0/0.0.1"]);
    expect(v.niveaus[0]!.hoogte).toBe(17);
    expect(v.steunen.map((s) => s.hoogte)).toEqual([16.5, 16.5]);
    expect(r6(v.niveaus[1]!.vloer)).toBe(16.7);
    expect(meldingen(rNiveaus, "ladeInhoud")).toEqual([{ code: "ladeInhoud", waarden: { vak: 1, niveau: 1 } }]);
    // V448: MR18 en MA8 (c) in de ruimte van de lade geven geen losse melding (en dus geen losse weigering)
    expect(kaderFouten(tweeNiveaus).filter((f) => f.pad.startsWith("0.0.0/"))).toEqual([]);
    expect(rNiveaus.meldingen.filter((m) => m.code === "kader-niveauhoogte" || m.code === "kader-bakhoogte")).toEqual([]);
  });
  it("één melding per lade, ook met twee vakken met elk twee niveaus en een bakje dat te laag is", () => {
    const o = stappen(tweeNiveaus, [[{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0"], [NIVEAU, "0.0.0/0.1.0"], [BAK, "0.0.0/0.1.1"]]);
    expect(meldingen(berekenTemplate(o), "ladeInhoud")).toHaveLength(1);
  });
  it("met het niveau van de doos op 50: niveau 1 van de lade 21, steun 20,5, vloer 20,7; bakje 242 × 149 × 19; geen melding", () => {
    const v = cel(hoog, "0.0.0").lade!.ruimte!.vakken[0]!;
    expect(v.niveaus[0]!.hoogte).toBe(21);
    expect(v.steunen.map((s) => s.hoogte)).toEqual([20.5, 20.5]);
    expect(r6(v.niveaus[1]!.vloer)).toBe(20.7);
    expect(r6(v.niveaus[1]!.netto.hoogte)).toBe(22.6);
    const b = cel(hoog, "0.0.0/0.0.1").bak!;
    expect([b.maten.Li, b.maten.Wi, b.maten.Hi]).toEqual([242, 149, 19]);
    expect(meldingen(rHoog, "ladeInhoud")).toEqual([]);
  });
  it("LC6 blijft; een lade zonder ruimte krijgt geen nieuwe melding (V448, G22)", () => {
    expect(meldingen(rSier, "ladeInhoud")).toEqual([]);
    expect(kaderFouten(sier)).toEqual([]);
  });
});

describe("LR3: segment, paden en vakindeling (B1)", () => {
  it("de cellen van de lade: 0.0.0/0.0.0 en 0.0.0/0.1.0 (MA7); alleRuimteMaten en cellenVan volgen de lade", () => {
    const paden = cellenVan(tweeVakken).map((c) => c.pad);
    expect(paden).toContain("0.0.0/0.0.0");
    expect(paden).toContain("0.0.0/0.1.0");
    expect(alleRuimteMaten(doosMaten(tweeVakken)).map((r) => r.pad)).toEqual(["", "0.0.0", "0.0.0/0.0.0", "0.0.0/0.1.0", "0.0.1"]);
  });
  it("G22: Vakken op een lade zonder ruimte wijzigt haar vakindeling (LC5), zonder ruimte", () => {
    const o = stappen(sier, [[{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0"]]);
    expect(ladeVan(o).vakindeling).toEqual(gelijkeIndeling("lengte", [2]));
    expect(ladeVan(o).ruimte).toBeUndefined();
  });
  it("B1: een niveau in een cel van een lade met een vakindeling: de vakindeling verhuist naar de ruimte", () => {
    const o = stappen(sier, [[{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0"], [NIVEAU, "0.0.0/0.1.0"]]);
    const l = ladeVan(o);
    expect(l.vakindeling).toBeUndefined();
    expect(l.ruimte!.vakindeling).toEqual(gelijkeIndeling("lengte", [2]));
    expect(l.ruimte!.inhoud["0.1"]).toHaveLength(2);
  });
  it("de lade houdt LB1 249 × 156, LV1 253 × 37,5 en LZ1 156 × 37,5 (zoals zonder ruimte); geen LC5-segment", () => {
    for (const r of [rTwee, rSier]) {
      expect([karton(r, "LB1").lengte, karton(r, "LB1").breedte]).toEqual([249, 156]);
      expect([karton(r, "LV1").lengte, karton(r, "LV1").breedte]).toEqual([253, 37.5]);
      expect([karton(r, "LZ1").lengte, karton(r, "LZ1").breedte]).toEqual([156, 37.5]);
    }
    // het segment van de lade is de ruimte (de vakindeling van de ruimte, niet die van LC5)
    expect(rTwee.segmenten["0.0.0"]!.vakindeling).toEqual(gelijkeIndeling("lengte", [2]));
  });
  it("MR24: de bakjes (MA, MB, MC) en de schotten schuiven mee met de lade (Ladebeweging.blokken)", () => {
    const l = rTwee.lades!.find((x) => x.id === "0.0.0")!;
    const bakjes = rTwee.modulair!.bakken.filter((b) => b.gastheer === "lade");
    expect(bakjes.flatMap((b) => b.exemplaren.map((e) => e.pad))).toEqual(["0.0.0/0.0.0", "0.0.0/0.1.0"]);
    for (const b of bakjes) for (const e of b.exemplaren) for (const id of e.blokken) expect(l.blokken, id).toContain(id);
    expect(l.blokken.filter((id) => id.startsWith("LS1"))).toHaveLength(1);
    // de bakjes liggen in de lade (dicht)
    const lb = rTwee.blokken.find((b) => b.id === "LB1")!;
    const ma = rTwee.blokken.filter((b) => bakjes.some((x) => x.codes.A === b.code));
    expect(ma).toHaveLength(2);
    for (const b of ma) {
      expect(b.min[0]).toBeGreaterThanOrEqual(lb.min[0] - 1e-6);
      expect(b.max[0]).toBeLessThanOrEqual(lb.max[0] + 1e-6);
      expect(b.min[2]).toBeGreaterThanOrEqual(lb.min[2] - 1e-6);
      expect(b.max[2]).toBeLessThanOrEqual(lb.max[2] + 1e-6);
      expect(b.min[1]).toBeGreaterThanOrEqual(lb.max[1] - 1e-6);
    }
  });
  it("de steunen van twee niveaus in de lade schuiven mee", () => {
    const l = rNiveaus.lades!.find((x) => x.id === "0.0.0")!;
    const steunen = rNiveaus.modulair!.steunen.filter((s) => s.gastheer === "lade");
    expect(steunen).toHaveLength(1);
    for (const x of steunen[0]!.exemplaren[0]!) expect(l.blokken).toContain(x.blok);
  });
  it("het lokale assenstelsel: een lade links met twee vakken; de bakjes liggen in de lade, dwars langs z", () => {
    const o = stappen(voorbeeld("sieradendoos"), [[{ soort: "lade", kant: "links" }, "0.0.0"], [BAK, "0.0.0/0.0.0"], [{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0"], [BAK, "0.0.0/0.1.0"]]);
    const r = berekenTemplate(o);
    const lc = cel(o, "0.0.0").lade!;
    expect(lc.kant).toBe("links");
    const lb = r.blokken.find((b) => b.id === "LB1")!;
    const bakjes = r.modulair!.bakken.filter((b) => b.gastheer === "lade");
    const ma = r.blokken.filter((b) => bakjes.some((x) => x.codes.A === b.code));
    expect(ma).toHaveLength(2);
    for (const b of ma) {
      expect(b.min[0]).toBeGreaterThanOrEqual(lb.min[0] - 1e-6);
      expect(b.max[0]).toBeLessThanOrEqual(lb.max[0] + 1e-6);
      expect(b.min[2]).toBeGreaterThanOrEqual(lb.min[2] - 1e-6);
      expect(b.max[2]).toBeLessThanOrEqual(lb.max[2] + 1e-6);
    }
    // de twee bakjes liggen naast elkaar dwars op de schuifrichting (langs z), elk over de diepte (langs x)
    const [a, b] = ma.sort((x, y) => x.min[2] - y.min[2]);
    expect(b!.min[2]).toBeGreaterThan(a!.max[2]);
    expect(b!.max[0] - b!.min[0]).toBeGreaterThan(b!.max[2] - b!.min[2]);
    // de richting van de lade: de bakjes schuiven mee
    const beweging = r.lades!.find((x) => x.id === "0.0.0")!;
    for (const x of ma) expect(beweging.blokken).toContain(x.id);
  });
  it("de ruimte staat in de sleutel van de soort: twee gelijke lades, één met een ruimte, zijn twee soorten", () => {
    const leeg = voorbeeld("leeg");
    const twee = stappen(leeg, [[{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, ""], [{ soort: "lade", kant: "voor" }, "0.0.0"], [{ soort: "lade", kant: "voor" }, "0.1.0"]]);
    const zonder = berekenTemplate(twee);
    expect(zonder.modulair!.lades!.map((l) => l.id)).toEqual(["lade"]);
    const met = berekenTemplate(stappen(twee, [[BAK, "0.1.0/0.0.0"]]));
    expect(met.modulair!.lades!.map((l) => l.id)).toEqual(["lade1", "lade2"]);
  });
});

describe("LR1, V447: wat in een lade mag (B1): alleen een vak, een niveau, een schot en een bakje", () => {
  it("geweigerd met `ladeRuimte`: een lade, een deurtje, een dek, een inzet, een plateau, een gat, een losse wand", () => {
    const o = tweeNiveaus;
    const lijst: [Gereedschap, string][] = [
      [{ soort: "lade", kant: "voor" }, "0.0.0/0.0.0"],
      [{ soort: "deur", kant: "voor" }, "0.0.0/0.0.0"],
      [{ soort: "dek", dek: { soort: "vast" } }, "0.0.0/0.0.0"],
      [{ soort: "dek", dek: { soort: "klep" } }, "0.0.0/0.0.1"],
      [{ soort: "dek", dek: { soort: "los" } }, "0.0.0/0.0.1"],
      [{ soort: "inzet" }, "0.0.0/0.0.0"],
      [{ soort: "plateau" }, "0.0.0/0.0.0"],
      [{ soort: "gat", gat: { kant: "voor", vorm: { vorm: "cirkel", x: 50, y: 10, l: 20, b: 20 } } }, "0.0.0/0.0.0"],
      [{ soort: "losseWand", wand: 0, aan: true }, "0.0.0"],
      [{ soort: "dragerSoort", dragerSoort: "vakken" }, "0.0.0/0.0.1"],
      // V447: ten hoogste 2 niveaus per vak
      [NIVEAU, "0.0.0/0.0.1"],
    ];
    for (const [g, pad] of lijst) expect(reden(o, g, pad), `${g.soort} op ${pad}`).toBe("weiger.ladeRuimte.reden");
  });
  it("een bakje: geen schuifbak, geen lussen, geen bak in een bakje (`ladeRuimte`)", () => {
    expect(reden(sier, { soort: "bak", schuif: true }, "0.0.0/0.0.0")).toBe("weiger.ladeRuimte.reden");
    expect(reden(eenBakje, { soort: "schuif", aan: true }, "0.0.0/0.0.0")).toBe("weiger.ladeRuimte.reden");
    expect(reden(eenBakje, { soort: "lussen", aan: true }, "0.0.0/0.0.0")).toBe("weiger.ladeRuimte.reden");
    expect(reden(eenBakje, { soort: "greep", greep: "lussen" }, "0.0.0/0.0.0")).toBe("weiger.ladeRuimte.reden");
    expect(reden(eenBakje, BAK, "0.0.0/0.0.0/0.0.0")).toBe("weiger.ladeRuimte.reden");
  });
  it("toegestaan: een niveau, de hoogte, de drager, Vakken op de lade, de greep geen of duim van het bakje, de gum", () => {
    expect(reden(tweeNiveaus, { soort: "hoogte", waarde: 20 }, "0.0.0/0.0.0")).toBe("toegestaan");
    expect(reden(tweeNiveaus, { soort: "drager", drager: "lang" }, "0.0.0/0.0.1")).toBe("toegestaan");
    expect(reden(tweeNiveaus, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "0.0.0")).toBe("toegestaan");
    expect(reden(eenBakje, { soort: "greep", greep: "geen" }, "0.0.0/0.0.0")).toBe("toegestaan");
    expect(reden(eenBakje, { soort: "gum" }, "0.0.0/0.0.0")).toBe("toegestaan");
  });
  it("LR3: een ruimte en een vakindeling samen (uit een bestand): `ladeVakindeling`; het ontwerp rekent met de ruimte", () => {
    const ruimte: Ruimte = { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: {} };
    const m = sier.modulair!;
    const niveaus = m.ruimte.inhoud["0.0"]!;
    const beide: Ontwerp = { ...sier, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, "0.0": niveaus.map((n, i) => (i === 0 ? { ...n, module: { ...(n.module as Lade), vakindeling: gelijkeIndeling("lengte", [3]), ruimte } } : n)) } } } };
    expect(reden(beide, NIVEAU, "0.0.0/0.0.0")).toBe("weiger.ladeVakindeling.reden");
    expect(reden(beide, BAK, "0.0.0/0.0.0")).toBe("weiger.ladeVakindeling.reden");
    expect(reden(beide, { soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0")).toBe("weiger.ladeVakindeling.reden");
    // het bestand opent (geen refine); de gum werkt nog
    expect(reden(beide, { soort: "gum" }, "0.0.0")).toBe("toegestaan");
    expect(berekenTemplate(beide).segmenten["0.0.0"]!.vakindeling).toEqual(gelijkeIndeling("lengte", [1]));
  });
});

describe("LR1–LR3: het contract van de module lade (AR3)", () => {
  it("LADE: een voorbeeld met een ruimte; contractFouten = 0", () => {
    const echt = { heeftTekst: (taal: "nl" | "en", x: string) => Object.hasOwn(taal === "nl" ? nl : en, x), bestaat: (pad: string) => existsSync(pad) };
    expect(LADE.voorbeelden.some((o) => cellenVan(o).some((c) => c.lade?.ruimte))).toBe(true);
    expect(LADE.meldingen.map((m) => m.code)).toContain("ladeInhoud");
    expect(contractFouten(LADE, echt)).toEqual([]);
  });
});
