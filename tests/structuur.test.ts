// Onderhoud 0.9.9, fase E: de structuur van de code (ST1–ST7). De test leest de bronbestanden en hun importregels.
// De lijsten van nu staan in tests/structuur.json en mogen alleen korter worden. Zij zijn precies: is een plaats weg, haal
// haar dan ook uit de lijst. Verplaatst een bestand, dan verandert alleen zijn naam in de lijst.
//   STRUCTUUR=nu.json npx vitest run tests/structuur.test.ts   schrijft de lijsten van nu in nu.json (om te vergelijken)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { describe, expect, test } from "vitest";

const SRC = "src/boxbuilder";
const LIJST = JSON.parse(readFileSync("tests/structuur.json", "utf8")) as {
  /** ST3: per vorm en bestand hoe vaak de code de vorm noemt. */ vormnaam: Record<string, Record<string, number>>;
  /** ST5: het aantal regels van een bestand van meer dan 600 regels. */ groot: Record<string, number>;
  /** ST6: de imports (zonder typen) binnen een kring. */ kringen: string[];
  /** ST7: de bestanden met een versie in de naam. */ versienaam: string[];
};
const VORMEN = ["zwenk", "ladetoren", "toren"];
const MAX = 600;

const alle = (map: string): string[] =>
  readdirSync(map, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => join(d.parentPath, d.name).replaceAll("\\", "/"));
const bron = alle(SRC).filter((p) => /\.(ts|svelte)$/.test(p));
const tekst = new Map(bron.map((p) => [p, readFileSync(p, "utf8")]));
/** De code zonder commentaar. */
const zonderCommentaar = (s: string) => s.replace(/<!--.*?-->/gs, "").replace(/\/\*.*?\*\//gs, "").replace(/(^|[\s;{(,])\/\/[^\n]*/g, "$1");
const code = new Map([...tekst].map(([p, s]) => [p, zonderCommentaar(s)]));

interface Import { naar: string; type: boolean }
function imports(p: string): Import[] {
  const uit: Import[] = [];
  for (const m of code.get(p)!.matchAll(/(?:^|[\n;])\s*(import|export)\s+(type\s+)?([^;'"]*?)\s*(?:from\s*)?["']([^"']+)["']/g)) {
    const [, soort, type, wat, pad] = m;
    if (!pad!.startsWith(".") || (soort === "export" && !/[*{]/.test(wat!))) continue;
    const kaal = posix.normalize(posix.join(dirname(p), pad!));
    const naar = [kaal, `${kaal}.ts`, `${kaal}/index.ts`, `${kaal}.svelte.ts`].find((x) => /\.(ts|svelte)$/.test(x) && existsSync(x));
    if (!naar) continue;
    // import { type A, type B }: ook alleen typen
    const namen = /^\{(.*)\}$/s.exec(wat!.trim())?.[1]?.split(",").map((x) => x.trim()).filter(Boolean);
    uit.push({ naar, type: !!type || (!!namen?.length && namen.every((x) => x.startsWith("type "))) });
  }
  return uit;
}
const graaf = new Map(bron.map((p) => [p, imports(p)]));

/** De imports waarvan begin en eind in dezelfde kring liggen (Tarjan). */
function kringen(): string[] {
  const index = new Map<string, number>(), laag = new Map<string, number>(), groep = new Map<string, number>();
  const stapel: string[] = [];
  let teller = 0, g = 0;
  const buren = (p: string) => (graaf.get(p) ?? []).filter((i) => !i.type).map((i) => i.naar);
  const loop = (v: string) => {
    index.set(v, teller), laag.set(v, teller++), stapel.push(v);
    for (const w of buren(v)) {
      if (!graaf.has(w)) continue;
      if (!index.has(w)) loop(w), laag.set(v, Math.min(laag.get(v)!, laag.get(w)!));
      else if (!groep.has(w)) laag.set(v, Math.min(laag.get(v)!, index.get(w)!));
    }
    if (laag.get(v) !== index.get(v)) return;
    for (let w = ""; w !== v; ) (w = stapel.pop()!), groep.set(w, g);
    g++;
  };
  for (const p of graaf.keys()) if (!index.has(p)) loop(p);
  return [...new Set([...graaf.keys()].flatMap((p) => buren(p).filter((w) => groep.get(w) === groep.get(p)).map((w) => `${p.slice(SRC.length + 1)} -> ${w.slice(SRC.length + 1)}`)))].sort();
}

/** ST3: hier mag de naam van een vorm staan: het type, het bestand en het register. */
const VORM_MAG = ["kern/modulair/boom.ts", "kern/bestand.ts", "kern/contract/vormen.ts"].map((p) => `${SRC}/${p}`);
function vormnaam(): Record<string, Record<string, number>> {
  return Object.fromEntries(
    VORMEN.map((v) => [
      v,
      Object.fromEntries(
        [...code]
          .filter(([p]) => !p.startsWith(`${SRC}/vormen/${v}/`) && !VORM_MAG.includes(p))
          .map(([p, s]) => [p.slice(SRC.length + 1), s.match(new RegExp(`(["'\`])${v}\\1|\\.${v}\\b`, "g"))?.length ?? 0] as const)
          .filter(([, n]) => n > 0)
          .sort(([a], [b]) => (a < b ? -1 : 1)),
      ),
    ]),
  );
}
const groot = () => Object.fromEntries([...tekst].map(([p, s]) => [p.slice(SRC.length + 1), s.split("\n").length - 1] as const).filter(([, n]) => n > MAX).sort(([a], [b]) => (a < b ? -1 : 1)));
/** Een versie in de naam: 085, 0.9.6, -08 of 81 aan het eind van een woord. */
const VERSIE = /(^|[-_])(0\.\d+(\.\d+)?|0\d{1,2})([-_.]|$)/;
const versienamen = () => [...new Set(["src", "tests", "scripts"].flatMap(alle).map((p) => p.split("/").pop()!).filter((n) => /\.(ts|svelte|mjs|cjs|py|sh)$/.test(n) && VERSIE.test(n)))].sort();

if (process.env.STRUCTUUR) writeFileSync(process.env.STRUCTUUR, `${JSON.stringify({ vormnaam: vormnaam(), groot: groot(), kringen: kringen(), versienaam: versienamen() }, null, 1)}\n`);

describe("ST: de structuur van src/boxbuilder", () => {
  const fout = (wie: (p: string) => boolean, naar: (p: string) => boolean) => bron.filter(wie).flatMap((p) => graaf.get(p)!.filter((i) => naar(i.naar)).map((i) => `${p} -> ${i.naar}`));

  test("ST1: de kern importeert niets uit teken, pdf, drie-d of ui", () => {
    expect(fout((p) => p.startsWith(`${SRC}/kern/`), (p) => /^src\/boxbuilder\/(teken|pdf|drie-d|ui)\//.test(p))).toEqual([]);
  });
  test("ST2: een vorm importeert niets uit een andere vorm", () => {
    const map = (p: string) => /^src\/boxbuilder\/vormen\/([^/]+)\//.exec(p)?.[1];
    expect(bron.filter(map).flatMap((p) => graaf.get(p)!.filter((i) => map(i.naar) && map(i.naar) !== map(p)).map((i) => `${p} -> ${i.naar}`))).toEqual([]);
  });
  test("ST3: buiten de map van een vorm staat haar naam niet in de code (de lijst wordt alleen korter)", () => {
    expect(vormnaam()).toEqual(LIJST.vormnaam);
  });
  test("ST4: een .ts-bestand van een vorm gebruikt geen DOM en geen Svelte", () => {
    const dom = /\b(document|window|HTMLElement|localStorage|navigator)\b|from\s*["'][^"']*svelte[^"']*["']/;
    expect(bron.filter((p) => p.startsWith(`${SRC}/vormen/`) && p.endsWith(".ts") && dom.test(code.get(p)!))).toEqual([]);
  });
  test("ST5: een bestand heeft ten hoogste 600 regels; een groter bestand van de lijst groeit niet", () => {
    expect(Object.entries(groot()).filter(([p, n]) => n > (LIJST.groot[p] ?? MAX))).toEqual([]);
  });
  test("ST6: geen nieuwe kring in de afhankelijkheden (zonder typen)", () => {
    expect(kringen()).toEqual(LIJST.kringen);
  });
  test("ST7: een nieuw bestand heeft geen versie in de naam", () => {
    expect(versienamen().filter((n) => !LIJST.versienaam.includes(n))).toEqual([]);
  });
});
