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

// W1 (0.9.7, V906): twee kaarten hier als snelle test; de andere en de proef over alle kaarten in h27-097-snijvel.zwaar.test.ts
const KAARTEN = ["ladekastje", "vrijeVorm"];
beforeAll(() => KAARTEN.forEach(van), 60000);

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

  it("V706 (PH-095-13, O-092-9, O-093-3): de maten van een halve maan staan vrij, elk één keer", () => {
    const v = met(van("ladekastje").karton, "MB1a");
    const n = v.teksten.filter((t) => t.soort === "naam" && /^MB1/.test(t.t)).length;
    const opening = v.teksten.filter((t) => t.soort === "opening");
    // per plaat: vanaf links, vanaf onder, en de maat van de boog
    expect(opening.map((t) => t.t).sort()).toEqual([...Array(n).fill("20 × 10"), ...Array(n).fill("22,25"), ...Array(n).fill("32,5")]);
    // de rand links van de boog (22,25) heeft haar maat al van de maatlijn
    expect(maten(v, "22,25")).toEqual([]);
  });
});
