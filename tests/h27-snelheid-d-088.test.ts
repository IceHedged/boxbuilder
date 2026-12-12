// Bouwplan 0.8.8, stap D: de snelheid rond de kern. SD18 (de CI), SD19 en MT44 (SD8: een verouderde vraag afbreken),
// SD5 (de rekentijd in de tooltip).
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { maakControle, RUST_MS, type ControleStaat } from "../src/boxbuilder/ui/studio/handleidingcontrole";

describe("SD18 (K5): de CI", () => {
  const ci = readFileSync(".github/workflows/build.yml", "utf8");
  it("een pull request met alleen documenten start geen run (paths-ignore: docs/** en *.md)", () => {
    const pr = ci.slice(ci.indexOf("  pull_request:"), ci.indexOf("  workflow_dispatch:"));
    expect(pr).toContain("paths-ignore:");
    expect(pr).toContain('- "docs/**"');
    expect(pr).toContain('- "**/*.md"');
  });
  it("een push naar main en een tag hebben geen paths-ignore: zij draaien altijd", () => {
    const push = ci.slice(ci.indexOf("  push:"), ci.indexOf("  pull_request:"));
    expect(push).toContain("branches: [main]");
    expect(push).toContain('tags: ["v*"]');
    expect(push).not.toContain("paths");
  });
  it("een nieuwe push breekt de lopende bouw van dezelfde branch af, alleen bij een pull request", () => {
    expect(ci).toMatch(/ {4}concurrency:\n {6}group: bouwen-.*github\.head_ref.*github\.run_id/);
    expect(ci).toMatch(/cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/);
    // geen concurrency op de hele workflow: een push met alleen documenten breekt de bouw van de code niet af
    expect(ci).not.toMatch(/^concurrency:/m);
  });
  it("een push naar een pull request met alleen documenten bouwt niet (de job wijziging kijkt naar de push zelf)", () => {
    expect(ci).toContain("needs: wijziging");
    expect(ci).toContain("if: needs.wijziging.outputs.code == 'true'");
    expect(ci).toContain(`grep -qvE '^docs/|\\.md$'`);
    expect(ci).toMatch(/"\$\{\{ github\.event\.action \}\}" != "synchronize"/);
  });
});

describe("MT44 (SD8, SD19): twee wijzigingen kort na elkaar", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const goed = { fouten: [], bekend: 0, ms: 700 };
  const REKEN = 700;

  /** Een nagebootste worker: een vraag geeft na REKEN ms antwoord, tenzij hij is afgebroken. */
  function opzet(metAfbreken: boolean) {
    const vragen: { nr: number; ontwerp: string; t: number }[] = [];
    const staten: (ControleStaat & { t: number })[] = [];
    let klokken: ReturnType<typeof setTimeout>[] = [];
    let afgebroken = 0;
    const c = maakControle<string>({
      stuur: (nr, ontwerp) => {
        vragen.push({ nr, ontwerp, t: Date.now() });
        klokken.push(setTimeout(() => c.antwoord(nr, goed), REKEN));
      },
      meld: (s) => staten.push({ ...s, t: Date.now() }),
      ...(metAfbreken
        ? {
            breekAf: () => {
              afgebroken++;
              for (const k of klokken) clearTimeout(k);
              klokken = [];
            },
          }
        : {}),
    });
    return { c, vragen, staten, afgebroken: () => afgebroken };
  }

  it("met afbreken (SD19): van de laatste wijziging tot het oordeel ten hoogste de rust plus één rekentijd", () => {
    const { c, vragen, staten, afgebroken } = opzet(true);
    const t0 = Date.now();
    c.wijzig("a");
    vi.advanceTimersByTime(RUST_MS + 100); // de worker rekent aan "a"
    c.wijzig("b"); // de tweede wijziging, kort daarna
    const laatste = Date.now();
    expect(afgebroken()).toBe(1);
    vi.advanceTimersByTime(5000);
    expect(vragen.map((v) => v.ontwerp)).toEqual(["a", "b"]);
    expect(vragen[1]!.t - laatste).toBe(RUST_MS);
    const oordeel = staten.filter((s) => s.soort !== "bezig");
    expect(oordeel).toHaveLength(1);
    expect(oordeel[0]!.t - laatste).toBe(RUST_MS + REKEN);
    expect(oordeel[0]!.t - laatste).toBeLessThanOrEqual(RUST_MS + REKEN);
    expect(laatste - t0).toBe(RUST_MS + 100);
  });

  it("zonder afbreken (0.8.7): de vraag wacht op het oude antwoord; het duurt langer dan de rust plus één rekentijd", () => {
    const { c, vragen, staten } = opzet(false);
    c.wijzig("a");
    vi.advanceTimersByTime(RUST_MS + 100);
    c.wijzig("b");
    const laatste = Date.now();
    vi.advanceTimersByTime(5000);
    expect(vragen.map((v) => v.ontwerp)).toEqual(["a", "b"]);
    const oordeel = staten.filter((s) => s.soort !== "bezig");
    expect(oordeel).toHaveLength(1);
    expect(oordeel[0]!.t - laatste).toBeGreaterThan(RUST_MS + REKEN);
  });

  it("met afbreken: het antwoord op de afgebroken vraag telt niet, ook als het toch nog komt", () => {
    const { c, vragen, staten } = opzet(true);
    c.wijzig("a");
    vi.advanceTimersByTime(RUST_MS);
    c.wijzig("b");
    c.antwoord(1, { fouten: [{ code: "BC3", tekst: "oud" }], bekend: 0, ms: 1 });
    expect(staten.at(-1)!.soort).toBe("bezig");
    vi.advanceTimersByTime(RUST_MS + REKEN);
    expect(vragen.at(-1)!.ontwerp).toBe("b");
    expect(staten.at(-1)!.soort).toBe("goed");
  });

  it("met afbreken: een wijziging in de rust (er rekent niets) breekt niets af", () => {
    const { c, afgebroken, vragen } = opzet(true);
    c.wijzig("a");
    vi.advanceTimersByTime(200);
    c.wijzig("b");
    vi.advanceTimersByTime(RUST_MS);
    expect(afgebroken()).toBe(0);
    expect(vragen.map((v) => v.ontwerp)).toEqual(["b"]);
  });

  it("de Studio breekt af: zij stopt de worker en start een nieuwe", () => {
    const studio = readFileSync("src/boxbuilder/ui/studio/Studio.svelte", "utf8");
    expect(studio).toMatch(/breekAf: \(\) => \{\s*werker\.terminate\(\);\s*werker = nieuweWerker\(\);/);
  });
});

describe("SD17: de matrix in delen naast elkaar, met één opdracht", () => {
  const pakket = JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> };
  const script = readFileSync("scripts/matrix-delen.mjs", "utf8");
  const matrix = readFileSync("tests/h27-matrix.zwaar.test.ts", "utf8");
  it("npm run test:matrix start de delen; test:matrix:een is de matrix in één proces", () => {
    expect(pakket.scripts["test:matrix"]).toBe("node scripts/matrix-delen.mjs tests/h27-matrix.zwaar.test.ts");
    expect(pakket.scripts["test:matrix:een"]).toContain("npx vitest run tests/h27-matrix.zwaar.test.ts");
  });
  it("elk deel krijgt DEEL=i/n; het testbestand neemt elk n-de ontwerp vanaf het i-de: samen elk ontwerp één keer", () => {
    expect(script).toContain("DEEL: `${i}/${n}`");
    expect(matrix).toContain(".filter((_, i) => !deel || i % deel[1] === deel[0] - 1)");
    const n = 4;
    const gezien = Array.from({ length: 1150 }, (_, i) => i).map((i) => [1, 2, 3, 4].filter((d) => i % n === d - 1).length);
    expect(gezien.every((x) => x === 1)).toBe(true);
  });
  it("het script verzamelt de rode gevallen en telt de ontwerpen tegen de matrixhash en de nullijn", () => {
    expect(script).toContain("ROOD: join(map, `rood-${i}.txt`)");
    expect(script).toMatch(/ids\.size < Object\.keys\(ref\)\.length/);
    expect(script).toMatch(/ids\.size < nul\.ontwerpen/);
    expect(script).toContain("staat in twee delen");
  });
});

describe("SD16: npm test zonder isolatie per bestand; de zware tests met", () => {
  it("vitest.config.ts: isolate alleen met ZWAAR", () => {
    expect(readFileSync("vitest.config.ts", "utf8")).toContain("isolate: !!process.env.ZWAAR,");
  });
});

describe("O8 (SD3): de Playwright-reeks snelheid draait met één werker", () => {
  it("het project snelheid heeft workers: 1", () => {
    expect(readFileSync("playwright.config.ts", "utf8")).toMatch(/name: "snelheid",[^\n]*workers: 1/);
  });
});

describe("SD5: de rekentijd in de tooltip van de chip Handleiding", () => {
  it("de tekst staat in beide talen; de tooltip gebruikt hem bij 'goed' en 'fout'", () => {
    const nl = JSON.parse(readFileSync("src/i18n/nl.json", "utf8")) as Record<string, string>;
    const en = JSON.parse(readFileSync("src/i18n/en.json", "utf8")) as Record<string, string>;
    expect(nl["box.status.rekentijd"]).toBe("Rekentijd: {ms} ms");
    expect(en["box.status.rekentijd"]).toBe("Computing time: {ms} ms");
    const studio = readFileSync("src/boxbuilder/ui/studio/Studio.svelte", "utf8");
    expect(studio).toContain('vul(t("box.status.rekentijd"), { ms: String(Math.round(controle.ms)) })');
  });
});
