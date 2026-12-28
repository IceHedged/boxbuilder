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

function blad(naam: string, maat: number, cols: 2 | 3, verborgen = false, ketens = true) {
  zetKetens(ketens);
  const r = leesPatroon(readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(naam);
  const p = verborgen ? { ...r.patroon, hidden_knot: true } : r.patroon;
  const inst = expand(p, maat);
  const steps = write(inst);
  return (ketens ? maakKeten : maakLos)(inst, steps, calc(inst, steps), cols).paginas;
}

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
