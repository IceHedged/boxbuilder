// Plan 0.9.8, TT2 (TH2–TH5, TH7, IN2): het thema staat op één plaats. Alleen src/gedeeld/thema.css heeft een
// selector op `data-thema`; alleen src/gedeeld/thema.ts zet het attribuut; `prefers-color-scheme` staat alleen
// onder src/gedeeld/; het blok voor donker zet precies vier dingen.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const wortel = join(__dirname, "..", "..");
const THEMA_CSS = "src/gedeeld/thema.css";
const THEMA_TS = "src/gedeeld/thema.ts";

function bestanden(map: string): string[] {
  if (!existsSync(join(wortel, map))) return [];
  return readdirSync(join(wortel, map)).flatMap((n) => {
    const p = `${map}/${n}`;
    return statSync(join(wortel, p)).isDirectory() ? bestanden(p) : /\.(svelte|ts|js|css|html)$/.test(n) ? [p] : [];
  });
}
const lees = (p: string) => readFileSync(join(wortel, p), "utf8");

// alle bron van de app: src/ en de index.html in de wortel
const BRON = [...bestanden("src"), "index.html"];
const met = (tekst: RegExp) => BRON.filter((p) => tekst.test(lees(p)));

type Blok = { selector: string; regels: Map<string, string> };

/** De blokken van een CSS-bestand zonder nesting (thema.css): de selector en de declaraties. */
function blokken(css: string): Blok[] {
  const zonder = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...zonder.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1]!.trim().replace(/\s+/g, " "),
    regels: new Map(
      m[2]!
        .split(";")
        .map((d) => d.trim())
        .filter((d) => d.includes(":"))
        .map((d) => [d.slice(0, d.indexOf(":")).trim(), d.slice(d.indexOf(":") + 1).trim().replace(/\s+/g, " ")] as [string, string]),
    ),
  }));
}

const css = lees(THEMA_CSS);
const alle = blokken(css);
const wortelBlokken = alle.filter((b) => b.selector === ":root");
const licht = new Map(wortelBlokken.flatMap((b) => [...b.regels]));
const themaBlokken = alle.filter((b) => b.selector.includes("data-thema"));
const donker = themaBlokken.find((b) => b.selector === ':root[data-thema="donker"]')?.regels ?? new Map<string, string>();
/** het begin van een basisregel voor kale elementen in donker (gewicht nul) */
const KAAL = ':where(:root[data-thema="donker"]) ';

describe("TT2 (TH4): alleen thema.css heeft een selector op data-thema", () => {
  it("thema.css heeft de selector", () => {
    expect(css).toContain('[data-thema="donker"]');
  });
  it("er is precies één blok met data-thema dat tokens zet: :root[data-thema=\"donker\"]", () => {
    expect(themaBlokken.filter((b) => !b.selector.startsWith(KAAL)).map((b) => b.selector)).toEqual([':root[data-thema="donker"]']);
    // ook niet in een @media of een geneste regel
    expect(css.replace(/\/\*[\s\S]*?\*\//g, "").match(/data-thema/g) ?? []).toHaveLength(themaBlokken.length);
  });
  // TH6, TH9: een knop, veld, keuzelijst of vinkje zonder eigen stijl tekent de browser. In licht blijft dat zo; in
  // donker geeft thema.css ze de tokens. Die regels hebben gewicht nul (:where) en zetten geen token.
  it("de andere regels met data-thema zijn basisregels voor kale elementen: gewicht nul, geen token, alleen tokens als kleur", () => {
    const kaal = themaBlokken.filter((b) => b.selector.startsWith(KAAL));
    expect(kaal.length).toBeGreaterThan(0);
    for (const b of kaal) {
      const rest = b.selector.slice(KAAL.length);
      expect(rest === "::placeholder" || rest === "::file-selector-button" || /^:where\([^{}]+\)$/.test(rest), b.selector).toBe(true);
      expect(rest, b.selector).not.toMatch(/[.#]/); // geen class of id van een component
      for (const [naam, waarde] of b.regels) {
        expect(naam.startsWith("--"), `${b.selector}: ${naam}`).toBe(false);
        expect(naam, b.selector).not.toBe("color-scheme");
        expect(waarde.replace(/var\(--[\w-]+\)/g, ""), `${b.selector}: ${naam}`).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|light-dark|color-mix)\(|\b(?:white|black)\b/);
      }
    }
  });
  it("in src/ en index.html staat data-thema alleen in thema.css (de selector) en thema.ts (zet het attribuut)", () => {
    expect(met(/data-thema|dataset\.thema\b|dataset\[["']thema["']\]/).sort()).toEqual([THEMA_CSS, THEMA_TS]);
  });
  it("src/gedeeld/thema.ts bestaat en zet het attribuut op <html>", () => {
    expect(existsSync(join(wortel, THEMA_TS))).toBe(true);
    expect(lees(THEMA_TS)).toMatch(/data-thema|dataset\.thema\b/);
  });
  it("TK3: index.html heeft het attribuut niet (main.ts zet het vóór mount)", () => {
    expect(lees("index.html")).not.toMatch(/data-thema/);
  });
});

// Besluit K1 (KL3, TH8): een klein venster met de klasse .bound-venster krijgt in BEIDE thema's de stijl van Bound voor
// kale knoppen en velden. Dit is het ene mechanisme naast de regels voor donker: benoemd, gewicht nul, alleen tokens.
describe("TT2 (K1): .bound-venster geeft kale knoppen en velden de stijl van Bound, in beide thema's", () => {
  const VENSTER = ":where(.bound-venster) ";
  const venster = alle.filter((b) => b.selector.includes("bound-venster"));
  const rest = (b: Blok) => b.selector.slice(VENSTER.length);
  const metDeel = (deel: string) => venster.filter((b) => rest(b).includes(deel));

  it("de regels bestaan en beginnen alle met :where(.bound-venster): gewicht nul", () => {
    expect(venster.length).toBeGreaterThan(0);
    for (const b of venster) {
      expect(b.selector.startsWith(VENSTER), b.selector).toBe(true);
      expect(rest(b) === "::placeholder" || /^(?::where\([^{}]+\))+$/.test(rest(b)), b.selector).toBe(true);
    }
  });
  it("zij kennen het thema niet (TH5) en zetten geen token; elke kleur is een token", () => {
    for (const b of venster) {
      expect(b.selector).not.toMatch(/data-thema/);
      for (const [naam, waarde] of b.regels) {
        expect(naam.startsWith("--"), `${b.selector}: ${naam}`).toBe(false);
        expect(naam, b.selector).not.toBe("color-scheme");
        expect(waarde.replace(/var\(--[\w-]+\)/g, ""), `${b.selector}: ${naam}`).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|light-dark|color-mix)\(|\b(?:white|black)\b/);
      }
    }
  });
  it("de enige klasse van een component in thema.css is .primair, en alleen binnen .bound-venster", () => {
    for (const b of venster) expect(rest(b).match(/\.[a-z][\w-]*/g)?.every((k) => k === ".primair") ?? true, b.selector).toBe(true);
    expect(alle.filter((b) => /[.#][a-z]/i.test(b.selector.replace(/"[^"]*"/g, "")) && !b.selector.startsWith(VENSTER)).map((b) => b.selector)).toEqual([]);
  });
  it("KL3, TH8: de primaire knop (button.primair) is een inktvlak: vlak --inkt en tekst --papier, samen, ook bij hover", () => {
    const primair = metDeel(".primair");
    expect(primair).toHaveLength(1);
    expect(rest(primair[0]!)).toBe(":where(button.primair, button.primair:enabled:hover)");
    expect(primair[0]!.regels.get("background-color")).toBe("var(--inkt)");
    expect(primair[0]!.regels.get("color")).toBe("var(--papier)");
    expect(primair[0]!.regels.get("border-color")).toBe("var(--inkt)");
    // bij gelijk gewicht wint de laatste regel: het inktvlak staat ná de gewone knop en ná hover
    const volg = venster.map(rest);
    expect(volg.indexOf(rest(primair[0]!))).toBeGreaterThan(volg.indexOf(":where(button:enabled:hover)"));
    expect(volg.indexOf(":where(button:enabled:hover)")).toBeGreaterThan(volg.indexOf(":where(button)"));
  });
  it("de maten en kleuren zijn die van .dknop en de velden in Dialoog.svelte", () => {
    const knop = venster.find((b) => rest(b) === ":where(button)")!.regels;
    expect(Object.fromEntries(knop)).toEqual({ height: "28px", padding: "0 14px", border: "1px solid var(--inkt-55)", "border-radius": "3px", "background-color": "var(--papier)", color: "var(--inkt)", font: "inherit" });
    const veld = venster.find((b) => rest(b).startsWith(":where(select, textarea, input:not("))!.regels;
    expect(Object.fromEntries(veld)).toEqual({ "min-height": "24px", padding: "0 6px", border: "1px solid var(--veld-rand)", "border-radius": "2px", "background-color": "var(--papier)", color: "var(--inkt)", font: "inherit" });
    const dialoog = lees("src/gedeeld/ui/raam/Dialoog.svelte");
    for (const deel of ["height: 28px;", "padding: 0 14px;", "border: 1px solid var(--inkt-55);", "border-radius: 3px;", "border: 1px solid var(--veld-rand);", "min-height: 24px;", "padding: 0 6px;", "opacity: 0.45;", "accent-color: var(--inkt);"]) expect(dialoog, deel).toContain(deel);
    expect(metDeel(":disabled")[0]!.regels.get("opacity")).toBe("0.45");
    expect(metDeel('[type="checkbox"], input[type="radio"]')[0]!.regels.get("accent-color")).toBe("var(--inkt)");
  });
  it("CT2: de focusring is vermiljoen", () => {
    expect(metDeel(":focus-visible")[0]!.regels.get("outline")).toBe("2px solid var(--vermiljoen)");
  });
  it("de regels staan ná die voor donker: een venster is in beide thema's gelijk", () => {
    const eersteVenster = alle.findIndex((b) => b.selector.startsWith(VENSTER));
    const laatsteDonker = alle.reduce((n, b, i) => (b.selector.includes("data-thema") ? i : n), -1);
    expect(eersteVenster).toBeGreaterThan(laatsteDonker);
  });
  it("TH5: geen component stijlt de klasse zelf of maakt haar na (alleen thema.css kent de selector)", () => {
    expect(met(/\.bound-venster\b/).sort()).toEqual([THEMA_CSS]);
  });
});

describe("TT2 (TH5): prefers-color-scheme staat alleen onder src/gedeeld/", () => {
  it("geen bestand buiten src/gedeeld/, behalve het startblok van index.html (TK3, voorlopig)", () => {
    // index.html loopt vóór de bundel: het is de ene benoemde uitzondering (zie de tests van het startblok hieronder)
    expect(met(/prefers-color-scheme/).filter((p) => !p.startsWith("src/gedeeld/"))).toEqual(["index.html"]);
  });
  it("thema.css zelf volgt het systeem niet met @media: thema.ts kiest (TK1, TK2)", () => {
    expect(css).not.toMatch(/prefers-color-scheme/);
  });
});

describe("TT2 (TH5): een component kent het thema niet", () => {
  const mappen = ["src/start", "src/gedeeld/ui", "src/stab/ui", "src/boxbuilder/ui", "src/boxbuilder/drie-d"];
  // Elke vorm van "if (donker)": het attribuut, het systeem, de keuze van de gebruiker (leesThema, themaVan,
  // beeld.thema), een kleur per thema (light-dark, color-scheme) en de naam van een thema als tekst.
  const VERBODEN =
    /data-thema|dataset\.thema\b|prefers-color-scheme|matchMedia\(\s*["'`]\(prefers-color-scheme|light-dark\(|color-scheme|colorScheme|\bthemaVan\b|\bleesThema\b|\bbeeld\.thema\b|["'`](?:donker|licht)["'`]/;

  type Uitzondering = { bestand: string; patroon: RegExp; reden: string };
  // Zo smal mogelijk: een bestand én een patroon van de regel (zoals UITZONDERINGEN in TT1).
  const UITZONDERINGEN: Uitzondering[] = [
    {
      bestand: "src/gedeeld/ui/raam/beeld.svelte.ts",
      patroon: /\bleesThema\b|^beeld\.thema = k;$/,
      reden: "het menu Beeld › Thema zelf: de staat van het menu leest de bewaarde keuze en onthoudt de nieuwe (TK1); thema.ts zet het thema",
    },
    {
      bestand: "src/gedeeld/ui/raam/beeldmenu.ts",
      patroon: /vink: beeld\.thema === k\b/,
      reden: "het menu Beeld › Thema zelf: het vinkje staat bij de gekozen regel (Licht, Donker, Systeem)",
    },
  ];
  const magHier = (p: string, r: string) => UITZONDERINGEN.some((u) => u.bestand === p && u.patroon.test(r.trim()));
  const treffers = (map: string) =>
    bestanden(map).flatMap((p) =>
      lees(p)
        .split(/\r?\n/)
        .flatMap((r, i) => (VERBODEN.test(r) ? [{ bestand: p, regel: i + 1, tekst: r.trim() }] : [])),
    );

  it.each(mappen)("%s: geen data-thema, prefers-color-scheme, eigen matchMedia, light-dark(), color-scheme, leesThema, themaVan, beeld.thema of \"donker\"", (map) => {
    expect(bestanden(map).length).toBeGreaterThan(0);
    const fout = treffers(map)
      .filter((t) => !magHier(t.bestand, t.tekst))
      .map((t) => `${t.bestand}:${t.regel}: ${t.tekst}`);
    expect(fout).toEqual([]);
  });
  it.each(UITZONDERINGEN.map((u) => [u.bestand, String(u.patroon), u] as const))("uitzondering %s %s: heeft een reden, ligt in een map van de UI en heeft nog een treffer", (_b, _p, u) => {
    expect(u.reden.length).toBeGreaterThan(20);
    expect(mappen.some((m) => u.bestand.startsWith(`${m}/`))).toBe(true);
    expect(existsSync(join(wortel, u.bestand)), `${u.bestand} bestaat niet meer`).toBe(true);
    const regels = lees(u.bestand).split(/\r?\n/);
    expect(regels.some((r) => VERBODEN.test(r) && u.patroon.test(r.trim())), `${u.bestand}: geen treffer meer voor ${u.patroon}`).toBe(true);
  });
  it.each([
    '{#if beeld.thema === "donker"}',
    'if (themaVan(leesThema(), systeem) === "donker") {',
    "background: light-dark(var(--papier), var(--inkt));",
    "color-scheme: dark;",
    "const donker = getComputedStyle(document.documentElement).colorScheme;",
    'const k = keuze === "licht" ? a : b;',
    "@media (prefers-color-scheme: dark) {",
    ':global([data-thema="donker"]) .a {',
  ])("de zoeker zelf: %s is verboden", (regel) => {
    expect(VERBODEN.test(regel)).toBe(true);
  });
  it.each(["background: var(--papier);", "const kleur = themaKleur(\"--inkt\");", "window.addEventListener(themaGewijzigd, teken);", "/* donker en licht volgen het token */"])(
    "de zoeker zelf: %s mag",
    (regel) => {
      expect(VERBODEN.test(regel)).toBe(false);
    },
  );
});

describe("TT2 (TH2): een thema geeft alleen papier en inkt een waarde", () => {
  it("licht: papier #faf5ea, inkt #2a2620, vermiljoen #e34234, color-scheme light", () => {
    expect(licht.get("--papier")).toBe("#faf5ea");
    expect(licht.get("--inkt")).toBe("#2a2620");
    expect(licht.get("--vermiljoen")).toBe("#e34234");
    expect(licht.get("color-scheme")).toBe("light");
  });
  it("donker: papier #2a2620, inkt #faf5ea, color-scheme dark", () => {
    expect(donker.get("--papier")).toBe("#2a2620");
    expect(donker.get("--inkt")).toBe("#faf5ea");
    expect(donker.get("color-scheme")).toBe("dark");
  });
  it("--vermiljoen staat alleen in :root (in beide thema's dezelfde waarde)", () => {
    expect(alle.filter((b) => b.regels.has("--vermiljoen")).map((b) => b.selector)).toEqual([":root"]);
  });
  it("elk basistoken staat één keer in :root", () => {
    for (const naam of ["--papier", "--inkt", "--vermiljoen"]) {
      expect(wortelBlokken.filter((b) => b.regels.has(naam)), naam).toHaveLength(1);
      expect(css.replace(/\/\*[\s\S]*?\*\//g, "").match(new RegExp(`${naam}\\s*:`, "g")) ?? [], naam).toHaveLength(naam === "--vermiljoen" ? 1 : 2);
    }
  });
});

describe("TT2 (TH4): het blok voor donker zet precies vier dingen", () => {
  it("--papier, --inkt, --schaduw en color-scheme", () => {
    expect([...donker.keys()].sort()).toEqual(["--inkt", "--papier", "--schaduw", "color-scheme"]);
  });
  it("TH7: de schaduw in donker is zwart met transparant, geen inkt (inkt is daar licht)", () => {
    expect(donker.get("--schaduw") ?? "").toMatch(/^color-mix\(in oklab, black \d+%, transparent\)$/);
    expect(licht.get("--schaduw")).toBe("color-mix(in oklab, var(--inkt) 14%, transparent)");
  });
  it("TH3: geen mengsel krijgt een eigen waarde per thema, behalve --schaduw", () => {
    const mengsels = [...licht].filter(([naam, waarde]) => naam.startsWith("--") && /color-mix\(|var\(/.test(waarde)).map(([naam]) => naam);
    expect(mengsels).toContain("--inkt-70");
    expect(mengsels.filter((naam) => donker.has(naam))).toEqual(["--schaduw"]);
  });
});

describe("TT2 (IN2): een vel is altijd licht", () => {
  it("--vel en --vel-inkt staan in :root met de vaste lichte waarden (geen var(), want dat wisselt mee)", () => {
    expect(licht.get("--vel")).toBe("#faf5ea");
    expect(licht.get("--vel-inkt")).toBe("#2a2620");
  });
  it("het blok voor donker zet --vel en --vel-inkt niet", () => {
    expect(themaBlokken.filter((b) => [...b.regels.keys()].some((naam) => naam.startsWith("--")))).toHaveLength(1);
    expect(donker.has("--vel")).toBe(false);
    expect(donker.has("--vel-inkt")).toBe(false);
  });
});

// TK3 en LG5 (voorlopig): index.html loopt vóór de bundel en kan thema.css en thema.ts nog niet gebruiken. Het is
// de ene plaats buiten src/gedeeld/ die het systeem leest en de waarden van TH2 kent. Deze tests houden haar klein
// en gelijk aan thema.css en thema.ts.
describe("TT2 (TK3): het startblok van index.html", () => {
  const html = lees("index.html");
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";
  const hex = (tekst: string) => [...new Set(tekst.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [])].sort();

  it("er is één inline script, vóór de bundel", () => {
    expect(html.match(/<script>/g) ?? []).toHaveLength(1);
    expect(html.indexOf("<script>")).toBeLessThan(html.indexOf('src="/src/main.ts"'));
  });
  it("het leest dezelfde sleutel en dezelfde vraag aan het systeem als thema.ts", () => {
    const ts = lees(THEMA_TS);
    expect(ts).toContain('THEMASLEUTEL = "bound.thema"');
    expect(script).toContain('localStorage.getItem("bound.thema")');
    expect(ts).toContain('"(prefers-color-scheme: dark)"');
    expect(script).toContain('matchMedia("(prefers-color-scheme: dark)")');
    // zonder keuze of met een onbekende waarde: het systeem (VK4 a), zoals leesThema
    expect(script).toMatch(/keuze === "donker" \|\| \(keuze !== "licht" &&/);
  });
  it("het zet alleen de achtergrond en de tekstkleur van <html>, met de waarden van TH2 uit thema.css", () => {
    expect(hex(script)).toEqual([licht.get("--papier"), licht.get("--inkt")].sort());
    expect(script).toContain(`stijl.background = donker ? "${donker.get("--papier")}" : "${licht.get("--papier")}"`);
    expect(script).toContain(`stijl.color = donker ? "${donker.get("--inkt")}" : "${licht.get("--inkt")}"`);
    expect(script).not.toMatch(/setAttribute|dataset|classList/);
  });
  it("buiten het script staat in index.html één kleur: vermiljoen, zoals in thema.css (LG5)", () => {
    expect(hex(html.replace(script, ""))).toEqual([licht.get("--vermiljoen")]);
    expect(html).not.toMatch(/\brgba?\(|\bhsla?\(/);
  });
  it("main.ts haalt de inline kleuren weg na de eerste tekening: daarna geldt thema.css", () => {
    const main = lees("src/main.ts");
    expect(main).toContain('style.removeProperty("background")');
    expect(main).toContain('style.removeProperty("color")');
    expect(main.indexOf("startThema()")).toBeLessThan(main.indexOf("mount(Bound"));
  });
});
