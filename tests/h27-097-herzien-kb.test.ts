// H27.33, HZ1–HZ3 (0.9.7, stap C2): de templates o4, d6, o3 en o5 in de lijst HERZIEN. De tellende fouten zijn in het beeld
// zelf hersteld; elk herstel heeft hier zijn test (de V-nummers staan in 27.34).
import { describe, expect, it } from "vitest";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { bc2b } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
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
for (const t of KAARTEN) {
  modelVan(`${t}@standaard`);
  modelVan(`${t}@standaard`, { camera: false });
}
if (KAARTEN.includes("o5")) modelVan("o5@standaard", { camera: false, oud: true });

describe("HZ1: de vier templates staan in de lijst", () => {
  it("de lijst", () => expect(KAARTEN).toEqual(["o4", "d6"]));
});

describe("V758 (LC8): 'lade passen' van een oude kaart: voor het vak, helemaal in, loopt vrij", () => {
  it.each(KAARTEN)("%s: het front is het doel en is voor 60 % of meer te zien (BC2b)", (t) => {
    const m = modelVan(`${t}@standaard`);
    const p = passen(m);
    const groepen = t === "d6" ? 4 : 1;
    expect(p).toHaveLength(3 * groepen);
    for (let i = 0; i < p.length; i += 3) {
      expect(p.slice(i, i + 3).map((b) => b.zin.sleutel)).toEqual(["beeld.schuifVoor", "beeld.schuif", "beeld.ladeLoopt"]);
      expect(p.slice(i + 1, i + 3).every((b) => (b.doel?.length ?? 0) > 0)).toBe(true);
    }
    expect(bc2b({ ...m, stappen: m.stappen.filter((s) => s.beelden === p) })).toEqual([]);
  });
  it("d6: elke lade komt helemaal in haar vak vóór de volgende begint, met één camera per lade", () => {
    const p = passen(modelVan("d6@standaard"));
    for (let i = 0; i < 12; i += 3) expect(new Set(p.slice(i, i + 3).map((b) => b.camera)).size).toBe(1);
    const actie = (b: Beeld) => b.delen.find((d) => d.rol === "actie")!.blok.id.match(/lade\d+|\d+/)![0];
    expect(new Set([0, 3, 6, 9].map((i) => actie(p[i]!))).size).toBe(4);
  });
  it("een template buiten de lijst houdt haar twee beelden (G22)", () => {
    expect(passen(modelVan("o4@standaard", { oud: true, camera: false }))).toHaveLength(2);
  });
});

describe("O-097-14, V757 (WS1): het front van een lade is bekleed in 'Klaar'", () => {
  const bekleed = (m: Beeldmodel) => m.stappen.at(-1)!.beelden.at(-1)!.delen.filter((d) => d.blok.code === "LV").map((d) => d.bekleed?.length ?? 0);
  it.each(KAARTEN)("%s: alle zes de vlakken van elke LV hebben papier, ook de buitenkant van het front", (t) => {
    const n = bekleed(modelVan(`${t}@standaard`, { camera: false }));
    expect(n).toHaveLength({ o4: 2, d6: 8, o3: 2, o5: 6 }[t]!);
    expect(n.every((x) => x === 6)).toBe(true);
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

describe("V-KB-5, V761 (TS3b): de platen in het beeld heten zoals de zin", () => {
  it("d6 2c: 'HW1–HW4': alle vier de platen hebben hun nummer", () => {
    const b = modelVan("d6@standaard").stappen.flatMap((s) => s.beelden).find((x) => Object.values(x.zin.waarden ?? {}).some((w) => String(w).includes("HW1–HW4")))!;
    expect(b.delen.map((d) => d.code).filter((c) => c?.startsWith("HW")).sort()).toEqual(["HW1", "HW2", "HW3", "HW4"]);
  });
});

describe("BC2b: de doelen van o3 16b, o4 16b, d6 9e, o5 6b en 11b zijn te zien", () => {
  it.each(KAARTEN)("%s: buiten de bekleedstappen haalt elk beeld 60 %", (t) => {
    const m = modelVan(`${t}@standaard`);
    const bekleed = new Set(m.stappen.filter((s) => s.beelden.some((b) => b.papier.some((p) => p.actie || p.lijm))).map((s) => s.nummer));
    expect(bc2b({ ...m, stappen: m.stappen.filter((s) => !bekleed.has(s.nummer)) })).toEqual([]);
  });
});
