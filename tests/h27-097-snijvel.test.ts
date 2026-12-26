// H6, H27.34, V704 … V708 (bouwplan 0.9, versie 0.9.7, stap C1, mechanisme T2): namen en maten op het snijvel. De tests
// rekenen de SVG van de vellen van de PDF na, los van `vrijvel.ts`: waar elke tekst staat en welke lijnen er lopen.
// O-094-17, PH-095-13, O-096-84, O-096-86, O-096-96 g en n, O-092-9, O-093-16 (b), PH-5.
import { beforeAll, describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { herzien } from "../src/boxbuilder/kern/herzien";
import { grijsbordKeuze } from "../src/boxbuilder/kern/kartonindeling";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Punt } from "../src/boxbuilder/kern/uitslag";
import { grijsbordPaginas, papierPaginas, teksten } from "../src/boxbuilder/pdf/handleiding";
import { afbreekBreedte } from "../src/boxbuilder/teken/vrijvel";
import { breedtePt } from "../src/gedeeld/lettertype/maten";
import { composities, matrix092Materiaal, matrix093Duim } from "./helpers/composities";
import { matrix096Vormen } from "./helpers/matrix-096";

type Lijn = [Punt, Punt];
type Vak = { x: number; y: number; b: number; h: number };
type Soort = "naam" | "maat" | "opening" | "liniaal";
interface Tekst { t: string; x: number; y: number; soort: Soort; vak: Vak; staand: boolean; letter: number }
interface Vel { svg: string; titel: string; teksten: Tekst[]; snij: Lijn[]; maatlijnen: Lijn[]; leiders: Lijn[]; vel: { breedte: number; velrand: string } }

const tk = teksten("nl");
const keuze = { aftekening: true, print: false } as never;

function lees(svg: string): Vel {
  const lijnen = (re: RegExp): Lijn[] => [...svg.matchAll(re)].map((m) => [{ x: +m[1]!, y: +m[2]! }, { x: +m[3]!, y: +m[4]! }]);
  const getal = '([-\\d.]+)';
  const lijn = `<line x1="${getal}" y1="${getal}" x2="${getal}" y2="${getal}"`;
  const gevonden: Tekst[] = [...svg.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)" font-family="sans-serif" ([^>]*)>([^<]*)</g)]
    // rechts van 204 staat de kolom met het controleblok
    .filter((m) => m[3]!.includes('dominant-baseline="central"') && +m[1]! < 204)
    .map((m) => {
      const [x, y, e, t] = [+m[1]!, +m[2]!, m[3]!, m[4]!];
      const letter = +/font-size="([\d.]+)"/.exec(e)![1]!;
      const staand = e.includes("rotate");
      // de letter van de PDF (Libron), of de schatting als die breder is
      const vet = e.includes("bold");
      const b = Math.max(Math.max(1, t.length) * (vet ? 0.6 : 0.56), breedtePt(t, vet ? "Libron-Bold" : "Libron", 1)) * letter - 0.1;
      const h = letter * 1.05 - 0.1;
      const soort: Soort = /data-(gat|inkeping)-maat/.test(e) ? "opening" : e.includes('fill="#111"') ? "liniaal" : e.includes("fill=") ? "maat" : "naam";
      return { t, x, y, soort, staand, letter, vak: staand ? { x: x - h / 2, y: y - b / 2, b: h, h: b } : { x: x - b / 2, y: y - h / 2, b, h } };
    });
  const snij = [...svg.matchAll(/<path d="([^"]+)" fill="(?:none|white)" stroke="#1d4e89" stroke-width="0.5"/g)].flatMap((m) => {
    const p = [...m[1]!.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((q) => ({ x: +q[1]!, y: +q[2]! }));
    const r = p.slice(1).map((q, i): Lijn => [p[i]!, q]);
    return m[1]!.endsWith("Z") ? [...r, [p.at(-1)!, p[0]!] as Lijn] : r;
  });
  const rand = /<(?:rect|path) [^>]*stroke="#111" stroke-width="0.9"[^>]*>/.exec(svg)![0];
  const xs = rand.startsWith("<rect") ? [0, +/width="([\d.]+)"/.exec(rand)![1]!] : [...rand.matchAll(/[ML]([-\d.]+) /g)].map((q) => +q[1]!);
  return {
    svg,
    titel: /<title>([^<]*)</.exec(svg)![1]!,
    teksten: gevonden,
    snij,
    maatlijnen: lijnen(new RegExp(`${lijn} stroke="#1d4e89" stroke-width="0.(?:15|2)"`, "g")),
    leiders: lijnen(new RegExp(`${lijn} stroke="(?:#1d4e89|#111)" stroke-width="0.(?:12|15)"/><circle`, "g")).filter(([p]) => p.x < 204),
    vel: { breedte: Math.max(...xs) - Math.min(...xs), velrand: rand },
  };
}

const kruist = ([p, q]: Lijn, [a, b]: Lijn): boolean => {
  const k = (o: Punt, r: Punt, s: Punt) => (r.x - o.x) * (s.y - o.y) - (r.y - o.y) * (s.x - o.x);
  return k(a, b, p) * k(a, b, q) < -1e-9 && k(p, q, a) * k(p, q, b) < -1e-9;
};
const raakt = (l: Lijn, v: Vak): boolean => {
  const h = [{ x: v.x, y: v.y }, { x: v.x + v.b, y: v.y }, { x: v.x + v.b, y: v.y + v.h }, { x: v.x, y: v.y + v.h }];
  return l.some((p) => p.x > v.x && p.x < v.x + v.b && p.y > v.y && p.y < v.y + v.h) || h.some((p, i) => kruist(l, [p, h[(i + 1) % 4]!]));
};
const over = (a: Vak, b: Vak) => a.x < b.x + b.b && b.x < a.x + a.b && a.y < b.y + b.h && b.y < a.y + a.h;

// drie ontwerpen uit de matrix, gevonden door de nakijker
const MATRIX = ["modulair-vorm-035@klein", "modulair-ddw-duim-rechts@standaard", "modulair-mat-093@groot"];
const matrix = () => [...matrix096Vormen(), ...matrix093Duim(), ...matrix092Materiaal()];
const vellen = new Map<string, { karton: Vel[]; papier: Vel[] }>();
function van(kaart: string) {
  let uit = vellen.get(kaart);
  if (!uit) {
    const c = [...composities().filter((x) => x.id === `modulair-${kaart}@standaard`), ...matrix().filter((x) => x.id === kaart)][0]!;
    const o = c.maak();
    const r = berekenTemplate(o);
    const k = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
    const maak = (d: { inhoud: { maak: (voet: string) => string }[] }) => d.inhoud.map((x) => lees(x.maak("voet")));
    uit = { karton: maak(grijsbordPaginas(effectieveStuklijst(o, r), tk, keuze, 2, k.formaten, k.instelling)), papier: maak(papierPaginas(berekenPapier(o, r), tk, keuze, herzien(o), herzien(o))) };
    vellen.set(kaart, uit);
  }
  return uit;
}
const met = (vs: Vel[], naam: string): Vel => vs.find((v) => v.teksten.some((t) => t.soort === "naam" && t.t === naam))!;
const maten = (v: Vel, t: string) => v.teksten.filter((x) => x.soort === "maat" && x.t === t);

/** Alles wat op een vel over iets anders ligt; leeg is goed. */
function botsingen(v: Vel): string[] {
  const uit: string[] = [];
  const los = v.teksten;
  los.forEach((a, i) => {
    for (const b of los.slice(i + 1)) if (over(a.vak, b.vak)) uit.push(`${a.t} over ${b.t}`);
    if (a.soort === "liniaal") return;
    if (v.snij.some((l) => raakt(l, a.vak))) uit.push(`${a.soort} ${a.t} op een snijlijn`);
    if (v.maatlijnen.some((l) => raakt(l, a.vak))) uit.push(`${a.soort} ${a.t} op een maatlijn`);
    if (a.soort !== "opening" && v.leiders.some((l) => raakt(l, a.vak))) uit.push(`${a.soort} ${a.t} op een verwijslijn`);
  });
  v.leiders.forEach((l, i) => {
    for (const m of v.leiders.slice(i + 1)) if (kruist(l, m)) uit.push("twee verwijslijnen kruisen");
    if (v.snij.filter((s) => kruist(l, s)).length > 1) uit.push("een verwijslijn door meer dan één snijlijn");
  });
  return uit;
}

const KAARTEN = ["zwenkdoos", "ladetoren", "ladekastje", "vrijeVorm", "dekDeurWand", "magneetPen", "luikjes", "venster"];
beforeAll(() => [...KAARTEN, ...MATRIX].forEach(van), 60000);

describe("0.9.7 stap C1, T2: namen en maten op het snijvel", () => {
  it.each(KAARTEN)("%s: geen naam of maat over een lijn, een maat, een naam of een verwijslijn, op elk vel", (kaart) => {
    const { karton, papier } = van(kaart);
    expect(karton.length).toBeGreaterThan(2);
    expect([...karton, ...papier].flatMap((v) => botsingen(v).map((b) => `${v.titel}: ${b}`))).toEqual([]);
  });

  it("V704 (O-094-17): PG1 van de kaart vrije vorm ligt in zijn deel, vrij van de maatlijn", () => {
    const v = met(van("vrijeVorm").karton, "PG1");
    const naam = v.teksten.find((t) => t.t === "PG1")!;
    expect(v.maatlijnen.length).toBeGreaterThan(0);
    // 1 mm van elke maatlijn (HT3 b)
    const ruim = { x: naam.vak.x - 0.9, y: naam.vak.y - 0.9, b: naam.vak.b + 1.8, h: naam.vak.h + 1.8 };
    expect(v.maatlijnen.filter((l) => raakt(l, ruim))).toEqual([]);
  });

  it("V704 (O-096-86, O-093-16 b): de naam van een strook van 15 staat in de strook, niet over een snijlijn", () => {
    const v = met(van("zwenkdoos").karton, "ZA9");
    for (const code of ["ZA7", "ZA8", "ZA9", "ZA10", "ZA11", "ZA12"]) expect(v.teksten.filter((t) => t.soort === "naam" && t.t === code)).toHaveLength(1);
    expect(v.leiders).toEqual([]);
  });

  it("V704: de breedte van een naam komt uit de letter van de PDF: ZA11 is te breed voor een strook van 15 en staat gedraaid", () => {
    const v = met(van("modulair-vorm-035@klein").karton, "ZA11");
    for (const code of ["ZA11", "ZA12", "ZA13", "ZA14", "ZA15", "ZA16", "ZA17", "ZA18"]) expect(v.teksten.find((t) => t.soort === "naam" && t.t === code)!.staand).toBe(true);
    expect(botsingen(v)).toEqual([]);
  });

  it("V704, V705: de naam van een geleider van 5 ligt niet op de maat van zijn uiteinde", () => {
    const v = met(van("modulair-ddw-duim-rechts@standaard").karton, "GE1a");
    expect(maten(v, "5")).toHaveLength(1);
    const naam = v.teksten.find((t) => t.t === "GE1a")!;
    expect(over(naam.vak, maten(v, "5")[0]!.vak)).toBe(false);
  });

  it("V705: de maat van de rand van een uitsparing staat in de uitsparing, zonder lijn die over de snijlijn loopt", () => {
    const v = met(van("modulair-mat-093@groot").karton, "WU1");
    expect(maten(v, "98,5")).toHaveLength(1);
    expect(v.leiders).toEqual([]);
    expect(botsingen(v)).toEqual([]);
  });

  it("V705 (O-096-86): een strook krijgt haar breedte (15), en haar lengte staat niet aan beide kanten", () => {
    const v = met(van("zwenkdoos").karton, "ZA9");
    // zes stroken van 85,5 × 15
    expect(maten(v, "15")).toHaveLength(6);
    // twee staand en vier liggend tegen elkaar: de lengte staat bij elke strook of op de snee die zij deelt, nooit tweemaal bij één strook
    expect(maten(v, "85,5").length).toBeGreaterThanOrEqual(3);
    expect(maten(v, "85,5").length).toBeLessThanOrEqual(6);
  });

  it("V705 (O-096-96 g): een maat op een snee van twee delen staat één keer (ladetoren, 94 tussen LB1e en LB1f)", () => {
    const v = met(van("ladetoren").karton, "LB1e");
    expect(v.teksten.some((t) => t.t === "LB1f")).toBe(true);
    expect(maten(v, "94")).toHaveLength(1);
  });

  it("V706 (PH-095-13, O-092-9, O-093-3): de maten van een halve maan staan vrij, elk één keer", () => {
    const v = met(van("ladekastje").karton, "MB1a");
    const n = v.teksten.filter((t) => t.soort === "naam" && /^MB1/.test(t.t)).length;
    const opening = v.teksten.filter((t) => t.soort === "opening");
    // per plaat: vanaf links, vanaf onder, en de maat van de boog
    expect(opening.map((t) => t.t).sort()).toEqual([...Array(n).fill("20 × 10"), ...Array(n).fill("22,25"), ...Array(n).fill("32,5")]);
    // de rand links van de boog (22,25) heeft haar maat al van de maatlijn
    expect(maten(v, "22,25")).toEqual([]);
  });

  it("V707 (O-096-96 n): de getallen van een liniaal staan 1,5 mm uit elkaar", () => {
    for (const v of van("zwenkdoos").karton) {
      // de liniaal bovenaan: staande getallen
      const boven = v.teksten.filter((t) => t.soort === "liniaal" && t.staand).sort((a, b) => a.x - b.x);
      for (const [i, t] of boven.slice(1).entries()) expect(t.x - boven[i]!.x - t.letter * 1.05).toBeGreaterThanOrEqual(1.5 - 1e-3);
    }
  });

  it("V708 (O-096-84): het linnen van de ladetoren (1000 × 50) breekt af na het laatste deel en is ruim anderhalf keer zo groot", () => {
    const v = van("ladetoren").papier.find((x) => x.titel.includes("1000 × 50"))!;
    expect(v.vel.velrand).toContain('data-velrand="afgebroken"');
    const linnen = v.svg.match(/<path d="M[^"]+Z" fill="none" stroke="#1d4e89"/g)!;
    expect(linnen).toHaveLength(4);
    // het laatste deel eindigt op 524; het vel is getekend tot 534
    const rechts = Math.max(...v.snij.flat().map((p) => p.x)) - 28;
    const schaal = rechts / 524;
    expect(v.vel.breedte / schaal).toBeCloseTo(534, 0);
    // het hele vel van 1000 zou op dezelfde breedte passen
    expect(schaal / (v.vel.breedte / 1000)).toBeGreaterThan(1.5);
    // de velrand heeft links, boven en onder, maar niet rechts een lijn
    expect(v.vel.velrand.match(/L/g)).toHaveLength(3);
  });

  it("V708: alleen linnen breekt af, en een vel waar het niets oplevert blijft heel", () => {
    for (const kaart of KAARTEN) {
      const { karton, papier } = van(kaart);
      expect(karton.filter((v) => v.svg.includes("afgebroken"))).toEqual([]);
      expect(papier.filter((v) => v.svg.includes("afgebroken")).every((v) => v.titel.startsWith("Linnen"))).toBe(true);
    }
    const vlak = { x: 28, y: 42, b: 170, h: 154 };
    const breekt = (breedte: number, tot: number) => afbreekBreedte({ vel: { breedte, hoogte: 50 }, delen: [{ x: 0, breedte: tot }] } as never, vlak);
    expect(breekt(1000, 524)).toBe(534);
    // 1000 / 814 is minder dan 1,25: het hele vel
    expect(breekt(1000, 804)).toBeNull();
    // nooit groter dan 1:1: bij een kort deel 170 mm vel in het tekenvlak van 170
    expect(breekt(1000, 60)).toBe(170);
  });
});
