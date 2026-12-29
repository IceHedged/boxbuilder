// Onderhoud 0.9.9, D3: de inhoudsopgave klopt met het regelboek. Rood na een wijziging in het regelboek: node scripts/regels-index.ts
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { INDEX, REGELBOEK, regelsIndex } from "../scripts/regels-index";

test("D3: docs/regels-index.md klopt met het regelboek", () => {
  const boek = readFileSync(REGELBOEK, "utf8");
  expect(readFileSync(INDEX, "utf8")).toBe(regelsIndex(boek));
  const regels = boek.split(/\r?\n/);
  for (const m of readFileSync(INDEX, "utf8").matchAll(/^\| (?:· )*(.+?) \| (\d+)–(\d+) \|/gm)) {
    expect(regels[Number(m[2]) - 1]).toContain(m[1]!.replaceAll("\\|", "|"));
    expect(Number(m[3])).toBeGreaterThanOrEqual(Number(m[2]));
  }
});
