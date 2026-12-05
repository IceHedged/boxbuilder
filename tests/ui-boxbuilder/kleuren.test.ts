// Bouwplan 0.8.4, T7 (KL5): geen kleur buiten de tokens van src/gedeeld/thema.css in de Boxbuilder-UI. Gezocht op
// `#` (hexkleur), `rgb(`, `rgba(`, `hsl(` en kleurnamen in SVG-attributen, in alle componenten en modules van
// src/boxbuilder/ui/. De kleuren van het 3D-materiaal staan in src/boxbuilder/drie-d/kleuren.ts (three.js leest
// geen CSS-variabelen); de kleur van een papier is een gegeven van het ontwerp, geen kleur van de UI.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function bestanden(map: string): string[] {
  return readdirSync(map).flatMap((n) => {
    const p = join(map, n);
    return statSync(p).isDirectory() ? bestanden(p) : /\.(svelte|ts)$/.test(n) ? [p] : [];
  });
}

const KLEUR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\b(?:fill|stroke|color|background)="(?:white|black|red|blue|green|gray|grey)"/;

describe("T7: geen kleur buiten de tokens in src/boxbuilder/ui/", () => {
  it("geen hexkleur, rgb() of kleurnaam", () => {
    const fout: string[] = [];
    for (const p of bestanden(join("src", "boxbuilder", "ui"))) {
      readFileSync(p, "utf8")
        .split(/\r?\n/)
        .forEach((regel, i) => {
          // een #id in een selector of href is geen kleur: alleen waarden na `:`, `=` of in een string
          const zonderId = regel.replace(/url\(#[\w-]+\)|href="#[\w-]*"|#\{|querySelector\([^)]*\)/g, "");
          if (KLEUR.test(zonderId)) fout.push(`${p}:${i + 1}: ${regel.trim()}`);
        });
    }
    expect(fout).toEqual([]);
  });
});
