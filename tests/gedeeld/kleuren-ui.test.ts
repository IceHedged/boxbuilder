// Plan 0.9.8, TT1 (TH6): geen kleur buiten de tokens van src/gedeeld/thema.css in de UI. Dit is de kleurtest van
// bouwplan 0.8.4 (T7, tests/ui-boxbuilder/kleuren.test.ts), nu over src/start/, src/gedeeld/ui/, src/stab/ui/ en
// src/boxbuilder/ui/, en ook op kleurnamen in CSS (`background: white`, U1).
// IN1: inhoud houdt haar kleur in elk thema. Elk bestand met inhoud staat in UITZONDERINGEN, met de reden.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const wortel = join(__dirname, "..", "..");

function bestanden(map: string): string[] {
  return readdirSync(join(wortel, map)).flatMap((n) => {
    const p = `${map}/${n}`;
    return statSync(join(wortel, p)).isDirectory() ? bestanden(p) : /\.(svelte|ts)$/.test(n) ? [p] : [];
  });
}

// TH6: de mappen van de UI
const MAPPEN = ["src/start", "src/gedeeld/ui", "src/stab/ui", "src/boxbuilder/ui", "src/kaft/ui"];
// HM8: src/gedeeld/Taalkeuze.svelte is vervallen (de taalkeuze staat in Beeld › Taal)
const LOS: string[] = [];

// TH6: kleurnamen van CSS (de volledige lijst van CSS Color 4). `transparent`, `currentColor`, `none` en `inherit`
// zijn geen kleur van een thema.
const NAMEN =
  "aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|" +
  "darkblue|darkcyan|darkgoldenrod|darkgr[ae]y|darkgreen|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategr[ae]y|darkturquoise|darkviolet|deeppink|deepskyblue|dimgr[ae]y|dodgerblue|" +
  "firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gr[ae]y|green|greenyellow|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|" +
  "lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgr[ae]y|lightgreen|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategr[ae]y|lightsteelblue|lightyellow|lime|limegreen|linen|" +
  "magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|" +
  "navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|" +
  "saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategr[ae]y|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen";
// TH6: systeemkleuren van CSS. Alleen gezocht in de waarde van een eigenschap: als los woord tussen aanhalingstekens
// zou `document.createElement("canvas")` een valse treffer zijn.
const SYSTEEM =
  "AccentColor|AccentColorText|ActiveText|ButtonBorder|ButtonFace|ButtonText|Canvas|CanvasText|Field|FieldText|GrayText|Highlight|HighlightText|LinkText|Mark|MarkText|SelectedItem|SelectedItemText|VisitedText|" +
  "ActiveBorder|ActiveCaption|AppWorkspace|Background|ButtonHighlight|ButtonShadow|CaptionText|InactiveBorder|InactiveCaption|InactiveCaptionText|InfoBackground|InfoText|Menu|MenuText|Scrollbar|ThreeDDarkShadow|ThreeDFace|ThreeDHighlight|ThreeDLightShadow|ThreeDShadow|Window|WindowFrame|WindowText";
// een kleurnaam als los woord: niet `white-space`, niet `--white`, niet `.black`, niet `canvas.breedte`
const NAAM = new RegExp(`(?<![-\\w.])(?:${NAMEN})(?![-\\w(.])`, "i");
const SYSTEEMNAAM = new RegExp(`(?<![-\\w.])(?:${SYSTEEM})(?![-\\w(.])`, "i");

// eigenschappen die een kleur dragen (CSS in <style>, in style="…" en in een object van stijlen), ook een eigen
// eigenschap (`--x:`) en een filter (`drop-shadow(… black)`)
const EIGENSCHAPPEN =
  "--[\\w-]+|color|background(?:-color|-image)?|border(?:-[a-z-]+)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|stop-color|flood-color|lighting-color|text-decoration(?:-color)?|" +
  "text-emphasis(?:-color)?|column-rule(?:-color)?|scrollbar-color|(?:backdrop-)?filter|-webkit-text-fill-color|-webkit-text-stroke(?:-color)?|-webkit-tap-highlight-color|" +
  "backgroundColor|borderColor|outlineColor|boxShadow|textShadow|caretColor|accentColor";
/** de waarde loopt tot de `;` (of het eind van het blok), ook over meer dan één regel */
const eigenschap = () => new RegExp(`(?<![-\\w])(${EIGENSCHAPPEN})\\s*:\\s*([^;{}]*)`, "gi");
// kleurnamen in een attribuut van SVG of HTML
const ATTRIBUUT = new RegExp(`\\b(?:fill|stroke|color|background|bgcolor|stop-color|flood-color|lighting-color)=["'{\`]+\\s*(?:${NAMEN})\\b`, "i");
// kleurnamen die een script zet: ctx.fillStyle = "white", el.style.background = "black", setAttribute("fill", "white")
const SCRIPT = new RegExp(
  `\\b(?:fillStyle|strokeStyle|shadowColor|background|backgroundColor|color|borderColor|fill|stroke)\\s*=\\s*["'\`](?:${NAMEN})["'\`]` +
    `|setAttribute\\(\\s*["'](?:fill|stroke|color|stop-color)["']\\s*,\\s*["'\`](?:${NAMEN})["'\`]` +
    `|\\bColor\\([^)]*["'\`](?:${NAMEN})["'\`]`,
  "i",
);
// een kleurnaam als los woord tussen aanhalingstekens, waar dan ook: `const kleur = "white"`, `actief ? "white" : "black"`
const TEKST = new RegExp(`["'\`](?:${NAMEN})["'\`]`, "i");

/** De soort van een kleurnaam of systeemkleur in de waarde van een eigenschap, of null. */
function naamInWaarde(waarde: string): string | null {
  if (NAAM.test(waarde)) return "kleurnaam (CSS)";
  if (SYSTEEMNAAM.test(waarde)) return "systeemkleur (CSS)";
  return null;
}

/** De soort van de eerste losse kleur in een regel, of null. */
function losseKleur(regel: string): string | null {
  // een #id in een selector of href is geen kleur (overgenomen uit T7)
  const r = regel.replace(/url\(#[\w-]+\)|href="#[\w-]*"|#\{|querySelector(?:All)?\([^)]*\)/g, "");
  if (/#[0-9a-fA-F]{3,8}\b/.test(r)) return "hex";
  if (/\brgba?\(/.test(r)) return "rgb";
  if (/\bhsla?\(/.test(r)) return "hsl";
  // `color(srgb 1 1 1)`; niet `color-mix(` en niet een methode `.color(`
  if (/\b(?:hwb|lab|lch|oklab|oklch)\(|(?<![-\w.])color\(/.test(r)) return "kleurfunctie";
  // three.js: 0xrrggbb
  if (/\b0x[0-9a-fA-F]{6}\b/.test(r)) return "0x";
  // three.js: new Color(1, 1, 1)
  if (/\bColor\(\s*[\d.]/.test(r)) return "Color(getallen)";
  if (ATTRIBUUT.test(r)) return "kleurnaam (attribuut)";
  if (SCRIPT.test(r)) return "kleurnaam (script)";
  for (const m of r.matchAll(eigenschap())) {
    const soort = naamInWaarde(m[2]!);
    if (soort) return soort;
  }
  // een class met de naam van een kleur is geen kleur
  if (TEKST.test(r.replace(/\bclass(?:Name)?=["'][^"']*["']/g, ""))) return "kleurnaam (tekst)";
  return null;
}

type Treffer = { regel: number; tekst: string; soort: string };

// CT5: een eigen eigenschap (`--x:`) in een component geeft een token door of is een maat; een kleur hoort in thema.css
const EIGEN_MAG = /^(?:var\(--[\w-]+\)|-?[\d.]+[a-z%]*|calc\([^;]*\)|none|auto|inherit|initial|unset)$/i;

/**
 * De losse kleuren in de blokken <style> van een bestand. De waarde van een declaratie wordt tot de `;` gelezen, dus
 * ook een kleurnaam op een vervolgregel (`box-shadow:` met daaronder `0 1px 2px black;`) wordt gevonden.
 */
function inStijl(bron: string): Treffer[] {
  const uit: Treffer[] = [];
  const regels = bron.split(/\r?\n/);
  for (const blok of bron.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const begin = blok.index + blok[0].indexOf(">") + 1;
    // commentaar weg, de regelnummers blijven
    const stijl = blok[1]!.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
    for (const m of stijl.matchAll(eigenschap())) {
      const waarde = m[2]!.trim().replace(/\s+/g, " ");
      const soort = naamInWaarde(waarde) ?? (m[1]!.startsWith("--") && !EIGEN_MAG.test(waarde) ? "eigen eigenschap zonder token (CSS)" : null);
      if (!soort) continue;
      const regel = bron.slice(0, begin + m.index).split("\n").length;
      uit.push({ regel, tekst: `${regels[regel - 1]!.trim()} → ${m[1]}: ${waarde}`, soort });
    }
  }
  return uit;
}

/** Alle losse kleuren van een bestand: per regel, en in <style> per declaratie. Eén treffer per regel. */
function inBestand(bron: string): Treffer[] {
  const uit = new Map<number, Treffer>();
  bron.split(/\r?\n/).forEach((tekst, i) => {
    const soort = losseKleur(tekst);
    if (soort) uit.set(i + 1, { regel: i + 1, tekst: tekst.trim(), soort });
  });
  for (const t of inStijl(bron)) if (!uit.has(t.regel)) uit.set(t.regel, t);
  return [...uit.values()].sort((a, b) => a.regel - b.regel);
}

type Uitzondering = { bestand: string; patroon: RegExp; reden: string };

// IN1: inhoud houdt haar kleur. Zo smal mogelijk: een bestand én een patroon van de regel.
const UITZONDERINGEN: Uitzondering[] = [
  {
    bestand: "src/gedeeld/ui/raam/Kleurkiezer.svelte",
    // alleen de regels van de lijst STALEN: niets dan hexkleuren tussen aanhalingstekens
    patroon: /^(?:"#[0-9a-fA-F]{6}",?\s*)+$/,
    reden: "IN1: de stalen van de kleurkiezer zijn inhoud (kleuren van papier en linnen voor het model), geen kleur van de UI",
  },
  {
    bestand: "src/boxbuilder/ui/kaartrenderer.ts",
    patroon: /\b(?:Hemisphere|Directional)Light\(0x/,
    reden: "IN1, IN3: het licht van de 3D-scène (wit licht, warme grond) hoort bij het model en zijn materialen; zelfde licht als drie-d/weergave.ts (TK4)",
  },
];

function treffers(): { bestand: string; regel: number; tekst: string; soort: string }[] {
  const uit: { bestand: string; regel: number; tekst: string; soort: string }[] = [];
  for (const p of [...MAPPEN.flatMap(bestanden), ...LOS]) {
    for (const t of inBestand(readFileSync(join(wortel, p), "utf8"))) uit.push({ bestand: p, ...t });
  }
  return uit;
}

const alle = treffers();
const isUitzondering = (t: { bestand: string; tekst: string }) => UITZONDERINGEN.some((u) => u.bestand === t.bestand && u.patroon.test(t.tekst));

describe("TT1 (TH6): geen kleur buiten de tokens in de UI", () => {
  it.each([...MAPPEN, ...LOS])("%s: geen hexkleur, rgb(), hsl(), color(), 0x-kleur, kleurnaam of systeemkleur; een eigen eigenschap geeft een token door", (map) => {
    const fout = alle
      .filter((t) => (t.bestand === map || t.bestand.startsWith(`${map}/`)) && !isUitzondering(t))
      .map((t) => `${t.bestand}:${t.regel}: [${t.soort}] ${t.tekst}`);
    expect(fout).toEqual([]);
  });
});

describe("TT1 (IN1): de lijst met uitzonderingen veroudert niet", () => {
  it("elke uitzondering heeft een reden", () => {
    for (const u of UITZONDERINGEN) expect(u.reden.length, u.bestand).toBeGreaterThan(10);
  });
  it("elke uitzondering ligt in een map van de UI", () => {
    for (const u of UITZONDERINGEN) expect([...MAPPEN, ...LOS].some((m) => u.bestand === m || u.bestand.startsWith(`${m}/`)), u.bestand).toBe(true);
  });
  it.each(UITZONDERINGEN.map((u) => [u.bestand, String(u.patroon), u] as const))("%s %s bestaat nog en heeft nog een treffer", (_b, _p, u) => {
    expect(existsSync(join(wortel, u.bestand)), `${u.bestand} bestaat niet meer`).toBe(true);
    expect(alle.some((t) => t.bestand === u.bestand && u.patroon.test(t.tekst)), `${u.bestand}: geen treffer meer voor ${u.patroon}`).toBe(true);
  });
});

describe("TT1: de zoeker zelf", () => {
  it.each([
    ["background: white;", "kleurnaam (CSS)"],
    ["border: 1px solid black;", "kleurnaam (CSS)"],
    ['<rect fill="white" />', "kleurnaam (attribuut)"],
    ['<div style="color: red">', "kleurnaam (CSS)"],
    ['ctx.fillStyle = "white";', "kleurnaam (script)"],
    ["color: #fff;", "hex"],
    ["box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);", "rgb"],
    ["scene.background = new Color(0xf1ece1);", "0x"],
    ['return new THREE.Color(css || "black");', "kleurnaam (script)"],
    // bevinding 82: wat de zoeker eerst doorliet
    ["--mijn: white;", "kleurnaam (CSS)"],
    ['stroke={actief ? "white" : "black"}', "kleurnaam (tekst)"],
    ['ctx.fillStyle = donker ? "white" : "black";', "kleurnaam (tekst)"],
    ['const kleur = "white";', "kleurnaam (tekst)"],
    ['mat.color.set("white");', "kleurnaam (tekst)"],
    ["filter: drop-shadow(0 0 2px black);", "kleurnaam (CSS)"],
    ["-webkit-text-fill-color: white;", "kleurnaam (CSS)"],
    ["color: azure;", "kleurnaam (CSS)"],
    ["background: slateblue;", "kleurnaam (CSS)"],
    ["color: darkcyan", "kleurnaam (CSS)"],
    ["background: bisque", "kleurnaam (CSS)"],
    ["color: Canvas;", "systeemkleur (CSS)"],
    ["color: ButtonText;", "systeemkleur (CSS)"],
    ["background: color(srgb 1 1 1);", "kleurfunctie"],
    ["const wit = new Color(1, 1, 1);", "Color(getallen)"],
  ])("%s is een losse kleur", (regel, soort) => {
    expect(losseKleur(regel)).toBe(soort);
  });
  it.each([
    "white-space: nowrap;",
    "background: var(--papier);",
    "background: transparent;",
    "color: currentColor;",
    'fill="none" stroke="currentColor"',
    "border: none; color: inherit;",
    "/* het vlak is niet meer white */",
    '<div class="black">',
    '<use href="#pijl" /> <path fill="url(#arcering)" />',
    "background: color-mix(in oklab, var(--inkt) 8%, var(--papier));",
    "const kleur: string = ontwerp.papier.kleur;",
    'const doek = document.createElement("canvas");',
    "const stijl = { color: canvas.kleur };",
    "--liniaal-bg: var(--balk);",
    "mat.color.copy(kleur);",
    "filter: none;",
  ])("%s is geen losse kleur", (regel) => {
    expect(losseKleur(regel)).toBeNull();
  });

  const stijl = (css: string) => inBestand(`<div class="a"></div>\n<style>\n${css}\n</style>\n`).map((t) => `${t.regel}: ${t.soort}`);
  it("in <style> loopt de waarde tot de puntkomma: een kleurnaam op een vervolgregel is een treffer", () => {
    expect(stijl(".a {\n  background:\n    white;\n}")).toEqual(["4: kleurnaam (CSS)"]);
    expect(stijl(".a {\n  box-shadow:\n    0 0 0 1px var(--rand),\n    0 1px 2px black;\n}")).toEqual(["4: kleurnaam (CSS)"]);
  });
  it("in <style> telt commentaar niet mee, en een waarde over meer regels met alleen tokens is goed", () => {
    expect(stijl(".a {\n  /* box-shadow:\n    0 0 2px black; */\n  box-shadow:\n    0 0 0 1px var(--rand),\n    0 1px 2px var(--schaduw);\n}")).toEqual([]);
  });
  // bevinding 83 (CT5): een kleur met een eigen naam hoort in thema.css, met een regel in tabel 3.2
  it("in <style> geeft een eigen eigenschap een token door of is een maat", () => {
    expect(stijl(".a {\n  --a: var(--balk);\n  --b: 12px;\n  --c: 0.5;\n  --d: calc(2 * var(--b));\n}")).toEqual([]);
    expect(stijl(".a {\n  --a: color-mix(in oklab, var(--inkt) 50%, transparent);\n}")).toEqual(["4: eigen eigenschap zonder token (CSS)"]);
    expect(stijl(".a {\n  --a: light-dark(var(--papier), var(--inkt));\n}")).toEqual(["4: eigen eigenschap zonder token (CSS)"]);
    expect(stijl(".a {\n  --a: gold;\n}")).toEqual(["4: kleurnaam (CSS)"]);
  });
});
