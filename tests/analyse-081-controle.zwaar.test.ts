// Analyse 0.8.1, stap 3: de automatische controle (scripts/analyse-controle.ts) op elk geval van de matrix. Schrijft per
// geval docs/0.8.1/analyse/controle/<id>.csv en .json; scripts/analyse-controle-samen.cjs maakt controle.csv.
// Alleen met ANALYSE081=controle. Eén geval of template: GEVAL=d7 (begin van het id).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { controleerGeval, csvRegel } from "../scripts/analyse-controle";
import { matrix } from "../scripts/analyse-matrix";

const MAP = "docs/0.8.1/analyse";

describe.skipIf(process.env.ANALYSE081 !== "controle")("analyse 0.8.1: automatische controle", () => {
  const kies = process.env.GEVAL?.split(",");
  for (const g of matrix().filter((x) => !kies || kies.some((k) => x.id === k || x.id.startsWith(`${k}-`)))) {
    it(g.id, () => {
      mkdirSync(`${MAP}/controle`, { recursive: true });
      const index = `${MAP}/index/${g.id}.json`;
      const kaders = new Map<string, { b: number; h: number }>();
      if (existsSync(index)) for (const b of (JSON.parse(readFileSync(index, "utf8")) as { lijst: { id: string; kader: { b: number; h: number } }[] }).lijst) kaders.set(b.id, b.kader);
      const uit = controleerGeval(g, kaders);
      writeFileSync(`${MAP}/controle/${g.id}.csv`, uit.regels.map(csvRegel).join("\n") + (uit.regels.length ? "\n" : ""));
      writeFileSync(`${MAP}/controle/${g.id}.json`, JSON.stringify({ id: g.id, beelden: uit.beelden, telling: uit.telling }) + "\n");
      expect(uit.beelden).toBeGreaterThan(0);
    }, 900000);
  }
});
