// Plan 0.9.8, hoofdstuk 4 (HM1–HM9, 4.2): het hoofdmenu van Bound. De teksten in beide talen, de vervallen
// sleutels en de bouwstenen van src/start/Startvenster.svelte. Het gedrag zelf staat in tests/ui/start.spec.ts.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import nl from "../../src/i18n/nl.json";
import en from "../../src/i18n/en.json";

const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const lees = (p: string) => readFileSync(p, "utf8");
const scherm = lees("src/start/Startvenster.svelte");

describe("4.2: de teksten van het hoofdmenu", () => {
  it.each([
    ["app.naam", "Bound", "Bound"],
    ["app.ondertitelBound", "Ontwerpstudio voor boekbinden en kartonnage.", "Design studio for bookbinding and box making."],
    ["start.stab", "StabApp Studio", "StabApp Studio"],
    ["start.stabUitleg", "Japanse steekbindingen", "Japanese stabbinding"], // VK6 a
    ["start.boxbuilder", "Boxbuilder 3D Suite", "Boxbuilder 3D Suite"],
    ["start.boxbuilderUitleg", "Kartonnage", "Box making"],
    ["start.onthoud", "Onthoud mijn keuze", "Remember my choice"], // HM6
  ])("%s", (sleutel, nederlands, engels) => {
    expect(NL[sleutel]).toBe(nederlands);
    expect(EN[sleutel]).toBe(engels);
  });
  it("HM2: de menu's Bestand, Beeld en Help, met Openen… en Afsluiten", () => {
    for (const k of ["menu.bestand", "menu.beeld", "menu.help", "menu.openen", "menu.afsluiten", "over.titel", "start.bestandOnbekend"]) {
      expect(NL[k], k).toBeTruthy();
      expect(EN[k], k).toBeTruthy();
    }
    expect([NL["menu.bestand"], NL["menu.beeld"], NL["menu.help"]]).toEqual(["Bestand", "Beeld", "Help"]);
    expect(NL["menu.openen"]).toBe("Openen…");
    expect(NL["start.bestandOnbekend"]).toContain("{naam}");
    expect(EN["start.bestandOnbekend"]).toContain("{naam}");
  });
  it("HM8: start.vraag, start.binnenkort en start.andereBinding zijn vervallen", () => {
    for (const k of ["start.vraag", "start.binnenkort", "start.andereBinding"]) {
      expect(k in NL, k).toBe(false);
      expect(k in EN, k).toBe(false);
      expect(scherm).not.toContain(k);
    }
  });
});

describe("4.1: de opbouw van Startvenster.svelte", () => {
  it("HM1, HM2: de gedeelde menubalk zonder schermkeuze, met de versie en de gedeelde regels van Beeld en Help", () => {
    expect(scherm).toMatch(/import Menubalk from "\.\.\/gedeeld\/ui\/raam\/Menubalk\.svelte"/);
    expect(scherm).toMatch(/<Menubalk \{menus\} versie=\{version\} \/>/);
    expect(scherm).not.toMatch(/kiesScherm|scherm=/);
    expect(scherm).toMatch(/beeldRegels\(\)/);
    expect(scherm).toMatch(/helpRegels\(\)/);
    for (const k of ["menu.bestand", "menu.beeld", "menu.help", "menu.openen", "menu.afsluiten"]) expect(scherm, k).toContain(`t("${k}")`);
    expect(scherm).toContain('toets: "Ctrl+O"');
  });
  it("HM8: geen Taalkeuze meer (de taal staat in Beeld › Taal); het bestand is weg", () => {
    expect(scherm).not.toContain("Taalkeuze");
    expect(existsSync("src/gedeeld/Taalkeuze.svelte")).toBe(false);
    expect(scherm).not.toMatch(/<select/);
  });
  it("HM3: de kop is een h1 met de naam, het logo van 96 px en de subtitel", () => {
    expect(scherm).toMatch(/<h1>\{t\("app\.naam"\)\}<\/h1>/);
    expect(scherm).toMatch(/<Logo maat=\{96\} soort="vol" \/>/);
    expect(scherm).toContain('t("app.ondertitelBound")');
  });
  it("HM4, HM5: twee kaarten, elk één <button>, met de illustratie en een pijl", () => {
    expect(scherm.match(/module: "(stab|boxbuilder)", soort: "(boek|doos)"/g)).toEqual(['module: "stab", soort: "boek"', 'module: "boxbuilder", soort: "doos"']);
    expect(scherm.match(/<button\b/g)).toHaveLength(1); // één knop in de lus over de kaarten
    expect(scherm).toMatch(/monteerIllustratie\(canvas, soort\)/);
    expect(scherm).toMatch(/rustSvg\(k\.soort\)/); // IL5
    expect(scherm).toMatch(/<Icoon naam="volgende"/); // IR3
    expect(existsSync("img/icons/ui/volgende.svg")).toBe(true);
    expect(scherm).toMatch(/\.kaart:focus-visible \{\s*outline: 2px solid var\(--vermiljoen\)/);
  });
  it("AN1–AN3, AN5: start bij pointerenter en focus, stop bij pointerleave en blur, een klik opent direct", () => {
    expect(scherm).toMatch(/onpointerenter=\{\(\) => start\(k\.soort\)\}/);
    expect(scherm).toMatch(/onfocus=\{\(\) => start\(k\.soort\)\}/);
    expect(scherm).toMatch(/onpointerleave=\{\(\) => stop\(k\.soort\)\}/);
    expect(scherm).toMatch(/onblur=\{\(\) => stop\(k\.soort\)\}/);
    expect(scherm).toMatch(/onclick=\{\(\) => kies\(k\.module, onthoud\)\}/);
    expect(scherm).toContain("prefers-reduced-motion: reduce");
    expect(scherm).toMatch(/onDestroy\([\s\S]*?vernietig\(\)/);
  });
  it("HM6: het vinkje is een gewone checkbox in een label", () => {
    expect(scherm).toMatch(/<label class="onthoud"><input type="checkbox" bind:checked=\{onthoud\} \/>\{t\("start\.onthoud"\)\}<\/label>/);
  });
  it("HM7, LG8: het logo als schaduw: inkt, dekking 4,5 %, sier, geen invloed op klikken", () => {
    expect(scherm).toMatch(/<div class="schaduw" aria-hidden="true">/);
    const stijl = /\.schaduw \{([^}]*)\}/.exec(scherm)?.[1] ?? "";
    expect(stijl).toMatch(/color: var\(--inkt\)/);
    expect(stijl).toMatch(/opacity: 0\.045/);
    expect(stijl).toMatch(/pointer-events: none/);
  });
  it("HM9: onder 900 px breed staan de kaarten onder elkaar", () => {
    expect(scherm).toMatch(/@media \(max-width: 899px\)[\s\S]*grid-template-columns: minmax\(0, 1fr\)/);
  });
  it("TH5: het scherm kent het thema niet", () => {
    expect(scherm).not.toMatch(/data-thema|prefers-color-scheme|themaVan|leesThema/);
  });
});

describe("HM2: een bestand openen volgt het pad van een dubbelgeklikt bestand", () => {
  it("startbestand.ts kiest de module met moduleVoorBestand", () => {
    const bron = lees("src/start/startbestand.ts");
    expect(bron).toMatch(/export async function kiesStartbestand\(\)/);
    expect(bron.match(/moduleVoorBestand\(/g)).toHaveLength(2);
  });
  it("Bound.svelte geeft de tekst door aan de module en toont Over Bound één keer", () => {
    const bound = lees("src/start/Bound.svelte");
    expect(bound).toMatch(/<Startvenster \{kies\} \{open\} \/>/);
    expect(bound.match(/<OverBound \/>/g)).toHaveLength(1);
    expect(bound.indexOf("<OverBound />")).toBeGreaterThan(bound.lastIndexOf("{/if}")); // LG6: buiten de keuze van de module
  });
});
