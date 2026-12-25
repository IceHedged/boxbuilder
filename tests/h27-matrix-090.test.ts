// Bouwplan 0.9, MT53 (ronde 0.9.0, stap F): de nieuwe as van de matrix, de sluiting van de Magneetdoos (H28.12 pen en
// lus, H28.13 magneetfolie onder en op het papier), paarsgewijs met de assen van MT12. Licht: de reeks zelf, de
// invarianten per ontwerp en de regels die de matrix aan het licht bracht (V273, V275, BC30). De volledige proef
// (beeldmodel en alle beeldcontroles): tests/h27-matrix.zwaar.test.ts en tests/h27-sluiting-090.zwaar.test.ts.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bc30 } from "../src/boxbuilder/kern/instructie/controle";
import { plaatOnderVel } from "../src/boxbuilder/kern/instructie/gat";
import { nieuwBeeld, type Beeld, type BeeldDeel, type Beeldmodel, type BeeldPapier } from "../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { PEN_K4_LAAGST, PEN_K4_MIN } from "../src/boxbuilder/kern/templates/magneetdoos";
import { BEKEND_090, gereedschapReeksen086, matrix090Magneetdoos, matrix090Sluiting, MATRIX086_ASSEN, MATRIX090_ASSEN, paarsgewijs086, paarsgewijs090, proefLicht, sluiting090, telling } from "./helpers/composities";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";

describe("MT53: de sluiting paarsgewijs met de assen van MT12", () => {
  const combinaties = paarsgewijs090();
  const reeks = matrix090Sluiting();

  it("de assen: de zes van MT12 (zonder de basis: altijd de Magneetdoos) en de sluiting met drie waarden", () => {
    expect(Object.keys(MATRIX090_ASSEN)).toEqual(["maat", "drager", "lade", "dek", "deur", "greep", "sluiting"]);
    expect(MATRIX090_ASSEN.sluiting).toEqual(["pen", "folie", "folie-papier"]);
    for (const a of ["maat", "drager", "lade", "dek", "deur", "greep"] as const) expect(MATRIX090_ASSEN[a]).toBe(MATRIX086_ASSEN[a]);
  });

  it("72 combinaties; elk paar waarden van twee assen komt voor, dus ook elke sluiting met elke waarde van elke as", () => {
    expect(combinaties).toHaveLength(72);
    const assen = Object.keys(MATRIX090_ASSEN) as (keyof typeof MATRIX090_ASSEN)[];
    const mist: string[] = [];
    for (let i = 0; i < assen.length; i++)
      for (let j = i + 1; j < assen.length; j++)
        for (const x of MATRIX090_ASSEN[assen[i]!]) for (const y of MATRIX090_ASSEN[assen[j]!]) if (!combinaties.some((c) => c[assen[i]!] === x && c[assen[j]!] === y)) mist.push(`${assen[i]}=${x} × ${assen[j]}=${y}`);
    expect(mist).toEqual([]);
  });

  it("de nummers van MT12 zijn niet veranderd: dezelfde 71 combinaties als in 0.8.6 (de vaste seed)", () => {
    const oud = paarsgewijs086();
    expect(oud).toHaveLength(71);
    expect(createHash("md5").update(JSON.stringify(oud)).digest("hex")).toBe("ab31533e1c9af024c88c1a154ff318b0");
  });

  it("de ids: modulair-sl-001 … 072 met de maat; de template Magneetdoos: 3 sluitingen × 3 maten", () => {
    expect(reeks.map((c) => c.kaart)).toEqual(combinaties.map((_, i) => `modulair-sl-${String(i + 1).padStart(3, "0")}`));
    expect(new Set(reeks.map((c) => c.id)).size).toBe(72);
    expect(matrix090Magneetdoos().map((c) => c.id)).toEqual(["pen", "folie", "folie-papier"].flatMap((s) => ["standaard", "klein", "groot"].map((m) => `magneetdoos-sl-${s}@${m}`)));
  });

  it("elk ontwerp heeft de basis Magneetdoos en de sluiting van zijn combinatie", () => {
    for (const c of reeks) {
      const o = c.maak();
      expect(o.modulair?.basis, c.id).toBe("magneet");
      expect(o.sluiting, c.id).toEqual(sluiting090(c.combinatie.sluiting));
    }
    expect(sluiting090("pen").soort).toBe("pen");
    expect(sluiting090("folie").magneet).toMatchObject({ paar: "folie" });
    expect(sluiting090("folie").magneet?.opPapier).toBeUndefined();
    expect(sluiting090("folie-papier").magneet?.opPapier).toBe(true);
  });

  for (const c of [...reeks, ...matrix090Magneetdoos()]) {
    it(`${c.id}: rekent zonder fout en houdt de invarianten`, () => {
      const t = telling(proefLicht(c).fouten);
      expect(Object.entries(t).filter(([, n]) => n > 0)).toEqual([]);
    });
  }
});

describe("V273 (H28.12, PN2): pen en lus met een opening over de hele hoogte van de voorwand", () => {
  // modulair-sl-001: pen en lus met een deurtje in de voorwand
  const c = matrix090Sluiting().find((x) => x.combinatie.sluiting === "pen" && x.combinatie.deur !== "geen" && x.combinatie.lade === "geen")!;
  const r = berekenTemplate(c.maak());

  it("K4 is 10 hoog (niet negatief), met de melding pen-lus-plaats; de grenzen 10 en 30", () => {
    expect([PEN_K4_LAAGST, PEN_K4_MIN]).toEqual([10, 30]);
    const K4 = r.karton.find((k) => k.code === "K4")!;
    expect(K4.breedte).toBe(10);
    const m = r.meldingen.find((x) => x.code === "pen-lus-plaats")!;
    expect(m.waarden).toMatchObject({ K4: 10, max: 10, minimum: 30 });
    expect(m.waarden!.opening).toBeGreaterThan(50);
  });

  it("het blok van K4 hangt onder K3 en is 10 hoog", () => {
    const [K3, K4] = ["K3", "K4"].map((id) => r.blokken.find((b) => b.id === id)!);
    expect(K4!.max[1]).toBeCloseTo(K3!.min[1], 6);
    expect(K4!.max[1] - K4!.min[1]).toBeCloseTo(10, 6);
  });

  it("het regeldocument noemt V273", () => {
    for (const t of ["PN2", "10", "pen-lus-plaats", "deurtje"]) expect(rij("V273"), t).toContain(t);
  });
});

// ---------------------------------------------------------------- de controles en HT1 (klein, met de hand gemaakt)
const doos = (id: string, min: Vec3, max: Vec3, extra: Partial<Blok3D> = {}): Blok3D => ({ id, code: id, groep: "bak", materiaal: "karton", min, max, ...extra }) as Blok3D;
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest"): BeeldDeel => ({ blok: b, rol });
const beeld = (x: Partial<Beeld> = {}, i = 0, stap = 1): Beeld => nieuwBeeld(stap, i, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "bak", zin: { sleutel: "z" + i }, ...x });
const stap = (nummer: number, id: string, ...b: Beeld[]) => ({ nummer, id, kop: { sleutel: "k" }, nodig: { karton: [], papier: [], hulp: [] }, beelden: b });
const model = (...stappen: ReturnType<typeof stap>[]): Beeldmodel => ({ kaart: "t", template: "modulair", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen });

describe("BC30 met een eigen werkstuk (PN3, MF3): het onderdeel van het beeld telt", () => {
  const wand = doos("B1", [0, 0, 0], [100, 50, 2]);
  const schot = doos("SK1", [40, 0, 2], [42, 50, 60]);
  const plaat = doos("K4", [0, 0, 200], [100, 2, 250]);
  const g = {
    onderdelen: [{ id: "bak", soort: "bak", blokken: ["B1"] }, { id: "schotten", soort: "schotten", blokken: ["SK1"] }, { id: "kast", soort: "kast", blokken: ["K4"] }] as Parameters<typeof bc30>[1]["onderdelen"],
    samenvoegingen: [{ id: "schottenPlaatsen", delen: ["bak", "schotten"], verbinding: "inzet" as const }],
    stappen: [{ nummer: 1, soort: "samenvoegen" as const }, { nummer: 2, soort: "magneet" as const, onderdeel: "bak" }] as Parameters<typeof bc30>[1]["stappen"],
    karton: new Set(["B1", "SK1", "K4"]),
  };
  const m = (later: Beeld) => model(stap(1, "samen.schottenPlaatsen", beeld({ delen: [deel(wand), deel(schot)] })), stap(2, "bak.magneet", later));

  it("een beeld van de bak zonder het schot dat erin vastzit: fout", () => {
    expect(bc30(m(beeld({ delen: [deel(wand)] }, 0, 2)), g)).toHaveLength(1);
  });
  it("een beeld met de kast als werkstuk (de strook op K4, de kast plat): de bak hoeft er niet in", () => {
    expect(bc30(m(beeld({ delen: [deel(plaat)], werkstuk: "kast" }, 0, 2)), g)).toEqual([]);
  });
  it("een beeld met de bak als werkstuk in de stap van de kast: het schot in de bak moet erin staan", () => {
    const gk = { ...g, stappen: [{ nummer: 1, soort: "samenvoegen" as const }, { nummer: 2, soort: "sluiting" as const, onderdeel: "kast" }] as Parameters<typeof bc30>[1]["stappen"] };
    expect(bc30(m(beeld({ delen: [deel(wand)], werkstuk: "bak" }, 0, 2)), gk)).toHaveLength(1);
    expect(bc30(m(beeld({ delen: [deel(wand), deel(schot)], werkstuk: "bak" }, 0, 2)), gk)).toEqual([]);
  });
});

describe("HT1 (V275): alleen een vel dat óver het gat ligt, maakt de plaat één vlak", () => {
  // een staande wand (in het vlak z = 0 … 2) met een gat van 40 × 30 in het midden: vier stukken
  const stukken = () => [
    doos("B2-g1", [0, 0, 0], [100, 10, 2], { stuk: "B2" }),
    doos("B2-g2", [0, 40, 0], [100, 50, 2], { stuk: "B2" }),
    doos("B2-g3", [0, 10, 0], [30, 40, 2], { stuk: "B2" }),
    doos("B2-g4", [70, 10, 0], [100, 40, 2], { stuk: "B2" }),
  ];
  const paneel = (id: string, x0: number, y0: number, x1: number, y1: number): BeeldPapier => ({ id, punten: [[x0, y0, 2], [x1, y0, 2], [x1, y1, 2], [x0, y1, 2]], kleur: "#888" }) as unknown as BeeldPapier;

  it("het vel over de hele wand: één vlak; het deel kent zijn stukken (BC10)", () => {
    const b = beeld({ delen: stukken().map((s) => deel(s)), papier: [paneel("P1:p1", 0, 0, 100, 50)] });
    expect(plaatOnderVel(b)).toEqual(["B2-g1"]);
    expect(b.delen).toHaveLength(1);
    expect(b.delen[0]!.stukken).toEqual(["B2-g1", "B2-g2", "B2-g3", "B2-g4"]);
  });

  it("het papier van een lade in de opening (in het vlak van de wand, niet groter dan het gat): het gat blijft", () => {
    const b = beeld({ delen: stukken().map((s) => deel(s)), papier: [paneel("P5:p1", 30.5, 10.5, 69.5, 39.5)] });
    expect(plaatOnderVel(b)).toEqual([]);
    expect(b.delen).toHaveLength(4);
  });
});

describe("V276: de bekende fouten van 0.8.8 die BC41 zichtbaar maakte; hersteld in 0.9.7 (V670)", () => {
  // (aangepast in 0.9.7, stap C1: hier stond dat BEKEND_090 negen ontwerpen had, elk met {"BC41":1}. Het vel is hersteld
  // (V276, O-096-35; V670): de lijst is leeg. De negen ontwerpen zijn nog dezelfde: een bak zonder een korte wand)
  it("BEKEND_090 is leeg; de negen ontwerpen van de reeks van 0.8.6 hebben nog een bak zonder een korte wand", () => {
    expect(BEKEND_090).toEqual({});
    const ids = ["018@klein", "025@standaard", "075@standaard", "119@standaard", "139@standaard", "155@standaard", "161@standaard", "181@standaard", "189@standaard"].map((x) => `modulair-reeks086-${x}`);
    const alle = new Map(gereedschapReeksen086().map((c) => [c.id, c]));
    for (const id of ids) {
      const r = berekenTemplate(alle.get(id)!.maak());
      const wanden = new Set(r.blokken.filter((b) => b.materiaal === "karton" && /^[BC][12]/.test(b.id)).map((b) => b.id.slice(0, 2)));
      expect(["B1", "B2"].every((w) => wanden.has(w)), id).toBe(true);
      expect(["C1", "C2"].filter((w) => wanden.has(w)), id).toHaveLength(1);
    }
  });
  it("het regeldocument noemt V274, V275 en V276", () => {
    for (const t of ["klep", "60 %", "camera"]) expect(rij("V274"), t).toContain(t);
    for (const t of ["HT1", "BC10", "lade"]) expect(rij("V275"), t).toContain(t);
    for (const t of ["BC41", "0.8.8", "negen"]) expect(rij("V276"), t).toContain(t);
  });
});
