// Plan 0.9.8, hoofdstuk 6 (LG3, LG4, LG5, LG7, LG8): de plaatsen van het logo in de app. Leest de bronnen als tekst.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const wortel = join(__dirname, "..", "..");
const lees = (p: string) => readFileSync(join(wortel, p), "utf8");

function bestanden(map: string): string[] {
  if (!existsSync(join(wortel, map))) return [];
  return readdirSync(join(wortel, map)).flatMap((n) => {
    const p = `${map}/${n}`;
    return statSync(join(wortel, p)).isDirectory() ? bestanden(p) : /\.(svelte|ts|js)$/.test(n) ? [p] : [];
  });
}

const RAAM = "src/gedeeld/ui/raam";
const STAB_STUDIO = "src/stab/ui/studio/Studio.svelte";
const KAFT_BEELD = "src/kaft/ui/Beeld3D.svelte"; // KC:UI1 (0.9.17)
const BOX_STUDIO = "src/boxbuilder/ui/studio/Studio.svelte";

describe("LG3, LG8: het logo als schaduw in het werkvlak", () => {
  const bron = lees(`${RAAM}/LogoSchaduw.svelte`);
  it("alleen als Beeld › Logo in de achtergrond aan staat", () => {
    expect(bron).toMatch(/\{#if beeld\.logoAchter\}/);
  });
  it("LG8: sier: aria-hidden en geen invloed op klikken", () => {
    expect(bron).toMatch(/<div[^>]*aria-hidden="true"/);
    expect(bron).toMatch(/pointer-events:\s*none/);
  });
  it("inkt met dekking 7 %, rechtsonder, 40 % van de hoogte van het werkvlak", () => {
    expect(bron).toMatch(/color:\s*var\(--inkt\)/);
    expect(bron).toMatch(/opacity:\s*0\.07\b/);
    expect(bron).toMatch(/position:\s*absolute/);
    expect(bron).toMatch(/right:\s*0/);
    expect(bron).toMatch(/bottom:\s*0/);
    expect(bron).toMatch(/height:\s*40%/);
  });
  it.each([STAB_STUDIO, BOX_STUDIO])("%s: het eerste kind van het werkvlak (achter het ontwerp en de vensters)", (p) => {
    const s = lees(p);
    expect(s).toMatch(/import LogoSchaduw from "[./]+\/gedeeld\/ui\/raam\/LogoSchaduw\.svelte"/);
    // na <div class="werk" … data-werk> komt eerst het logo (commentaar mag ertussen)
    expect(s).toMatch(/<div class="werk"[^>]*data-werk>\s*(?:<!--[\s\S]*?-->\s*)*<LogoSchaduw \/>/);
    expect(s.match(/<LogoSchaduw\b/g) ?? []).toHaveLength(1);
  });
  it("het logo als schaduw staat alleen in de twee Studio's en in KaftCraft", () => {
    const met = bestanden("src").filter((p) => /<LogoSchaduw\b/.test(lees(p)));
    expect(met.sort()).toEqual([BOX_STUDIO, KAFT_BEELD, STAB_STUDIO].sort());
  });
  it("StabApp: het doek is doorzichtig en het werkvlak eronder heeft de kleur --werkvlak (TH9: zonder logo gelijk)", () => {
    const doek = lees("src/stab/ui/studio/Canvas.svelte").match(/\.doek \{([^}]*)\}/)?.[1] ?? "";
    expect(doek).toMatch(/background:\s*transparent/);
    expect(doek).toMatch(/position:\s*relative/);
    const werk = lees(STAB_STUDIO).match(/\n  \.werk \{([^}]*)\}/)?.[1] ?? "";
    expect(werk).toMatch(/background:\s*var\(--werkvlak\)/);
    // het doek heeft één ouder: het werkvlak van de Studio
    expect(bestanden("src").filter((p) => /import Canvas from/.test(lees(p)))).toEqual([STAB_STUDIO]);
  });
  it("Boxbuilder 3D: met het logo is het doek doorzichtig en ligt de kleur van de 3D-ruimte onder het logo", () => {
    expect(lees("src/boxbuilder/ui/Weergave3D.svelte")).toMatch(/zetDoorzichtig\(beeldkeuze\.logoAchter\)/);
    const s = lees(BOX_STUDIO);
    expect(s).toMatch(/class:ruimte=\{staat\.weergave === "3d" && beeldkeuze\.logoAchter\}/);
    expect(s).toMatch(/\.werk\.ruimte \{\s*background:\s*var\(--ruimte\);\s*\}/);
  });
});

describe("LG4: de lege toestand", () => {
  const bron = lees(`${RAAM}/LegeToestand.svelte`);
  it("een melding (role=status) met het logo van 84 px in dekking 30 %", () => {
    expect(bron).toMatch(/role="status"/);
    expect(bron).toMatch(/<Logo maat=\{84\} soort="vol" \/>/);
    expect(bron).toMatch(/opacity:\s*0\.3\b/);
  });
  it("TH8: de primaire knop is een inktvlak met papieren tekst", () => {
    const knop = bron.match(/\.primair \{([^}]*)\}/)?.[1] ?? "";
    expect(knop).toMatch(/background:\s*var\(--inkt\)/);
    expect(knop).toMatch(/color:\s*var\(--papier\)/);
  });
  it.each([
    ["src/stab/ui/bibliotheek/BibliotheekScherm.svelte", 4],
    ["src/boxbuilder/ui/hoofdmenu/OntwerpenTab.svelte", 2],
    ["src/boxbuilder/ui/hoofdmenu/TemplatesTab.svelte", 1],
  ])("%s gebruikt de lege toestand (%i keer)", (p, n) => {
    expect(lees(p).match(/<LegeToestand\b/g) ?? []).toHaveLength(n);
  });
  it("een lege lijst en een leeg zoekresultaat zijn twee toestanden, elk met een eigen tekst", () => {
    const bib = lees("src/stab/ui/bibliotheek/BibliotheekScherm.svelte");
    for (const sleutel of ["stab.b.leegKop", "stab.b.nietsGevonden", "stab.b.motievenLeegKop", "stab.b.filterLeegKop"]) expect(bib, sleutel).toContain(`"${sleutel}"`);
    const ontwerpen = lees("src/boxbuilder/ui/hoofdmenu/OntwerpenTab.svelte");
    for (const sleutel of ["hoofdmenu.leegKop", "hoofdmenu.nietsGevonden", "hoofdmenu.leegKnop"]) expect(ontwerpen, sleutel).toContain(`"${sleutel}"`);
  });
  it("de knop van de lege lijst Ontwerpen gaat naar de tab Templates", () => {
    expect(lees("src/boxbuilder/ui/hoofdmenu/Hoofdmenu.svelte")).toMatch(/<OntwerpenTab[^>]*onnieuw=\{\(\) => \(tab = "templates"\)\}/);
  });
});

describe("LG5: het laadscherm", () => {
  const html = lees("index.html");
  const laad = html.match(/<div id="laad"[\s\S]*?<\/div>/)?.[0] ?? "";
  it("index.html heeft #laad naast #app: sier, met het logo (96 px) in de kleur van de tekst en de naam", () => {
    expect(html).toContain('<div id="app"></div>');
    expect(laad).toMatch(/^<div id="laad" aria-hidden="true">/);
    expect(laad).toMatch(/<svg[^>]*width="96" height="96"/);
    expect(laad).toContain('fill="currentColor"');
    expect(laad).not.toMatch(/metadata|c2pa/);
    expect(laad).toContain("<span>Bound</span>");
  });
  it("het logo is het silhouet van img/logo/bound-logo-klein.svg", () => {
    const pad = (svg: string) => svg.match(/ d="([^"]+)"/)?.[1];
    expect(pad(laad)).toBeTruthy();
    expect(pad(laad)).toBe(pad(lees("img/logo/bound-logo-klein.svg")));
  });
  it("het verschijnt pas na 400 ms, zonder timer", () => {
    const stijl = html.match(/#laad \{([^}]*)\}/)?.[1] ?? "";
    expect(stijl).toMatch(/opacity:\s*0;/);
    expect(stijl).toMatch(/animation:\s*laad-toon 0s linear 0\.4s forwards/);
    expect(html).not.toMatch(/setTimeout|setInterval/);
  });
  it("de voortgangsbalk is 240 × 12 px; bij minder beweging staat zij stil", () => {
    const balk = html.match(/\.laad-balk \{([^}]*)\}/)?.[1] ?? "";
    expect(balk).toMatch(/width:\s*240px/);
    expect(balk).toMatch(/height:\s*12px/);
    expect(html).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.laad-balk::after \{[^}]*animation:\s*none/);
  });
  it("main.ts haalt het laadscherm weg zodra de app er is", () => {
    const main = lees("src/main.ts");
    expect(main).toContain('document.getElementById("laad")?.remove()');
    expect(main.indexOf("mount(Bound")).toBeLessThan(main.indexOf('getElementById("laad")'));
  });
});

describe("LG7: het logo staat nooit in een PDF of een export", () => {
  const mappen = ["src/boxbuilder/kern", "src/boxbuilder/teken", "src/boxbuilder/pdf", "src/stab/kern", "src/stab/teken", "src/stab/pdf", "src/gedeeld/pdf", "src/koppeling"];
  it.each(mappen)("%s: geen import van het logo", (map) => {
    const fout = bestanden(map).flatMap((p) =>
      lees(p)
        .split(/\r?\n/)
        .flatMap((r, i) => (/^\s*(?:import|export)\b.*\bfrom\b.*logo/i.test(r) || /import\(.*logo/i.test(r) || /img\/logo\//.test(r) ? [`${p}:${i + 1}: ${r.trim()}`] : [])),
    );
    expect(fout).toEqual([]);
  });
});
