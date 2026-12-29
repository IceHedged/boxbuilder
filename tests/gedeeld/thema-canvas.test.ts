// Plan 0.9.8, IN3, IN4 (U2, U3): code die op een canvas tekent (three.js), leest de kleuren van de UI alleen met
// themaKleur en tekent opnieuw bij themaGewijzigd. K2: het vlak van de 3D-ruimte is het werkvlak en de assen zijn
// inkt, in beide thema's. De tokens op het model (IN1) houden de waarden van vóór 0.9.8.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RESERVE } from "../../src/gedeeld/thema";

const wortel = join(__dirname, "..", "..");
const lees = (pad: string) => readFileSync(join(wortel, pad), "utf8");

const WEERGAVE = "src/boxbuilder/drie-d/weergave.ts";
const KAART = "src/boxbuilder/ui/kaartrenderer.ts";
const css = lees("src/gedeeld/thema.css");
/** het blok :root (licht) van thema.css */
const licht = css.slice(css.indexOf(":root {"), css.indexOf(':root[data-thema="donker"]'));
const donker = css.slice(css.indexOf(':root[data-thema="donker"]'));
const waarde = (blok: string, naam: string) => new RegExp(`${naam}:\\s*([^;]+);`).exec(blok)?.[1]?.trim();

describe("IN4: een canvas leest de kleuren van de UI alleen met themaKleur", () => {
  it.each([WEERGAVE, KAART])("%s: geen getComputedStyle of getPropertyValue", (pad) => {
    const tekst = lees(pad);
    expect(tekst).not.toMatch(/getComputedStyle|getPropertyValue/);
    expect(tekst).toMatch(/import \{[^}]*\bthemaKleur\b[^}]*\} from "\.\.\/\.\.\/gedeeld\/thema"/);
  });

  it.each([WEERGAVE, KAART])("%s: meldt zich aan bij themaGewijzigd en meldt weer af", (pad) => {
    const tekst = lees(pad);
    expect(tekst).toMatch(/this\.themaAf = themaGewijzigd\(/);
    // afmelden in vernietig() of stop()
    expect(tekst).toMatch(/(?:vernietig|stop)\(\)(?:: void)? \{[^}]*this\.themaAf\(\)/);
  });

  it("de 3D-weergave zet bij een wissel de camera niet terug (geen herkader, geen eersteKeer)", () => {
    const tekst = lees(WEERGAVE);
    const begin = tekst.indexOf("private themaOpnieuw(): void {");
    expect(begin).toBeGreaterThan(0);
    const romp = tekst.slice(begin, tekst.indexOf("\n  }\n", begin)).replace(/\/\/.*$/gm, "");
    expect(romp).toMatch(/this\.toon\(this\.laatste\.blokken/);
    expect(romp).not.toMatch(/herkader|eersteKeer|zelfBewogen = /);
  });

  it("de kaart heeft geen kleurwaarde meer voor het wissen (U3) en geen reservekleur", () => {
    const tekst = lees(KAART);
    expect(tekst).toMatch(/setClearAlpha\(0\)/);
    expect(tekst).not.toMatch(/setClearColor|"black"/);
  });
});

describe("IN3: de kleuren van de 3D-ruimte komen uit de tokens", () => {
  it.each(["--ruimte", "--ruimte-lijn", "--ruimte-as", "--ruimte-greep", "--ruimte-pijl", "--ruimte-botsing", "--inkt", "--vermiljoen"])("weergave.ts leest %s", (naam) => {
    expect(lees(WEERGAVE)).toContain(`("${naam}")`);
  });

  it("de oude vaste kleuren van de ruimte staan niet meer in weergave.ts", () => {
    const tekst = lees(WEERGAVE).replace(/\/\/.*$/gm, ""); // de opmerking noemt de oude waarden
    for (const oud of ["faf8f4", "3a3a3a", "222222", "1f6feb", "d9822b", "d03030"]) expect(tekst.toLowerCase(), oud).not.toContain(oud);
  });

  it("LG3: het doek is standaard dekkend; zetDoorzichtig wist naar alfa 0", () => {
    const tekst = lees(WEERGAVE);
    expect(tekst).toMatch(/private doorzichtig = false;/);
    expect(tekst).toMatch(/zetDoorzichtig\(aan: boolean\): void/);
    expect(tekst).toMatch(/setClearColor\(KLEUR_RUIMTE\(\), this\.doorzichtig \? 0 : 1\)/);
  });
});

describe("IN3 (K2): het vlak en de assen van de ruimte zijn UI en volgen de tokens", () => {
  it("--ruimte geeft --werkvlak door en --ruimte-as geeft --inkt door, zonder waarde per thema", () => {
    expect(waarde(licht, "--ruimte")).toBe("var(--werkvlak)");
    expect(waarde(licht, "--ruimte-as")).toBe("var(--inkt)");
    // zonder DOM (tests in Node) geeft themaKleur de lichte uitkomst
    expect(RESERVE["--ruimte"]).toBe("#ece7dc");
    expect(RESERVE["--ruimte-as"]).toBe(waarde(licht, "--inkt"));
  });
  it("de lichte achtergrond van vóór 0.9.8 staat niet meer in thema.css of thema.ts", () => {
    for (const pad of ["src/gedeeld/thema.css", "src/gedeeld/thema.ts"]) expect(lees(pad).toLowerCase(), pad).not.toMatch(/faf8f4|#222222/);
  });
});

describe("IN1: de tokens op het model hebben de kleuren van vóór 0.9.8", () => {
  it.each([
    ["--ruimte-lijn", "#3a3a3a"],
    ["--ruimte-greep", "#1f6feb"],
    ["--ruimte-pijl", "#d9822b"],
    ["--ruimte-botsing", "#d03030"],
  ])("%s = %s", (naam, oud) => {
    const w = waarde(licht, naam)!;
    // een vaste waarde, of light-dark(licht, donker)
    const lichteWaarde = /^light-dark\(\s*([^,]+),/.exec(w)?.[1]?.trim() ?? w;
    expect(lichteWaarde).toBe(oud);
    // zonder DOM (tests in Node) geeft themaKleur dezelfde waarde
    expect(RESERVE[naam]).toBe(oud);
  });

  it("TH4: het blok voor donker zet geen token van de ruimte (de tokens volgen papier en inkt)", () => {
    expect(donker.slice(0, donker.indexOf("}"))).not.toMatch(/--ruimte/);
  });

  it("de geest: inkt en vermiljoen zijn in licht gelijk aan GEEST_NIEUW en GEEST_WEG van kleuren.ts", () => {
    const kleuren = lees("src/boxbuilder/drie-d/kleuren.ts");
    expect(/GEEST_NIEUW = "(#[0-9a-f]{6})"/.exec(kleuren)?.[1]).toBe(waarde(licht, "--inkt"));
    expect(/GEEST_WEG = "(#[0-9a-f]{6})"/.exec(kleuren)?.[1]).toBe(waarde(licht, "--vermiljoen"));
  });
});
