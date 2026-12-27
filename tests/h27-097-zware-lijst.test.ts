// STOP 2, vraag 1 (0.9.7, stap F, W1, V906): een test van meer dan 1 s staat in een bestand `<naam>.zwaar.test.ts`. De opdracht
// `test:zwaar:boxbuilder` noemt elk bestand bij naam: een bestand dat er niet in staat, draait nergens, ook niet in GitHub.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const lees = (pad: string) => readFileSync(new URL(`../${pad}`, import.meta.url), "utf8");
const scripts = (JSON.parse(lees("package.json")) as { scripts: Record<string, string> }).scripts;
const genoemd = (tekst: string): string[] => tekst.match(/tests\/[\w./-]+\.zwaar\.test\.ts/g) ?? [];

// Proeven en exporten van een ronde: zij stonden vóór 0.9.7 al in geen enkele opdracht. Deze lijst mag alleen korter worden.
const LOS = [
  "analyse-081-controle", "analyse-081-oorzaken", "analyse-081-proef", "analyse-081-renders", "analyse-081-samen", "h25-beeldcontrole-08", "h25-beeldcontrole-081",
  "h25-blind-08", "h25-controle-08", "h25-export-08", "h25-proef", "h27-export-085", "h30-beelden-export", "h30-venster", "x1-geldige-xml",
].map((n) => `tests/${n}.zwaar.test.ts`);

describe("V906 (W1): de zware groep is volledig", () => {
  const lijst = genoemd(scripts["test:zwaar:boxbuilder"]!);
  it("elk zwaar bestand in tests/ staat in de lijst of heeft een eigen opdracht (de matrix)", () => {
    const eigen = Object.entries(scripts).filter(([naam]) => naam.startsWith("test:matrix")).flatMap(([, s]) => genoemd(s));
    const zwaar = readdirSync(new URL(".", import.meta.url)).filter((f) => f.endsWith(".zwaar.test.ts")).map((f) => `tests/${f}`);
    expect(zwaar.length).toBeGreaterThan(90);
    expect(zwaar.filter((f) => !lijst.includes(f) && !eigen.includes(f))).toEqual(LOS);
  });
  it("elk bestand in de lijst bestaat en staat er één keer", () => {
    expect(lijst.filter((f) => !existsSync(new URL(`../${f}`, import.meta.url)))).toEqual([]);
    expect(new Set(lijst).size).toBe(lijst.length);
  });
  it("GitHub draait beide zware opdrachten", () => {
    const bouw = lees(".github/workflows/build.yml");
    expect(bouw).toMatch(/run: npm run test:zwaar\s*$/m);
    expect(bouw).toMatch(/run: npm run test:zwaar:boxbuilder\s*$/m);
  });
});
