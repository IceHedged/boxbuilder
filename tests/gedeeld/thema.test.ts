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

describe("TT2 (TH4): alleen thema.css heeft een selector op data-thema", () => {
  it("thema.css heeft de selector", () => {
    expect(css).toContain('[data-thema="donker"]');
  });
  it("er is precies één selector met data-thema: :root[data-thema=\"donker\"]", () => {
    expect(themaBlokken.map((b) => b.selector)).toEqual([':root[data-thema="donker"]']);
    // ook niet in een @media of een geneste regel
    expect(css.replace(/\/\*[\s\S]*?\*\//g, "").match(/data-thema/g) ?? []).toHaveLength(1);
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

describe("TT2 (TH5): prefers-color-scheme staat alleen onder src/gedeeld/", () => {
  it("geen bestand buiten src/gedeeld/", () => {
    expect(met(/prefers-color-scheme/).filter((p) => !p.startsWith("src/gedeeld/"))).toEqual([]);
  });
  it("thema.css zelf volgt het systeem niet met @media: thema.ts kiest (TK1, TK2)", () => {
    expect(css).not.toMatch(/prefers-color-scheme/);
  });
});

describe("TT2 (TH5): een component kent het thema niet", () => {
  const mappen = ["src/start", "src/gedeeld/ui", "src/stab/ui", "src/boxbuilder/ui", "src/boxbuilder/drie-d"];
  const VERBODEN = /data-thema|dataset\.thema\b|prefers-color-scheme|matchMedia\(\s*["'`]\(prefers-color-scheme/;
  it.each(mappen)("%s: geen data-thema, geen prefers-color-scheme, geen eigen matchMedia", (map) => {
    const lijst = bestanden(map);
    expect(lijst.length).toBeGreaterThan(0);
    const fout = lijst.flatMap((p) =>
      lees(p)
        .split(/\r?\n/)
        .flatMap((r, i) => (VERBODEN.test(r) ? [`${p}:${i + 1}: ${r.trim()}`] : [])),
    );
    expect(fout).toEqual([]);
  });
  it("src/gedeeld/Taalkeuze.svelte ook niet", () => {
    expect(lees("src/gedeeld/Taalkeuze.svelte")).not.toMatch(VERBODEN);
  });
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
    expect(themaBlokken).toHaveLength(1);
    expect(donker.has("--vel")).toBe(false);
    expect(donker.has("--vel-inkt")).toBe(false);
  });
});
