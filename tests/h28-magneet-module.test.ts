// H28, 28.11 (bouwplan 0.8.7, stap I, MT31): de magneet op een klep, een dekseltje en een deurtje. MD24 (`Dek.magneet`,
// `Deur.magneet`), MG23 (het magneetvlak op een eigen steun onder de vrije rand; V151, V154), MG24 (de aanslag met een
// uitstek; V152), MG25 (MG6, MG7, MG11; het recept per paar), MG26 (standaard geen), MU41 (het gereedschap). De
// voorbeelden van het regeldocument (28.11): de Doos met luikjes, KL1 in vak 1 en DE1 in vak 3.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import type { ModuleMagneet, Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { vangerKeuzes } from "../src/boxbuilder/kern/modulair/bediening";
import { vangerBlokken } from "../src/boxbuilder/kern/modulair/module/vanger";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { voorbladTemplate } from "../src/boxbuilder/teken/handleiding";
import { teksten } from "../src/boxbuilder/pdf/handleiding";

const STANDAARD: ModuleMagneet = { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" };
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const isWeigering = (x: Ontwerp | Weigering): x is Weigering => "reden" in x;
const luikjes = () => voorbeeld("luikjes", "nl");

/** Alle niveaus van het ontwerp (op elke diepte). */
function niveaus(o: Ontwerp): Niveau[] {
  const uit: Niveau[] = [];
  const loop = (r: { inhoud: Record<string, Niveau[]> } | undefined) => {
    for (const lijst of Object.values(r?.inhoud ?? {})) for (const n of lijst) (uit.push(n), loop(n.ruimte));
  };
  loop(o.modulair?.ruimte);
  return uit;
}
const klepNiveau = (o: Ontwerp) => niveaus(o).find((n) => n.dek?.soort === "klep")!;
const deurNiveau = (o: Ontwerp) => niveaus(o).find((n) => n.deur)!;
function metKlepMagneet(o: Ontwerp, v: ModuleMagneet = STANDAARD): Ontwerp {
  const k = kopie(o);
  klepNiveau(k).dek!.magneet = kopie(v);
  return k;
}
function metDeurMagneet(o: Ontwerp, v: ModuleMagneet = STANDAARD): Ontwerp {
  const k = kopie(o);
  deurNiveau(k).deur!.magneet = kopie(v);
  return k;
}
const stuk = (o: Ontwerp, code: string) => berekenTemplate(o).karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);

describe("MD24: Dek.magneet en Deur.magneet in het ontwerp en in het bestand", () => {
  it("MD24: { magneet, paar, plaats? } gaat heen en terug, op de klep en op het deurtje", () => {
    const o = metDeurMagneet(metKlepMagneet(luikjes(), { ...STANDAARD, paar: "staal" }));
    const terug = leesOntwerp(schrijfOntwerp(o));
    if (!terug.ok) throw new Error(JSON.stringify(terug.fouten));
    expect(klepNiveau(terug.ontwerp).dek!.magneet).toEqual({ ...STANDAARD, paar: "staal" });
    expect(deurNiveau(terug.ontwerp).deur!.magneet).toEqual(STANDAARD);
  });

  it("MG26: de Doos met luikjes heeft 0 magneten op KL1 en DE1; geen magneetvlak, de aanslag zonder uitstek", () => {
    const r = berekenTemplate(luikjes());
    expect(r.vangers ?? []).toEqual([]);
    expect(r.karton.some((k) => k.code.startsWith("MV") || k.code.startsWith("MS"))).toBe(false);
    expect(stuk(luikjes(), "AS1")).toEqual([[8, 56, 1]]);
  });
});

describe("MG23 (V151): het magneetvlak onder de vrije rand van de klep (Doos met luikjes, KL1)", () => {
  it("MG23: magneetvlak MV1 73 × 21,5 op een steun MS1 van 73 × 64; 1 paar", () => {
    const o = metKlepMagneet(luikjes());
    expect(stuk(o, "MV1")).toEqual([[73, 21.5, 1]]);
    expect(stuk(o, "MS1")).toEqual([[73, 64, 1]]);
    const r = berekenTemplate(o);
    const v = r.vangers!.filter((x) => x.module === "klep");
    expect(v).toHaveLength(1);
    expect(v[0]!.inLade).toHaveLength(1);
  });

  it("MG23: het vlak ligt tegen de voorwand, de bovenkant op de hoogte van de deksteunen; de klep rust erop", () => {
    const r = berekenTemplate(metKlepMagneet(luikjes()));
    const mv = r.blokken.find((b) => b.code === "MV1")!;
    const ms = r.blokken.find((b) => b.code === "MS1")!;
    const kl = r.blokken.find((b) => b.code === "KL1")!;
    const st = r.blokken.find((b) => b.id === "ST1a")!;
    // de bovenkant van het karton gelijk met die van de steunen; de klep 2p erboven
    expect(mv.max[1]).toBeCloseTo(st.max[1], 6);
    expect(kl.min[1] - mv.max[1]).toBeCloseTo(0.4, 6);
    // tegen de voorwand: het karton van het vlak op 44,6 (de beklede wand − p), 21,5 diep
    expect(mv.max[2]).toBeCloseTo(44.6, 6);
    expect(mv.max[2] - mv.min[2]).toBeCloseTo(21.5, 6);
    // de steun staat eronder, tegen de wand, op de vloer
    expect(ms.max[2]).toBeCloseTo(44.6, 6);
    expect(ms.min[1]).toBeCloseTo(st.min[1], 6);
    expect(ms.max[1]).toBeLessThanOrEqual(mv.min[1]);
    // geen botsing met de steunen links en rechts
    expect(mv.min[0]).toBeGreaterThanOrEqual(st.max[0] - 1e-6);
  });

  it("MG23, MG6: de magneet in de klep ligt 10 van de vrije rand; die in het vlak recht eronder, 11,2 van de wand", () => {
    const r = berekenTemplate(metKlepMagneet(luikjes()));
    const v = r.vangers!.find((x) => x.module === "klep")!;
    const kl = r.blokken.find((b) => b.id === v.lade)!;
    const mv = r.blokken.find((b) => b.id === v.wand)!;
    expect(kl.code).toBe("KL1");
    expect(mv.code).toBe("MV1");
    const m = vangerBlokken(r); // MG5a: de magneten staan niet in de blokken van de doos
    const inKlep = m.find((b) => b.volgt === kl.id)!;
    const inVlak = m.find((b) => b.volgt === mv.id)!;
    const mz = (b: { min: number[]; max: number[] }) => (b.min[2]! + b.max[2]!) / 2;
    const mx = (b: { min: number[]; max: number[] }) => (b.min[0]! + b.max[0]!) / 2;
    expect(kl.max[2] - mz(inKlep)).toBeCloseTo(10, 1);
    expect(Math.abs(mz(inVlak) - mz(inKlep))).toBeLessThanOrEqual(0.25);
    expect(Math.abs(mx(inVlak) - mx(inKlep))).toBeLessThanOrEqual(0.25);
    expect(44.6 - mz(inVlak)).toBeCloseTo(11.2, 0);
    // in het vlak bovenop, in de klep aan de onderkant
    expect(inVlak.max[1]).toBeCloseTo(mv.max[1], 6);
    expect(inKlep.min[1]).toBeCloseTo(kl.min[1], 6);
    expect(berekenTemplate(metKlepMagneet(luikjes())).meldingen.filter((x) => x.code.startsWith("magneet"))).toEqual([]);
  });

  it("MG9, MG4: de inkepingen in MV1 en KL1; 2 magneten bij de hulpmiddelen", () => {
    const r = berekenTemplate(metKlepMagneet(luikjes()));
    expect(r.karton.find((k) => k.code === "MV1")!.inkepingen).toHaveLength(1);
    expect(r.karton.find((k) => k.code === "KL1")!.inkepingen).toHaveLength(1);
    expect(r.hulpmiddelen?.find((h) => h.code === "magneet")).toMatchObject({ aantal: 2, lengte: 10, breedte: 10, dikte: 1.5 });
  });

  it("MG23: een cel korter dan 60 haaks op de vrije rand: het gereedschap weigert, met reden", () => {
    const o = kopie(luikjes());
    o.parameters.Wi = { waarde: 57, bron: "gebruiker", status: "vastgezet" };
    const pad = berekenTemplate(o).modulair!.kleppen![0]!.exemplaren[0]!.pad;
    const w = pasToe(o, { soort: "magneet" }, pad);
    expect(isWeigering(w)).toBe(true);
    if (isWeigering(w)) expect(w.reden).toBe("weiger.magneetKort.reden");
  });
});

describe("MG24 (V152): de aanslag met magneet bij het deurtje (Doos met luikjes, DE1)", () => {
  it("MG24: de aanslag AS1 is één plaat van 25 breed met een uitstek van 20 hoog (elders 8)", () => {
    const o = metDeurMagneet(luikjes());
    expect(stuk(o, "AS1")).toEqual([[25, 56, 1]]);
    const as = berekenTemplate(o).karton.find((k) => k.code === "AS1")!;
    // de vorm: een rechthoek van 8 met het uitstek (8 hoeken)
    expect(as.vorm).toHaveLength(8);
    const xs = as.vorm!.map((q) => q[0]);
    const ys = as.vorm!.map((q) => q[1]);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([0, 25]);
    expect(new Set(ys.filter((y) => y > 0 && y < 56)).size).toBe(2);
    const [y0, y1] = [...new Set(ys.filter((y) => y > 0 && y < 56))].sort((a, b) => a - b);
    expect(y1! - y0!).toBe(20);
  });

  it("MG24, MG6: de magneet in het deurtje ligt 10 van de vrije rand, in de hoogte in het midden; die in de aanslag ertegenover", () => {
    const r = berekenTemplate(metDeurMagneet(luikjes()));
    const v = r.vangers!.find((x) => x.module === "deur")!;
    const de = r.blokken.find((b) => b.id === v.lade)!;
    const as = r.blokken.find((b) => b.id === v.wand)!;
    expect(de.code).toBe("DE1");
    expect(as.code).toBe("AS1");
    const m = vangerBlokken(r); // MG5a: de magneten staan niet in de blokken van de doos
    const inDeur = m.find((b) => b.volgt === de.id)!;
    const inAs = m.find((b) => b.volgt === as.id)!;
    const mid = (b: { min: number[]; max: number[] }, i: number) => (b.min[i]! + b.max[i]!) / 2;
    // scharnier links: de vrije rand rechts (de grootste x)
    expect(de.max[0] - mid(inDeur, 0)).toBeCloseTo(10, 1);
    expect(mid(inDeur, 1)).toBeCloseTo(mid(de, 1), 1);
    expect(Math.abs(mid(inAs, 0) - mid(inDeur, 0))).toBeLessThanOrEqual(0.25);
    expect(Math.abs(mid(inAs, 1) - mid(inDeur, 1))).toBeLessThanOrEqual(0.25);
    expect(r.meldingen.filter((x) => x.code.startsWith("magneet"))).toEqual([]);
  });
});

describe("MG25, MG10, MG11: het recept per paar; veiligheid op het voorblad", () => {
  it("MG25: een stap per paar (klep en deurtje), vóór het bekleden van de platen; dekking, volgorde en GV", () => {
    const o = metDeurMagneet(metKlepMagneet(luikjes()));
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    const v = stappen.filter((s) => s.vanger !== undefined);
    expect(v).toHaveLength(2);
    expect(v.every((s) => s.soort === "sluiting")).toBe(true);
    // vóór elke stap van het onderdeel met de klep, het deurtje, het magneetvlak en de aanslag
    const delen = ["klep", "deurtje", "magneetvlak.klep", "aanslag.deurtje"];
    for (const d of delen) {
      const eerste = stappen.find((s) => s.onderdeel === d && s.vanger === undefined);
      expect(eerste, d).toBeDefined();
      expect(Math.min(...v.map((s) => s.nummer)), d).toBeLessThan(eerste!.nummer);
    }
    expect(dekking(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    expect(gvFouten(o, r, stappen)).toEqual([]);
  });

  it("MG25, HL8: drie gelijke dekseltjes (Theedoos met magneten) geven één stap × 3; dekking, volgorde en GV", () => {
    const o = voorbeeld("theedoosMagneet", "nl");
    const r = berekenTemplate(o);
    expect(r.vangers).toHaveLength(3);
    const stappen = handleidingStappen(o, r);
    const v = stappen.filter((s) => s.vanger !== undefined);
    expect(v).toHaveLength(1);
    expect(v[0]!.herhaling).toBe(3);
    expect(dekking(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    expect(gvFouten(o, r, stappen)).toEqual([]);
  });

  it("MG11: één regel over veiligheid op het voorblad; zonder magneet geen", () => {
    const tk = teksten("nl");
    const voorblad = (o: Ontwerp) => {
      const r = berekenTemplate(o);
      return voorbladTemplate(o.naam, r, { dicht: [], open: [] }, tk, "voet", effectieveStuklijst(o, r), []);
    };
    const regel = tk.t("magneet.veiligheid");
    expect(voorblad(metKlepMagneet(luikjes())).split(regel).length - 1).toBe(1);
    expect(voorblad(luikjes()).split(regel).length - 1).toBe(0);
  });
});

describe("MU41: het gereedschap Sluiting op een klep, een dekseltje en een deurtje", () => {
  it("MU41: een klik zet de magneet aan (de standaard) en weer uit, op de klep en op het deurtje", () => {
    const o = luikjes();
    const r = berekenTemplate(o);
    const klep = r.modulair!.kleppen![0]!.exemplaren[0]!.pad;
    const deur = r.modulair!.deuren![0]!.exemplaren[0]!.pad;
    const aan = pasToe(o, { soort: "magneet" }, klep) as Ontwerp;
    expect(klepNiveau(aan).dek!.magneet).toEqual(STANDAARD);
    const beide = pasToe(aan, { soort: "magneet", paar: "staal" }, deur) as Ontwerp;
    expect(deurNiveau(beide).deur!.magneet).toEqual({ ...STANDAARD, paar: "staal" });
    const uit = pasToe(beide, { soort: "magneet" }, klep) as Ontwerp;
    expect(klepNiveau(uit).dek!.magneet).toBeUndefined();
    // de optiezone: dezelfde keuzes als bij de lade
    expect(vangerKeuzes(o, klep)!.aan.aan).toBe(false);
    expect(vangerKeuzes(beide, deur)!.paren.find((k) => k.aan)!.waarde).toBe("staal");
  });

  it("MU41: een vast dek krijgt geen magneet: geweigerd, met reden", () => {
    // vak 3 van de Doos met luikjes zonder zijn deurtje: alleen het vaste dek
    const o = kopie(luikjes());
    delete deurNiveau(o).deur;
    const pad = berekenTemplate(o).modulair!.dekken![0]!.pad;
    const w = pasToe(o, { soort: "magneet" }, pad);
    expect(isWeigering(w)).toBe(true);
    if (isWeigering(w)) expect(w.reden).toBe("weiger.magneetModule.reden");
    expect(vangerKeuzes(o, pad)).toBeNull();
  });
});
