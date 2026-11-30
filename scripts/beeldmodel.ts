// Plan 0.8, AR5: het beeldmodel van een kaart als JSON in docs/0.8/beeldmodel/<kaart>.json, zodat een fout zonder
// PDF te lezen is. Draaien: BEELDMODEL=1 npx vitest run tests/h25-werkstuk.test.ts (schrijft alle kaarten).
import { mkdirSync, writeFileSync } from "node:fs";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";

/** Getallen op 0,01 mm, zonder inspringen: een klein bestand (8 MB voor alle kaarten). */
export function alsJson(m: Beeldmodel, fouten: string[] = []): string {
  return JSON.stringify({ ...m, fouten }, (_k, v) => (typeof v === "number" ? Math.round(v * 100) / 100 + 0 : v)) + "\n";
}

export function schrijfBeeldmodel(naam: string, m: Beeldmodel, fouten: string[] = [], map = "docs/0.8/beeldmodel"): string {
  mkdirSync(map, { recursive: true });
  const pad = `${map}/${naam}.json`;
  writeFileSync(pad, alsJson(m, fouten));
  return pad;
}
