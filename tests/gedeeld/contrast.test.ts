// Plan 0.9.8, TT3 (CT1–CT5): rekent tabel 3.2 van het plan na uit src/gedeeld/thema.css, voor beide thema's.
// De mengsels zijn `color-mix(in oklab, A p%, B)`: een rechte menging in OKLab, daarna terug naar sRGB (8 bits).
// Het contrast is de formule van WCAG 2. "Tekst" is 4,5 : 1 of meer; "niet-tekst" is 3 : 1 of meer.
// CT5: een nieuw kleurtoken zonder regel in MAG_VOOR (of in ALIASSEN) maakt deze test rood.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RESERVE } from "../../src/gedeeld/thema";

// ---------- kleurrekenen (geen bibliotheek, W7) ----------

type Rgb = [number, number, number];

const lineair = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const acht = (v: number) => Math.round(Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)) * 255);

function vanHex(hex: string): Rgb {
  const h = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}
const naarHex = (c: Rgb) => `#${c.map((x) => x.toString(16).padStart(2, "0")).join("")}`;

// sRGB → OKLab (Björn Ottosson, de matrices van CSS Color 4)
function naarOklab(c: Rgb): Rgb {
  const [r, g, b] = c.map(lineair) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function vanOklab([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [acht(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), acht(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), acht(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
}
/** color-mix(in oklab, a p%, b) voor twee dekkende kleuren. */
function meng(a: Rgb, deel: number, b: Rgb): Rgb {
  const A = naarOklab(a);
  const B = naarOklab(b);
  return vanOklab(A.map((x, i) => x * deel + B[i]! * (1 - deel)) as Rgb);
}
/** WCAG 2: de relatieve luminantie. */
const luminantie = (c: Rgb) => 0.2126 * lineair(c[0]) + 0.7152 * lineair(c[1]) + 0.0722 * lineair(c[2]);
/** WCAG 2: het contrast van twee kleuren (1 … 21). */
function contrast(a: Rgb, b: Rgb): number {
  const [licht, donker] = [luminantie(a), luminantie(b)].sort((x, y) => y - x) as [number, number];
  return (licht + 0.05) / (donker + 0.05);
}

// ---------- thema.css lezen ----------

const css = readFileSync(join(__dirname, "..", "..", "src", "gedeeld", "thema.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

function declaraties(selector: string): Map<string, string> {
  const uit = new Map<string, string>();
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (m[1]!.trim().replace(/\s+/g, " ") !== selector) continue;
    for (const d of m[2]!.split(";")) {
      const i = d.indexOf(":");
      if (i > 0) uit.set(d.slice(0, i).trim(), d.slice(i + 1).trim().replace(/\s+/g, " "));
    }
  }
  return uit;
}

type Thema = "licht" | "donker";
const THEMAS: Thema[] = ["licht", "donker"];
const WORTEL = declaraties(":root");
const DONKER = declaraties(':root[data-thema="donker"]'); // TH4
const waarde = (naam: string, thema: Thema) => (thema === "donker" ? DONKER.get(naam) : undefined) ?? WORTEL.get(naam);

const NAMEN: Record<string, Rgb> = { black: [0, 0, 0], white: [255, 255, 255] };
const MENGSEL = /^color-mix\(in oklab, (.+?) (\d+(?:\.\d+)?)%, (.+)\)$/;

/** De twee delen van `light-dark(a, b)`, gesplitst op de komma buiten haakjes; null als het geen light-dark is. */
function lichtDonker(tekst: string): [string, string] | null {
  const m = /^light-dark\((.*)\)$/.exec(tekst.trim());
  if (!m) return null;
  let diepte = 0;
  for (let i = 0; i < m[1]!.length; i++) {
    const c = m[1]![i];
    if (c === "(") diepte++;
    else if (c === ")") diepte--;
    else if (c === "," && diepte === 0) return [m[1]!.slice(0, i).trim(), m[1]!.slice(i + 1).trim()];
  }
  return null;
}

/** De kleur van een dekkend token of een dekkende waarde in een thema. */
function kleur(tekst: string, thema: Thema): Rgb {
  const t = tekst.trim();
  if (/^#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?$/.test(t)) return vanHex(t);
  if (t in NAMEN) return NAMEN[t]!;
  const v = /^var\((--[\w-]+)\)$/.exec(t);
  if (v) return kleur(`${v[1]}`, thema);
  if (t.startsWith("--")) {
    const w = waarde(t, thema);
    if (w === undefined) throw new Error(`thema.css heeft geen token ${t}`);
    return kleur(w, thema);
  }
  // light-dark(a, b) volgt color-scheme: a in licht, b in donker (de tokens van tabel 3.2)
  const ld = lichtDonker(t);
  if (ld) return kleur(ld[thema === "licht" ? 0 : 1], thema);
  const m = MENGSEL.exec(t);
  if (m) {
    if (m[3] === "transparent" || m[1] === "transparent") throw new Error(`${t} is niet dekkend`);
    return meng(kleur(m[1]!, thema), Number(m[2]) / 100, kleur(m[3]!, thema));
  }
  throw new Error(`geen kleur: ${t}`);
}
const hex = (naam: string, thema: Thema) => naarHex(kleur(naam, thema));
const op = (voor: string, vlak: string, thema: Thema) => contrast(kleur(voor, thema), kleur(vlak, thema));

// ---------- tabel 3.2 ----------

type Rol =
  | "basis" // TH1: papier, inkt
  | "tekst" // CT1: 4,5 : 1 of meer op papier, balk, hover, werkvlak en verm-zacht
  | "niet-tekst" // CT2, CT3: 3 : 1 of meer; geen kleine tekst
  | "bekend punt" // VK2 (a): blijft zoals het is
  | "uitgeschakeld" // geen eis
  | "sier" // geen eis
  | "vlak" // geen eigen eis; tekst in --inkt erop
  | "vel" // IN2: in beide thema's licht
  | "ruimte" // IN3 (K2): het vlak van de 3D-ruimte; in beide thema's het werkvlak
  | "ruimte-lijn" // CT2: een hulplijn van de 3D-ruimte, 3 : 1 of meer op --ruimte in beide thema's
  | "op het model" // IN1: ligt op het model (inhoud eronder); een vaste waarde, geen eis op papier
  | "schaduwkleur" // TH7: de kleur onder een eigen percentage: in licht inkt, in donker zwart
  | "veldrand" // CT2 (voorlopig): in licht --rand zoals vóór 0.9.8 (TH9), in donker 3 : 1 of meer
  | "schaduw"; // TH7: met transparant; geen dekkende kleur

type Regel = {
  /** het mengsel in thema.css (TH3: één percentage voor beide thema's); null = een vaste waarde */
  mengsel: string | null;
  licht: string;
  donker: string;
  /** contrast op --ruimte, licht en donker (de 3D-ruimte) */
  opRuimte?: [number, number];
  /** contrast op papier, licht en donker (tabel 3.2) */
  opPapier?: [number, number];
  /** het kleinste contrast van tekst in --inkt op dit vlak (tabel 3.2, "mag voor") */
  inktErop?: number;
  rol: Rol;
  magVoor: string;
};

const mix = (basis: string, p: number) => `color-mix(in oklab, var(${basis}) ${p}%, var(--papier))`;

/** Tabel 3.2: per token de rol en de eis. Een token dat hier niet staat, mag niet bestaan (CT5). */
const MAG_VOOR: Record<string, Regel> = {
  "--papier": { mengsel: null, licht: "#faf5ea", donker: "#2a2620", rol: "basis", magVoor: "het vlak (TH1)" },
  "--inkt": { mengsel: null, licht: "#2a2620", donker: "#faf5ea", opPapier: [13.8, 13.8], rol: "tekst", magVoor: "alle tekst, iconen, lijnen" },
  "--inkt-70": { mengsel: mix("--inkt", 70), licht: "#625d56", donker: "#b6b1a7", opPapier: [6.0, 7.0], rol: "tekst", magVoor: "tweede tekst" },
  "--inkt-55": { mengsel: mix("--inkt", 55), licht: "#807b73", donker: "#959088", opPapier: [3.9, 4.8], rol: "bekend punt", magVoor: "zie VK2: sneltoetsen en eenheden; in licht onder 4,5 : 1" },
  "--inkt-30": { mengsel: mix("--inkt", 30), licht: "#b6b1a7", donker: "#625d56", opPapier: [2.0, 2.3], rol: "uitgeschakeld", magVoor: "alleen uitgeschakeld (geen eis)" },
  "--rand": { mengsel: mix("--inkt", 15), licht: "#d7d2c8", donker: "#45413a", opPapier: [1.4, 1.5], rol: "sier", magVoor: "scheidingslijnen (sier)" },
  "--raster": { mengsel: mix("--inkt", 12), licht: "#ded9cf", donker: "#3f3b34", rol: "sier", magVoor: "raster" },
  "--hover": { mengsel: mix("--inkt", 8), licht: "#e7e2d8", donker: "#38342d", inktErop: 11.4, rol: "vlak", magVoor: "vlak onder tekst in --inkt (11,4 of meer)" },
  "--werkvlak": { mengsel: mix("--inkt", 6), licht: "#ece7dc", donker: "#35302a", rol: "vlak", magVoor: "vlak" },
  "--balk": { mengsel: mix("--inkt", 4), licht: "#f1ece1", donker: "#312d27", inktErop: 12.6, rol: "vlak", magVoor: "vlak onder tekst in --inkt (12,6 of meer)" },
  "--vermiljoen": { mengsel: null, licht: "#e34234", donker: "#e34234", opPapier: [3.8, 3.7], rol: "niet-tekst", magVoor: "niet-tekst; geen kleine tekst (KL2)" },
  "--verm-zacht": { mengsel: mix("--vermiljoen", 12), licht: "#fbe1d4", donker: "#3f2c23", inktErop: 12.1, rol: "vlak", magVoor: "vlak onder tekst in --inkt (12,1)" },
  // IN2 (VK3 a): een vel is altijd licht
  "--vel": { mengsel: null, licht: "#faf5ea", donker: "#faf5ea", rol: "vel", magVoor: "het vlak van een vel, een uitslag of een print (IN2)" },
  "--vel-inkt": { mengsel: null, licht: "#2a2620", donker: "#2a2620", rol: "vel", magVoor: "tekst en lijnen op een vel (IN2)" },
  // IN3 (besluit K2): de 3D-ruimte is UI. Het vlak geeft --werkvlak door en de assen geven --inkt door (DOORGEGEVEN).
  "--ruimte": { mengsel: null, licht: "#ece7dc", donker: "#35302a", rol: "ruimte", magVoor: "het vlak van de 3D-ruimte (IN3): het werkvlak" },
  "--ruimte-as": { mengsel: null, licht: "#2a2620", donker: "#faf5ea", opRuimte: [12.2, 12.0], rol: "ruimte-lijn", magVoor: "stippellijnen, maatlijnen en assen in de 3D-ruimte (CT2): inkt" },
  "--ruimte-lijn": { mengsel: null, licht: "#3a3a3a", donker: "#3a3a3a", rol: "op het model", magVoor: "de randlijn van een deel van het model (IN1: ligt op het materiaal)" },
  "--ruimte-greep": { mengsel: null, licht: "#1f6feb", donker: "#1f6feb", opRuimte: [3.8, 2.8], rol: "op het model", magVoor: "de greep om een deel te verslepen; ligt op het model. Bekend punt: op --ruimte in donker 2,8 : 1" },
  "--ruimte-pijl": { mengsel: null, licht: "#d9822b", donker: "#d9822b", opRuimte: [2.4, 4.5], rol: "op het model", magVoor: "de pijl van een beweging bij het model. Op --ruimte in licht 2,4 : 1 (vóór K2: 2,8)" },
  "--ruimte-botsing": { mengsel: null, licht: "#d03030", donker: "#d03030", opRuimte: [4.1, 2.6], rol: "op het model", magVoor: "een botsing: de kleur van het deel van het model dat botst (IN1)" },
  // TH7: geen contrasteis; de test van de schaduw staat hieronder
  "--schaduw": { mengsel: null, licht: "inkt 14 % + transparant", donker: "zwart 45 % + transparant", rol: "schaduw", magVoor: "de schaduw van menu's en vensters (TH7)" },
  // TH7, TH9 (voorlopig): light-dark(): in licht letterlijk het mengsel van vóór 0.9.8, in donker zwart. De test staat hieronder.
  "--schaduw-inkt": { mengsel: null, licht: "#2a2620", donker: "#000000", rol: "schaduwkleur", magVoor: "de kleur van een sluier of schaduw met een eigen percentage en transparant (TH7); nooit dekkend, nooit voor tekst" },
  "--sluier": { mengsel: null, licht: "inkt 18 % + transparant", donker: "zwart 45 % + transparant", rol: "schaduw", magVoor: "de sluier achter een dialoog (TH7)" },
  "--sluier-zwaar": { mengsel: null, licht: "inkt 35 % + transparant", donker: "zwart 60 % + transparant", rol: "schaduw", magVoor: "de sluier achter een venster over het hele scherm (TH7)" },
  "--schaduw-18": { mengsel: null, licht: "inkt 18 % + transparant", donker: "--schaduw", rol: "schaduw", magVoor: "de schaduw van een vel en van een zwevend paneel in Export (TH7)" },
  "--schaduw-20": { mengsel: null, licht: "inkt 20 % + transparant", donker: "--schaduw", rol: "schaduw", magVoor: "de schaduw van het venster in de Uitsnede-editor (TH7)" },
  "--tip-rand": { mengsel: null, licht: "transparant", donker: "--rand", rol: "schaduw", magVoor: "de haarlijn om een zwevend inktvlak (tooltip, TH7); in licht geen lijn" },
  "--veld-rand": { mengsel: null, licht: "#d7d2c8", donker: "#959088", opPapier: [1.4, 4.8], rol: "veldrand", magVoor: "de rand van een invoerveld of een staal (CT2); in licht --rand, zoals het was (bekend punt)" },
};

/** De tokens met `light-dark(licht, donker)` die niet dekkend zijn: letterlijk de twee delen in thema.css. */
const PER_THEMA: Record<string, [string, string]> = {
  "--sluier": ["color-mix(in oklab, var(--inkt) 18%, transparent)", "color-mix(in oklab, black 45%, transparent)"],
  "--sluier-zwaar": ["color-mix(in oklab, var(--inkt) 35%, transparent)", "color-mix(in oklab, black 60%, transparent)"],
  "--schaduw-18": ["color-mix(in oklab, var(--inkt) 18%, transparent)", "var(--schaduw)"],
  "--schaduw-20": ["color-mix(in oklab, var(--inkt) 20%, transparent)", "var(--schaduw)"],
  "--tip-rand": ["transparent", "var(--rand)"],
};

/** Namen die een ander token doorgeven (de schets van de steekbinding leest ze). Geen eigen regel: de regel van het doel geldt. */
const ALIASSEN: Record<string, string> = {
  "--color-text-primary": "--inkt",
  "--color-border-secondary": "--rand",
  "--color-text-secondary": "--inkt-55",
};

/** K2 (IN3): tokens van de 3D-ruimte die een ander token doorgeven, met een eigen regel in MAG_VOOR (het gebruik verschilt). */
const DOORGEGEVEN: Record<string, string> = {
  "--ruimte": "--werkvlak",
  "--ruimte-as": "--inkt",
};

const TOLERANTIE_KANAAL = 1; // afronding op 8 bits
const TOLERANTIE_CONTRAST = 0.1;
const dichtbij = (a: number, b: number) => Math.abs(a - b) <= TOLERANTIE_CONTRAST + 1e-9;
function verschil(a: string, b: string): number {
  const [x, y] = [vanHex(a), vanHex(b)];
  return Math.max(...x.map((v, i) => Math.abs(v - y[i]!)));
}

const dekkend = Object.entries(MAG_VOOR).filter(([, r]) => r.rol !== "schaduw");
const metRol = (...rollen: Rol[]) => Object.entries(MAG_VOOR).filter(([, r]) => rollen.includes(r.rol)).map(([naam]) => naam);
const VLAKKEN_VOOR_TEKST = ["--papier", "--balk", "--hover", "--werkvlak", "--verm-zacht"];

describe("TT3: het rekenwerk zelf", () => {
  it("zwart op wit is 21 : 1; een kleur op zichzelf 1 : 1", () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 6);
    expect(contrast([227, 66, 52], [227, 66, 52])).toBe(1);
  });
  it("sRGB → OKLab → sRGB geeft dezelfde kleur", () => {
    for (const h of ["#faf5ea", "#2a2620", "#e34234", "#000000", "#ffffff", "#807b73"]) expect(naarHex(vanOklab(naarOklab(vanHex(h))))).toBe(h);
  });
  it("een mengsel van 100 % en van 0 % is de kleur zelf", () => {
    expect(naarHex(meng(vanHex("#2a2620"), 1, vanHex("#faf5ea")))).toBe("#2a2620");
    expect(naarHex(meng(vanHex("#2a2620"), 0, vanHex("#faf5ea")))).toBe("#faf5ea");
  });
});

describe("TT3 (TH4): thema.css heeft twee thema's", () => {
  it("het blok :root[data-thema=\"donker\"] bestaat en wisselt papier en inkt", () => {
    expect(DONKER.size).toBeGreaterThan(0);
    expect(hex("--papier", "donker")).toBe(hex("--inkt", "licht"));
    expect(hex("--inkt", "donker")).toBe(hex("--papier", "licht"));
  });
});

describe("TT3 (TH3): elk mengsel heeft het percentage van tabel 3.2", () => {
  it.each(dekkend.filter(([, r]) => r.mengsel).map(([naam, r]) => [naam, r.mengsel!] as const))("%s: %s", (naam, mengsel) => {
    expect(WORTEL.get(naam)).toBe(mengsel);
  });
});

describe.each(THEMAS)("TT3 (CT5): tabel 3.2 in %s", (thema) => {
  const i = thema === "licht" ? 0 : 1;

  it.each(dekkend.map(([naam, r]) => [naam, r[thema]] as const))("%s is %s (± 1 per kanaal)", (naam, verwacht) => {
    const echt = hex(naam, thema);
    expect(verschil(echt, verwacht), `${naam} in ${thema}: ${echt}, tabel: ${verwacht}`).toBeLessThanOrEqual(TOLERANTIE_KANAAL);
  });

  it.each(dekkend.filter(([, r]) => r.opPapier).map(([naam, r]) => [naam, r.opPapier![i]!] as const))("%s op papier: %f : 1 (± 0,1)", (naam, verwacht) => {
    const echt = op(naam, "--papier", thema);
    expect(dichtbij(echt, verwacht), `${naam} op papier in ${thema}: ${echt.toFixed(2)}, tabel: ${verwacht}`).toBe(true);
  });

  // CT1: tekst is --inkt of --inkt-70, op papier en op elk vlak onder tekst
  it.each(metRol("tekst").flatMap((t) => VLAKKEN_VOOR_TEKST.map((v) => [t, v] as const)))("CT1: tekst in %s op %s is 4,5 : 1 of meer", (tekst, vlak) => {
    expect(op(tekst, vlak, thema)).toBeGreaterThanOrEqual(4.5);
  });

  // CT2: niet-tekst (iconen, lijnen, focusring) is 3 : 1 of meer
  it.each(metRol("niet-tekst"))("CT2: %s op papier is 3 : 1 of meer", (naam) => {
    expect(op(naam, "--papier", thema)).toBeGreaterThanOrEqual(3);
  });
  // CT3 (KL2): vermiljoen haalt 4,5 : 1 nergens; het is dus nooit kleine tekst
  it.each(metRol("niet-tekst"))("CT3: %s is geen kleur voor kleine tekst (onder 4,5 : 1 op papier en op inkt)", (naam) => {
    expect(op(naam, "--papier", thema)).toBeLessThan(4.5);
    expect(op(naam, "--inkt", thema)).toBeLessThan(4.5);
  });
  it("CT3: vermiljoen op een inktvlak is 3,7 (licht) of 3,8 (donker): alleen niet-tekst", () => {
    const echt = op("--vermiljoen", "--inkt", thema);
    expect(dichtbij(echt, [3.7, 3.8][i]!), echt.toFixed(2)).toBe(true);
    expect(echt).toBeGreaterThanOrEqual(3);
  });

  // tabel 3.2, "mag voor": een vlak onder tekst in --inkt
  it.each(dekkend.filter(([, r]) => r.inktErop).map(([naam, r]) => [naam, r.inktErop!] as const))("tekst in --inkt op %s is %f : 1 of meer (± 0,1)", (vlak, eis) => {
    expect(op("--inkt", vlak, thema)).toBeGreaterThanOrEqual(eis - TOLERANTIE_CONTRAST);
  });
  it.each(metRol("vlak"))("%s is een vlak: het wijkt weinig af van papier (onder 1,3 : 1)", (vlak) => {
    expect(op(vlak, "--papier", thema)).toBeLessThan(1.3);
  });

  // TH8: een inktvlak is background --inkt met color --papier
  it("TH8: papier op een inktvlak is 13,8 : 1", () => {
    const echt = op("--papier", "--inkt", thema);
    expect(dichtbij(echt, 13.8), echt.toFixed(2)).toBe(true);
    expect(echt).toBeGreaterThanOrEqual(4.5);
  });

  // IN3 (K2): de 3D-ruimte
  it.each(dekkend.filter(([, r]) => r.opRuimte).map(([naam, r]) => [naam, r.opRuimte![i]!] as const))("%s op --ruimte: %f : 1 (± 0,1)", (naam, verwacht) => {
    const echt = op(naam, "--ruimte", thema);
    expect(dichtbij(echt, verwacht), `${naam} op --ruimte in ${thema}: ${echt.toFixed(2)}, tabel: ${verwacht}`).toBe(true);
  });
  it.each(metRol("ruimte-lijn"))("CT2: %s op --ruimte is 3 : 1 of meer", (naam) => {
    expect(op(naam, "--ruimte", thema)).toBeGreaterThanOrEqual(3);
  });
  it("IN3 (K2): --ruimte is het werkvlak en --ruimte-as is inkt", () => {
    expect(hex("--ruimte", thema)).toBe(hex("--werkvlak", thema));
    expect(hex("--ruimte-as", thema)).toBe(hex("--inkt", thema));
  });
  it.each(Object.entries(DOORGEGEVEN))("TH3: %s geeft %s door – geen light-dark(), geen eigen waarde per thema", (naam, doel) => {
    expect(WORTEL.get(naam)).toBe(`var(${doel})`);
    expect(DONKER.has(naam)).toBe(false);
  });
  it.each(metRol("op het model"))("IN1: %s ligt op het model en is in beide thema's gelijk", (naam) => {
    expect(hex(naam, thema)).toBe(hex(naam, "licht"));
    expect(WORTEL.get(naam)).toMatch(/^#[0-9a-f]{6}$/);
  });

  // IN2: een vel is altijd licht
  it("IN2: --vel-inkt op --vel is 13,8 : 1 en het vel is licht", () => {
    const echt = op("--vel-inkt", "--vel", thema);
    expect(dichtbij(echt, 13.8), echt.toFixed(2)).toBe(true);
    expect(luminantie(kleur("--vel", thema))).toBeGreaterThan(0.8);
    expect(hex("--vel", thema)).toBe(hex("--vel", "licht"));
    expect(hex("--vel-inkt", thema)).toBe(hex("--vel-inkt", "licht"));
  });
});

describe("TT3 (VK2 a): --inkt-55 is een bekend punt", () => {
  // Bekend punt (plan 3.2, bevinding): --inkt-55 draagt kleine tekst (sneltoetsen, eenheden) en haalt in licht geen
  // 4,5 : 1. Keuze VK2 (a): het blijft zo, want het lichte thema verandert niet (TH9). Deze test legt de waarde vast.
  // Wordt het mengsel sterker (VK2 b), dan wordt deze test rood en gaat --inkt-55 naar de rol "tekst".
  it("licht: 3,9 : 1 op papier – onder de eis voor tekst (4,5), boven die voor niet-tekst (3)", () => {
    const echt = op("--inkt-55", "--papier", "licht");
    expect(dichtbij(echt, 3.9), echt.toFixed(2)).toBe(true);
    expect(echt).toBeGreaterThanOrEqual(3);
    expect(echt).toBeLessThan(4.5);
  });
  it("licht: 3,5 : 1 op --balk (± 0,1), 3 : 1 of meer", () => {
    const echt = op("--inkt-55", "--balk", "licht");
    expect(dichtbij(echt, 3.5), echt.toFixed(2)).toBe(true);
    expect(echt).toBeGreaterThanOrEqual(3);
  });
  it("donker: 4,5 : 1 of meer op papier (de donkere modus maakt het niet erger)", () => {
    expect(DONKER.size).toBeGreaterThan(0);
    expect(op("--inkt-55", "--papier", "donker")).toBeGreaterThanOrEqual(4.5);
    expect(op("--inkt-55", "--papier", "donker")).toBeGreaterThan(op("--inkt-55", "--papier", "licht"));
  });
});

describe("TT3 (IN3): --ruimte-greep is een bekend punt", () => {
  // De greep (#1f6feb, de kleur van vóór 0.9.8) ligt op het model. Naast het model, op --ruimte, haalt hij in donker
  // geen 3 : 1 (CT2). Deze test legt de waarde vast; een andere kleur voor de greep is een keuze van de gebruiker.
  it("op --ruimte: licht 3 : 1 of meer, donker onder 3 : 1 (2,8)", () => {
    expect(op("--ruimte-greep", "--ruimte", "licht")).toBeGreaterThanOrEqual(3);
    const donker = op("--ruimte-greep", "--ruimte", "donker");
    expect(dichtbij(donker, 2.8), donker.toFixed(2)).toBe(true);
    expect(donker).toBeLessThan(3);
  });
});

describe("TT3 (TH7): de schaduw", () => {
  const delen = (thema: Thema) => MENGSEL.exec(waarde("--schaduw", thema) ?? "");
  it("licht: inkt 14 % met transparant", () => {
    const m = delen("licht");
    expect(m?.slice(1)).toEqual(["var(--inkt)", "14", "transparent"]);
  });
  it("donker: geen lichte schaduw – de kleur is zwart (luminantie 0), met transparant", () => {
    expect(DONKER.has("--schaduw")).toBe(true);
    const m = delen("donker");
    expect(m?.[3]).toBe("transparent");
    expect(luminantie(kleur(m![1]!, "donker"))).toBe(0);
    expect(Number(m![2])).toBe(45);
  });
});

describe("TT3 (TH7, TH9): sluier, schaduw en rand met een waarde per thema", () => {
  // In donker is inkt licht: een mengsel van inkt met transparant wordt een lichte waas of gloed. Deze tokens geven in
  // licht letterlijk de waarde van vóór 0.9.8 (TH9: geen beeldpunt anders) en in donker zwart of een bestaand token.
  it("elk token met de rol schaduw (behalve --schaduw) staat in PER_THEMA, en andersom", () => {
    expect(Object.keys(PER_THEMA).sort()).toEqual(metRol("schaduw").filter((naam) => naam !== "--schaduw").sort());
  });
  it.each(Object.entries(PER_THEMA))("%s is light-dark(%s) – het blok voor donker zet het niet (TH4)", (naam, delen) => {
    expect(lichtDonker(WORTEL.get(naam) ?? "")).toEqual(delen);
    expect(DONKER.has(naam)).toBe(false);
  });
  it.each(Object.entries(PER_THEMA))("%s: in licht geen andere kleur dan inkt, in donker geen lichte kleur", (naam, [licht, donker]) => {
    const m = MENGSEL.exec(licht);
    if (m) expect([m[1], m[3]]).toEqual(["var(--inkt)", "transparent"]);
    else expect(licht).toBe("transparent");
    const d = MENGSEL.exec(donker);
    if (d) {
      expect(d[3]).toBe("transparent");
      expect(luminantie(kleur(d[1]!, "donker"))).toBe(0);
    } else if (donker === "var(--schaduw)") {
      expect(MENGSEL.exec(waarde("--schaduw", "donker") ?? "")?.[1]).toBe("black");
    } else {
      // een dekkend token: donkerder dan inkt (geen lichte lijn)
      expect(luminantie(kleur(donker, "donker")), naam).toBeLessThan(0.1);
    }
  });
  it("de sluier is in donker sterker dan de schaduw is in licht; zwaar is sterker dan gewoon", () => {
    const deel = (naam: string, i: 0 | 1) => Number(MENGSEL.exec(PER_THEMA[naam]![i])![2]);
    expect(deel("--sluier", 0)).toBe(18);
    expect(deel("--sluier-zwaar", 0)).toBe(35);
    expect(deel("--sluier-zwaar", 1)).toBeGreaterThan(deel("--sluier", 1));
  });
  it("--schaduw-inkt is light-dark(var(--inkt), black): in licht inkt, in donker zwart", () => {
    expect(lichtDonker(WORTEL.get("--schaduw-inkt") ?? "")).toEqual(["var(--inkt)", "black"]);
    expect(hex("--schaduw-inkt", "licht")).toBe(hex("--inkt", "licht"));
    expect(luminantie(kleur("--schaduw-inkt", "donker"))).toBe(0);
  });
  it("--veld-rand is in licht --rand (TH9) en haalt in donker 3 : 1 op papier (CT2)", () => {
    expect(lichtDonker(WORTEL.get("--veld-rand") ?? "")).toEqual(["var(--rand)", "var(--inkt-55)"]);
    expect(hex("--veld-rand", "licht")).toBe(hex("--rand", "licht"));
    expect(op("--veld-rand", "--papier", "donker")).toBeGreaterThanOrEqual(3);
    // bekend punt, bestond al: in licht onder 3 : 1
    expect(op("--veld-rand", "--papier", "licht")).toBeLessThan(3);
  });
});

describe("TT3 (CT5): elk kleurtoken heeft een regel in de tabel \"mag voor\"", () => {
  // Elke eigen eigenschap (`--naam`) in elk blok van thema.css is een kleurtoken, tenzij zij hier staat. Zo telt ook
  // `--nieuw: gold;` mee, en een token in een ander blok dan :root (bv. `html, body { --x: … }`).
  const GEEN_KLEUR: Record<string, string> = { "--letter": "het lettertype (Libron, met DejaVu als reserve)" };
  const perBlok = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap((m) =>
    m[2]!
      .split(";")
      .map((d) => d.slice(0, Math.max(0, d.indexOf(":"))).trim())
      .filter((naam) => naam.startsWith("--"))
      .map((naam) => ({ naam, selector: m[1]!.trim().replace(/\s+/g, " ") })),
  );
  const tokens = [...new Set(perBlok.map((t) => t.naam))].filter((naam) => !(naam in GEEN_KLEUR));

  it("er zijn kleurtokens gevonden; --letter is er geen", () => {
    expect(tokens).toContain("--papier");
    expect(tokens).not.toContain("--letter");
    for (const naam of Object.keys(GEEN_KLEUR)) expect(WORTEL.has(naam), `${naam} staat niet meer in thema.css`).toBe(true);
  });
  it("een token staat alleen in :root of in het blok voor donker (TH4), niet in een ander blok", () => {
    expect(perBlok.filter((t) => t.selector !== ":root" && t.selector !== ':root[data-thema="donker"]')).toEqual([]);
  });
  it("thema.css heeft geen geneste regel of @media met een token (de lezer ziet elk blok)", () => {
    // alles buiten de gelezen blokken: alleen witruimte
    expect(css.replace(/[^{}]+\{[^{}]*\}/g, "").trim()).toBe("");
  });
  it("geen kleurtoken zonder regel (een nieuw token: eerst een regel in tabel 3.2 en in MAG_VOOR)", () => {
    expect(tokens.filter((naam) => !(naam in MAG_VOOR) && !(naam in ALIASSEN))).toEqual([]);
  });
  it("elke regel van MAG_VOOR heeft een token in thema.css", () => {
    expect(Object.keys(MAG_VOOR).filter((naam) => !WORTEL.has(naam))).toEqual([]);
  });
  it.each(Object.entries(ALIASSEN))("%s is alleen een andere naam voor %s", (alias, doel) => {
    expect(WORTEL.get(alias)).toBe(`var(${doel})`);
    expect(doel in MAG_VOOR).toBe(true);
    expect(DONKER.has(alias)).toBe(false);
  });
  // IN4: zonder DOM geeft themaKleur de lichte waarde uit RESERVE (thema.ts); ook van een token dat een mengsel doorgeeft
  it.each(Object.entries(RESERVE))("RESERVE %s = %s: de lichte waarde van thema.css", (naam, reserve) => {
    expect(hex(naam, "licht")).toBe(reserve);
  });
  it("elke regel noemt waar het token voor mag", () => {
    for (const [naam, r] of Object.entries(MAG_VOOR)) expect(r.magVoor.length, naam).toBeGreaterThan(3);
  });
});
