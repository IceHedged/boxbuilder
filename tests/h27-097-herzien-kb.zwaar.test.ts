// Het zware deel van h27-097-herzien-kb.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { bc19, bc22, bc2b } from "../src/boxbuilder/kern/instructie/controle";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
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

describe("V758 (LC8): 'lade passen' van een oude kaart: voor het vak, helemaal in, loopt vrij", () => {
  it.each(KAARTEN.filter((t) => t !== "o4"))("%s: het front is het doel en is voor 60 % of meer te zien (BC2b)", (t) => {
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
  it("o5 met vier lades (V770): het meervoud, ten hoogste 15 woorden (BC22, KB-L3)", () => {
    const kaal = nieuwOntwerpVan("o5", "nl");
    for (const [k, w] of Object.entries({ Bi: 120, D: 200, n: 4, Hk: 60 })) kaal.parameters[k] = { ...kaal.parameters[k]!, waarde: w };
    const o = vulBekleding(kaal);
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    expect(passen(m).map((b) => b.zin.sleutel)).toEqual(["beeld.schuifVoor", "beeld.schuifAlle", "beeld.ladesLopen"]);
    for (const t of ["nl", "en"] as const) expect(bc22({ ...m, stappen: m.stappen.filter((x) => x.beelden === passen(m)) }, (z) => zinTekst(teksten(t), z))).toEqual([]);
  });
  it("d6: elke lade komt helemaal in haar vak vóór de volgende begint, met één camera per lade", () => {
    const p = passen(modelVan("d6@standaard"));
    for (let i = 0; i < 12; i += 3) expect(new Set(p.slice(i, i + 3).map((b) => b.camera)).size).toBe(1);
    const actie = (b: Beeld) => b.delen.find((d) => d.rol === "actie")!.blok.id.match(/lade\d+|\d+/)![0];
    expect(new Set([0, 3, 6, 9].map((i) => actie(p[i]!))).size).toBe(4);
  });
});

describe("O-097-14, V757 (WS1): het front van een lade is bekleed in 'Klaar'", () => {
  const bekleed = (m: Beeldmodel) => m.stappen.at(-1)!.beelden.at(-1)!.delen.filter((d) => d.blok.code === "LV").map((d) => d.bekleed?.length ?? 0);
  it.each(KAARTEN.filter((t) => t !== "o4"))("%s: alle zes de vlakken van elke LV hebben papier, ook de buitenkant van het front", (t) => {
    const n = bekleed(modelVan(`${t}@standaard`, { camera: false }));
    expect(n).toHaveLength({ o4: 2, d6: 8, o3: 2, o5: 6 }[t]!);
    expect(n.every((x) => x === 6)).toBe(true);
  });
  it("o5 buiten de lijst: het front van elke lade is grijs (5 van de 6; de oude beeldtaal)", () => {
    expect(bekleed(modelVan("o5@standaard", { camera: false, oud: true }))).toEqual([6, 5, 6, 5, 6, 5]);
  });
});

describe("V771 (N40a): de lijm op de inslag van de kast ligt niet over de romp die erboven hangt", () => {
  it("o3 9b: geen lijmvlak met een rand (het hele vlak) in het beeld waarin de romp nog hangt", () => {
    const m = modelVan("o3@standaard");
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.zetMaten" || (x.soort === "plaatsen" && x.lijm.some((l) => l.blok === "K1")))!;
    expect(b.beweging).toBeDefined();
    const t = { ...tekenInstelling(m, teksten("nl"), { x: 0, y: 0, b: 120, h: 100 }), herzien: true };
    const svg = beeldSvg(b, t);
    const heel = (s: string) => (s.match(new RegExp(`fill="${t.lijm}" fill-opacity="0\\.28" stroke="${t.lijm}"`, "g")) ?? []).length;
    const deel = (s: string) => (s.match(new RegExp(`fill="${t.lijm}" fill-opacity="0\\.28" stroke="none"`, "g")) ?? []).length;
    expect(deel(svg)).toBeGreaterThan(0);
    expect(heel(svg)).toBeLessThan(heel(beeldSvg(b, { ...t, herzien: false })));
  });
});

describe("V751, V761 (TS3b): de platen in het beeld heten zoals de zin", () => {
  it("d6 2c: 'HW1–HW4': alle vier de platen hebben hun nummer", () => {
    const b = modelVan("d6@standaard").stappen.flatMap((s) => s.beelden).find((x) => Object.values(x.zin.waarden ?? {}).some((w) => String(w).includes("HW1–HW4")))!;
    expect(b.delen.map((d) => d.code).filter((c) => c?.startsWith("HW")).sort()).toEqual(["HW1", "HW2", "HW3", "HW4"]);
  });
  it("o5 3b: 'vel P1' is het vel: plaat P krijgt geen volgnummer", () => {
    const b = modelVan("o5@standaard").stappen.flatMap((s) => s.beelden).find((x) => x.zin.waarden?.code === "P1" && x.papier.some((p) => p.lijm))!;
    expect(b.delen.filter((d) => d.code?.startsWith("P")).map((d) => d.code)).toEqual(["P", "P"]);
    // waar de zin de plaat noemt, houdt zij haar nummer
    expect(beelden(modelVan("o5@standaard"), b.zin.sleutel).length).toBeGreaterThan(0);
    expect(modelVan("o5@standaard").stappen[1]!.beelden[0]!.delen.some((d) => d.code === "P1")).toBe(true);
  });
});

describe("V765 (BR1, BC19): een arm van een kruis staat tegen zijn wand", () => {
  it.each(["o3@klein", "o3@groot", "o5@klein", "o5@groot"].filter((x) => KAARTEN.includes(x.split("@")[0]!)))("%s: elk vel ligt op al zijn doelplaten", (id) => {
    expect(bc19(modelVan(id, { camera: false }))).toEqual([]);
  });
  it.each(["o3@standaard", "o3@klein"])("%s 4: elke arm van het binnenvel gaat van T af omhoog, geen hangt onder T", (id) => {
    const m = modelVan(id, { camera: false });
    const b = beelden(m, "beeld.binnenWand").concat(beelden(m, "beeld.binnenTegenAnder")).filter((x) => x.papier.some((p) => p.id.startsWith("P4:"))).at(-1)!;
    const vel = b.papier.filter((p) => p.id.startsWith("P4:") && !p.id.endsWith(":voor"));
    const bodem = vel.find((p) => p.rol === "bodem")!.punten[0]![1];
    for (const p of vel) for (const q of p.punten) expect(q[1], p.id).toBeGreaterThan(bodem - 0.1);
  });
  it("o5: het buitenvel dekt ook de achterwand van de gekantelde romp, D + t − 0,2 diep", () => {
    const kaal = nieuwOntwerpVan("o5", "nl");
    const o = vulBekleding(kaal, berekenTemplate(kaal));
    expect(bc19(maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model)).toEqual([]);
  });
});

describe("V756 (KB-L1): het papier van een laag afgesneden wand zweeft niet, ook niet als de romp gekanteld ligt", () => {
  it("o5 6b en 6c: geen dekkend paneel op een afgesneden deel ligt boven de snede", () => {
    const m = modelVan("o5@standaard");
    // (0.9.7, stap D, V855: 6a is nu de lijm op de randen van de legplank, zonder afgesneden wand; dit waren 6a en 6b)
    const bb = m.stappen.find((s) => s.nummer === 6)!.beelden.slice(1, 3);
    expect(bb).toHaveLength(2);
    for (const b of bb) {
      const laag = b.delen.filter((d) => d.doorsnede && d.vol);
      expect(laag.length, b.zin.sleutel).toBeGreaterThan(0);
      for (const d of laag) {
        const top = d.blok.max[1], heel = d.vol!;
        expect(heel.max[1]).toBeGreaterThan(top + 10);
        // een paneel tegen dit deel (binnen 1 mm van het hele deel), dekkend en boven de snede
        const los = b.papier.filter((p) => !p.geest && p.punten.every((q) => q.every((x, i) => x >= heel.min[i]! - 1 && x <= heel.max[i]! + 1)) && Math.max(...p.punten.map((q) => q[1])) > top + 1);
        expect(los.map((p) => p.id), b.zin.sleutel).toEqual([]);
      }
    }
  });
});

describe("BC2b: de doelen van o3 16b, o4 16b, d6 9e, o5 6b en 11b zijn te zien", () => {
  it.each(KAARTEN.filter((t) => t !== "o4"))("%s: buiten de bekleedstappen haalt elk beeld 60 %", (t) => {
    const m = modelVan(`${t}@standaard`);
    const bekleed = new Set(m.stappen.filter((s) => s.beelden.some((b) => b.papier.some((p) => p.actie || p.lijm))).map((s) => s.nummer));
    expect(bc2b({ ...m, stappen: m.stappen.filter((s) => !bekleed.has(s.nummer)) })).toEqual([]);
  });
});
