// Ronde 0.9.7, stap D: de laatste beeldfouten zonder keuze van de gebruiker (O-097-17, -31, -34 … -37). Elke test rekent het
// beeldmodel na. De modellen worden buiten de tests gemaakt (W1).
import { describe, expect, it } from "vitest";
import { bc19, bc2b, bc3, bc31, bc37, bc3x, bc41 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";
import { matPunt } from "../src/boxbuilder/kern/ruimte";
import { composities, matrix094VrijeVorm, matrix095Lades, schaal } from "./helpers/composities";
import { matrix } from "../scripts/analyse-matrix";
import nl from "../src/i18n/nl.json";

type Uit = { o: Ontwerp; r: TemplateResultaat; m: Beeldmodel };
const lijst = [...composities(), ...matrix094VrijeVorm(), ...matrix095Lades()];
const maak = (id: string, w: { x?: number; t?: number; p?: Record<string, number> } = {}): Uit => {
  let n = structuredClone((lijst.find((c) => c.id === id) ?? matrix().find((c) => c.id === id))!.maak());
  if (w.x) n = schaal(n, w.x);
  for (const [k, v] of Object.entries(w.p ?? {})) n.parameters[k] = { waarde: v, bron: "gebruiker", status: "vastgezet" };
  if (w.t) n = { ...n, instellingen: { ...n.instellingen, t: w.t } };
  const o = w.t || w.p ? vulBekleding(n) : n;
  const r = berekenTemplate(o);
  return { o, r, m: maakBeeldmodel(o, r).model };
};
const beelden = (u: Uit): Beeld[] => u.m.stappen.flatMap((s) => s.beelden);
const met = (u: Uit, sleutel: string) => beelden(u).filter((b) => b.zin.sleutel === sleutel);
const stap = (u: Uit, id: string) => u.m.stappen.find((s) => s.id.startsWith(id))!;

const KD = maak("kraagdoos@standaard");
const KD3 = maak("kraagdoos@standaard", { t: 3 });
const KD_U2 = maak("kraagdoos@standaard", { p: { u: 2 } });
const O5_DUN = maak("o5@standaard", { t: 1.5 });
const O5 = maak("o5@klein");
const D2 = maak("d2@klein");
const VV = maak("modulair-vv-019@klein");
const O1_RUIS = ([
  ["karton 1,5, Wi 100", { t: 1.5, p: { Wi: 100 } }],
  ["karton 2,5, Wi 105", { t: 2.5, p: { Wi: 105 } }],
  ["× 0,65", { x: 0.65 }],
] as const).map(([naam, w]) => [naam, maak("o1@standaard", w)] as const);
const LADE20 = maak("modulair-lade-020@standaard", { t: 4 });
const O3A_DIK = maak("o3a-klein", { t: 3 });
const O3A_LAAG = maak("o3a@standaard", { x: 0.8, t: 2.5 });
const VGROEF = maak("veelhoek-kraag-vgroef", { t: 3 });
const STROKEN = ["o1-methode-strook", "veelhoek-opgezet", "veelhoek-n5"].map((id) => [id, maak(id)] as const);
const KRUIS = ([
  ["O5, bak 133", "o5@standaard", { p: { Bi: 133 } }],
  ["D2, bak 133", "d2@standaard", { p: { Bi: 133 } }],
  ["O3 × 1,17", "o3@standaard", { x: 1.17 }],
  ["O3, 150 × 200", "o3@standaard", { p: { Li: 150, Wi: 200 } }],
] as const).map(([naam, id, w]) => [naam, maak(id, w)] as const);
const CHITSU = maak("chitsu-A@standaard", { p: { T: 8 } });
const O3 = maak("o3@standaard");
const VRIJ = (() => {
  // (vrije onderdelen: de plaats van de gebruiker telt mee, zoals in de app)
  const o = matrix().find((c) => c.id === "o3-vrij")!.maak();
  const r0 = berekenTemplate(o);
  const r = o.onderdelen ? { ...r0, blokken: pasOnderdelenToe(r0.blokken, o.onderdelen) } : r0;
  return maakBeeldmodel(o, r).model;
})();
const O3_DIK = maak("o3@standaard", { t: 4, p: { Li: 300, Wi: 100 } });

describe("H4, H5 (6), V849: de Kraagdoos bekleedt de binnenbodem los en lijmt haar daarna in de bak", () => {
  it("de stappen: bak buiten, binnenbodem bouwen en bekleden, in de bak, dan de kraag", () => {
    const ids = KD.m.stappen.map((s) => s.id.split(":")[0]);
    const op = (x: string) => ids.indexOf(x);
    expect(op("binnenbodem.skelet")).toBeGreaterThan(op("bak.buiten"));
    expect(op("samen.binnenbodemInBak")).toBeGreaterThan(op("binnenbodem.binnen"));
    expect(op("kraag.skelet")).toBeGreaterThan(op("samen.binnenbodemInBak"));
    expect(stap(KD, "bak.skelet").beelden.some((b) => b.delen.some((d) => d.blok.id === "binnenbodem"))).toBe(false);
  });
  it("de omslag van het vel zit onder de plaat, en bij 3 mm gaat er geen papier door karton (was BC3 72 tot 88)", () => {
    const eind = stap(KD3, "binnenbodem.binnen").beelden.at(-1)!;
    const bb = eind.delen.find((d) => d.blok.id === "binnenbodem")!.blok;
    const omslag = eind.papier.filter((p) => p.rol === "omslag");
    expect(omslag.length).toBeGreaterThan(0);
    // (de omslag reikt tot tegen de andere kant van de plaat dan het bodempaneel: de hele dikte db = t + 2p verder)
    const bodem = eind.papier.find((p) => p.id.startsWith("P7:") && p.rol !== "omslag")!.punten[0]![1];
    // (de vier omslagen; de kleine hoekvouwen ertussen zijn ingestopt)
    const onder = omslag.filter((p) => Math.min(...p.punten.map((q) => Math.abs(q[1] - bodem))) > bb.max[1] - bb.min[1] - 0.1);
    expect(onder).toHaveLength(4);
    expect(bc3(KD3.m)).toEqual([]);
  });
  it("V849: 'Binnenbodem bouwen' is één losse plaat: geen droogtijd, geen lijm, geen gewicht", () => {
    const s = stap(KD, "binnenbodem.skelet");
    expect(s.beelden).toHaveLength(1);
    expect(s.beelden[0]!.symbolen.map((x) => x.soort)).not.toContain("drogen");
    expect(s.nodig!.hulp.map((h) => h.sleutel)).not.toContain("hulp.lijm");
    expect(s.nodig!.hulp.map((h) => h.sleutel)).not.toContain("hulp.gewicht");
  });
  it("H4: het vel van de kraag gaat nog steeds van buiten over de bovenrand naar binnen", () => {
    expect(bc3x(KD.m).length).toBeLessThanOrEqual(2);
    expect(bc19(KD.m)).toEqual([]);
  });
});

describe("BR5, V850: een schuine hoekflap die het karton alleen met haar vouwlijn raakt", () => {
  it("Ladekast met karton 1,5: geen papier door karton (4d; op 7f9ff2fd 0)", () => {
    expect(bc3x(O5_DUN.m)).toEqual([]);
  });
});

describe("BC41, V851, V852: een strook vouwt wand voor wand, elke omslag aan zijn eigen wand", () => {
  it.each(STROKEN)("%s: geen vouwsymbool tegen de draai van het papier in", (_id, u) => {
    expect(bc41(u.m)).toEqual([]);
  });
});

describe("VK2, VK5, V851: de omslag van een kraag met V-groeven hangt aan haar eigen wand", () => {
  it("karton 3: de omslag rolt met de wanden mee; de kraag staat nergens op een rand", () => {
    expect(bc31(VGROEF.m)).toEqual([]);
    expect(bc3(VGROEF.m)).toEqual([]);
    // elk stuk van de omslag blijft bij zijn wand: niets steekt buiten de kraag uit (vóór het herstel tot 278, de kraag is 119 hoog)
    const dicht = VGROEF.m.stappen.flatMap((s) => s.beelden).find((b) => b.zin.sleutel === "beeld.kraagSluiten")!;
    const y = (l: number[][]) => Math.max(...l.map((q) => q[1]!));
    expect(y(dicht.papier.filter((p) => p.rol === "omslag").flatMap((p) => p.punten))).toBeLessThanOrEqual(y(dicht.papier.filter((p) => p.rol === "wand").flatMap((p) => p.punten)) + 0.1);
  });
});

describe("BC37, V853: de maat 'diep' staat aan een rand die er is", () => {
  it("O3 met vrije onderdelen: 2e", () => {
    expect(bc37(VRIJ)).toEqual([]);
  });
});

describe("SC4, V854: twee schotten met dezelfde code en een andere lengte", () => {
  // (V888, 0.9.7, stap F: de twee lengtes hebben nu elk hun eigen code, SK1 en SK2)
  it("vv-019: het vel van elk kort schot ligt op het schot van zijn eigen lengte", () => {
    const b = beelden(VV).filter((x) => x.zin.sleutel === "beeld.schotFlappen");
    const gebruikt = new Set(b.flatMap((x) => x.delen.filter((d) => /^SK\d$/.test(d.blok.code)).map((d) => d.blok.id)));
    expect(gebruikt.size).toBeGreaterThan(1);
  });
});

describe("SC4, V854: gelijke korte schotten blijven één schot, ook als de berekening een fractie verschilt (48,849999999999994 en 48,85)", () => {
  it.each(O1_RUIS)("Vakkenbak, %s: in elk beeld van het schotpapier één SK, en geen papier door karton", (_n, u) => {
    // (elk beeld met een los, plat schot SK: het vel, de lijm en het vouwen)
    const vel = u.m.stappen.filter((s) => /^schotten\..*:schotten$/.test(s.id)).flatMap((s) => s.beelden);
    expect(vel.length).toBeGreaterThan(0);
    for (const b of vel) expect(new Set(b.delen.filter((d) => d.blok.code === "SK" && d.blok.materiaal === "karton").map((d) => d.blok.id)).size, b.id).toBeLessThanOrEqual(1);
    expect(bc3x(u.m)).toEqual([]);
  });
});

describe("H11, O-097-17, V855: de lijm op de randen van de legplank", () => {
  it.each([["O5", O5], ["D2", D2]] as const)("%s: de plank ligt plat naast de kast en heeft lijm op drie randen", (_n, u) => {
    const b = met(u, "beeld.plankLijmElk").concat(met(u, "beeld.legplankLijmElk"), met(u, "beeld.plankLijm"))[0]!;
    expect(b).toBeDefined();
    const plank = b.delen.find((d) => d.blok.id === b.lijm[0]!.blok)!.blok;
    expect(plank.max[1] - plank.min[1]).toBeLessThan(u.o.instellingen.t! + 0.6);
    expect(b.lijm.filter((l) => l.blok === plank.id)).toHaveLength(3);
    // (de bodem en de bovenkant van de kast hebben ook de code P: de zin zegt "legplank", niet "plaat P")
    expect(nl[b.zin.sleutel as keyof typeof nl]).not.toContain("{code}");
  });
});

describe("KH5a, V856: een laag afgesneden wand houdt de nummering van zijn zijvlakken", () => {
  it("O5: het afgesneden stuk van een gedraaid blok heeft de draaiing en de maten van wat er te zien is", () => {
    const af = O5.m.stappen.flatMap((x) => {
      const heel = new Set(x.beelden.flatMap((b) => b.delen.filter((d) => !d.doorsnede && d.blok.vorm).map((d) => d.blok.id)));
      return x.beelden.flatMap((b) => b.delen.filter((d) => d.doorsnede && heel.has(d.blok.id)));
    });
    expect(af.length).toBeGreaterThan(0);
    for (const { blok } of af) {
      expect(blok.vorm, blok.id).toBeDefined();
      const [p, q] = [matPunt(blok.vorm!.matrix, blok.vorm!.min), matPunt(blok.vorm!.matrix, blok.vorm!.max)];
      for (const i of [0, 1, 2] as const) {
        expect(Math.min(p[i], q[i])).toBeCloseTo(blok.min[i], 4);
        expect(Math.max(p[i], q[i])).toBeCloseTo(blok.max[i], 4);
      }
    }
  });
});

describe("H5, BC19, V857, V858, V860: het binnenkruis ligt bij elke maat op zijn eigen wanden", () => {
  it.each(KRUIS)("%s", (_naam, u) => {
    // (gemeten vóór het herstel: BC19 1 bij elk van deze vier)
    expect(bc19(u.m)).toEqual([]);
    expect(bc3(u.m)).toEqual([]);
  });
  it("de Kraagdoos met u = 2: ook de lage armen (3,5) in het deksel staan rechtop", () => {
    expect(bc19(KD_U2.m)).toEqual([]);
    expect(bc3x(KD_U2.m)).toEqual([]);
  });
  it("V857: niet in een modulaire doos: lade-020 met karton van 4 houdt zijn standen (BC19 was 1 en BC3x 7 met de zoekregel)", () => {
    expect(bc19(LADE20.m)).toEqual([]);
    expect(bc3x(LADE20.m).length).toBeLessThanOrEqual(3);
  });
  it("V858: een lage arm telt alleen in een deksel: de lage bak van O3a met karton van 3 (BC3 was 3)", () => {
    expect(bc3(O3A_DIK.m)).toEqual([]);
  });
  it("V860: de flap van O3a × 0,8 met karton van 2,5 gaat niet door C1a (BC3x was 1)", () => {
    expect(bc3x(O3A_LAAG.m)).toEqual([]);
  });
});

describe("H11.6, H5, V859: het binnenvel van de dekselbak van O3 ligt met zijn midden op K3", () => {
  it("elk beeld van 'dekselbak binnen': het bodempaneel ligt plat op de tafel, de drie armen gaan omhoog", () => {
    const eind = stap(O3, "dekselbak.binnen").beelden.at(-1)!;
    const vel = eind.papier.filter((p) => p.id.startsWith("P5:"));
    const bodem = vel.find((p) => p.rol === "bodem")!;
    const y = bodem.punten.map((q) => q[1]);
    expect(Math.max(...y) - Math.min(...y)).toBeLessThan(0.05);
    for (const p of vel) expect(Math.min(...p.punten.map((q) => q[1])), p.id).toBeGreaterThan(y[0]! - 0.05);
  });
  it("bij 4 mm karton en 300 × 100: geen papier door karton (was BC3 14)", () => {
    expect(bc3(O3_DIK.m)).toEqual([]);
  });
});

it("BC2b: het tweede korte schot van vv-019 staat niet meer half achter het eerste (was 9)", () => {
  expect(bc2b(VV.m).length).toBeLessThanOrEqual(8);
});

describe("H14, BT8, V861: de maat van de spleet staat tussen twee buren", () => {
  it("Chitsu A bij een boekdikte van 8: geen maat over de smalle wand S1 heen (was 19)", () => {
    const b = met(CHITSU, "beeld.platenOpVel")[0]!;
    expect(b.maten.filter((m) => m.naam === "j").map((m) => m.waarde)).toEqual([3, 3, 3, 3]);
  });
});
