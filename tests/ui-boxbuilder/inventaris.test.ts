// Bouwplan 0.8.4, stap B (11.1, G4, T4): de inventaris bewijst dat elke functie van de huidige Boxbuilder-UI een plaats
// heeft in de nieuwe UI, en dat elke regel een test of een handmatige controle heeft.
import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const wortel = join(__dirname, "..", "..");
const pad = join(wortel, "docs", "ui-boxbuilder", "inventaris.md");
const tekst = existsSync(pad) ? readFileSync(pad, "utf8") : "";

/** De regels van de inventaris: `| I12 | functie | nu | nieuw | testid | test |`. */
const regels = tekst
  .split("\n")
  .filter((r) => /^\|\s*I\d+\s*\|/.test(r))
  .map((r) => r.split("|").slice(1, -1).map((c) => c.trim()));

function bestanden(map: string): string[] {
  return readdirSync(map).flatMap((n) => {
    const p = join(map, n);
    return statSync(p).isDirectory() ? bestanden(p) : [p];
  });
}
const ui = bestanden(join(wortel, "src", "boxbuilder", "ui")).filter((p) => p.endsWith(".svelte"));

describe("11.1: docs/ui-boxbuilder/inventaris.md", () => {
  it("bestaat en heeft regels", () => {
    expect(existsSync(pad)).toBe(true);
    expect(regels.length).toBeGreaterThan(100);
  });

  it("elke regel heeft een nummer, een functie, een plaats nu, een plaats nieuw en een test (T4)", () => {
    const fout = regels.filter((c) => c.length !== 6 || !c[1] || !c[2] || !c[3] || !c[5]).map((c) => c[0]);
    expect(fout).toEqual([]);
  });

  it("de nummers zijn uniek", () => {
    const nrs = regels.map((c) => c[0]);
    expect(new Set(nrs).size).toBe(nrs.length);
  });

  it("elk Svelte-onderdeel van src/boxbuilder/ui/ staat erin (G4)", () => {
    const namen = ui.map((p) => p.split(/[\\/]/).pop()!.replace(/\.svelte$/, ""));
    expect(namen.filter((n) => !tekst.includes(n))).toEqual([]);
  });

  it("elke data-testid van de Boxbuilder-UI staat erin (11.1)", () => {
    const ids = new Set<string>();
    for (const p of [...ui, join(wortel, "src", "boxbuilder", "drie-d", "weergave.ts")]) {
      const bron = readFileSync(p, "utf8");
      for (const m of bron.matchAll(/data-testid=(?:"([^"]+)"|\{`([^`$]+)(?:\$\{[^`]*)?`\})/g)) ids.add((m[1] ?? m[2])!);
    }
    const kolom = regels.map((c) => c[4]).join(" ");
    expect([...ids].filter((id) => !kolom.includes(`\`${id}`))).toEqual([]);
  });

  it("elke sneltoets van nu en van het plan staat erin (BB-B11, GD6, GR4)", () => {
    const toetsen = ["S", "R", "Shift+R", "1–5", "0", "Esc", "Alt", "Shift", "Delete", "Ctrl+S", "Ctrl+Z", "Ctrl+Y", "Ctrl+0", "Ctrl+E", "F1", "F4", "F5", "F6", "F7", "V", "B", "I", "E", "P", "D", "W", "Q", "F", "M"];
    const kolommen = regels.map((c) => `${c[1]} ${c[2]} ${c[3]}`).join(" ");
    expect(toetsen.filter((k) => !new RegExp(`(^|[^\\w+])${k.replace(/[+]/g, "\\+")}([^\\w+]|$)`).test(kolommen))).toEqual([]);
  });

  it("een plaats die het plan niet noemt, is gemarkeerd (⚑) en uitgelegd", () => {
    const gemarkeerd = regels.filter((c) => c[3]!.includes("⚑"));
    expect(gemarkeerd.length).toBeGreaterThan(0);
    expect(tekst).toContain("⚑ =");
  });
});
