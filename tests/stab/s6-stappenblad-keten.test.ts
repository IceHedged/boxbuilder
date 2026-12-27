// Plan 0.7, S6 (K4, 3.4): het stappenblad hergebruikt de eerdere draden van vakje tot vakje (<use> van het vorige
// blok plus de nieuwe draden). Deze test rolt de pagina's plat uit (elke <use> vervangen door de verschoven inhoud) en
// vergelijkt ze element voor element met alles opnieuw tekenen: hetzelfde beeld, in dezelfde volgorde.
import { readFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { expand, leesPatroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { calc } from "../../src/stab/kern/draad";
import { maakStappenblad as maakLos, zetKetens } from "../../src/stab/teken/stappenblad";
import { maakStappenblad as maakKeten } from "../helpers/eens";

afterAll(() => zetKetens(true));

/** De blokken in <defs>, met de diepte van de <g>'s geteld. */
function blokken(svg: string): Map<string, string> {
  const uit = new Map<string, string>();
  const d = /<defs>([\s\S]*?)<\/defs>/.exec(svg)?.[1] ?? "";
  for (const m of d.matchAll(/<g id="([a-z]\d+)">/g)) {
    let diep = 1;
    const re = /<g[\s>]|<\/g>/g;
    re.lastIndex = m.index! + m[0].length;
    for (let t = re.exec(d); t; t = re.exec(d)) {
      diep += t[0] === "</g>" ? -1 : 1;
      if (!diep) {
        uit.set(m[1]!, d.slice(m.index! + m[0].length, t.index));
        break;
      }
    }
  }
  return uit;
}

const getal = (s: string) => Math.round(Number(s) * 100) / 100;

/** Elk element als [label, getallen]; <use> uitgerold, coördinaten verschoven met (dx, dy). */
function plat(stuk: string, b: Map<string, string>, dx: number, dy: number, uit: [string, number[]][]) {
  // P1/P2: een plat stuk staat direct in de pagina als <g transform="translate(dx dy)">…</g> (geen <use>)
  const gr = /<g transform="translate\(([-0-9.]+) ([-0-9.]+)\)">([\s\S]*?)<\/g>/;
  const gm = gr.exec(stuk);
  if (gm) {
    plat(stuk.slice(0, gm.index), b, dx, dy, uit);
    plat(gm[3]!, b, dx + Number(gm[1]), dy + Number(gm[2]), uit);
    plat(stuk.slice(gm.index + gm[0].length), b, dx, dy, uit);
    return;
  }
  for (const m of stuk.matchAll(/<(\/?)(\w+)([^>]*?)\/?>([^<]*)/g)) {
    const [, slot, tag, attr, tekst] = m as unknown as [string, string, string, string, string];
    if (tag === "use") {
      const id = /href="#(\w+)"/.exec(attr)![1]!;
      plat(b.get(id)!, b, dx + Number(/ x="([-0-9.]+)"/.exec(attr)![1]), dy + Number(/ y="([-0-9.]+)"/.exec(attr)![1]), uit);
      continue;
    }
    const getallen: number[] = [];
    let label = `${slot}${tag}`;
    if (tag === "path") {
      const d = /\bd="([^"]*)"/.exec(attr)![1]!;
      let i = 0;
      for (const g of d.matchAll(/-?[\d.]+/g)) getallen.push(getal(g[0]) + (i++ % 2 ? dy : dx));
      label += d.replace(/-?[\d.]+/g, "#");
    } else
      for (const [, n, v] of attr.matchAll(/ (x|y|cx|cy)="([-0-9.]+)"/g)) getallen.push(getal(v!) + (n!.endsWith("x") ? dx : dy));
    label += attr.replace(/ (d|x|y|cx|cy)="[^"]*"/g, "") + tekst;
    uit.push([label, getallen]);
  }
}

function pagina(svg: string): [string, number[]][] {
  const b = blokken(svg);
  const uit: [string, number[]][] = [];
  plat(svg.replace(/<defs>[\s\S]*?<\/defs>/, ""), b, 0, 0, uit);
  return uit;
}

function blad(naam: string, maat: number, cols: 2 | 3, verborgen = false, ketens = true) {
  zetKetens(ketens);
  const r = leesPatroon(readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(naam);
  const p = verborgen ? { ...r.patroon, hidden_knot: true } : r.patroon;
  const inst = expand(p, maat);
  const steps = write(inst);
  return (ketens ? maakKeten : maakLos)(inst, steps, calc(inst, steps), cols).paginas;
}

describe("K4: eerdere draden als keten van blokken", () => {
  for (const [naam, maat, cols, verborgen] of [
    ["lotus", 210, 2, false],
    ["lotus", 297, 3, false],
    ["tornado-210", 210, 2, false],
    ["woven-reconstructed", 210, 3, true],
  ] as const)
    it(`${naam} ${maat} ${cols} kolommen${verborgen ? ", verborgen knoop" : ""}: plat uitgerold gelijk aan alles opnieuw tekenen`, () => {
      const los = blad(naam, maat, cols, verborgen, false);
      const keten = blad(naam, maat, cols, verborgen);
      expect(keten.length).toBe(los.length);
      let hergebruikt = 0;
      keten.forEach((svg, n) => {
        // hergebruik: een ketenblok dat in meer dan één vakje staat
        const keer = new Map<string, number>();
        for (const m of svg.matchAll(/<use href="#(o\d+)"/g)) keer.set(m[1]!, (keer.get(m[1]!) ?? 0) + 1);
        hergebruikt += [...keer.values()].filter((n) => n > 1).length;
        // geen <use> binnen een blok: svg2pdf rekent het kader van een blok zonder de <use>'s erin
        const defs = /<defs>([\s\S]*?)<\/defs>/.exec(svg)?.[1] ?? "";
        expect(defs, `pagina ${n + 1}`).toContain("<g id=\"o");
        expect(defs, `pagina ${n + 1}`).not.toContain("<use");
        const a = pagina(los[n]!);
        const b = pagina(svg);
        expect(b.length, `pagina ${n + 1}`).toBe(a.length);
        a.forEach(([la, ga], i) => {
          const [lb, gb] = b[i]!;
          expect(lb, `pagina ${n + 1}, element ${i}`).toBe(la);
          expect(gb.length).toBe(ga.length);
          ga.forEach((x, j) => expect(Math.abs(x - gb[j]!), `pagina ${n + 1}, element ${i}: ${la.slice(0, 60)}`).toBeLessThan(0.02));
        });
      });
      expect(hergebruikt).toBeGreaterThan(0);
    });
});

// P1 (analyse platte draadstukken): een groep in <defs> met breedte of hoogte 0 wordt door svg2pdf weggeknipt
// (de streekbreedte telt niet mee in het kader). Zo'n stuk mag dus niet in <defs>.
describe("P1: geen plat kader in <defs>", () => {
  const kader = (g: string) => {
    const x: number[] = [], y: number[] = [];
    for (const m of g.matchAll(/\sd="([^"]*)"/g)) {
      const n = m[1]!.match(/-?\d*\.?\d+/g)!.map(Number);
      for (let i = 0; i + 1 < n.length; i += 2) (x.push(n[i]!), y.push(n[i + 1]!));
    }
    return x.length ? [Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)] : [1, 1];
  };
  for (const [naam, maat, cols, verborgen] of [
    ["tortoise-99", 99, 2, false],
    ["tortoise-99", 99, 3, true],
    ["lotus", 210, 2, false],
  ] as const)
    it(`${naam} ${maat} ${cols} kolommen${verborgen ? ", verborgen knoop" : ""}`, () => {
      for (const svg of blad(naam, maat, cols, verborgen))
        for (const [id, g] of blokken(svg)) {
          const [b, h] = kader(g);
          expect(Math.min(b!, h!), id).toBeGreaterThanOrEqual(0.01);
        }
    });
});
