// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap C, deel 3 (MT50): de frontplaat van een lade in een cel
// (27.29 FP1–FP3; V449–V451; besluiten B7 en B8). De voorbeelden van FP1–FP3 met de echte code: het gereedschap
// Frontplaat (aan, uit, dikte), de maat en de plaats (FP2: de opening + 2 × 3, binnen de wand, 0,5 boven de onderkant,
// 2 tot een buur, MR28), de lade houdt haar maten (tf = 0), de stuklijst (LF1 met de dikte), 3D (de plaat schuift mee,
// de knop staat erop), de bekleding (BK2: vel = plaat + 2 × 12, het front zonder opleg), de samenvoeging "frontplaat
// passen", de drie weigeringen en het contract van de module lade. Zonder frontplaat verandert niets (G22).
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { celOp, ladeIn, type Lade } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { contractFouten } from "../src/boxbuilder/kern/modulair/contract";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { LADE } from "../src/boxbuilder/kern/modulair/soorten";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { contextVan, optiesVoorVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { dekselHoogte } from "../src/boxbuilder/kern/templates/o1-vakkenbak";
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
const blok = (r: TemplateResultaat, id: string) => {
  const b = r.blokken.find((x) => x.id === id);
  if (!b) throw new Error(`geen blok ${id}`);
  return b;
};
const ladeVan = (o: Ontwerp, pad = "0.0.0"): Lade => ladeIn(celOp(o.modulair!, pad)!.niveau)!;
/** Het bouwen van een voorbeeld mag de hele file niet stoppen (MT50: elke test apart rood of groen). */
const veilig = <T>(f: () => T): T => {
  try {
    return f();
  } catch {
    return undefined as T;
  }
};

const FRONTPLAAT = gr({ soort: "frontplaat" });
const p = 0.2;

// ---- de voorbeelden (elk één keer gebouwd)
// FP2: de Lege basisdoos met 3 vakken, niveau 1 van 30, lades voor in vak 2 en vak 3 (OP3)
const leeg3 = alsOntwerp(pasToe(voorbeeld("leeg"), { soort: "indeling", vakindeling: gelijkeIndeling("lengte", [3]) }, ""));
const twee = stappen(leeg3, [
  [gr({ soort: "niveau" }), "0.1.0"],
  [gr({ soort: "hoogte", waarde: 30 }), "0.1.0"],
  [gr({ soort: "niveau" }), "0.2.0"],
  [gr({ soort: "hoogte", waarde: 30 }), "0.2.0"],
  [gr({ soort: "lade", kant: "voor" }), "0.1.0"],
  [gr({ soort: "lade", kant: "voor" }), "0.2.0"],
]);
const tweeFp = veilig(() => stappen(twee, [[FRONTPLAAT, "0.1.0"], [FRONTPLAAT, "0.2.0"]]));
const rTweeFp = veilig(() => berekenTemplate(tweeFp));
// FP1: de Sieradendoos, lade voor met een frontplaat van 3
const sier = voorbeeld("sieradendoos");
const rSier = berekenTemplate(sier);
const sierFp = veilig(() => stappen(sier, [[FRONTPLAAT, "0.0.0"]]));
const rSierFp = veilig(() => berekenTemplate(sierFp));

describe("FP1–FP3: het gereedschap Frontplaat (aan, uit, dikte)", () => {
  it("aan: de lade krijgt een frontplaat (standaard 3: geen veld); nog een klik: weg", () => {
    expect(ladeVan(sierFp).frontplaat).toEqual({});
    const uit = alsOntwerp(pasToe(sierFp, FRONTPLAAT, "0.0.0"));
    expect(ladeVan(uit).frontplaat).toBeUndefined();
    expect(ladeVan(alsOntwerp(pasToe(sierFp, gr({ soort: "frontplaat", aan: true }), "0.0.0"))).frontplaat).toEqual({});
    expect(ladeVan(alsOntwerp(pasToe(sierFp, gr({ soort: "frontplaat", aan: false }), "0.0.0"))).frontplaat).toBeUndefined();
  });
  it("de eigen dikte (27.23: 1 tot en met 4 in stappen van 0,5); null en 3 = de standaard; 5 wordt geweigerd", () => {
    const vier = alsOntwerp(pasToe(sier, gr({ soort: "frontplaat", dikte: 4 }), "0.0.0"));
    expect(ladeVan(vier).frontplaat).toEqual({ dikte: 4 });
    expect(ladeVan(alsOntwerp(pasToe(vier, gr({ soort: "frontplaat", dikte: null }), "0.0.0"))).frontplaat).toEqual({});
    expect(ladeVan(alsOntwerp(pasToe(vier, gr({ soort: "frontplaat", dikte: 3 }), "0.0.0"))).frontplaat).toEqual({});
    expect(reden(sier, gr({ soort: "frontplaat", dikte: 5 }), "0.0.0")).toBe("weiger.dikte.reden");
    expect(karton(berekenTemplate(vier), "LF1").dikte).toBe(4);
  });
  it("een cel zonder lade krijgt geen frontplaat", () => {
    expect(reden(sier, FRONTPLAAT, "0.0.1")).toBe("weiger.frontplaatGeen.reden");
  });
  it("aan en weer uit: de uitvoer is letter voor letter die van zonder frontplaat (G22, V455)", () => {
    const terug = alsOntwerp(pasToe(sierFp, FRONTPLAAT, "0.0.0"));
    expect(JSON.stringify(berekenTemplate(terug))).toBe(JSON.stringify(rSier));
  });
});

describe("FP2: de maat en de plaats van de frontplaat", () => {
  it("de Lege basisdoos: LF1 65 × 32 (x 68,5 tot 133,5) en LF2 61 × 32 (x 138 tot 199), y 0,5 tot 32,5", () => {
    const f2 = cel(tweeFp, "0.1.0").lade!.frontplaat!;
    const f3 = cel(tweeFp, "0.2.0").lade!.frontplaat!;
    expect(f2).toEqual({ gebied: { x0: 68.5, x1: 133.5, y0: 0.5, y1: 32.5 }, dikte: 3 });
    expect(f3).toEqual({ gebied: { x0: 138, x1: 199, y0: 0.5, y1: 32.5 }, dikte: 3 });
    // ertussen 4,5; rechts 5 tot de rand (de wand is 204)
    expect(r6(f3.gebied.x0 - f2.gebied.x1)).toBe(4.5);
    expect(r6(cel(tweeFp, "0.2.0").lade!.wand.lengte - f3.gebied.x1)).toBe(5);
    expect([karton(rTweeFp, "LF1").lengte, karton(rTweeFp, "LF1").breedte, karton(rTweeFp, "LF1").dikte]).toEqual([65, 32, 3]);
    expect([karton(rTweeFp, "LF2").lengte, karton(rTweeFp, "LF2").breedte, karton(rTweeFp, "LF2").dikte]).toEqual([61, 32, 3]);
  });
  it("de Sieradendoos: de opening is de hele wand (264 × 41,5); de frontplaat 264 × 44 (x 0 tot 264, y 0,5 tot 44,5)", () => {
    expect(cel(sierFp, "0.0.0").lade!.frontplaat).toEqual({ gebied: { x0: 0, x1: 264, y0: 0.5, y1: 44.5 }, dikte: 3 });
    const lf = karton(rSierFp, "LF1");
    expect([lf.lengte, lf.breedte, lf.dikte, lf.aantal]).toEqual([264, 44, 3, 1]);
  });
  it("MR28: met de rand van het deksel ligt de bovenkant van de frontplaat ten hoogste op (Hi + t) − (hd − t) − 1", () => {
    // de Sieradendoos als basis bak met deksel (hd = 40), de lade 72 hoog: de opening tot 71,5; max = 112 − 38 − 1 = 73
    const metDeksel = stappen(sier, [[gr({ soort: "basis", basis: "bak" }), ""], [gr({ soort: "deksel", aan: true }), ""], [gr({ soort: "hoogte", waarde: 72 }), "0.0.0"]]);
    const c = cel(metDeksel, "0.0.0").lade!;
    const max = c.wand.hoogte - (dekselHoogte(metDeksel) - 2) - 1;
    expect([dekselHoogte(metDeksel), c.opening.z1, max]).toEqual([40, 71.5, 73]);
    const fp = cel(stappen(metDeksel, [[FRONTPLAAT, "0.0.0"]]), "0.0.0").lade!.frontplaat!;
    // 71,5 + 3 = 74,5 > 73: de bovenkant van de frontplaat op 73
    expect(fp.gebied.y1).toBe(73);
  });
  it("tussen twee frontplaten ten minste 2: anders wijkt elk de helft (naar binnen op 0,5)", () => {
    // twee gedeeltelijke openingen liggen ten minste 10 uit elkaar (OP3): hun frontplaten ten minste 4
    const g = [cel(tweeFp, "0.1.0").lade!.frontplaat!.gebied, cel(tweeFp, "0.2.0").lade!.frontplaat!.gebied];
    expect(g[1]!.x0 - g[0]!.x1).toBeGreaterThanOrEqual(2);
  });
});

describe("FP1: de lade houdt haar maten; de plaat ligt óp de wand", () => {
  it("de Sieradendoos: de lade blijft 253 × 37,5 × 160 (tf = 0); LB1, LV1 en LZ1 gelijk", () => {
    const l = cel(sierFp, "0.0.0").lade!.maten;
    expect([l.lengte, l.hoogte, l.diepte]).toEqual([253, 37.5, 160]);
    expect(l).toEqual(cel(sier, "0.0.0").lade!.maten);
    for (const code of ["LB1", "LV1", "LZ1"]) expect(karton(rSierFp, code)).toEqual(karton(rSier, code));
  });
  it("3D: het blok LF1 (groep lade) steekt d + 2p = 3,4 voor de wand en schuift mee met de lade", () => {
    const lf = blok(rSierFp, "LF1");
    const front = blok(rSierFp, "LV1a");
    expect([lf.code, lf.groep]).toEqual(["LF1", "lade"]);
    // de voorkant van het karton van de lade = de buitenkant van de wand (karton); de plaat ligt p verder (het papier
    // van de wand) en heeft zelf papier (p)
    expect(r6(lf.max[2] - front.max[2] + p)).toBe(3.4);
    expect(r6(lf.max[0] - lf.min[0])).toBe(264);
    expect(r6(lf.max[1] - lf.min[1])).toBe(44);
    expect(rSierFp.lades?.find((l) => l.id === "0.0.0")?.blokken).toContain("LF1");
  });
  it("de knop (GP4) staat midden op de frontplaat", () => {
    const o = stappen(sierFp, [[gr({ soort: "greep", greep: "knop" }), "0.0.0"]]);
    const r = berekenTemplate(o);
    const lf = blok(r, "LF1");
    const knop = r.blokken.find((b) => b.id === "knop.LV1a")!;
    expect(knop).toBeDefined();
    expect(r6(knop.min[2])).toBe(r6(lf.max[2] + p));
    expect(r.lades?.find((l) => l.id === "0.0.0")?.blokken).toContain(knop.id);
  });
  it("B7: twee gelijke lades met een verschillende frontplaat zijn twee soorten", () => {
    const een = stappen(twee, [[FRONTPLAAT, "0.1.0"]]);
    const r = berekenTemplate(een);
    expect(r.karton.filter((k) => k.code.startsWith("LF")).map((k) => k.code)).toEqual(["LF1"]);
    expect(r.modulair?.lades?.length).toBe(2);
  });
});

describe("FP1: de weigeringen", () => {
  it("frontplaatMaan: een halve maan met een frontplaat, ook als de greep later halve maan wordt", () => {
    const maan = stappen(sier, [[gr({ soort: "greep", greep: "halveMaan" }), "0.0.0"]]);
    expect(reden(maan, FRONTPLAAT, "0.0.0")).toBe("weiger.frontplaatMaan.reden");
    expect(reden(sierFp, gr({ soort: "greep", greep: "halveMaan" }), "0.0.0")).toBe("weiger.frontplaatMaan.reden");
    // de cyclus van de greep slaat de halve maan over: lusje → knop
    expect(ladeVan(alsOntwerp(pasToe(sierFp, gr({ soort: "greep" }), "0.0.0"))).greep).toBe("knop");
  });
  it("frontplaatVoorklep: aan de voorkant van de Magneetdoos (zoals knopVoorklep, MG19)", () => {
    const mag = voorbeeld("magneetLade");
    expect(reden(mag, FRONTPLAAT, "0.0.0")).toBe("weiger.frontplaatVoorklep.reden");
    // en de basis magneet bij een lade voor met een frontplaat
    expect(reden(sierFp, gr({ soort: "basis", basis: "magneet" }), "")).toBe("weiger.frontplaatVoorklep.reden");
  });
  it("frontplaatBak: een lade in een losse bak (de controle staat er al voor deel 4)", () => {
    const naai = voorbeeld("naaidoos");
    const m = naai.modulair!;
    const vak = m.ruimte.inhoud["0.0"]!;
    const bak = vak[1]!.module as { soort: "bak"; ruimte: { inhoud: Record<string, unknown[]> } };
    const metLade = { ...naai, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, "0.0": vak.map((n, i) => (i === 1 ? { ...n, module: { ...bak, ruimte: { ...bak.ruimte, inhoud: { ...bak.ruimte.inhoud, "0.0": [{ module: { soort: "lade", kant: "voor" } }] } } } } : n)) } } } } as Ontwerp;
    expect(reden(metLade, FRONTPLAAT, "0.0.1/0.0.0")).toBe("weiger.frontplaatBak.reden");
  });
  it("de teksten van de weigeringen staan in nl en en (AR10)", () => {
    for (const c of ["frontplaatMaan", "frontplaatBak", "frontplaatVoorklep", "frontplaatGeen"])
      for (const d of ["reden", "remedie"]) {
        expect((nl as Record<string, string>)[`weiger.${c}.${d}`], `${c}.${d}`).toBeTruthy();
        expect((en as Record<string, string>)[`weiger.${c}.${d}`], `${c}.${d}`).toBeTruthy();
      }
    expect((nl as Record<string, string>)["weiger.frontplaatMaan.remedie"]).toBe("Kies een lusje of een knop.");
  });
});

describe("FP3: bekleden en het recept", () => {
  const vel = (o: Ontwerp, r: TemplateResultaat) => {
    const v = alleVlakken(o, r).find((x) => x.type === "lade-front")!;
    const d = optiesVoorVlak(v, { methode: "automatisch" }, contextVan(o, r.blokken, false)).opties[0]!.delen[0]!;
    const xs = d.uitslag!.contour.map((q) => q.x);
    const ys = d.uitslag!.contour.map((q) => q.y);
    const k = Math.min(...d.uitslag!.contour.filter((q) => Math.abs(q.y) < 1e-9).map((q) => q.x));
    return { l: r6(Math.max(...xs) - Math.min(...xs)), b: r6(Math.max(...ys) - Math.min(...ys)), k: r6(k) };
  };
  it("het vel = de plaat + 2 × 12, k = 2 × (12 − d): 89 × 56 (k 18) en 288 × 68", () => {
    const een = stappen(twee, [[FRONTPLAAT, "0.1.0"]]);
    expect(vel(een, berekenTemplate(een))).toEqual({ l: 89, b: 56, k: 18 });
    expect(vel(sierFp, rSierFp)).toEqual({ l: 288, b: 68, k: 18 });
  });
  it("het front van de lade krijgt geen opleg: de voorwand alleen boven en onder in het buitenvel", () => {
    const buiten = rSierFp.bekleding.find((v) => v.id === "lade.buiten")!;
    expect(buiten.blokken.find((b) => b.id === "LV1a")?.alleen).toEqual(["boven", "onder"]);
    const front = rSierFp.bekleding.find((v) => v.id === "lade.front")!;
    // 0.9.5, stap F (PZ3, FP3): ook de achterkant van LF1 hoort bij het vlak: de omslag van 12 bekleedt de rand die om
    // het front van de lade uitsteekt (was alleen de buitenkant: "LF1#5 (achter) open")
    expect(front.blokken.map((b) => [b.id, b.zijde])).toEqual([["LF1", "buiten"], ["LF1", "binnen"]]);
  });
  it("de samenvoeging frontplaat passen: lijm, ná lade passen; het onderdeel frontplaat (soort plaat)", () => {
    const { onderdelen, samenvoegingen, fouten } = onderdelenVan(rSierFp);
    expect(fouten).toEqual([]);
    const fp = onderdelen.find((d) => d.id === "frontplaat");
    expect(fp?.soort).toBe("plaat");
    // de plaat; het lusje volgt het voorste blok van de lade (LT4: door de gleuf in plaat en front)
    expect(fp?.blokken).toEqual(["LF1", "lusje-0.0.0"]);
    const s = samenvoegingen.find((x) => x.id === "frontplaatPassen")!;
    expect(s.delen).toEqual(["lade", "frontplaat"]);
    expect(s.verbinding).toBe("lijm");
    expect(s.na).toContain("ladePassen");
    expect((nl as Record<string, string>)["samen.frontplaatPassen.uitleg"]).toContain("Controleer de maat van de frontplaat tegen de opening: rondom 3 mm over de opening.");
  });
});

describe("FP1–FP3: het contract van de module lade (AR3)", () => {
  it("LADE heeft een voorbeeld met een frontplaat en komt haar contract na", () => {
    expect(LADE.voorbeelden.some((o) => Object.values(o.modulair!.ruimte.inhoud).some((ns) => ns.some((n) => n.module?.soort === "lade" && n.module.frontplaat)))).toBe(true);
    expect(LADE.tests).toContain("tests/h27-095-frontplaat.test.ts");
    const heeft = (taal: "nl" | "en", s: string) => s in (taal === "nl" ? nl : en);
    expect(contractFouten(LADE, { heeftTekst: heeft, bestaat: existsSync })).toEqual([]);
  });
});
