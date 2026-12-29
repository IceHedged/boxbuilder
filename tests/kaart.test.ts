// Onderhoud 0.9.9, D4: de kaart is actueel en elk bestand dat zij noemt bestaat. Rood: node scripts/kaart.ts
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { KAART, kaart } from "../scripts/kaart";

test("D4: docs/kaart.md is actueel", () => {
  const tekst = readFileSync(KAART, "utf8");
  expect(tekst).toBe(kaart());
  const paden = [...tekst.matchAll(/`((?:src|tests)\/[^`]+)`/g)].map((m) => m[1]!);
  expect(paden.length).toBeGreaterThan(50);
  expect(paden.filter((p) => !existsSync(p))).toEqual([]);
});
