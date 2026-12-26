// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, groep M, pakket "papier rond een opening"
// (27.33, 27.34; docs/0.9.7/stap-b/groep-m-papier.md, punt 1, 2, 3 en 8; antwoord 1a, V662):
// - PH-095-4 (V674): het bodemvel is t korter aan de kant van een volle opening aan de onderrand, ook onder een strook;
// - O-096-52 met O-095-27 (V675): ontbreekt een wand, dan heeft het bodemvel een omslag om de rand van bodem A;
// - PH-095-6 (V676): de zijomslag van een opening is niet breder dan de stijl en stopt binnen t boven de onderrib;
// - PH-095-3 (V677): de naad van de strook ligt niet aan een opening; kan dat niet, dan is de overlap t breed.
// - V678 (de nakijker van het pakket): de strook met een inkeping ligt niet ondersteboven (de inkeping bij de opening).
// Elke test rekent de kern na (`strookRondom`, `berekenPapier`, `maakBeeldmodel`); de getallen zijn gemeten vóór en na het
// herstel (docs/changelog/0.9.7-omzetten.md, stap C1, pakket P2).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { strookRondom } from "../src/boxbuilder/kern/bekleding/vormen";
import type { Opening } from "../src/boxbuilder/kern/bekleding/vlakken";
import { bc2b } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Punt, Uitslagdeel } from "../src/boxbuilder/kern/uitslag";
import { basisdoos, composities, matrix095Lades, MODULAIR_MATEN, modulaireVoorbeelden } from "./helpers/composities";

// de bak van de maat standaard: buiten 244 × 154, wand 102 hoog, t = 2, o = 15 (H2: rand 17, onderrib 119, eind 134)
const m = { Ho: 102, t: 2, o: 15, f: 12 };
const [RIB, EIND] = [119, 134];
const vel = (openingen: Opening[], extra: { naadVast?: boolean; onder?: "omslag" | "verborgen" } = {}) => {
  const [strook, bodem] = strookRondom("bak.buiten", 244, 154, m, { openingen, ...extra });
  return { strook: strook!, bodem };
};
const vol = (wand: Opening["wand"], z0 = 0, z1 = 60): Opening => ({ wand, z0, z1 });
const heeft = (u: Uitslagdeel, ...ps: [number, number][]) => ps.every(([x, y]) => u.contour.some((q) => Math.abs(q.x - x) < 1e-6 && Math.abs(q.y - y) < 1e-6));
const pt = (ps: readonly Punt[]) => ps.map((q) => [q.x, q.y]);
const lijn = (l: { van: Punt; naar: Punt }) => [l.van.x, l.van.y, l.naar.x, l.naar.y];
const opp = (ps: readonly Punt[]) => Math.abs(ps.reduce((a, p, i) => a + p.x * ps[(i + 1) % ps.length]!.y - ps[(i + 1) % ps.length]!.x * p.y, 0) / 2);

type Kant = "voor" | "achter" | "links" | "rechts";
const maat = (id: "standaard" | "klein") => MODULAIR_MATEN.find((x) => x.id === id)!;
function ladeOver(kant: Kant, id: "standaard" | "klein" = "standaard"): Ontwerp {
  const n = pasToe(basisdoos(maat(id), "x"), { soort: "lade", kant } as unknown as Gereedschap, "0.0.0");
  if (isWeigering(n)) throw new Error(n.reden);
  return n;
}
/** Een ontwerp van de matrix of een kaart, op zijn id. */
const ontwerp = (id: string): Ontwerp => [...composities(), ...modulaireVoorbeelden()].find((c) => c.id === id)!.maak();
const buiten = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  const delen = berekenPapier(o, r).flatMap((x) => x.keuzes.filter((k) => k.laag === "bak.buiten").flatMap((k) => k.optie.delen));
  return { r, strook: delen.find((d) => d.naam === "strook")!, bodem: delen.find((d) => d.naam === "bodem") };
};

describe("PH-095-4 (V674; H2, V508): het bodemvel bij een volle opening aan de onderrand, ook met een strook erboven", () => {
  it("één volle opening: het bodemvel is aan die kant t korter (1 binnen de rand van bodem A); de strook houdt haar maat", () => {
    // gemeten vóór het herstel: 242 × 152 bij elke wand
    for (const [wand, b, h] of [["voor", 242, 150], ["achter", 242, 150], ["links", 240, 152], ["rechts", 240, 152]] as const) {
      const x = vel([vol(wand)]);
      expect([x.bodem!.breedte, x.bodem!.hoogte], wand).toEqual([b, h]);
      expect([x.strook.breedte, x.strook.hoogte], wand).toEqual([803, 134]);
      // (geen omslag: de wand staat er nog, boven de opening)
      expect(x.bodem!.omslagOmRand, wand).toBeUndefined();
      expect(x.bodem!.vouwlijnen, wand).toEqual([]);
    }
  });
  it("twee volle openingen: elke kant één keer t (tegenover elkaar: 2t; om de hoek: t in elke richting)", () => {
    expect([vel([vol("voor"), vol("achter")]).bodem!.breedte, vel([vol("voor"), vol("achter")]).bodem!.hoogte]).toEqual([242, 148]);
    expect([vel([vol("voor"), vol("links")]).bodem!.breedte, vel([vol("voor"), vol("links")]).bodem!.hoogte]).toEqual([240, 150]);
  });
  it("het vel blijft zoals het was bij een gedeeltelijke opening, een gat boven de onderrand en een boog in de bovenrand", () => {
    for (const op of [{ wand: "voor", z0: 0, z1: 60, x0: 40, x1: 200 }, vol("voor", 30, 60), { wand: "voor", z0: 82, z1: 102, x0: 100, x1: 140, boog: { straal: 20 } }] as Opening[]) {
      const x = vel([op]);
      expect([x.bodem!.breedte, x.bodem!.hoogte], JSON.stringify(op)).toEqual([242, 152]);
    }
  });
  it("de Ladedoos: 242 × 150 (was 242 × 152); twee lades: 238 × 152 (was 242 × 152); geen kartondeel verandert", () => {
    const x = buiten(voorbeeld("ladedoos"));
    expect([x.strook.b, x.strook.h]).toEqual([803, 114]);
    expect([x.bodem!.b, x.bodem!.h]).toEqual([242, 150]);
    // bodem A 240 × 150 in een buitenmaat van 244 × 154: de rand van A ligt t achter de buitenkant
    expect(x.r.karton.find((k) => k.code === "A")).toMatchObject({ lengte: 240, breedte: 150 });
    const y = buiten(ontwerp("modulair-twee-lades@standaard"));
    expect([y.bodem!.b, y.bodem!.h]).toEqual([238, 152]);
  });
});

describe("O-096-52 met O-095-27 (V675; LK1, V499): ontbreekt een wand, dan gaat het bodemvel om de rand van bodem A", () => {
  it("de omslag: van 1 binnen de rand tot de rand (1), om de rand (t) en o op de bovenkant: het vel is 1 + t + o = 18 langer", () => {
    // gemeten vóór het herstel: 242 × 150 (voor, achter) en 240 × 152 (links, rechts)
    for (const [wand, b, h] of [["voor", 242, 168], ["achter", 242, 168], ["links", 258, 152], ["rechts", 258, 152]] as const) {
      const x = vel([{ wand, z0: 0, z1: 102, weg: true }]);
      expect([x.bodem!.breedte, x.bodem!.hoogte], wand).toEqual([b, h]);
      expect(x.bodem!.omslagOmRand, wand).toBe(wand);
      // H6, R2: één vouwlijn (de onderrand van A) en één hulpvouw t verder (de bovenrand van A)
      expect(x.bodem!.vouwlijnen.length, wand).toBe(1);
      expect(x.bodem!.hulpvouwen.length, wand).toBe(1);
    }
  });
  it("de omslag is zo breed als de rand van A: t − 1 smaller dan het vel aan elke kant (240 van 242), en zit aan de open kant", () => {
    const voor = vel([{ wand: "voor", z0: 0, z1: 102, weg: true }]).bodem!;
    expect(pt(voor.contour)).toEqual([[0, 0], [0, 150], [1, 150], [1, 168], [241, 168], [241, 150], [242, 150], [242, 0]]);
    expect(voor.vouwlijnen.map(lijn)).toEqual([[1, 151, 241, 151]]);
    expect(voor.hulpvouwen.map(lijn)).toEqual([[1, 153, 241, 153]]);
    const links = vel([{ wand: "links", z0: 0, z1: 102, weg: true }]).bodem!;
    expect(links.vouwlijnen.map(lijn)).toEqual([[17, 1, 17, 151]]);
    expect(links.hulpvouwen.map(lijn)).toEqual([[15, 1, 15, 151]]);
    // het oppervlak: het vel van vóór het herstel + de omslag (240 × 18, 150 × 18)
    expect(opp(voor.contour)).toBeCloseTo(242 * 150 + 240 * 18, 6);
    expect(opp(links.contour)).toBeCloseTo(240 * 152 + 150 * 18, 6);
  });
  it.each([
    ["voor", "standaard", [242, 168]],
    ["rechts", "standaard", [258, 152]],
    ["voor", "klein", [194, 138]],
    ["links", "klein", [210, 122]],
  ] as const)("een doos met een lade over de hele wand %s (%s): bodemvel %j; de strook en het karton blijven", (kant, id, bodem) => {
    const x = buiten(ladeOver(kant, id));
    expect([x.bodem!.b, x.bodem!.h]).toEqual(bodem);
    expect(x.bodem!.uitslag!.omslagOmRand).toBe(kant);
    expect(x.strook.uitslag!.drieWanden).toBe(kant);
  });
  it("de kaarten Ladekastje en Ladetoren: 212 × 168 (was 212 × 150) en 102 × 100 (was 102 × 82); bodem A en de strook blijven", () => {
    const k = buiten(ontwerp("modulair-ladekastje@standaard"));
    expect([k.bodem!.b, k.bodem!.h, k.strook.b, k.strook.h]).toEqual([212, 168, 552, 134]);
    const t = buiten(ontwerp("modulair-ladetoren@standaard"));
    expect([t.bodem!.b, t.bodem!.h]).toEqual([102, 100]);
  });
  it("de handleiding: één beeld 'om de rand van A', de omslag ligt plat op de bovenkant van A aan de open kant, en is te zien (BC2b)", () => {
    for (const kant of ["voor", "links"] as const) {
      const o = ladeOver(kant);
      const model = maakBeeldmodel(o, berekenTemplate(o)).model;
      const beelden = model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.bodemOmRand");
      expect(beelden.length, kant).toBe(1);
      const b = beelden[0]!;
      expect(b.zin.waarden, kant).toMatchObject({ plaat: "A" });
      const actie = b.papier.filter((p) => p.actie);
      expect(actie.length, kant).toBeGreaterThan(0);
      // plat op de bovenkant van A (y = t = 2), niet tegen een wand omhoog
      for (const p of actie) for (const q of p.punten) expect(q[1], kant).toBeCloseTo(2, 3);
      // aan de open kant: voor = de grootste z, links = de kleinste x (de bak 244 × 154 om het midden)
      const as = kant === "voor" ? 2 : 0;
      const waarden = actie.flatMap((p) => p.punten.map((q) => q[as]!));
      if (kant === "voor") expect(Math.min(...waarden)).toBeGreaterThan(55);
      else expect(Math.max(...waarden)).toBeLessThan(-100);
      // te zien als de geest afdekt: BC2b meldt dit beeld niet
      expect(bc2b(model).filter((f) => f.startsWith(`beeld ${b.id}:`)), kant).toEqual([]);
    }
  });
});

describe("PH-095-6 (V676; BK1, LK1): de zijomslag van een opening aan de onderrand", () => {
  it("een stijl van 8 aan de hoek: van binnen is zij 8 − t = 6 breed, en zo breed is de zijomslag (was 15); het verstek loopt door", () => {
    // de opening 8 … 120 vanaf de linkerrand van de voorwand; op de strook: xa = 527, xb = 639; de bovenrand op y = 59
    const s = vel([{ wand: "voor", z0: 0, z1: 60, x0: 8, x1: 120 }]).strook;
    // rechts (de stijl van 8): de rand van de zijomslag op x = 639 − 6, het verstek van (633, 65) naar (624, 74)
    expect(heeft(s, [633, 65], [624, 74])).toBe(true);
    // vóór het herstel liep de zijomslag tot x = 639 − 15 = 624, tot de onderrib
    expect(heeft(s, [624, RIB])).toBe(false);
    // links (de stijl is 120 breed): de zijomslag blijft o = 15
    expect(heeft(s, [542, 74], [542, RIB - 2])).toBe(true);
    // de sneden van 45°: van de hoek van de opening tot de rand van de zijomslag
    expect(s.sneden!.map(lijn)).toEqual([[542, 74, 527, 59], [633, 65, 639, 59]]);
    expect([s.breedte, s.hoogte]).toEqual([803, 134]);
  });
  it("binnen stopt de zijomslag t boven de onderrib (daar ligt bodem A); over de dikte van de rand (t) loopt hij door", () => {
    const s = vel([{ wand: "voor", z0: 0, z1: 60, x0: 8, x1: 120 }]).strook;
    // rechts: (639, 119) → (637, 119) → (637, 117) → (633, 117); links: (542, 117) → (529, 117) → (529, 119) → (527, 119)
    expect(heeft(s, [639, RIB], [637, RIB], [637, RIB - 2], [633, RIB - 2])).toBe(true);
    expect(heeft(s, [542, RIB - 2], [529, RIB - 2], [529, RIB], [527, RIB])).toBe(true);
  });
  it("een stijl van 10 tussen twee openingen (geen wand om de hoek): elke opening krijgt daar een zijomslag van 10", () => {
    const s = vel([{ wand: "voor", z0: 0, z1: 60, x0: 40, x1: 117 }, { wand: "voor", z0: 0, z1: 60, x0: 127, x1: 204 }]).strook;
    // de stijl ligt op de strook van x = 520 tot 530: de omslagen 530 … 540 en 510 … 520
    expect(heeft(s, [540, 69], [540, RIB - 2], [532, RIB - 2], [532, RIB], [530, RIB])).toBe(true);
    expect(heeft(s, [510, 69], [510, RIB - 2], [518, RIB - 2], [518, RIB], [520, RIB])).toBe(true);
    // de buitenste zijden (stijlen van 40): o = 15
    expect(heeft(s, [592, 74], [458, 74])).toBe(true);
  });
  it("een volle opening (geen stijl: de kop van de wand ernaast, t): de zijomslag blijft o = 15 (V53) en stopt binnen t boven de onderrib", () => {
    const s = vel([vol("voor")]).strook;
    // de opening van x = 405 tot 645; de zijomslagen 405 … 420 en 630 … 645
    expect(heeft(s, [645, RIB], [643, RIB], [643, RIB - 2], [630, RIB - 2], [630, 74], [420, 74], [420, RIB - 2], [407, RIB - 2], [407, RIB], [405, RIB])).toBe(true);
    expect(s.sneden!.map(lijn)).toEqual([[420, 74, 405, 59], [630, 74, 645, 59]]);
    // de omslag onder (LC4) begint nog op de rand van de opening
    expect(heeft(s, [645, EIND], [405, EIND])).toBe(true);
  });
  it("een verborgen onderrand (geen bodem tussen de wanden): geen inkeping; alleen de breedte volgt de stijl", () => {
    const s = vel([{ wand: "voor", z0: 0, z1: 60, x0: 8, x1: 120 }], { onder: "verborgen" }).strook;
    const eind = RIB + 2;
    expect(heeft(s, [633, eind], [633, 65], [624, 74], [542, 74], [542, eind])).toBe(true);
    expect(s.contour.some((q) => Math.abs(q.y - (RIB - 2)) < 1e-6)).toBe(false);
    // een volle opening met een verborgen onderrand (de romp van O4): zoals vóór het herstel
    const v = vel([vol("voor")], { onder: "verborgen" }).strook;
    expect(heeft(v, [630, eind], [630, 74], [420, 74], [420, eind])).toBe(true);
    expect(v.contour.some((q) => Math.abs(q.y - (RIB - 2)) < 1e-6)).toBe(false);
  });
  it("de maat van het vel verandert niet: 803 × 134 bij elke opening van deze tests", () => {
    for (const ops of [[vol("voor")], [{ wand: "voor", z0: 0, z1: 60, x0: 8, x1: 120 }], [{ wand: "rechts", z0: 0, z1: 40, x0: 5, x1: 60 }]] as Opening[][]) expect([vel(ops).strook.breedte, vel(ops).strook.hoogte]).toEqual([803, 134]);
  });
});

describe("PH-095-3 (V677; H2, V505, V132): de naad van de strook ligt niet aan een opening", () => {
  it("geen opening op de laatste wand (links): de naad blijft achter-links, de overlap 5", () => {
    for (const ops of [[vol("voor")], [vol("rechts")], [vol("achter")], [{ wand: "links", z0: 0, z1: 60, x0: 5, x1: 100 }]] as Opening[][]) {
      const s = vel(ops).strook;
      expect(s.flappen.map((f) => f.naad)).toEqual(["achter-links"]);
      expect(pt(s.flappen[0]!.vorm)).toEqual([[0, 17], [5, 17], [5, RIB], [0, RIB]]);
      expect(s.wandVolgorde).toBeUndefined();
    }
  });
  it("een volle opening links (de kop van de wand is t = 2): de naad gaat naar achter-rechts; de overlap ligt op de achterwand", () => {
    for (const op of [vol("links"), vol("links", 30, 60), { wand: "links", z0: 0, z1: 60, x0: 3, x1: 100 }] as Opening[]) {
      const s = vel([op]).strook;
      expect(s.flappen.map((f) => f.naad), JSON.stringify(op)).toEqual(["achter-rechts"]);
      expect(s.wandVolgorde).toEqual(["rechts", "voor", "links", "achter"]);
      // de maat van het vel blijft; de overlap is 5 breed
      expect([s.breedte, s.hoogte]).toEqual([803, 134]);
      expect(pt(s.flappen[0]!.vorm)).toEqual([[0, 17], [5, 17], [5, RIB], [0, RIB]]);
      // de ribben: 5, 159 (rechts 154), 403 (voor 244), 557 (links 154), 801 (achter 244)
      expect(heeft(s, [5, 17], [159, 17], [403, 17], [557, 17])).toBe(true);
    }
    // de inkeping van de opening ligt op de derde wand van de strook (links: 403 … 557)
    const s = vel([vol("links")]).strook;
    expect(s.sneden!.map(lijn)).toEqual([[420, 74, 405, 59], [540, 74, 555, 59]]);
  });
  it("de volgorde van de hoeken: achter-links, achter-rechts, voor-links, voor-rechts", () => {
    expect(vel([vol("links"), vol("achter")]).strook.flappen[0]!.naad).toBe("voor-links");
    expect(vel([vol("links"), vol("achter")]).strook.wandVolgorde).toEqual(["links", "achter", "rechts", "voor"]);
    expect(vel([vol("links"), vol("achter"), vol("voor")]).strook.flappen[0]!.naad).toBe("voor-rechts");
  });
  it("een opening aan elke hoek: de naad blijft achter-links en de overlap is t breed; de strook is 5 − t = 3 korter", () => {
    const s = vel((["voor", "achter", "links", "rechts"] as const).map((w) => vol(w))).strook;
    expect(s.flappen[0]!.naad).toBe("achter-links");
    expect(pt(s.flappen[0]!.vorm)).toEqual([[0, 17], [2, 17], [2, RIB], [0, RIB]]);
    expect([s.breedte, s.hoogte]).toEqual([800, 134]);
  });
  it("het vel dat op de hoek met een scharnier wordt geknipt (V597) houdt zijn naad", () => {
    const s = vel([vol("links")], { naadVast: true }).strook;
    expect(s.flappen[0]!.naad).toBe("achter-links");
    expect(s.wandVolgorde).toBeUndefined();
  });
  it("lade-004 van de matrix (docs/0.9.5/paginacontrole.md, PH-095-3): de naad achter-rechts; de maat van het vel blijft", () => {
    // gemeten vóór het herstel: de naad achter-links, de strook 647 × 114
    const x = buiten(matrix095Lades().find((c) => c.id === "modulair-lade-004@klein")!.maak());
    expect(x.strook.uitslag!.flappen[0]!.naad).toBe("achter-rechts");
    expect([x.strook.b, x.strook.h]).toEqual([647, 114]);
  });
  it("de handleiding van lade-004: de strook met de verlegde naad vouwt als een strook, wand na wand; geen fout", () => {
    const o = matrix095Lades().find((c) => c.id === "modulair-lade-004@klein")!.maak();
    const uit = maakBeeldmodel(o, berekenTemplate(o));
    expect(uit.fouten).toEqual([]);
    const zinnen = uit.model.stappen.find((s) => s.id.startsWith("bak.buiten"))!.beelden.map((b) => b.zin.sleutel);
    // het begin, de overlap om de hoek, dan de drie andere wanden (27.29: geen "Vouw … omhoog tegen de bak")
    expect(zinnen.slice(1, 6)).toEqual(["beeld.strookBegin", "beeld.overlap", "beeld.strookWand", "beeld.strookWand", "beeld.strookWand"]);
    expect(zinnen).not.toContain("beeld.vouwOp");
  });
  it("twee wanden helemaal open (twee lades): de naad is verlegd, het recept blijft; geen paneel vouwt zonder vouwlijn (BC41)", () => {
    const o = ontwerp("modulair-twee-lades@standaard");
    expect(buiten(o).strook.uitslag!.wandVolgorde).toBeDefined();
    const uit = maakBeeldmodel(o, berekenTemplate(o));
    expect(uit.fouten).toEqual([]);
    expect(uit.model.stappen.find((s) => s.id.startsWith("bak.buiten"))!.beelden.map((b) => b.zin.sleutel)).not.toContain("beeld.strookBegin");
  });
});

describe("V678 (H2, BK1, V132): de strook met een inkeping aan de onderrand ligt met de inkeping bij de opening van de bak", () => {
  // Het wandpaneel met de inkeping (acht hoekpunten) in het laatste beeld van 'bak buiten bekleden': het deel van het paneel
  // dat niet op karton ligt (raster van 2 mm; dichter dan 0,7 mm telt als op het karton). Ligt de strook ondersteboven, dan
  // ligt het papier over de opening van de bak (gemeten: 37 % en 66 % van het paneel).
  const naastKarton = (id: string): number => {
    const o = ontwerp(id);
    const model = maakBeeldmodel(o, berekenTemplate(o)).model;
    const b = model.stappen.find((s) => s.id.startsWith("bak.buiten"))!.beelden.at(-1)!;
    const karton = b.delen.map((d) => d.blok).filter((z) => z.materiaal === "karton");
    const paneel = b.papier.filter((p) => p.id.startsWith("P1:") && p.punten.length === 8);
    expect(paneel.length, id).toBe(1);
    const ps = paneel[0]!.punten;
    const as = [0, 1, 2].find((i) => ps.every((q) => Math.abs(q[i]! - ps[0]![i]!) < 1e-3))!;
    const [u, v] = [0, 1, 2].filter((i) => i !== as) as [number, number];
    const [lo, hi] = [[u, v].map((i) => Math.min(...ps.map((q) => q[i]!))), [u, v].map((i) => Math.max(...ps.map((q) => q[i]!)))];
    let [op, naast] = [0, 0];
    for (let a = lo[0]! + 1; a < hi[0]!; a += 2) for (let c = lo[1]! + 1; c < hi[1]!; c += 2) {
      let binnen = false;
      for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) if (ps[i]![v]! > c !== ps[j]![v]! > c && a < ((ps[j]![u]! - ps[i]![u]!) * (c - ps[i]![v]!)) / (ps[j]![v]! - ps[i]![v]!) + ps[i]![u]!) binnen = !binnen;
      if (!binnen) continue;
      const q = [0, 0, 0];
      [q[as], q[u], q[v]] = [ps[0]![as]!, a, c];
      if (karton.some((z) => [0, 1, 2].every((i) => q[i]! >= z.min[i]! - 0.7 && q[i]! <= z.max[i]! + 0.7))) op++;
      else naast++;
    }
    return naast / (op + naast);
  };
  it("de Ladedoos in de maat groot: gemeten met PH-095-6 en zonder V678 lag 37 % van het wandpaneel naast het karton", () => {
    expect(naastKarton("modulair-ladedoos@groot")).toBeLessThan(0.02);
  });
  it("de Magneetdoos met lade (standaard): lag vóór 0.9.7 ondersteboven (66 % naast het karton); nu bij de opening", () => {
    expect(naastKarton("modulair-magneetLade@standaard")).toBeLessThan(0.02);
  });
  it("de Ladedoos in de maat standaard blijft zoals zij was", () => {
    expect(naastKarton("modulair-ladedoos@standaard")).toBeLessThan(0.02);
  });
});

describe("O-096-52 (V675; G-35 van 0.9.5): het bodemvel met de omslag om de rand ligt met zijn vouwlijn op de rand van A", () => {
  it("het Ladekastje (opening voor): het vel loopt tot de rand van A in de opening en blijft 1 binnen de rand achter, links en rechts", () => {
    const o = ontwerp("modulair-ladekastje@standaard");
    const stap = maakBeeldmodel(o, berekenTemplate(o)).model.stappen.find((s) => s.id.startsWith("bak.buiten"))!;
    expect(stap.beelden.at(-1)!.zin.sleutel).toBe("beeld.bodemOmRand");
    const b = stap.beelden.at(-2)!;
    expect(b.zin.sleutel).toBe("beeld.opVelSkelet");
    const bak = b.delen.map((d) => d.vol ?? d.blok).filter((z) => z.materiaal === "karton" && z.groep === "bak");
    const A = bak.find((z) => z.id === "A")!;
    // het basispaneel van het bodemvel: het grootste platte paneel van P2
    const vel = b.papier.filter((p) => p.id.startsWith("P2:")).map((p) => ({ x: p.punten.map((q) => q[0]!), z: p.punten.map((q) => q[2]!) })).sort((p, q) => Math.max(...q.z) - Math.min(...q.z) - (Math.max(...p.z) - Math.min(...p.z)))[0]!;
    // (gemeten vóór het herstel van de nakijker: de vouwlijn lag 0,5 binnen de rand van A en het vel 0,5 binnen de rand achter)
    expect(Math.max(...vel.z)).toBeCloseTo(A.max[2]!, 3);
    expect(Math.min(...vel.z)).toBeCloseTo(Math.min(...bak.map((z) => z.min[2]!)) + 1, 3);
    expect(Math.min(...vel.x)).toBeCloseTo(Math.min(...bak.map((z) => z.min[0]!)) + 1, 3);
    expect(Math.max(...vel.x)).toBeCloseTo(Math.max(...bak.map((z) => z.max[0]!)) - 1, 3);
  });
});
