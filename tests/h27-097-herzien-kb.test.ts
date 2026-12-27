// H27.33, HZ1–HZ3 (0.9.7, stap C2): de templates o4, d6, o3 en o5 in de lijst HERZIEN. De tellende fouten zijn in het beeld
// zelf hersteld; elk herstel heeft hier zijn test (de V-nummers staan in 27.34).
import { describe, expect, it } from "vitest";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { bc2b, bc37 } from "../src/boxbuilder/kern/instructie/controle";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { knipVlak } from "../src/boxbuilder/teken/beeld";
import { composities } from "./helpers/composities";
import { zonderHerzien } from "./helpers/zonder-herzien";

const modellen = new Map<string, Beeldmodel>();
/** Het beeldmodel van een kaart ("o5@klein"); `oud` = dezelfde kaart met een template buiten de lijst. */
function modelVan(id: string, opties: { camera?: boolean; oud?: boolean } = {}): Beeldmodel {
  const sleutel = `${id}|${opties.camera ?? true}|${opties.oud ?? false}`;
  let m = modellen.get(sleutel);
  if (!m) {
    const o = composities().find((c) => c.id === id)!.maak();
    const r = berekenTemplate(o);
    const maak = () => maakBeeldmodel(o, r, opties.camera === false ? { camera: false } : {});
    const u = opties.oud ? zonderHerzien(r.template, maak) : maak();
    expect(u.fouten).toEqual([]);
    modellen.set(sleutel, (m = u.model));
  }
  return m;
}
const beelden = (m: Beeldmodel, sleutel: string): Beeld[] => m.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === sleutel);
const passen = (m: Beeldmodel): Beeld[] => m.stappen.find((s) => s.beelden.some((b) => b.zin.sleutel === "beeld.ladeLoopt" || /^beeld\.schuif/.test(b.zin.sleutel)))!.beelden;

const KAARTEN = ["o4", "d6", "o3", "o5"].filter((t) => HERZIEN.includes(t));
// W1: de modellen één keer, buiten de tijd van de tests
// W1 (0.9.7, V906): o4 hier als snelle test; o3, o5 en d6 in h27-097-herzien-kb.zwaar.test.ts
modelVan("o4@standaard");
modelVan("o4@standaard", { camera: false });

describe("HZ1: de vier templates staan in de lijst", () => {
  it("de lijst", () => expect(KAARTEN).toEqual(["o4", "d6", "o3", "o5"]));
});

describe("V758 (LC8): 'lade passen' van een oude kaart: voor het vak, helemaal in, loopt vrij", () => {
  it.each(["o4"])("%s: het front is het doel en is voor 60 % of meer te zien (BC2b)", (t) => {
    const m = modelVan(`${t}@standaard`);
    const p = passen(m);
    const groepen = t === "d6" ? 4 : 1;
    expect(p).toHaveLength(3 * groepen);
    for (let i = 0; i < p.length; i += 3) {
      expect(p.slice(i, i + 3).map((b) => b.zin.sleutel)).toEqual(t === "o5" ? ["beeld.schuifVoor", "beeld.schuifAlle", "beeld.ladesLopen"] : ["beeld.schuifVoor", "beeld.schuif", "beeld.ladeLoopt"]);
      expect(p.slice(i + 1, i + 3).every((b) => (b.doel?.length ?? 0) > 0)).toBe(true);
    }
    expect(bc2b({ ...m, stappen: m.stappen.filter((s) => s.beelden === p) })).toEqual([]);
  });
  it("een template buiten de lijst houdt haar twee beelden (G22)", () => {
    expect(passen(modelVan("o4@standaard", { oud: true, camera: false }))).toHaveLength(2);
  });
});

describe("O-097-14, V757 (WS1): het front van een lade is bekleed in 'Klaar'", () => {
  const bekleed = (m: Beeldmodel) => m.stappen.at(-1)!.beelden.at(-1)!.delen.filter((d) => d.blok.code === "LV").map((d) => d.bekleed?.length ?? 0);
  it.each(["o4"])("%s: alle zes de vlakken van elke LV hebben papier, ook de buitenkant van het front", (t) => {
    const n = bekleed(modelVan(`${t}@standaard`, { camera: false }));
    expect(n).toHaveLength({ o4: 2, d6: 8, o3: 2, o5: 6 }[t]!);
    expect(n.every((x) => x === 6)).toBe(true);
  });
});

describe("V771 (N40a): de lijm op de inslag van de kast ligt niet over de romp die erboven hangt", () => {
  it("knipVlak: het deel van een vlak binnen een ander vlak", () => {
    const v = (x0: number, y0: number, x1: number, y1: number) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
    const opp = (p: { x: number; y: number }[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a.x * b.y - b.x * a.y; }, 0)) / 2;
    expect(opp(knipVlak(v(0, 0, 10, 10), v(8, 0, 20, 10)))).toBeCloseTo(20, 9);
    expect(opp(knipVlak(v(0, 0, 10, 10), [...v(8, 0, 20, 10)].reverse()))).toBeCloseTo(20, 9);
    expect(knipVlak(v(0, 0, 10, 10), v(11, 0, 20, 10)).length).toBe(0);
  });
});

describe("V759 (BR1a): het binnenvel op de kast heeft geen rolnaam 'plaat' naast de codes", () => {
  it("o4: elke plaat van het vel op de kast is kaal; het vel op de tafel niet; buiten de lijst zoals het was (G22)", () => {
    const op = (m: Beeldmodel) => beelden(m, "beeld.velGlad").flatMap((b) => b.papier).filter((p) => p.rol === "plaat");
    const nu = op(modelVan("o4@standaard"));
    expect(nu.length).toBeGreaterThan(0);
    expect(nu.every((p) => p.kaal)).toBe(true);
    expect(beelden(modelVan("o4@standaard"), "beeld.velNaast").flatMap((b) => b.papier).some((p) => p.rol === "plaat" && p.actie && p.kaal)).toBe(false);
    expect(op(modelVan("o4@standaard", { oud: true, camera: false })).some((p) => p.kaal)).toBe(false);
  });
});

describe("V58, BC37 (KB-L2): de maat van de opening onder RV begint en eindigt op een getekende rand", () => {
  it.each([3, 4])("o3 met karton van %s", (t) => {
    const o = composities().find((c) => c.id === "o3@standaard")!.maak();
    const dik = vulBekleding({ ...o, instellingen: { ...o.instellingen, t } });
    const m = maakBeeldmodel(dik, berekenTemplate(dik)).model;
    const s = m.stappen.find((x) => x.beelden.some((b) => b.maten.some((q) => q.naam === "opening")))!;
    expect(bc37({ ...m, stappen: [s] })).toEqual([]);
  });
});

describe("BC2b: de doelen van o3 16b, o4 16b, d6 9e, o5 6b en 11b zijn te zien", () => {
  it.each(["o4"])("%s: buiten de bekleedstappen haalt elk beeld 60 %", (t) => {
    const m = modelVan(`${t}@standaard`);
    const bekleed = new Set(m.stappen.filter((s) => s.beelden.some((b) => b.papier.some((p) => p.actie || p.lijm))).map((s) => s.nummer));
    expect(bc2b({ ...m, stappen: m.stappen.filter((s) => !bekleed.has(s.nummer)) })).toEqual([]);
  });
});
