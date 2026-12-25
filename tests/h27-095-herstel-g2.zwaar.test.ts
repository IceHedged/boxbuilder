// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap G: het herstel na de controle (docs/0.9.5/blinde-lezer.md,
// "Herstel na de controle", G-11, G-13 en G-21 … G-24). Eerst rood (MT50). Alleen de nieuwe keuzes van 0.9.5 veranderen
// (een frontplaat, een lade in een losse bak, een LK-groep); oude ontwerpen houden hun beelden (G22).
// Zwaar: het beeldmodel van elk ontwerp > 1 s (in test:zwaar:boxbuilder).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { matrix095Lades, matrix095Vierkant } from "./helpers/composities";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";

const bron = new Map<string, () => Ontwerp>([
  ...[...matrix095Lades(), ...matrix095Vierkant()].map((c) => [c.id.replace(/^modulair-/, "").replace(/@.*/, ""), c.maak] as [string, () => Ontwerp]),
  ["ladekastje", () => voorbeeld("ladekastje", "nl")],
  ["in-bak", () => nieuweOntwerpen095().find(([n]) => n === "lade in een bak met een ruimte")![1]],
]);
const cache = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const model = (naam: string) => {
  if (!cache.has(naam)) {
    const o = vulBekleding(bron.get(naam)!());
    cache.set(naam, maakBeeldmodel(o, berekenTemplate(o)).model);
  }
  return cache.get(naam)!;
};
const beelden = (naam: string, stap: RegExp): Beeld[] => {
  const st = model(naam).stappen.filter((s) => stap.test(s.id));
  expect(st.length, `${naam}: ${String(stap)}`).toBeGreaterThan(0);
  return st.flatMap((s) => s.beelden);
};
/** Hoe ver het papier van een beeld buiten het karton steekt (x en z; 0: nergens). */
const buiten = (b: Beeld): number => {
  const karton = b.delen.map((d) => d.vol ?? d.blok).filter((z) => z.materiaal === "karton" && z.groep === "bak");
  return Math.max(0, ...b.papier.filter((p) => !p.id.endsWith(":voor")).flatMap((p) => p.punten.flatMap((q) => [0, 2].map((i) => Math.max(Math.min(...karton.map((z) => z.min[i]!)) - q[i]!, q[i]! - Math.max(...karton.map((z) => z.max[i]!)))))));
};
// elke kant, elke basis, 2 en 3 lades, met en zonder frontplaat
const LK = ["ladekastje", "lade-005", "lade-008", "lade-010", "lade-013", "lade-016", "lade-019", "lade-025", "lade-028", "lade-031", "vierkant"].flatMap((n) => (n === "vierkant" ? matrix095Vierkant().map((c) => c.id.replace(/^modulair-/, "").replace(/@.*/, "")) : [n]));

describe("G-21 en G-23 (P6, P8): het buitenvel van een LK-groep ligt om de drie wanden, niet in de lucht", () => {
  it.each(LK)("%s: na de laatste vouw steekt geen papier meer dan 3 buiten de bak", (naam) => {
    const bs = beelden(naam, /^bak\.buiten:bak\.buiten/).filter((b) => b.zin.sleutel !== "beeld.velLijm" && b.zin.sleutel !== "beeld.opVelSkelet");
    expect(buiten(bs.at(-1)!)).toBeLessThanOrEqual(3);
  }, 60000);
});

describe("G-22 (P7): elke wand van de strook heeft een eigen beeld en een eigen nummer", () => {
  it.each(LK)("%s: begin, dan wand 2, 3 (en 4) zonder sprong; zoveel als de strook wanden heeft", (naam) => {
    const bs = beelden(naam, /^bak\.buiten:bak\.buiten/);
    expect(bs.filter((b) => b.zin.sleutel === "beeld.strookBegin")).toHaveLength(1);
    const wanden = bs.filter((b) => b.zin.sleutel.startsWith("beeld.strookWand")).map((b) => Number(b.zin.waarden!.n));
    // LK1: de wand van de opening ontbreekt helemaal, of er staat er een smalle rand van
    const o = vulBekleding(bron.get(naam)!());
    const drie = berekenTemplate(o).bekleding.some((v) => v.id === "bak.buiten" && v.openingen?.some((x) => x.weg));
    expect(wanden).toEqual(drie ? [2, 3] : [2, 3, 4]);
  }, 60000);
});

describe("G-13 (P1): de frontplaat hangt los voor de wand; de maat staat in het beeld", () => {
  it.each(["ladekastje", "lade-012", "lade-016", "lade-031"])("%s", (naam) => {
    for (const b of beelden(naam, /^samen\.frontplaatPassen/).filter((x) => x.symbolen.some((s) => s.soort === "controleer"))) {
      expect(b.pijlen, b.id).toHaveLength(1);
      expect(b.beweging!.afstand, b.id).toBeGreaterThanOrEqual(36);
      expect(b.richtlijnen.length, b.id).toBeGreaterThan(0);
      const vol = b.zin.sleutel === "beeld.frontplaatMaatVol";
      const m = vol ? Number(String(b.zin.waarden!.m).replace(",", ".")) : 3;
      // FP2: een opening zo breed als de wand: niet "rondom 3 over de opening", maar de hoogte van de plaat
      expect(b.maten.map((x) => x.waarde), b.id).toEqual(vol && m < 1 ? [] : [m]);
    }
  }, 60000);
});

describe("G-11 (P2): een ladeplank staat op haar mal, met de hoogte in het beeld (LK1, GV3)", () => {
  it.each([["ladekastje", 1], ["lade-008", 1], ["lade-031", 2]] as [string, number][])("%s", (naam, n) => {
    const bs = beelden(naam, /^samen\.legplankenPlaatsen/);
    // (stap H, paginacontrole: komt de bovenplaat in hetzelfde beeld, dan noemt de zin haar ook: `…Boven`)
    const op = bs.find((b) => ["beeld.ladeplankOpMal", "beeld.ladeplankOpMalBoven"].includes(b.zin.sleutel))!;
    const aan = bs.find((b) => ["beeld.ladeplankAan", "beeld.ladeplankAanBoven"].includes(b.zin.sleutel))!;
    expect(op.delen.filter((d) => d.blok.groep === "mal")).toHaveLength(1);
    expect(aan.delen.filter((d) => d.blok.groep === "mal")).toHaveLength(n);
    expect(aan.maten).toHaveLength(n);
    for (const m of aan.maten) expect(Math.abs(m.naar[1] - m.van[1])).toBeCloseTo(m.waarde, 6);
  }, 60000);
});

describe("G-24 (P9): de strook die om de bak zit, blijft te zien bij het vel van de bodem", () => {
  it.each([["in-bak", /^losseBak1\.buiten:/], ["ladekastje", /^bak\.buiten:bak\.buiten/]] as [string, RegExp][])("%s: beeld van het insmeren", (naam, stap) => {
    const bs = beelden(naam, stap);
    const i = bs.findIndex((b) => b.zin.sleutel === "beeld.opVelSkelet") - 1;
    expect(i).toBeGreaterThan(0);
    expect(bs[i]!.zin.sleutel).toBe("beeld.velLijm");
    expect(bs[i]!.papier.filter((p) => !p.actie).length).toBeGreaterThan(4);
  }, 60000);
});
