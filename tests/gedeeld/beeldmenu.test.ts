// Plan 0.9.8 (DM6, HM2, LG2, LG6): Beeld › Thema en Taal en Help › Over Bound komen in elke menubalk van Bound uit
// één plaats (src/gedeeld/ui/raam/beeldmenu.ts). De test leest de bronbestanden als tekst (geen DOM, geen browser).
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import nl from "../../src/i18n/nl.json";
import en from "../../src/i18n/en.json";

const wortel = join(__dirname, "..", "..");
const lees = (pad: string) => readFileSync(join(wortel, pad), "utf8");

function bestanden(map: string): string[] {
  return readdirSync(map).flatMap((n) => {
    const p = join(map, n);
    return statSync(p).isDirectory() ? bestanden(p) : [p];
  });
}

/** De schermen met een Menubalk: het hoofdmenu van Bound en de drie schermen van elke suite. */
const SCHERMEN = [
  "src/start/Startvenster.svelte",
  "src/stab/ui/bibliotheek/BibliotheekScherm.svelte",
  "src/stab/ui/studio/Studio.svelte",
  "src/stab/ui/export/ExportScherm.svelte",
  "src/boxbuilder/ui/hoofdmenu/Hoofdmenu.svelte",
  "src/boxbuilder/ui/studio/Studio.svelte",
  "src/boxbuilder/ui/export/ExportScherm.svelte",
];

describe("DM6, LG6: elk scherm met een menubalk gebruikt de gedeelde regels", () => {
  it.each(SCHERMEN)("%s: Beeld › Thema en Taal (beeldRegels) en Help › Over Bound (helpRegels)", (pad) => {
    const tekst = lees(pad);
    expect(tekst).toContain("<Menubalk");
    expect(tekst).toMatch(/\bbeeldRegels\(/);
    expect(tekst).toMatch(/\bhelpRegels\(/);
  });

  it("LG3: de twee Studio's hebben ook \"Logo in de achtergrond\"", () => {
    for (const pad of ["src/stab/ui/studio/Studio.svelte", "src/boxbuilder/ui/studio/Studio.svelte"]) {
      expect(lees(pad), pad).toMatch(/beeldRegels\(\{\s*logo:\s*true\s*\}\)/);
    }
  });

  it("geen scherm bouwt zelf een taalmenu of een eigen venster Over Bound", () => {
    const bron = bestanden(join(wortel, "src"))
      .map((p) => p.slice(wortel.length + 1).replaceAll("\\", "/"))
      .filter((p) => /\.(ts|svelte)$/.test(p) && !p.startsWith("src/gedeeld/") && !p.startsWith("src/i18n/"));
    const fout = bron.filter((p) => /\bzetTaal\(|\boverBound\b|\btaalMenu\b/.test(lees(p)));
    expect(fout).toEqual([]);
  });
});

describe("LG2, HM1: de menubalk", () => {
  const tekst = lees("src/gedeeld/ui/raam/Menubalk.svelte");
  it("LG2: het logo (silhouet, 22 px) staat links van \"Bound\", met en zonder de knop terug", () => {
    expect(tekst.match(/<Logo maat=\{22\} soort="klein" \/>Bound/g)).toHaveLength(2);
    expect(tekst).not.toContain('naam="terug"');
    // de knop houdt haar naam: "Terug naar het startvenster"
    expect(tekst).toMatch(/class="terug"[^>]*aria-label=\{t\("start\.terug"\)\}/);
  });
  it("HM1: de schermkeuze is er alleen met scherm en kiesScherm; het versienummer staat rechts in --inkt-70", () => {
    expect(tekst).toMatch(/scherm\?: Scherm;/);
    expect(tekst).toMatch(/kiesScherm\?: \(s: Scherm\) => void;/);
    expect(tekst).toMatch(/\{#if scherm && kiesScherm\}\s*<div class="schermen" role="tablist">/);
    expect(tekst).toMatch(/\{#if versie\}<span class="versie"[^>]*>\{versie\}<\/span>\{\/if\}/);
    expect(tekst).toMatch(/\.versie \{[^}]*color: var\(--inkt-70\);/);
    expect(tekst).toMatch(/\.menubalk \{[^}]*height: 30px;/);
  });
});

describe("LG6: het venster Over Bound", () => {
  const tekst = lees("src/gedeeld/ui/raam/OverBound.svelte");
  it("een gewone dialoog op de gedeelde staat, met het logo op 64 px, de versie en de ondertitel", () => {
    expect(tekst).toMatch(/\{#if beeld\.overOpen\}\s*<Dialoog titel=\{t\("over\.titel"\)\} sluit=\{\(\) => \(beeld\.overOpen = false\)\}/);
    expect(tekst).toContain('<Logo maat={64} soort="vol" />');
    expect(tekst).toMatch(/import \{ version \} from "[./]+\/package\.json";/);
    expect(tekst).toContain('t("app.ondertitelBound")');
  });
  it("de teksten van het oude venster en de oude melding zijn weg, in beide talen", () => {
    for (const taal of [nl, en] as Record<string, string>[]) {
      expect(taal["over.titel"]).toBeTruthy();
      for (const weg of ["box.menu.over", "box.menu.overTekst", "box.menu.taal", "stab.ui.over"]) expect(taal[weg], weg).toBeUndefined();
    }
  });
});
