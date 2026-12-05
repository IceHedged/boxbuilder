// Controle 0.8.4 (gebruiker): in de Boxbuilder-UI verschijnt na een handeling geen systeemvenster, systeemdropdown of
// systeemtooltip: alles in de stijl van de app. Dus geen `title=` (tooltip van het systeem; de app gebruikt `data-tip`
// en de gedeelde Tooltip), geen `<select>` (dropdown van het systeem; de app gebruikt Keuzelijst), geen `<datalist>` /
// `list=` (voorstellen van het systeem; de app gebruikt Voorstelveld) en geen `type="color"` (kleurkiezer van het
// systeem; de app gebruikt Kleurkiezer). De vensters Openen, Opslaan en Map kiezen van Windows blijven (Tauri).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function bestanden(map: string): string[] {
  return readdirSync(map).flatMap((n) => {
    const p = join(map, n);
    return statSync(p).isDirectory() ? bestanden(p) : /\.(svelte|ts)$/.test(n) ? [p] : [];
  });
}

function zoek(re: RegExp): string[] {
  const uit: string[] = [];
  for (const p of bestanden(join("src", "boxbuilder", "ui")))
    readFileSync(p, "utf8")
      .split(/\r?\n/)
      .forEach((r, i) => {
        if (re.test(r.replace(/<!--.*?-->/g, "").replace(/^\s*\/\/.*$/, ""))) uit.push(`${p}:${i + 1}: ${r.trim().slice(0, 120)}`);
      });
  return uit;
}

describe("controle 0.8.4: geen systeemvensters in src/boxbuilder/ui/", () => {
  it("geen title= (tooltip van het systeem)", () => expect(zoek(/\stitle=/)).toEqual([]));
  it("geen <select> (dropdown van het systeem)", () => expect(zoek(/<select\b/)).toEqual([]));
  it("geen <datalist> of list= (voorstellen van het systeem)", () => expect(zoek(/<datalist\b|\slist="/)).toEqual([]));
  it('geen type="color" (kleurkiezer van het systeem)', () => expect(zoek(/type="color"/)).toEqual([]));
  it("geen alert(), confirm() of prompt() (meldvenster van het systeem)", () => expect(zoek(/\b(?:alert|confirm|prompt)\(/)).toEqual([]));
  it("BoxApp zet de gedeelde Tooltip neer", () => {
    expect(readFileSync(join("src", "boxbuilder", "ui", "BoxApp.svelte"), "utf8")).toMatch(/<Tooltip\s*\/>/);
  });
});
