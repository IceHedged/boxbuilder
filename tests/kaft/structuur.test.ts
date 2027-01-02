// KaftCraft, KT9: de opbouw van de code (plan 0.9.17, hoofdstuk 4).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, posix } from "node:path";
import { describe, expect, it } from "vitest";

const alle = (map: string): string[] =>
  readdirSync(map, { recursive: true, withFileTypes: true }).filter((d) => d.isFile() && /\.(ts|svelte)$/.test(d.name)).map((d) => `${d.parentPath}/${d.name}`.replaceAll("\\", "/"));
const kaal = (p: string) => readFileSync(p, "utf8").replace(/<!--.*?-->/gs, "").replace(/\/\*.*?\*\//gs, "").replace(/(^|[\s;{(,])\/\/[^\n]*/g, "$1");
/** Alles wat een bestand importeert: een pad vanaf de wortel, of de naam van een pakket. */
const imports = (p: string) =>
  [...kaal(p).matchAll(/(?:from\s*|import\s*\(?\s*)["']([^"']+)["']/g)].map((m) => (m[1]!.startsWith(".") ? posix.normalize(posix.join(dirname(p), m[1]!)) : m[1]!));
const fout = (bestanden: string[], mag: (naar: string) => boolean) => bestanden.flatMap((p) => imports(p).filter((n) => !mag(n)).map((n) => `${p} -> ${n}`));

describe("de opbouw van src/kaft", () => {
  it("src/boxbuilder en src/stab importeren nooit uit src/kaft", () => {
    expect(fout([...alle("src/boxbuilder"), ...alle("src/stab"), ...alle("src/koppeling"), ...alle("src/gedeeld")], (n) => !n.startsWith("src/kaft"))).toEqual([]);
  });
  it("de kern importeert alleen uit de kernen, de koppeling en i18n", () => {
    expect(fout(alle("src/kaft/kern"), (n) => /^src\/(kaft\/kern|boxbuilder\/kern|stab\/kern|koppeling|i18n)(\/|$)/.test(n) || n === "zod")).toEqual([]);
  });
  it("de kern is zonder DOM, three.js en Svelte", () => {
    const dom = /\b(document|window|HTMLElement|localStorage|navigator|DOMParser)\s*[.(]|from\s*["'](three|svelte)[^"']*["']|\$(state|derived|effect)\b/;
    expect(alle("src/kaft/kern").filter((p) => dom.test(kaal(p)))).toEqual([]);
  });
  it("teken en drie-d importeren niets uit ui", () => {
    const mappen = ["src/kaft/teken", "src/kaft/drie-d"].filter((m) => existsSync(m)).flatMap(alle);
    expect(fout(mappen, (n) => !/^src\/[^/]+\/ui\//.test(n))).toEqual([]);
  });
  it("een bestand heeft ten hoogste 600 regels", () => {
    expect(alle("src/kaft").filter((p) => readFileSync(p, "utf8").split("\n").length - 1 > 600)).toEqual([]);
  });
});
