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
    ["app.ondertitelBound", "Ontwerpstudio voor boekbinden en kartonnage.", "Design studio for bookbinding and boxmaking."],
    ["start.stab", "StabApp Studio", "StabApp Studio"],
    ["start.stabUitleg", "Japanse steekbindingen", "Japanese stabbinding"], // VK6 a
    ["start.boxbuilder", "Boxbuilder 3D Suite", "Boxbuilder 3D Suite"],
    ["start.boxbuilderUitleg", "Kartonnage", "Boxmaking"],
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
  it("HM4, HM5, KC:UI7: drie kaarten, elk één <button>, met de illustratie en een pijl", () => {
    expect(scherm.match(/module: "(stab|kaft|boxbuilder)", soort: "(boek|kaft|doos)"/g)).toEqual(['module: "stab", soort: "boek"', 'module: "kaft", soort: "kaft"', 'module: "boxbuilder", soort: "doos"']);
    expect(scherm.match(/<button\b/g)).toHaveLength(1); // één knop in de lus over de kaarten
    expect(scherm).toMatch(/monteerIllustratie\(canvas, soort, \(\) => \{/); // IL4, IL5: met wat er bij verlies van de context gebeurt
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
  it("HM6, TH6, TH8: het vakje is getekend met tokens; aangevinkt een inktvlak met het vinkje in papier", () => {
    const vak = /\.onthoud input \{([^}]*)\}/.exec(scherm)?.[1] ?? "";
    expect(vak).toMatch(/appearance: none/);
    expect(vak).toMatch(/border: 1px solid var\(--inkt-55\)/); // CT2: 3 : 1 of meer in beide thema's
    expect(vak).toMatch(/background: var\(--papier\)/);
    const aan = /\.onthoud input:checked \{([^}]*)\}/.exec(scherm)?.[1] ?? "";
    expect(aan).toMatch(/background: var\(--inkt\)/);
    const vink = /\.onthoud input:checked::before \{([^}]*)\}/.exec(scherm)?.[1] ?? "";
    expect(vink).toMatch(/border: solid var\(--papier\)/);
    expect(scherm).toMatch(/\.onthoud input:focus-visible \{\s*outline: 2px solid var\(--vermiljoen\)/);
  });
  it("IN4, IN7, IL5: het stilstaande beeld wordt na een wissel van thema opnieuw getekend", () => {
    expect(scherm).toMatch(/import \{ themaGewijzigd \} from "\.\.\/gedeeld\/thema"/);
    expect(scherm).toMatch(/const meldAf = themaGewijzigd\(\(\) => themaTeller\+\+\)/);
    expect(scherm).toMatch(/\{#key themaTeller\}<span class="rust"[^\n]*rustSvg\(k\.soort\)[^\n]*\{\/key\}/);
    expect(scherm).toMatch(/onDestroy\(\(\) => \{\s*meldAf\(\);/);
  });
  it("IL4, IL5: bij verlies van de WebGL-context ruimt de illustratie zich op en toont de kaart het stilstaande beeld", () => {
    const bron = lees("src/start/illustratie/index.ts");
    expect(bron).toMatch(/canvas\.addEventListener\("webglcontextlost", verlies\)/);
    expect(bron).toMatch(/canvas\.removeEventListener\("webglcontextlost", verlies\)/);
    expect(bron).toMatch(/function verlies\(\): void \{\s*if \(weg\) return;\s*il\.vernietig\(\);\s*bijVerlies\?\.\(\);/);
    expect(scherm).toMatch(/monteerIllustratie\(canvas, soort, \(\) => \{\s*illustraties\.delete\(soort\);\s*zonderWebgl\[soort\] = true;/);
  });
  it("IL4: de illustratie kijkt naar de maat in beeldpunten (een scherm met een andere schaal)", () => {
    const bron = lees("src/start/illustratie/index.ts");
    expect(bron).toMatch(/maatkijker\?\.observe\(canvas, \{ box: "device-pixel-content-box" \}\);\s*\} catch \{\s*maatkijker\?\.observe\(canvas\);/);
  });
  it("HM2: Afsluiten sluit het venster van Tauri, en het recht daarvoor bestaat", () => {
    expect(scherm).toContain("getCurrentWindow().close()");
    expect(scherm).not.toMatch(/window\.close\(\)/); // geen terugval die in de app niets doet
    const rechten = lees("src-tauri/tauri.conf.json") + lees("src-tauri/capabilities/default.json");
    expect(rechten).toContain('"core:window:allow-close"');
  });
  it("HM2, LG6: Ctrl+O doet niets achter het venster Over Bound", () => {
    expect(scherm).toMatch(/if \(!beeld\.overOpen && \(e\.ctrlKey \|\| e\.metaKey\)/);
    expect(lees("src/start/Bound.svelte")).toMatch(/function open\(b: Startbestand\) \{\s*beeld\.overOpen = false;/);
  });
  it("HM2: een bestand dat niet te lezen is, geeft de melding met de naam, geen ruwe fout", () => {
    expect(scherm).not.toMatch(/melding = String\(/);
    expect(scherm).toMatch(/b\.module === "stab" && !leesPatroon\(b\.tekst\)\.ok/);
    const bron = lees("src/start/startbestand.ts");
    expect(bron).toMatch(/catch \(e\) \{[\s\S]*?console\.error\(e\);\s*return \{ pad, tekst: null \};/);
  });
  it("HM7, LG8: het logo als schaduw: inkt, dekking 4,5 %, sier, geen invloed op klikken", () => {
    expect(scherm).toMatch(/<div class="schaduw" aria-hidden="true">/);
    const stijl = /\.schaduw \{([^}]*)\}/.exec(scherm)?.[1] ?? "";
    expect(stijl).toMatch(/color: var\(--inkt\)/);
    expect(stijl).toMatch(/opacity: 0\.045/);
    expect(stijl).toMatch(/pointer-events: none/);
  });
  it("HM7 (besluit K3): de maat van de schaduw is die van het artboard (1020 px op 900 hoog), niet 'ongeveer 70 %'", () => {
    // docs/0.9.8/mockup/canvas/Main.dc.html: right -170px, top 70px, 1020 × 1020 px op een artboard van 900 hoog
    const artboard = lees("docs/0.9.8/mockup/canvas/Main.dc.html");
    expect(artboard).toContain("right: -170px; top: 70px; width: 1020px; height: 1020px");
    const stijl = /\.schaduw \{([^}]*)\}/.exec(scherm)?.[1] ?? "";
    const vh = (naam: string) => Number(new RegExp(`\\b${naam}: (-?[\\d.]+)vh;`).exec(stijl)?.[1]);
    expect(vh("width")).toBe(Math.round((1020 / 900) * 100)); // 113
    expect(vh("height")).toBe(vh("width"));
    expect(vh("top")).toBe(Math.round((70 / 900) * 100)); // 8
    expect(vh("right")).toBe(Math.round((-170 / 900) * 100)); // -19
  });
  it("HM9, KC:UI7: onder 1000 px breed staan de kaarten onder elkaar", () => {
    expect(scherm).toMatch(/@media \(max-width: 999px\)[\s\S]*grid-template-columns: minmax\(0, 1fr\)/);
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
