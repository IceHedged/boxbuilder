// Bouwplan 0.8.5, stap H (MM1–MM12, MT6, MT9); regeldocument H28 (MG1–MG16, MG5a): de magneetsluiting en de template
// Magneetdoos. Dit bestand test de kern: gegevens en bestand, plaats en grenzen, inkeping, tussenlaag, stuklijst, de
// template en de beweging. De handleiding, de tekeningen en de PDF staan in tests/h28-magneet-handleiding.test.ts.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { controleerBotsing } from "../src/boxbuilder/kern/botsing";
import {
  autoPlaatsen,
  bovenOpeningen,
  hulpmiddelTekst,
  inkepingVan,
  MAGNEET_LIJST,
  MAGNEET_STANDAARD,
  MAGNEET_TUSSEN,
  magneetBlokken,
  magneetRand,
  magneetVan,
  plaatsInKlep,
  sleepMagneet,
  staalVan,
} from "../src/boxbuilder/kern/bouwstenen/magneet";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { INVOER, TEMPLATES, type Ontwerp, type Sluiting } from "../src/boxbuilder/kern/ontwerp";
import { scharnierHoeken } from "../src/boxbuilder/kern/ruimte";
import { standVan } from "../src/boxbuilder/kern/stand";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan, templateInfo } from "../src/boxbuilder/kern/templates";
import { vertaal, vul, type Sleutel } from "../src/i18n";

const nieuw = (): Ontwerp => nieuwOntwerpVan("magneetdoos", "nl");
/** Het ontwerp met een eigen sluiting (de rest van de standaard blijft). */
const met = (s: Partial<Sluiting>, wijzig?: (o: Ontwerp) => void): Ontwerp => {
  const o = nieuw();
  o.sluiting = { aantal: "auto", penLengte: 30, ...s };
  wijzig?.(o);
  return o;
};
const zet = (o: Ontwerp, naam: string, waarde: number, vast = false) => {
  o.parameters[naam] = { waarde, bron: "gebruiker", status: vast ? "vastgezet" : "afgeleid" };
};
const meldingTekst = (m: { code: string; waarden?: Record<string, number | string> }) =>
  vul(vertaal("nl", `melding.${m.code}` as Sleutel), Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, v]) => [k, String(v).replace(".", ",")])));

describe("MG1, MM1, MM2: de soort sluiting en de magneet in het ontwerp", () => {
  it("MG1: Sluiting.soort is pen, magneet of geen; de Magneetdoos heeft standaard magneten (V12)", () => {
    const r = berekenTemplate(nieuw());
    expect(r.magneet).toBeDefined();
    expect(r.sluiting).toBeUndefined();
    expect(berekenTemplate(met({ soort: "magneet" })).magneet).toEqual(r.magneet);
    expect(berekenTemplate(met({ soort: "geen" })).magneet).toBeUndefined();
    // V12 gold tot 0.8.8: geen pen en lus. Sinds 0.9.0 (PN1, 28.12, V251; akkoord bij STOP 1) heeft de
    // Magneetdoos met de soort "pen" een sluiting met pen en lus en geen magneten (tests/h28-090.test.ts).
    const pen = berekenTemplate(met({ soort: "pen" }));
    expect(pen.sluiting).toBeDefined();
    expect(pen.magneet).toBeUndefined();
  });

  it("MG1: zonder soort houdt een bestaande kaart het gedrag van 0.8.4 (aantal 0 = geen sluitpennen, SP1)", () => {
    const o4 = nieuwOntwerpVan("o4", "nl");
    const basis = berekenTemplate(o4);
    expect(basis.sluiting).toBeDefined();
    expect(basis.magneet).toBeUndefined();
    expect(berekenTemplate({ ...o4, sluiting: { aantal: 0, penLengte: 30 } }).sluiting).toBeUndefined();
    // de soort magneet werkt in 0.8.5 alleen op de Magneetdoos (MG14): het kabinet houdt zijn pennen
    const metSoort = berekenTemplate({ ...o4, sluiting: { aantal: "auto", penLengte: 30, soort: "magneet" } });
    expect(metSoort.magneet).toBeUndefined();
    expect(metSoort.sluiting).toEqual(basis.sluiting);
  });

  it("MG1: het aantal paren volgt S3 (1, 2 of 3), of de gebruiker kiest het", () => {
    expect(berekenTemplate(nieuw()).magneet!.plaatsen.map((p) => p.x)).toEqual([45, 159]);
    const klein = nieuw();
    zet(klein, "Li", 80);
    expect(berekenTemplate(klein).magneet!.plaatsen.map((p) => p.x)).toEqual([42]);
    const groot = nieuw();
    zet(groot, "Li", 260);
    expect(berekenTemplate(groot).magneet!.plaatsen.map((p) => p.x)).toEqual([58, 132, 206]);
    expect(berekenTemplate(met({ soort: "magneet", aantal: 1 })).magneet!.plaatsen.map((p) => p.x)).toEqual([102]);
  });

  it("MG4, MM2: de standaardmagneet is een blok 10 × 10 × 1,5, magneet + magneet, symmetrisch; de keuzelijst", () => {
    expect(MAGNEET_STANDAARD).toEqual({ vorm: "blok", l: 10, b: 10, d: 1.5, paar: "magneet", symmetrisch: true });
    expect(MAGNEET_LIJST.map((m) => [m.vorm, m.l, m.b, m.d])).toEqual([
      ["blok", 10, 10, 1.5],
      ["blok", 10, 5, 1],
      ["schijf", 10, 10, 1],
      ["schijf", 10, 10, 1.5],
    ]);
    expect(magneetVan(undefined)).toEqual(MAGNEET_STANDAARD);
    expect(magneetVan({ aantal: "auto", penLengte: 30, soort: "magneet", magneet: { vorm: "schijf", l: 12, b: 12, d: 2, paar: "staal", symmetrisch: false } })).toMatchObject({ vorm: "schijf", l: 12, d: 2, paar: "staal", symmetrisch: false });
    const m = berekenTemplate(nieuw()).magneet!;
    expect([m.vorm, m.l, m.b, m.d, m.paar, m.symmetrisch]).toEqual(["blok", 10, 10, 1.5, "magneet", true]);
  });
});

describe("MM12, G2: bewaren en openen", () => {
  it("MG1: een ontwerp met soort en magneet komt gelijk terug uit het bestand", () => {
    const o = met({ soort: "magneet", magneet: { vorm: "blok", l: 10, b: 5, d: 1, paar: "staal", symmetrisch: false, plaatsen: [{ x: 40, y: 12 }, { x: 150, y: 14 }] } });
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok).toBe(true);
    if (!terug.ok) return;
    expect(terug.ontwerp.sluiting).toEqual(o.sluiting);
    expect(berekenTemplate(terug.ontwerp)).toEqual(berekenTemplate(o));
  });

  it("G2: een bestand van 0.8.4 zonder soort geeft hetzelfde ontwerp (geen soort, geen magneet erbij)", () => {
    for (const naam of ["scharnierdoos-li150", "bakkentoren-3-lagen-bak1-sier2"]) {
      const tekst = readFileSync(`tests/fixtures/0.8/${naam}.boxbuilder`, "utf8");
      const x = leesOntwerp(tekst);
      expect(x.ok, naam).toBe(true);
      if (!x.ok) continue;
      expect(JSON.stringify(x.ontwerp)).not.toContain("magneet");
      expect(x.ontwerp.sluiting?.soort).toBeUndefined();
      // heen en terug: gelijk
      const weer = leesOntwerp(schrijfOntwerp(x.ontwerp));
      expect(weer.ok && weer.ontwerp).toEqual(x.ontwerp);
      expect(berekenTemplate(x.ontwerp).magneet).toBeUndefined();
    }
    // een sluiting van 0.8.4 (pen en lus) zonder soort blijft zoals zij is
    const o4 = { ...nieuwOntwerpVan("o4", "nl"), sluiting: { aantal: 2 as const, penLengte: 30, posities: [40, 140] } };
    const terug = leesOntwerp(schrijfOntwerp(o4));
    expect(terug.ok && terug.ontwerp.sluiting).toEqual(o4.sluiting);
  });

  it("MG1: een onbekende soort of vorm is geen geldig bestand", () => {
    const o = JSON.parse(schrijfOntwerp(met({ soort: "magneet" }))) as { sluiting: { soort: string } };
    o.sluiting.soort = "klittenband";
    expect(leesOntwerp(JSON.stringify(o)).ok).toBe(false);
  });
});

describe("MG14, MG15, MM9: de template Magneetdoos", () => {
  const r = berekenTemplate(nieuw());
  const plaat = (code: string) => {
    const p = r.karton.find((x) => x.code === code)!;
    return [p.lengte, p.breedte, p.aantal];
  };

  it("MG14: de kaart staat in de groep Dozen, direct na de scharnierdoos; invoer Li, Wi, Hi = 200 × 110 × 70", () => {
    expect(TEMPLATES).toContain("magneetdoos");
    expect(INVOER.magneetdoos).toEqual(["Li", "Wi", "Hi"]);
    const i = KAARTEN.findIndex((k) => k.template === "magneetdoos");
    expect(KAARTEN[i - 1]!.template).toBe("o2");
    expect(KAARTEN[i]).toEqual({ template: "magneetdoos", naam: "template.magneetdoos" });
    expect(vertaal("nl", "template.magneetdoos" as Sleutel)).toBe("Magneetdoos");
    expect(templateInfo("magneetdoos").invoer).toEqual({ Li: 200, Wi: 110, Hi: 70 });
  });

  it("MG14: de bak van O2 en de kast K1–K2–K3–K4 (testwaarden 28.9)", () => {
    expect(plaat("A")).toEqual([200, 110, 1]);
    expect(plaat("B")).toEqual([204, 72, 2]);
    expect(plaat("C")).toEqual([110, 72, 2]);
    expect(plaat("K1")).toEqual([210.5, 118.5, 1]);
    expect(plaat("K2")).toEqual([210.5, 72.5, 1]);
    expect(plaat("K3")).toEqual([210.5, 118.5, 1]);
    expect(plaat("K4")).toEqual([210.5, 72, 1]);
    expect(r.buitenmaat).toEqual({ lengte: 210.5, breedte: 118.5, hoogte: 76.5 });
    expect(r.linnen).toEqual([{ code: "linnen", lengte: 240.5, breedte: 420.5, aantal: 1 }]);
  });

  it("MG14: K4 hangt onder de voorrand van K3, tegen de voorwand, en stopt 0,5 boven K1; de bak staat tegen de rug", () => {
    const b = (id: string) => r.blokken.find((x) => x.id === id)!;
    const [K1, K2, K3, K4, B1, B2] = ["K1", "K2", "K3", "K4", "B1", "B2"].map(b) as [ReturnType<typeof b>, ReturnType<typeof b>, ReturnType<typeof b>, ReturnType<typeof b>, ReturnType<typeof b>, ReturnType<typeof b>];
    expect(K4.max[1]).toBeCloseTo(K3.min[1], 9);
    expect(K4.max[2]).toBeCloseTo(K3.max[2], 9);
    expect(K4.min[1] - K1.max[1]).toBeCloseTo(0.5, 9);
    // tegen de voorwand: het papier van de bak (p) en de speling van het afronden (0,1)
    expect(K4.min[2] - B2.max[2]).toBeCloseTo(0.2 + 0.1, 9);
    // tegen de rug: alleen het papier van de bak
    expect(B1.min[2] - K2.max[2]).toBeCloseTo(0.2, 9);
    expect(invarianten(r)).toEqual([]);
  });

  it("MG15: uk, g en de hoogte van K4 zijn afgeleid en vrij te geven; vakken zoals O2 (H12)", () => {
    expect(templateInfo("magneetdoos").afgeleid).toEqual(expect.arrayContaining(["uk", "g", "K4"]));
    expect(r.afgeleid).toMatchObject({ uk: 3, g: 3, K4: 72 });
    expect(Object.keys(r.segmenten)).toEqual(["bak"]);
    // K4 vastgezet op 50: de voorklep stopt 22,5 boven K1; de automatische plaats ligt op y = 22,5 + 10 = 32,5 → 33
    const o = nieuw();
    zet(o, "K4", 50, true);
    const kort = berekenTemplate(o);
    expect(kort.karton.find((x) => x.code === "K4")).toMatchObject({ lengte: 210.5, breedte: 50 });
    const K4 = kort.blokken.find((x) => x.id === "K4")!;
    expect(K4.min[1] - kort.blokken.find((x) => x.id === "K1")!.max[1]).toBeCloseTo(22.5, 9);
    expect(kort.magneet!.plaatsen.map((p) => p.y)).toEqual([33, 33]);
    expect(invarianten(kort)).toEqual([]);
  });

  it("MG16: K4 opent eerst (90°), daarna het deksel K3 met K4 om de rug (105°); geen botsing (KB)", () => {
    const sch = r.scharnieren!;
    const K3 = sch.find((s) => s.id === "K3")!;
    const K4 = sch.find((s) => s.id === "K4")!;
    expect(K4.ouder).toBe("K3");
    expect(K3.blokken).toEqual(["K3", "K4"]);
    expect(Math.abs(K4.hoek)).toBeGreaterThanOrEqual(Math.PI / 2 - 1e-9);
    expect(Math.abs(K3.hoek)).toBeCloseTo((105 * Math.PI) / 180, 9);
    // halverwege de schuif: K4 helemaal open, het deksel nog dicht
    const half = scharnierHoeken(sch, 0.5);
    expect(Math.abs(half.K4!)).toBeCloseTo(Math.abs(K4.hoek), 9);
    expect(half.K3).toBe(0);
    // K4 draait om de voorrand van K3 naar buiten: de vrije rand komt vóór de doos, niet in de bak
    const open4 = standVan(r, { open: 0, lades: {}, deksel: 0, scharnieren: { K4: 1 } });
    const k4 = open4.find((x) => x.id === "K4")!;
    expect(k4.max[2]).toBeGreaterThan(r.blokken.find((x) => x.id === "K3")!.max[2] + 60);
    // KB: K4 alleen van 0 tot 90°, daarna het deksel (K3 met K4 in de open stand) van 0 tot 105°
    const karton = r.blokken.filter((x) => x.materiaal === "karton");
    const eerst = controleerBotsing(karton, [{ ...K4, ouder: undefined } as typeof K4]);
    expect(eerst.samen).toEqual({});
    expect(eerst.maxHoek.K4).toBeGreaterThanOrEqual(90);
    const daarna = controleerBotsing(open4.filter((x) => x.materiaal === "karton").map(({ vorm: _v, ...x }) => x), [K3]);
    expect(daarna.samen).toEqual({});
    expect(daarna.maxHoek.K3).toBe(105);
    expect(r.botsing).toBe(true);
  });
});

describe("MG2, MG12, MG13, MM3: de plaats van de paren", () => {
  const r = berekenTemplate(nieuw());
  const m = r.magneet!;

  it("MG13: automatisch: S3 langs de lengte, afgerond op 1; in de hoogte (grootste maat ÷ 2 + 5) van de vrije rand, naar boven op 1", () => {
    expect(autoPlaatsen({ wand: { lengte: 204, hoogte: 72 }, vrij: 0.5, magneet: MAGNEET_STANDAARD })).toEqual([{ x: 45, y: 11 }, { x: 159, y: 11 }]);
    expect(m.plaatsen).toEqual([{ x: 45, y: 11 }, { x: 159, y: 11 }]);
    expect(m.vastgezet).toBe(false);
    // een blok 10 × 5: de grootste maat telt
    expect(autoPlaatsen({ wand: { lengte: 204, hoogte: 72 }, vrij: 0.5, magneet: { ...MAGNEET_STANDAARD, b: 5 } })[0]!.y).toBe(11);
    expect(autoPlaatsen({ wand: { lengte: 204, hoogte: 72 }, vrij: 0, magneet: { ...MAGNEET_STANDAARD, l: 20, b: 20 } })[0]!.y).toBe(15);
  });

  it("MG2: één bron (de voorwand); de plaats in K4 volgt uit de dichte stand (± 0,1)", () => {
    expect(m.wand).toBe("B2");
    expect(m.klep).toBe("K4");
    // in K4 (210,5 lang): 45 + (210,5 − 204) ÷ 2 = 48,25 van de rand; 10,5 van de vrije rand; 57 van de middenlijn
    expect(m.inKlep).toEqual([{ x: 48.25, y: 10.5 }, { x: 162.25, y: 10.5 }]);
    expect(plaatsInKlep({ x: 45, y: 11 }, { wand: 204, klep: 210.5, vrij: 0.5 })).toEqual({ x: 48.25, y: 10.5 });
    expect(204 / 2 - m.plaatsen[0]!.x).toBe(57);
    expect(210.5 / 2 - m.inKlep[0]!.x).toBe(57);
    // de blokken in de dichte stand: elk paar ligt recht tegenover elkaar
    const blokken = magneetBlokken(r);
    expect(blokken.map((b) => b.id)).toEqual(["magneet1", "magneet1k", "magneet2", "magneet2k"]);
    for (const n of [1, 2]) {
      const a = blokken.find((b) => b.id === `magneet${n}`)!;
      const k = blokken.find((b) => b.id === `magneet${n}k`)!;
      for (const as of [0, 1]) expect(Math.abs((a.min[as]! + a.max[as]!) / 2 - (k.min[as]! + k.max[as]!) / 2)).toBeLessThanOrEqual(0.1);
      expect(a.volgt).toBe("B2");
      expect(k.volgt).toBe("K4");
    }
  });

  it("MG12: een getypte plaats is vastgezet; symmetrisch spiegelt de paren om het midden van de wand", () => {
    const o = met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, plaatsen: [{ x: 60, y: 11 }, { x: 144, y: 11 }] } });
    const eigen = berekenTemplate(o).magneet!;
    expect(eigen.vastgezet).toBe(true);
    expect(eigen.plaatsen).toEqual([{ x: 60, y: 11 }, { x: 144, y: 11 }]);
    expect(eigen.inKlep.map((p) => p.x)).toEqual([63.25, 147.25]);
    // de knop Automatisch haalt de plaatsen weg (SG6): MG13 geldt weer
    expect(berekenTemplate(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD } })).magneet!.plaatsen).toEqual(m.plaatsen);
  });

  it("MG12, MM10: slepen in x en y, stap 1 (Alt: 0,1), met symmetrie; slepen stopt bij een grens (MG6)", () => {
    const g = { wand: { lengte: 204, hoogte: 72 }, klep: { lengte: 210.5, hoogte: 72 }, vrij: 0.5, rand: 10 };
    // paar 1 naar x = 60 met symmetrie aan → paar 2 op 204 − 60 = 144; y blijft 11
    expect(sleepMagneet(m.plaatsen, 0, { x: 60.3, y: 11.2 }, g, { symmetrie: true })).toEqual([{ x: 60, y: 11 }, { x: 144, y: 11 }]);
    expect(sleepMagneet(m.plaatsen, 0, { x: 60.34, y: 12.26 }, g, { symmetrie: false, fijn: true })).toEqual([{ x: 60.3, y: 12.3 }, { x: 159, y: 11 }]);
    // in de hoogte gaan de paren bij symmetrie samen
    expect(sleepMagneet(m.plaatsen, 1, { x: 159, y: 20 }, g, { symmetrie: true })).toEqual([{ x: 45, y: 20 }, { x: 159, y: 20 }]);
    // grenzen: 10 van elke rand van de voorwand en van de voorklep (vrije rand 0,5 boven de onderkant: y ≥ 10,5)
    expect(sleepMagneet(m.plaatsen, 0, { x: 2, y: 3 }, g, { symmetrie: false })[0]).toEqual({ x: 10, y: 11 });
    expect(sleepMagneet(m.plaatsen, 0, { x: 2, y: 3 }, g, { symmetrie: false, fijn: true })[0]).toEqual({ x: 10, y: 10.5 });
    expect(sleepMagneet(m.plaatsen, 1, { x: 300, y: 300 }, g, { symmetrie: false })[1]).toEqual({ x: 194, y: 62 });
    // ten minste 40 tussen de middens van twee paren
    expect(sleepMagneet(m.plaatsen, 0, { x: 150, y: 11 }, g, { symmetrie: false })[0]!.x).toBe(159 - MAGNEET_TUSSEN);
    expect(sleepMagneet(m.plaatsen, 0, { x: 101, y: 11 }, g, { symmetrie: true }).map((p) => p.x)).toEqual([82, 122]);
  });

  it("MG12, MM4: 'boven de hoogste opening in de wand' is een functie met een lijst openingen; in 0.8.5 is de lijst leeg", () => {
    expect(bovenOpeningen(11, 10, [])).toBe(11);
    expect(bovenOpeningen(11, 10, [{ x0: 20, x1: 80, y0: 0, y1: 30 }])).toBe(40);
    expect(bovenOpeningen(50, 10, [{ x0: 20, x1: 80, y0: 0, y1: 30 }])).toBe(50);
    expect(autoPlaatsen({ wand: { lengte: 204, hoogte: 72 }, vrij: 0.5, magneet: MAGNEET_STANDAARD, openingen: [{ x0: 20, x1: 80, y0: 0, y1: 30 }] }).map((p) => p.y)).toEqual([40, 40]);
  });
});

describe("MG6, MM4: grenzen met melding en remedie", () => {
  it("MG6: het midden ligt ten minste (grootste maat ÷ 2 + 5) van elke rand van zijn plaat", () => {
    expect(magneetRand(MAGNEET_STANDAARD)).toBe(10);
    expect(magneetRand({ ...MAGNEET_STANDAARD, b: 5 })).toBe(10);
    expect(magneetRand({ ...MAGNEET_STANDAARD, vorm: "schijf", l: 12, b: 12 })).toBe(11);
    // y = 8 is te laag (het voorbeeld van MG6): de voorwand is de bron, dus de app noemt de afstand op de voorwand
    const r = berekenTemplate(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, plaatsen: [{ x: 45, y: 8 }, { x: 159, y: 11 }] } }));
    const m = r.meldingen.filter((x) => x.code === "magneet-rand");
    expect(m).toEqual([{ code: "magneet-rand", waarden: { afstand: 8, minimum: 10 } }]);
    expect(meldingTekst(m[0]!)).toBe("De magneet ligt 8 van de rand (minimum 10). Sleep hem naar binnen of kies Automatisch.");
    // ook langs de lengte: 8 van de linkerrand
    const o = met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, plaatsen: [{ x: 8, y: 30 }, { x: 159, y: 30 }] } });
    expect(berekenTemplate(o).meldingen.filter((x) => x.code === "magneet-rand")).toEqual([{ code: "magneet-rand", waarden: { afstand: 8, minimum: 10 } }]);
    // goed op de voorwand (10,2), te dicht bij de vrije rand van de voorklep (10,2 − 0,5 = 9,7)
    const klep = met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, plaatsen: [{ x: 45, y: 10.2 }, { x: 159, y: 11 }] } });
    expect(berekenTemplate(klep).meldingen.filter((x) => x.code === "magneet-rand")).toEqual([{ code: "magneet-rand", waarden: { afstand: 9.7, minimum: 10 } }]);
    // de standaard geeft geen melding
    expect(berekenTemplate(nieuw()).meldingen.filter((x) => x.code.startsWith("magneet"))).toEqual([]);
  });

  it("MG6: tussen de middens van twee paren ligt ten minste 40 (zoals SG5)", () => {
    expect(MAGNEET_TUSSEN).toBe(40);
    const r = berekenTemplate(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, plaatsen: [{ x: 90, y: 11 }, { x: 120, y: 11 }] } }));
    const m = r.meldingen.find((x) => x.code === "magneet-tussen")!;
    expect(m.waarden).toEqual({ afstand: 30, minimum: 40 });
    expect(meldingTekst(m)).toBe("Twee magneten liggen 30 uit elkaar (minimum 40). Sleep ze uit elkaar of kies Automatisch.");
  });
});

describe("MG3, MG5, MG5a, MG7: inkeping, staal, verstopt en tussenlaag", () => {
  it("MG5: inkeping = de magneet + 0,5, diepte = de dikte; er blijft ten minste 0,5 bord over, anders een melding", () => {
    expect(inkepingVan(MAGNEET_STANDAARD)).toEqual({ l: 10.5, b: 10.5, diepte: 1.5 });
    expect(inkepingVan({ ...MAGNEET_STANDAARD, vorm: "schijf", l: 10, b: 10, d: 1 })).toEqual({ l: 10.5, b: 10.5, diepte: 1, rond: true });
    const r = berekenTemplate(nieuw());
    expect(r.magneet!.inkeping).toEqual({ l: 10.5, b: 10.5, diepte: 1.5 });
    // t = 2: 2 − 1,5 = 0,5 over: de grens, geen melding
    expect(r.meldingen.filter((x) => x.code === "magneet-te-dik")).toEqual([]);
    // t = 1,5: 0 over: melding
    const dun = nieuw();
    dun.instellingen = { ...dun.instellingen, t: 1.5 };
    const m = berekenTemplate(dun).meldingen.find((x) => x.code === "magneet-te-dik")!;
    expect(m.waarden).toEqual({ rest: 0, minimum: 0.5 });
    expect(meldingTekst(m)).toContain("Gebruik een dunnere magneet of dikker bord.");
  });

  it("MG5, MM5: de platen dragen hun inkepingen; de kartonindeling verandert niet", () => {
    const o = nieuw();
    const r = berekenTemplate(o);
    const B = r.karton.find((x) => x.code === "B")!;
    const K4 = r.karton.find((x) => x.code === "K4")!;
    // de voorwand (B2), van buiten gezien: het midden van links en van de onderrand
    expect(B.inkepingen).toEqual([
      { x: 45, y: 11, l: 10.5, b: 10.5, diepte: 1.5, blok: "B2" },
      { x: 159, y: 11, l: 10.5, b: 10.5, diepte: 1.5, blok: "B2" },
    ]);
    // K4, van binnen gezien (daar wordt gesneden, MG5a): links en rechts wisselen (210,5 − 48,25 = 162,25); y van de vrije rand
    expect(K4.inkepingen).toEqual([
      { x: 162.25, y: 10.5, l: 10.5, b: 10.5, diepte: 1.5 },
      { x: 48.25, y: 10.5, l: 10.5, b: 10.5, diepte: 1.5 },
    ]);
    // niet symmetrisch: paar 1 op 30 van links (van voren) ligt in K4 op 210,5 − 33,25 = 177,25 van links (van binnen)
    const scheef = berekenTemplate(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, symmetrisch: false, plaatsen: [{ x: 30, y: 11 }, { x: 159, y: 20 }] } }));
    expect(scheef.magneet!.inKlep).toEqual([{ x: 33.25, y: 10.5 }, { x: 162.25, y: 19.5 }]);
    expect(scheef.karton.find((x) => x.code === "K4")!.inkepingen!.map((i) => [i.x, i.y])).toEqual([[177.25, 10.5], [48.25, 19.5]]);
    const zonder = berekenTemplate(met({ soort: "geen" }));
    expect(zonder.karton.some((x) => x.inkepingen)).toBe(false);
    // dezelfde platen, dezelfde maten, dezelfde aantallen
    const kaal = (x: typeof r) => x.karton.map(({ inkepingen: _i, ...p }) => p);
    expect(kaal(r)).toEqual(kaal(zonder));
    const regels = (x: typeof r, y: Ontwerp) => effectieveStuklijst(y, x).karton.map((p) => [p.code, p.lengte, p.breedte, p.aantal]);
    expect(regels(r, o)).toEqual(regels(zonder, met({ soort: "geen" })));
  });

  it("MG3: magneet + staalplaatje: het staal is 4 groter in lengte en breedte, even dik, en zit in de voorklep", () => {
    expect(staalVan(MAGNEET_STANDAARD)).toEqual({ l: 14, b: 14, d: 1.5 });
    expect(staalVan({ ...MAGNEET_STANDAARD, vorm: "schijf", l: 10, b: 10, d: 1 })).toEqual({ l: 14, b: 14, d: 1 });
    const r = berekenTemplate(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, paar: "staal" } }));
    expect(r.magneet!.staal).toEqual({ l: 14, b: 14, d: 1.5 });
    expect(r.karton.find((x) => x.code === "B")!.inkepingen!.map((i) => [i.l, i.b])).toEqual([[10.5, 10.5], [10.5, 10.5]]);
    expect(r.karton.find((x) => x.code === "K4")!.inkepingen!.map((i) => [i.l, i.b])).toEqual([[14.5, 14.5], [14.5, 14.5]]);
    // MG6: de grens in de voorklep telt het staalplaatje: 14 ÷ 2 + 5 = 12 → y naar boven op 1: 0,5 + 12 = 12,5 → 13
    expect(r.magneet!.plaatsen.map((p) => p.y)).toEqual([13, 13]);
  });

  it("MG4, MG3, MM6: de stuklijst onder Hulpmiddelen", () => {
    const tekst = (o: Ontwerp) => (berekenTemplate(o).hulpmiddelen ?? []).map((h) => hulpmiddelTekst(h, "nl"));
    expect(berekenTemplate(nieuw()).hulpmiddelen).toEqual([{ code: "magneet", lengte: 10, breedte: 10, aantal: 4, dikte: 1.5, vorm: "blok" }]);
    expect(tekst(nieuw())).toEqual(["4 magneten blok 10 × 10 × 1,5"]);
    expect(tekst(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, paar: "staal" } }))).toEqual(["2 magneten blok 10 × 10 × 1,5", "2 staalplaatjes 14 × 14 × 1,5"]);
    expect(tekst(met({ soort: "magneet", aantal: 1, magneet: { ...MAGNEET_STANDAARD, vorm: "schijf", l: 10, b: 10, d: 1, paar: "staal" } }))).toEqual(["1 magneet schijf Ø 10 × 1", "1 staalplaatje Ø 14 × 1"]);
    expect(tekst(met({ soort: "geen" }))).toEqual([]);
    // een bestaand hulpmiddel (de mal van de ladekast, GV3; V1000: uit een extra stuk karton) houdt zijn regel
    const mal = berekenTemplate(nieuwOntwerpVan("o5", "nl")).hulpmiddelen![0]!;
    expect(hulpmiddelTekst(mal, "nl")).toBe(`${vertaal("nl", "hulpmiddel.malExtra")}: ${mal.aantal}× ${String(mal.lengte).replace(".", ",")} × ${String(mal.breedte).replace(".", ",")}`);
  });

  it("MG5a: altijd verstopt: de magneet van de voorwand aan de buitenkant, die van K4 aan de binnenkant; niet in de blokken van de doos", () => {
    const r = berekenTemplate(nieuw());
    // de doos zelf heeft geen magneetblok (3D toont 0 magneten); het gereedschap Sluiting vraagt ze apart op (4)
    expect(r.blokken.filter((b) => b.code === "magneet")).toEqual([]);
    const blokken = magneetBlokken(r);
    expect(blokken).toHaveLength(4);
    const B2 = r.blokken.find((b) => b.id === "B2")!;
    const K4 = r.blokken.find((b) => b.id === "K4")!;
    const wand = blokken.find((b) => b.id === "magneet1")!;
    const klep = blokken.find((b) => b.id === "magneet1k")!;
    // vlak met het bord: buitenkant van de voorwand (+z), binnenkant van K4 (−z)
    expect(wand.max[2]).toBeCloseTo(B2.max[2], 9);
    expect(wand.max[2] - wand.min[2]).toBeCloseTo(1.5, 9);
    expect(klep.min[2]).toBeCloseTo(K4.min[2], 9);
    expect(klep.max[2] - klep.min[2]).toBeCloseTo(1.5, 9);
    expect(magneetBlokken(berekenTemplate(met({ soort: "geen" })))).toEqual([]);
    // het staalplaatje is 14 × 14 in K4
    const staal = magneetBlokken(berekenTemplate(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, paar: "staal" } }))).find((b) => b.id === "magneet1k")!;
    expect(staal.code).toBe("staal");
    expect(staal.max[0] - staal.min[0]).toBeCloseTo(14, 9);
  });

  it("MG7: de tussenlaag: papier van de bak + linnen onder de omslag + binnenvel van de kast + de speling", () => {
    const m = berekenTemplate(nieuw()).magneet!;
    expect(m.lagen).toEqual({ papier: 0.2, linnen: 0.3, binnenvel: 0.2, speling: 0.1 });
    expect(m.tussenlaag).toBe(0.8);
    // buiten de omslag van het linnen (15 vanaf de rand van K4, H2.1) telt het linnen niet mee
    const hoog = berekenTemplate(met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, plaatsen: [{ x: 45, y: 30 }, { x: 159, y: 30 }] } })).magneet!;
    expect(hoog.lagen.linnen).toBe(0);
    expect(hoog.tussenlaag).toBe(0.5);
    // melding als de tussenlaag groter is dan 1,0 en de magneet 1,0 of dunner (p is vast 0,2, H7; dik linnen: l = 0,6)
    const dik = met({ soort: "magneet", magneet: { ...MAGNEET_STANDAARD, d: 1 } });
    dik.instellingen = { ...dik.instellingen, l: 0.6 };
    const r = berekenTemplate(dik);
    expect(r.magneet!.tussenlaag).toBe(1.1);
    expect(meldingTekst(r.meldingen.find((x) => x.code === "magneet-tussenlaag")!)).toBe("De tussenlaag is 1,1 en de magneet is 1 dik. Kies een dikkere magneet.");
    // dezelfde lagen met de standaardmagneet (1,5 dik): geen melding
    const dik15 = met({ soort: "magneet" });
    dik15.instellingen = { ...dik15.instellingen, l: 0.6 };
    expect(berekenTemplate(dik15).meldingen.filter((x) => x.code === "magneet-tussenlaag")).toEqual([]);
  });
});

describe("MM12, MT9: elke regel van H28 heeft een verwijzing in de code", () => {
  const bestanden = (map: string): string[] => readdirSync(map).flatMap((n) => (statSync(join(map, n)).isDirectory() ? bestanden(join(map, n)) : /\.(ts|svelte)$/.test(n) ? [join(map, n)] : []));
  const bron = bestanden("src/boxbuilder").map((b) => readFileSync(b, "utf8")).join("\n");
  const regels = ["MG1", "MG2", "MG3", "MG4", "MG5", "MG5a", "MG6", "MG7", "MG8", "MG9", "MG10", "MG11", "MG12", "MG13", "MG14", "MG15", "MG16"];

  it.each(regels)("%s: een verwijzing '// H28, MGx: …' in src/boxbuilder", (regel) => {
    expect(new RegExp(`H28, ${regel}\\b(?!a)[^\\n]*`).test(bron) || new RegExp(`H28[^\\n]*\\b${regel}\\b(?!a)`).test(bron), regel).toBe(true);
  });

  it("elke regel MG1–MG16 (ook MG5a) heeft een test die het nummer noemt", () => {
    const tests = ["tests/h28-magneet.test.ts", "tests/h28-magneet-handleiding.test.ts"].map((b) => readFileSync(b, "utf8")).join("\n");
    const koppen = [...tests.matchAll(/(?:describe|it)(?:\.each\([^)]*\))?\(\s*"([^"]*)"/g)].map((m) => m[1]!);
    for (const regel of regels) expect(koppen.some((k) => new RegExp(`\\b${regel}\\b(?!a)`).test(k)), regel).toBe(true);
  });
});
