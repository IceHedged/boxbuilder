// 27.35 (0.9.12, fase D), SR2, ST3: de gedeelde code kent de opbouw van de zwenkdoos niet, ook niet indirect: de namen van
// haar samenvoegingen, haar eigen stappen en de codes van haar hulpmiddelen staan alleen in de map van de vorm.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { BOOR_CODE, BOORGREEP, PRIEM_CODE, SPLITPEN_BEEN_CODE } from "../../../src/boxbuilder/vormen/zwenk/boorstap";
import { LOS_OP_RAND, VAST_OP_RAND } from "../../../src/boxbuilder/vormen/zwenk/bouwplan";

const bestanden = (map: string): string[] => readdirSync(map, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? bestanden(join(map, x.name)) : /\.(ts|svelte)$/.test(x.name) ? [join(map, x.name)] : []));

it("SR2, KL1, BO6, BO15: geen naam van een stap en geen code van een hulpmiddel van de opbouw in de gedeelde code", () => {
  const namen = [VAST_OP_RAND, LOS_OP_RAND, BOORGREEP, SPLITPEN_BEEN_CODE, BOOR_CODE, PRIEM_CODE];
  const fout: string[] = [];
  for (const map of ["kern", "teken", "pdf"]) {
    for (const p of bestanden(`src/boxbuilder/${map}`)) {
      const code = readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "");
      for (const n of namen) if (new RegExp(`["'\`]${n}["'.\`]`).test(code)) fout.push(`${p}: ${n}`);
    }
  }
  expect(fout).toEqual([]);
});
