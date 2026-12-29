// Plan 0.9.8, IN5 (KL6): een export gebruikt nooit de kleuren van het scherm. Het lijndiagram (PNG) wordt als SVG
// op een los canvas getekend (Studio.svelte en ExportScherm.svelte van StabApp); een SVG als afbeelding erft niets van
// de pagina. Deze test legt vast dat de SVG zelf alleen vaste kleuren heeft: geen token, geen currentColor. Zo blijft
// het diagram in het donkere thema hetzelfde als in het lichte.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expand, leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { DIAGRAM, DIAGRAM_BREEDTES, lijndiagramSvg } from "../../src/stab/teken/schets";

const REF = "tests/stab/referentie";
const patroon = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};

/** Elke kleur in een attribuut fill of stroke van de SVG. */
const kleuren = (svg: string): string[] => [...svg.matchAll(/\b(?:fill|stroke)="([^"]*)"/g)].map((m) => m[1]!).filter((k) => k !== "none");

describe("IN5: het lijndiagram tekent met vaste kleuren", () => {
  const inst = expand(patroon("lotus"), 210);

  it.each(DIAGRAM_BREEDTES)("breedte %i: geen token en geen currentColor", (breedte) => {
    const { svg } = lijndiagramSvg(inst, breedte);
    expect(svg).not.toContain("var(");
    expect(svg.toLowerCase()).not.toContain("currentcolor");
    // ook geen stijl die een kleur van de pagina kan lezen
    expect(svg).not.toMatch(/\sstyle=|<style|\sclass=/);
  });

  it("elke kleur komt uit de vaste lijst DIAGRAM", () => {
    const vast = new Set<string>(Object.values(DIAGRAM));
    const gebruikt = kleuren(lijndiagramSvg(inst, 2400).svg);
    expect(gebruikt.length).toBeGreaterThan(5);
    for (const k of gebruikt) expect(vast.has(k), k).toBe(true);
    for (const k of vast) expect(k, k).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it("het diagram heeft een eigen blad: het eerste vlak dekt het hele beeld in de kleur van de pagina", () => {
    const d = lijndiagramSvg(inst, 2400);
    expect(d.svg).toContain(`viewBox="0 0 ${d.breedte} ${d.hoogte}"><rect width="${d.breedte}" height="${d.hoogte}" fill="${DIAGRAM.page}"/>`);
  });
});

describe("IN5: de weg naar de PNG zet zelf geen kleur", () => {
  // de twee plaatsen waar een beeld naar een canvas gaat (regels kleur en thema, bij IN5)
  it.each(["src/stab/ui/studio/Studio.svelte", "src/stab/ui/export/ExportScherm.svelte"])("%s: geen fillStyle, strokeStyle of getComputedStyle", (pad) => {
    const bron = readFileSync(pad, "utf8");
    expect(bron).toContain("drawImage");
    expect(bron).not.toMatch(/fillStyle|strokeStyle|getComputedStyle/);
  });
});
