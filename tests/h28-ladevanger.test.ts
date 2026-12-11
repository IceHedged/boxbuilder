// H28, 28.11 (bouwplan 0.8.7, stap H, MT31): de ladevanger. MD24 (`Lade.vanger`), MG22 (twee platen, diepte V150),
// MG25 (MG6, MG7 en MG11 per paar; het recept MG10 per paar), MG26 (standaard geen), MU41 (het gereedschap Magneet op
// een lade). De voorbeelden van het regeldocument (28.11): de Magneetdoos met lade, D = 112.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import type { Lade, ModuleMagneet, Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { VOORBEELDEN, voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { sleepVanger, vangerBlokken, vangerGrenzen } from "../src/boxbuilder/kern/modulair/module/vanger";
import { vangerKeuzes } from "../src/boxbuilder/kern/modulair/bediening";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { inkepingenOpVel } from "../src/boxbuilder/teken/aftekentekening";
import { voorbladTemplate } from "../src/boxbuilder/teken/handleiding";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const STANDAARD: ModuleMagneet = { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" };
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** De eerste lade van het ontwerp (in de ruimte van de doos), met haar niveau. */
function eersteLade(o: Ontwerp): { niveau: Niveau; lade: Lade } {
  for (const lijst of Object.values(o.modulair!.ruimte.inhoud))
    for (const n of lijst) if (n.module?.soort === "lade") return { niveau: n, lade: n.module };
  throw new Error("geen lade");
}
/** Het ontwerp met een ladevanger op de eerste lade. */
function metVanger(o: Ontwerp, v: ModuleMagneet = STANDAARD): Ontwerp {
  const k = kopie(o);
  eersteLade(k).lade.vanger = kopie(v);
  return k;
}
const magneetLade = () => voorbeeld("magneetLade", "nl");
const stuk = (o: Ontwerp, code: string) => berekenTemplate(o).karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);
const isWeigering = (x: Ontwerp | Weigering): x is Weigering => "reden" in x;

describe("MD24: Lade.vanger in het ontwerp en in het bestand", () => {
  it("MD24: { magneet, paar, plaats? } gaat heen en terug door het bestand", () => {
    const o = metVanger(magneetLade(), { ...STANDAARD, paar: "staal", plaats: [{ x: 40, y: 12 }, { x: 153, y: 12 }] });
    const terug = leesOntwerp(schrijfOntwerp(o));
    if (!terug.ok) throw new Error(JSON.stringify(terug.fouten));
    expect(eersteLade(terug.ontwerp).lade.vanger).toEqual({ magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "staal", plaats: [{ x: 40, y: 12 }, { x: 153, y: 12 }] });
  });

  it("MG22, MD24: ten hoogste 2 paren; een ander paar dan magneet of staal is geen geldig bestand", () => {
    const drie = metVanger(magneetLade(), { ...STANDAARD, plaats: [{ x: 30, y: 12 }, { x: 90, y: 12 }, { x: 150, y: 12 }] });
    expect(leesOntwerp(schrijfOntwerp(drie)).ok).toBe(false);
    const fout = metVanger(magneetLade());
    (eersteLade(fout).lade.vanger as unknown as { paar: string }).paar = "ijzer";
    expect(leesOntwerp(schrijfOntwerp(fout)).ok).toBe(false);
  });
});

describe("MG26: een magneet op een module is een keuze; standaard geen", () => {
  it("MG26: geen enkele kaart of voorbeeld heeft een ladevanger, behalve de voorbeelden voor de PDF (stap H en I)", () => {
    // stap I: de Theedoos met magneten (3 dekseltjes) en de Doos met luikjes met een magneet op het deurtje
    const pdf: Record<string, number> = { sieradendoosVanger: 1, theedoosMagneet: 3, luikjesMagneet: 1 };
    for (const naam of Object.keys(VOORBEELDEN) as (keyof typeof VOORBEELDEN)[]) {
      const r = berekenTemplate(voorbeeld(naam, "nl"));
      expect(r.vangers?.length ?? 0, naam).toBe(pdf[naam] ?? 0);
    }
    for (const naam of Object.keys(pdf)) expect(VOORBEELDEN[naam as keyof typeof VOORBEELDEN].kaart, naam).toBe(false);
  });

  it("MG26: de Magneetdoos met lade: 0 paren op de lade; met de ladevanger 2", () => {
    expect(berekenTemplate(magneetLade()).vangers ?? []).toEqual([]);
    expect(berekenTemplate(metVanger(magneetLade())).vangers![0]!.inLade).toHaveLength(2);
  });
});

describe("MG22, V150: de diepte van de lade met een ladevanger (geen stopstrook)", () => {
  it("V150: D = 112: zonder vanger 110, met vanger 111; bodem 189 × 107; zijkant 107 × 25,5", () => {
    expect(eersteLade(magneetLade()).lade.vanger).toBeUndefined();
    expect(stuk(magneetLade(), "LB1")).toEqual([[189, 106, 1]]);
    const o = metVanger(magneetLade());
    expect(stuk(o, "LB1")).toEqual([[189, 107, 1]]);
    expect(stuk(o, "LZ1")).toEqual([[107, 25.5, 2]]);
    const v = berekenTemplate(o).modulair!.lades![0]!.maten;
    expect(v.vak.diepte).toBeCloseTo(112, 9);
    expect(v.maten.diepte).toBe(111);
  });

  it("MG7, V150: de tussenlaag = 2p + de rest: 0,6 (0,4 papier + 0,2 lucht); geen melding", () => {
    const r = berekenTemplate(metVanger(magneetLade()));
    const v = r.vangers![0]!;
    expect(v.tussenlaag).toBeCloseTo(0.6, 9);
    expect(v.lagen.papier).toBeCloseTo(0.4, 9);
    expect(v.lagen.lucht).toBeCloseTo(0.2, 9);
    expect((r.meldingen ?? []).filter((m) => m.code.startsWith("magneet"))).toEqual([]);
  });
});

describe("MG22: de plaats van de paren (S3, ten hoogste 2)", () => {
  it("MG22: lade 193 lang: 0,22 × 193 = 42,46 → 42 en 151 van de linkerrand; 54,5 links en rechts van de middenlijn", () => {
    const r = berekenTemplate(metVanger(magneetLade()));
    const v = r.vangers![0]!;
    expect(v.inLade.map((p) => p.x)).toEqual([42, 151]);
    // in de achterwand van de doos (204 lang, de lade midden ervoor): 102 ∓ 54,5
    expect(v.inWand.map((p) => p.x)).toEqual([47.5, 156.5]);
    // V176: in de hoogte het midden van de achterwand van de lade (25,5 ÷ 2 = 12,75 → 12,5)
    expect(v.inLade.map((p) => p.y)).toEqual([12.5, 12.5]);
    expect([v.lade, v.wand]).toEqual(["LA1", "B1"]);
  });

  it("MG22: de twee magneten van een paar liggen recht tegenover elkaar, met de tussenlaag ertussen", () => {
    const r = berekenTemplate(metVanger(magneetLade()));
    const blokken = vangerBlokken(r);
    expect(blokken).toHaveLength(4);
    for (const n of [1, 2]) {
      const inWand = blokken.find((b) => b.id === `vanger1.${n}`)!;
      const inLade = blokken.find((b) => b.id === `vanger1.${n}l`)!;
      expect((inWand.min[0] + inWand.max[0]) / 2).toBeCloseTo((inLade.min[0] + inLade.max[0]) / 2, 6);
      // V176: de plaats in de achtergrens is op 0,5 afgerond: ten hoogste 0,25 ernaast
      expect(Math.abs((inWand.min[1] + inWand.max[1]) / 2 - (inLade.min[1] + inLade.max[1]) / 2)).toBeLessThanOrEqual(0.25);
      // vlak met het bord: de magneet in de doos aan de kant van de lade, die in de lade aan haar buitenkant
      expect(inLade.min[2] - inWand.max[2]).toBeGreaterThan(0);
      expect(inWand.volgt).toBe("B1");
      expect(inLade.volgt).toBe("LA1");
    }
  });

  it("MG22, S3: een lange lade houdt 2 paren (S3 zou er 3 geven)", () => {
    const o = metVanger(magneetLade());
    o.parameters.Li = { waarde: 420, bron: "gebruiker", status: "vastgezet" };
    const v = berekenTemplate(o).vangers![0]!;
    expect(v.inLade).toHaveLength(2);
  });

  it("MG6: een lade lager dan 20 heeft geen plaats: een melding met de remedie; het gereedschap weigert", () => {
    const o = magneetLade();
    eersteLade(o).niveau.hoogte = { waarde: 22, bron: "gebruiker", status: "vastgezet" };
    const r = berekenTemplate(metVanger(o));
    expect(r.meldingen?.some((m) => m.code === "magneet-lade-laag")).toBe(true);
    const w = pasToe(o, { soort: "magneet" }, r.modulair!.lades![0]!.exemplaren[0]!.pad);
    expect(isWeigering(w)).toBe(true);
  });
});

describe("MG22, MG5, MG9: inkepingen, stuklijst en snijplan", () => {
  it("MG9: de achterkant van de lade is een eigen plaat (LA1) met 2 inkepingen; de voorkant LV1 blijft", () => {
    const o = metVanger(magneetLade());
    const r = berekenTemplate(o);
    expect(stuk(o, "LV1")).toEqual([[193, 25.5, 1]]);
    expect(stuk(o, "LA1")).toEqual([[193, 25.5, 1]]);
    expect(r.karton.find((d) => d.code === "LA1")!.inkepingen).toHaveLength(2);
    expect(r.karton.find((d) => d.code === "B")!.inkepingen).toHaveLength(2);
    expect(nl["deel.modulair.LA#"]).toBe("Achterkant lade met magneten");
    expect(en["deel.modulair.LA#"]).toBeTruthy();
  });

  it("MG9: de inkepingen staan op het snijplan: 2 in LA1 en 2 in B", () => {
    const o = metVanger(magneetLade());
    const r = berekenTemplate(o);
    const sl = effectieveStuklijst(o, r);
    const op = grijsbordPerDikte(sl).flatMap((x) => x.vellen).flatMap((v) => inkepingenOpVel(v.aftekening, sl, true));
    expect(op.filter((k) => k.label === "LA1")).toHaveLength(2);
    expect(op.filter((k) => k.label === "B")).toHaveLength(2);
    expect(op.every((k) => k.diepte === 1.5)).toBe(true);
  });

  it("MG4, MG3: de magneten bij de hulpmiddelen (4 magneten); bij een staalplaatje 2 + 2", () => {
    const h = berekenTemplate(metVanger(magneetLade())).hulpmiddelen ?? [];
    // 28.10: de Magneetdoos zelf heeft al 2 paren (4 magneten); de ladevanger 4 erbij
    expect(h.filter((x) => x.code === "magneet").reduce((s, x) => s + x.aantal, 0)).toBe(8);
    const s = berekenTemplate(metVanger(voorbeeld("sieradendoos", "nl"), { ...STANDAARD, paar: "staal" })).hulpmiddelen ?? [];
    expect(s.map((x) => [x.code, x.aantal])).toEqual([["magneet", 2], ["staal", 2]]);
  });
});

describe("MG25, MG10: het recept per paar, vóór het bekleden van de twee platen", () => {
  it("MG25: 2 paren = 2 stappen ladevanger, vóór het skelet van de doos en van de lade", () => {
    const o = metVanger(voorbeeld("sieradendoos", "nl"));
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    const v = stappen.filter((s) => s.vanger !== undefined);
    expect(v.map((s) => [s.soort, s.vanger!.paar])).toEqual([["sluiting", 0], ["sluiting", 1]]);
    const skelet = stappen.filter((s) => s.id.endsWith(".skelet"));
    expect(skelet.length).toBeGreaterThan(1);
    for (const s of v) for (const k of skelet.filter((x) => x.onderdeel === "bak" || x.onderdeel === "lade")) expect(s.nummer, k.id).toBeLessThan(k.nummer);
    expect(dekking(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    expect(gvFouten(o, r, stappen)).toEqual([]);
  });

  it("MG11: één regel over veiligheid op het voorblad (Sieradendoos met ladevanger); zonder vanger geen", () => {
    const tk = teksten("nl");
    const voorblad = (o: Ontwerp) => {
      const r = berekenTemplate(o);
      return voorbladTemplate(o.naam, r, { dicht: [], open: [] }, tk, "voet", effectieveStuklijst(o, r), []);
    };
    const regel = tk.t("magneet.veiligheid");
    expect(voorblad(metVanger(voorbeeld("sieradendoos", "nl"))).split(regel).length - 1).toBe(1);
    expect(voorblad(voorbeeld("sieradendoos", "nl"))).not.toContain(regel);
    // de Magneetdoos met lade en ladevanger: nog steeds 1 regel
    expect(voorblad(metVanger(magneetLade())).split(regel).length - 1).toBe(1);
  });
});

describe("MU41: het gereedschap Magneet op een lade", () => {
  it("MU41: een klik zet de ladevanger aan (de standaard) en weer uit", () => {
    const o = voorbeeld("sieradendoos", "nl");
    const pad = berekenTemplate(o).modulair!.lades![0]!.exemplaren[0]!.pad;
    const aan = pasToe(o, { soort: "magneet" }, pad);
    if (isWeigering(aan)) throw new Error(aan.reden);
    expect(eersteLade(aan).lade.vanger).toEqual(STANDAARD);
    const uit = pasToe(aan, { soort: "magneet" }, pad);
    if (isWeigering(uit)) throw new Error(uit.reden);
    expect(eersteLade(uit).lade.vanger).toBeUndefined();
  });

  it("MU41: het paar en de plaats via het gereedschap; 'Automatisch' wist de plaats", () => {
    const o = voorbeeld("sieradendoos", "nl");
    const pad = berekenTemplate(o).modulair!.lades![0]!.exemplaren[0]!.pad;
    const aan = pasToe(o, { soort: "magneet", paar: "staal" }, pad) as Ontwerp;
    expect(eersteLade(aan).lade.vanger!.paar).toBe("staal");
    const vast = pasToe(aan, { soort: "magneet", plaats: [{ x: 60, y: 18.5 }, { x: 193, y: 18.5 }] }, pad) as Ontwerp;
    expect(eersteLade(vast).lade.vanger!.plaats).toEqual([{ x: 60, y: 18.5 }, { x: 193, y: 18.5 }]);
    const auto = pasToe(vast, { soort: "magneet", plaats: null }, pad) as Ontwerp;
    expect(eersteLade(auto).lade.vanger!.plaats).toBeUndefined();
  });

  it("MU41: op een cel zonder lade, klep, dekseltje of deurtje: geweigerd, met reden", () => {
    const o = voorbeeld("leeg", "nl");
    const w = pasToe(o, { soort: "magneet" }, "0.0.0");
    expect(isWeigering(w)).toBe(true);
    if (isWeigering(w)) expect(w.reden).toBeTruthy();
  });

  it("MU41: de optiezone: aan/uit, vier magneten, het paar en 'Automatisch'; elke chip door pasToe", () => {
    const o = voorbeeld("sieradendoos", "nl");
    const pad = berekenTemplate(o).modulair!.lades![0]!.exemplaren[0]!.pad;
    expect(vangerKeuzes(voorbeeld("leeg", "nl"), "0.0.0")).toBeNull();
    const uit = vangerKeuzes(o, pad)!;
    expect(uit.aan.aan).toBe(false);
    // zonder vanger: alleen aan/uit; de rest verschijnt als de vanger aan staat
    expect(uit.magneten).toEqual([]);
    const aan = pasToe(o, uit.aan.gereedschap, pad) as Ontwerp;
    const k = vangerKeuzes(aan, pad)!;
    expect(k.aan.aan).toBe(true);
    expect(k.magneten.map((x) => x.waarde)).toEqual(["blok-10x10x1.5", "blok-10x5x1", "schijf-10x10x1", "schijf-10x10x1.5"]);
    expect(k.magneten.filter((x) => x.aan).map((x) => x.waarde)).toEqual(["blok-10x10x1.5"]);
    expect(k.paren.map((x) => [x.waarde, x.aan])).toEqual([["magneet", true], ["staal", false]]);
    expect(k.automatisch.aan).toBe(true);
    const staal = pasToe(aan, k.paren[1]!.gereedschap, pad) as Ontwerp;
    expect(eersteLade(staal).lade.vanger!.paar).toBe("staal");
    const schijf = pasToe(aan, k.magneten[2]!.gereedschap, pad) as Ontwerp;
    expect(eersteLade(schijf).lade.vanger!.magneet).toEqual({ vorm: "schijf", l: 10, b: 10, d: 1 });
  });

  it("MU41, MG6: slepen binnen de achterwand van de lade (grootste maat ÷ 2 + 5 van elke rand), 40 tussen de paren", () => {
    const o = metVanger(voorbeeld("sieradendoos", "nl"));
    const r = berekenTemplate(o);
    const v = r.vangers![0]!;
    const g = vangerGrenzen(v);
    // de achterwand van de lade: de lengte en de hoogte (LA1)
    const la = r.blokken.find((b) => b.id === v.lade)!;
    const as = v.kant === "voor" || v.kant === "achter" ? 0 : 2;
    expect(g.wand.lengte).toBeCloseTo(la.max[as]! - la.min[as]!, 6);
    expect(g.wand.hoogte).toBeCloseTo(la.max[1] - la.min[1], 6);
    expect(g.rand).toBe(Math.max(v.rand, v.randLade));
    // naar links buiten de rand: het paar stopt op de rand (10 × 10: 10)
    const links = sleepVanger(v, 0, { x: -50, y: v.inLade[0]!.y }, { symmetrie: false });
    expect(links[0]!.x).toBe(10);
    expect(links[1]).toEqual(v.inLade[1]);
    // met symmetrie spiegelt het andere paar om het midden
    const sym = sleepVanger(v, 0, { x: 30, y: v.inLade[0]!.y }, { symmetrie: true });
    expect(sym[1]!.x).toBeCloseTo(g.wand.lengte - 30, 6);
    // omhoog buiten de rand: de hoogte stopt op hoogte − 10 (naar beneden op 1)
    const hoog = sleepVanger(v, 0, { x: 40, y: 500 }, { symmetrie: false });
    expect(hoog[0]!.y).toBe(Math.floor(g.wand.hoogte - 10 + 1e-9));
    // het gesleepte resultaat is een geldige plaats voor pasToe, zonder melding
    const na = pasToe(o, { soort: "magneet", plaats: sym }, v.pad) as Ontwerp;
    expect(berekenTemplate(na).meldingen.filter((m) => m.code.startsWith("magneet"))).toEqual([]);
  });
});

