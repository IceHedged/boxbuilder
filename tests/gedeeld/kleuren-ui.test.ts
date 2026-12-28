// Plan 0.9.8, TT1 (TH6): geen kleur buiten de tokens van src/gedeeld/thema.css in de UI. Dit is de kleurtest van
// bouwplan 0.8.4 (T7, tests/ui-boxbuilder/kleuren.test.ts), nu over src/start/, src/gedeeld/ui/, src/stab/ui/ en
// src/boxbuilder/ui/ (en src/gedeeld/Taalkeuze.svelte), en ook op kleurnamen in CSS (`background: white`, U1).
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
const MAPPEN = ["src/start", "src/gedeeld/ui", "src/stab/ui", "src/boxbuilder/ui"];
const LOS = ["src/gedeeld/Taalkeuze.svelte"];

// TH6: kleurnamen van CSS. `transparent`, `currentColor`, `none` en `inherit` zijn geen kleur van een thema.
const NAMEN =
  "white|black|red|blue|green|gray|grey|silver|orange|yellow|purple|pink|brown|cyan|magenta|lime|navy|teal|maroon|olive|aqua|fuchsia|gold|beige|ivory|tan|crimson|coral|salmon|khaki|indigo|violet|orchid|plum|tomato|turquoise|lavender|linen|snow|wheat|" +
  "whitesmoke|gainsboro|lightgr[ae]y|darkgr[ae]y|dimgr[ae]y|slategr[ae]y|lightslategr[ae]y|darkslategr[ae]y|darkred|darkblue|darkgreen|darkorange|firebrick|royalblue|steelblue|skyblue|dodgerblue|cornflowerblue|forestgreen|seagreen|goldenrod|chocolate|sienna|peru|" +
  "rebeccapurple|antiquewhite|floralwhite|ghostwhite|navajowhite|aliceblue|lightblue|lightgreen|lightyellow|orangered|hotpink|deeppink|limegreen|midnightblue|saddlebrown";
// een kleurnaam als los woord: niet `white-space`, niet `--white`, niet `.black`
const NAAM = new RegExp(`(?<![-\\w.])(?:${NAMEN})(?![-\\w(])`, "i");

// eigenschappen die een kleur dragen (CSS in <style>, in style="…" en in een object van stijlen)
const EIGENSCHAP =
  /(?<![-\w])(?:color|background(?:-color|-image)?|border(?:-[a-z-]+)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|stop-color|flood-color|lighting-color|text-decoration(?:-color)?|column-rule(?:-color)?|scrollbar-color|backgroundColor|borderColor|outlineColor|boxShadow|textShadow)\s*:\s*([^;}]*)/gi;
// kleurnamen in een attribuut van SVG of HTML
const ATTRIBUUT = new RegExp(`\\b(?:fill|stroke|color|background|bgcolor|stop-color|flood-color|lighting-color)=["'{\`]+\\s*(?:${NAMEN})\\b`, "i");
// kleurnamen die een script zet: ctx.fillStyle = "white", el.style.background = "black", setAttribute("fill", "white")
const SCRIPT = new RegExp(
  `\\b(?:fillStyle|strokeStyle|shadowColor|background|backgroundColor|color|borderColor|fill|stroke)\\s*=\\s*["'\`](?:${NAMEN})["'\`]` +
    `|setAttribute\\(\\s*["'](?:fill|stroke|color|stop-color)["']\\s*,\\s*["'\`](?:${NAMEN})["'\`]` +
    `|\\bColor\\([^)]*["'\`](?:${NAMEN})["'\`]`,
  "i",
);

/** De soort van de eerste losse kleur in een regel, of null. */
function losseKleur(regel: string): string | null {
  // een #id in een selector of href is geen kleur (overgenomen uit T7)
  const r = regel.replace(/url\(#[\w-]+\)|href="#[\w-]*"|#\{|querySelector(?:All)?\([^)]*\)/g, "");
  if (/#[0-9a-fA-F]{3,8}\b/.test(r)) return "hex";
  if (/\brgba?\(/.test(r)) return "rgb";
  if (/\bhsla?\(/.test(r)) return "hsl";
  if (/\b(?:hwb|lab|lch|oklab|oklch)\(/.test(r)) return "kleurfunctie";
  // three.js: 0xrrggbb
  if (/\b0x[0-9a-fA-F]{6}\b/.test(r)) return "0x";
  if (ATTRIBUUT.test(r)) return "kleurnaam (attribuut)";
  if (SCRIPT.test(r)) return "kleurnaam (script)";
  for (const m of r.matchAll(EIGENSCHAP)) if (NAAM.test(m[1]!)) return "kleurnaam (CSS)";
  return null;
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
  {
    bestand: "src/boxbuilder/ui/kaartrenderer.ts",
    patroon: /setClearColor\(0x000000, 0\)/,
    reden: "geen kleur: de renderer wist naar volledig doorzichtig (alfa 0); het vlak eronder komt uit de CSS van de kaart",
  },
];

function treffers(): { bestand: string; regel: number; tekst: string; soort: string }[] {
  const uit: { bestand: string; regel: number; tekst: string; soort: string }[] = [];
  for (const p of [...MAPPEN.flatMap(bestanden), ...LOS]) {
    readFileSync(join(wortel, p), "utf8")
      .split(/\r?\n/)
      .forEach((tekst, i) => {
        const soort = losseKleur(tekst);
        if (soort) uit.push({ bestand: p, regel: i + 1, tekst: tekst.trim(), soort });
      });
  }
  return uit;
}

const alle = treffers();
const isUitzondering = (t: { bestand: string; tekst: string }) => UITZONDERINGEN.some((u) => u.bestand === t.bestand && u.patroon.test(t.tekst));

describe("TT1 (TH6): geen kleur buiten de tokens in de UI", () => {
  it.each([...MAPPEN, ...LOS])("%s: geen hexkleur, rgb(), hsl(), 0x-kleur of kleurnaam", (map) => {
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
  ])("%s is geen losse kleur", (regel) => {
    expect(losseKleur(regel)).toBeNull();
  });
});
