// Bouwplan 0.8.4, stap A (GD1–GD5): de onderdelen van het raam zijn gedeeld door StabApp en Boxbuilder.
import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const wortel = join(__dirname, "..", "..");
const gedeeld = join(wortel, "src", "gedeeld", "ui", "raam");

function bestanden(map: string): string[] {
  return readdirSync(map).flatMap((n) => {
    const p = join(map, n);
    return statSync(p).isDirectory() ? bestanden(p) : [p];
  });
}

describe("GD1: de raamonderdelen staan in src/gedeeld/ui/raam/", () => {
  const verwacht = [
    "Dialoog.svelte",
    "Dropdown.svelte",
    "Icoon.svelte",
    "Knop.svelte",
    "Menubalk.svelte",
    "Toast.svelte",
    "Tooltip.svelte",
    "Zwevend.svelte",
    "iconen.ts",
    "menu.ts",
    // GD1: een gedeelde basis, met de inhoud per module
    "Optiezone.svelte",
    "Statusbalk.svelte",
  ];
  it.each(verwacht)("%s", (naam) => {
    expect(existsSync(join(gedeeld, naam))).toBe(true);
  });
  it("de oude map src/stab/ui/raam/ bestaat niet meer", () => {
    expect(existsSync(join(wortel, "src", "stab", "ui", "raam"))).toBe(false);
  });
});

describe("GD2: StabApp importeert alles van de nieuwe plaats", () => {
  const bron = bestanden(join(wortel, "src")).filter((p) => /\.(ts|svelte)$/.test(p));
  it("geen import van een map raam/ buiten src/gedeeld/ui/raam/", () => {
    const fout = bron.filter((p) => {
      const tekst = readFileSync(p, "utf8");
      const imports = [...tekst.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]!);
      return imports.some((i) => /(^|\/)raam\//.test(i) && !/gedeeld\/ui\/raam\//.test(i) && !(p.startsWith(gedeeld) && i.startsWith("./")));
    });
    expect(fout.map((p) => p.slice(wortel.length + 1))).toEqual([]);
  });
});

describe("GD3: alleen de kleuren van src/gedeeld/thema.css", () => {
  it.each(readdirSync(gedeeld).filter((n) => n.endsWith(".svelte")))("%s heeft geen losse kleur", (naam) => {
    const tekst = readFileSync(join(gedeeld, naam), "utf8");
    const stijl = tekst.slice(tekst.indexOf("<style>"));
    expect(stijl.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g) ?? []).toEqual([]);
  });
  it("thema.css heeft papier, inkt en vermiljoen", () => {
    const thema = readFileSync(join(wortel, "src", "gedeeld", "thema.css"), "utf8");
    for (const token of ["--papier:", "--inkt:", "--vermiljoen:", "--letter:"]) expect(thema).toContain(token);
  });
});

describe("GD5: iconen komen uit img/icons/ui/", () => {
  it("iconen.ts leest img/icons/ui/*.svg", () => {
    expect(readFileSync(join(gedeeld, "iconen.ts"), "utf8")).toContain("/img/icons/ui/*.svg");
  });
  it("de 47 nieuwe iconen van Boxbuilder staan er (BB-B13)", () => {
    const namen = new Set(readdirSync(join(wortel, "img", "icons", "ui")).map((n) => n.replace(/\.svg$/, "")));
    for (const n of ["templates", "ontwerpen", "papier", "penseel", "pipet", "papier-draaien", "sluiting", "deellijn", "vakken", "meten", "vrij", "slot", "b-x", "b-y", "b-z"])
      expect(namen.has(n), n).toBe(true);
  });
});

describe("controle 0.8.4: iconen zonder metadata, en de nieuwe iconen van de papierbibliotheek", () => {
  it("een icoon heeft geen <metadata> (C2PA-tekst kwam in de naam van elke knop met een icoon)", async () => {
    const { icoonSvg } = await import("../../src/gedeeld/ui/raam/iconen");
    for (const n of ["templates", "ontwerpen", "papier", "b-x"]) {
      expect(icoonSvg(n), n).not.toMatch(/<metadata|c2pa:manifest/);
      expect(icoonSvg(n), n).toMatch(/^<svg [^>]*aria-hidden="true"/);
    }
  });
  it("potlood (uit het Studio-icoon), vergroten en scan-toevoegen staan in img/icons/ui/", () => {
    const namen = new Set(readdirSync(join(wortel, "img", "icons", "ui")).map((n) => n.replace(/\.svg$/, "")));
    for (const n of ["potlood", "vergroten", "scan-toevoegen", "delete", "sluiten"]) expect(namen.has(n), n).toBe(true);
  });
});
