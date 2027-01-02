// Plan 0.9.8, TT5: "een nieuw scherm hoort in deze lijst". De schermlijst (tests/ui/helpers/schermen) noemt elk
// .svelte-bestand van de UI; elk scherm heeft een eigen naam; de referentiebeelden in licht (TT6) horen bij de lijst.
// Leest de bestanden als tekst (geen Playwright, geen browser).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const wortel = join(__dirname, "..", "..");
const LIJST = "tests/ui/helpers/schermen";
const BEELDEN = "tests/ui/thema-licht.spec.ts-snapshots";
/** TH6: de mappen van de UI */
const MAPPEN = ["src/start", "src/gedeeld/ui", "src/stab/ui", "src/boxbuilder/ui", "src/kaft/ui"];

function svelte(map: string): string[] {
  return readdirSync(join(wortel, map)).flatMap((n) => {
    const p = `${map}/${n}`;
    return statSync(join(wortel, p)).isDirectory() ? svelte(p) : n.endsWith(".svelte") ? [p] : [];
  });
}

/** De tekst van een lijstbestand, met de vaste voorvoegsels ingevuld (const R = "gedeeld/ui/raam/"; `${R}Knop.svelte`). */
function lees(naam: string): string {
  let tekst = readFileSync(join(wortel, LIJST, naam), "utf8");
  const vast = new Map([...tekst.matchAll(/^const (\w+) = "([\w/-]+\/)";$/gm)].map((m) => [m[1]!, m[2]!]));
  for (const [k, v] of vast) tekst = tekst.replaceAll("${" + k + "}", v);
  return tekst;
}
const bronnen = ["start.ts", "stab.ts", "box.ts", "kaft.ts"].map(lees);

/** alle string-literals die een .svelte-pad zijn (vanaf src/) */
const paden = (tekst: string) => [...tekst.matchAll(/["`]([\w-]+(?:\/[\w-]+)+\.svelte)["`]/g)].map((m) => m[1]!);

interface Regel {
  id: string;
  module: string;
  geenReferentie: boolean;
}
/** de regels van een lijst: van `id: "…"` tot de volgende */
function regels(tekst: string): Regel[] {
  const delen = tekst.split(/^ {4}id: "/m).slice(1);
  return delen.map((d) => ({
    id: d.slice(0, d.indexOf('"')),
    module: /^ {4}module: "(\w+)"/m.exec(d)?.[1] ?? "",
    geenReferentie: /^ {4}geenReferentie: /m.test(d),
  }));
}

const lijst = bronnen.flatMap(regels);
const [, stab, box] = bronnen as [string, string, string];
/** NIET_IN_BROWSER: de componenten met hun reden, uit het blok aan het eind van stab.ts en box.ts */
const nietInBrowser = [stab, box].flatMap((tekst) => {
  const blok = tekst.slice(tekst.indexOf("export const NIET_IN_BROWSER"));
  return [...blok.matchAll(/component: "([^"]+)",\s*reden: "([^"]*)"/g)].map((m) => ({ component: m[1]!, reden: m[2]! }));
});
const voorNiet = (tekst: string) => (tekst.includes("export const NIET_IN_BROWSER") ? tekst.slice(0, tekst.indexOf("export const NIET_IN_BROWSER")) : tekst);
const genoemd = new Set(bronnen.flatMap((b) => paden(voorNiet(b))));

describe("TT5: de schermlijst is volledig", () => {
  it("de lijst is gelezen: start, StabApp, Boxbuilder en KaftCraft", () => {
    expect(lijst.length).toBeGreaterThanOrEqual(134);
    expect(new Set(lijst.map((r) => r.module))).toEqual(new Set(["start", "stab", "boxbuilder", "kaft"]));
    expect(lijst.filter((r) => r.module === "start").length).toBeGreaterThanOrEqual(4);
  });

  it("elk .svelte-bestand van de UI staat in een scherm van de lijst, of in NIET_IN_BROWSER met een reden", () => {
    const alle = MAPPEN.flatMap(svelte).map((p) => p.slice("src/".length));
    expect(alle.length).toBeGreaterThan(60);
    const zonder = alle.filter((p) => !genoemd.has(p) && !nietInBrowser.some((n) => n.component === p));
    expect(zonder, "een nieuw scherm of onderdeel hoort in tests/ui/helpers/schermen (TT5)").toEqual([]);
    for (const n of nietInBrowser) expect(n.reden.length, n.component).toBeGreaterThan(20);
  });

  it("elk genoemd pad bestaat", () => {
    const weg = [...genoemd, ...nietInBrowser.map((n) => n.component)].filter((p) => !existsSync(join(wortel, "src", p)));
    expect(weg).toEqual([]);
  });

  it("de namen (id) zijn uniek, in kleine letters, cijfers en streepjes", () => {
    const ids = lijst.map((r) => r.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(ids.filter((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))).toEqual([]);
  });

  it("TT6: elk referentiebeeld in licht hoort bij een scherm, en elk scherm van StabApp en Boxbuilder zonder geenReferentie heeft een beeld", () => {
    const beelden = readdirSync(join(wortel, BEELDEN))
      .filter((n) => n.endsWith(".png"))
      .map((n) => n.replace(/-ui-linux\.png$/, ""));
    const metBeeld = lijst.filter((r) => r.module !== "start" && !r.geenReferentie).map((r) => r.id);
    expect(beelden.filter((b) => !metBeeld.includes(b)), "een beeld zonder scherm").toEqual([]);
    expect(metBeeld.filter((id) => !beelden.includes(id)), "een scherm zonder beeld").toEqual([]);
  });
});
