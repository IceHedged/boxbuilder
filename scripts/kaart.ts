// Onderhoud 0.9.9, D4: de kaart (docs/kaart.md): per vorm en per module de bronbestanden, de tests, de hoofdstukken van het
// regelboek en de voorbeelden. Gemaakt uit de mappen, de namen van de tests, het contract van de modules (soorten.ts) en
// docs/regels-index.md.
//   node scripts/kaart.ts        schrijft docs/kaart.md
// tests/kaart.test.ts controleert dat de kaart actueel is.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

export const KAART = "docs/kaart.md";
const VORMEN = "src/boxbuilder/vormen";
const MODULES = "src/boxbuilder/kern/modulair/module";

/** De letters van de regels (regelboek) en de woorden in de namen van de tests, per onderdeel. */
const VORM: Record<string, { regels: string[]; kaart: string }> = {
  zwenk: { regels: ["ZN", "ZO"], kaart: "Zwenkdoos (`zwenkdoos`)" },
  ladetoren: { regels: ["LO"], kaart: "Ladetoren (`ladetoren`)" },
  toren: { regels: ["TO"], kaart: "Toren met lade en klep (`toren`)" },
};
const MODULE: Record<string, { bron: string[]; regels: string[]; woorden: string[] }> = {
  steun: { bron: ["../steun.ts", "../steunflap.ts", "drager.ts"], regels: ["DR"], woorden: ["steun"] },
  losseBak: { bron: ["../losse-bak.ts", "bak.ts"], regels: ["LB", "LN"], woorden: ["losse-bak", "-bak"] },
  dek: { bron: ["dek.ts", "ladeplank.ts", "../dek-onder-dek.ts"], regels: ["DK", "VZ"], woorden: ["dek"] },
  lade: { bron: ["lade.ts", "vanger.ts"], regels: ["LD", "LK", "LR", "FP"], woorden: ["lade", "frontplaat", "vanger"] },
  klep: { bron: ["klep.ts", "venster.ts", "acrylspiegel.ts", "../klep-wand.ts"], regels: ["KP", "KT", "SF", "VN", "SPI"], woorden: ["klep", "venster"] },
  deurtje: { bron: ["deurtje.ts"], regels: ["DE", "DH", "VL"], woorden: ["deurtje"] },
  losseWand: { bron: ["wand.ts"], regels: ["LW"], woorden: ["wand"] },
  inzet: { bron: ["inzet.ts", "../uitsnede-bewerking.ts"], regels: ["IZ", "SV"], woorden: ["inzet", "h29"] },
  plateau: { bron: ["plateau.ts"], regels: ["BE"], woorden: ["plateau"] },
};

const lijst = (map: string): string[] =>
  existsSync(map) ? (readdirSync(map, { recursive: true }) as string[]).map((p) => p.replaceAll("\\", "/")).filter((p) => /\.(ts|svelte)$/.test(p)).sort() : [];
const code = (l: string[]) => (l.length ? l.map((x) => `\`${x}\``).join(", ") : "–");

export function kaart(): string {
  // de paragrafen van het regelboek met een nummer dat met deze letters begint
  const paragrafen = readFileSync("docs/regels-index.md", "utf8")
    .split("\n")
    .map((r) => /^\| (?:· )*(.+?) \| (\d+–\d+) \| (.*) \|$/.exec(r))
    .filter((m) => m !== null)
    .map((m) => ({ naam: m[1]!, regels: m[2]!, nummers: m[3]!.split(", ") }));
  const hoofdstukken = (letters: string[]) => {
    const l = paragrafen.filter((p) => p.nummers.some((n) => letters.some((x) => new RegExp(`^${x}\\d`).test(n))) && !/^(Legenda|27\.\d+ (Besluiten|Keuzes))/.test(p.naam));
    return l.length ? l.map((p) => `${/^[\d.]+/.exec(p.naam)?.[0]?.replace(/\.$/, "") ?? p.naam} (regel ${p.regels})`).join(", ") : "–";
  };
  const tests = lijst("tests").filter((p) => /\.(test|spec)\.ts$/.test(p) && !/^(stab|gedeeld|gouden|start)\//.test(p));
  const soorten = readFileSync("src/boxbuilder/kern/modulair/soorten.ts", "utf8");
  const uit = ["# De kaart van Boxbuilder", "", "Gemaakt door `node scripts/kaart.ts`. Niet met de hand wijzigen. De regelnummers wijzen naar `docs/Boxbuilder – bekleedregels kartonnage.md`.", "", "## Vormen", ""];
  for (const v of readdirSync(VORMEN).sort()) {
    const x = VORM[v];
    uit.push(`### ${v}`, "", `- Bron: ${code(lijst(`${VORMEN}/${v}`).map((p) => `${VORMEN}/${v}/${p}`))}`, `- Tests: ${code([...tests.filter((p) => p.startsWith(`vormen/${v}/`) || p.startsWith(`ui/vormen/${v}/`)), ...tests.filter((p) => !/vormen\//.test(p) && new RegExp(`(^|[-/])${v}([-.]|$)`).test(p))].map((p) => `tests/${p}`))}`, `- Regelboek: ${x ? hoofdstukken(x.regels) : "–"}`, `- Kaart in het hoofdmenu: ${x?.kaart ?? "–"}`, `- Uitleg: \`${VORMEN}/${v}/CLAUDE.md\``, "");
  }
  uit.push("## Modules", "", "Het contract van elke module (teksten, meldingen, tests) staat in `src/boxbuilder/kern/modulair/soorten.ts`.", "");
  for (const [m, x] of Object.entries(MODULE)) {
    const blok = new RegExp(`id: "${m}",[\\s\\S]*?\\n\\};`).exec(soorten)?.[0] ?? "";
    const contract = [.../tests: \[([^\]]*)\]/.exec(blok)?.[1]?.matchAll(/"([^"]+)"/g) ?? []].map((y) => y[1]!);
    const voorbeelden = [...new Set([...(/voorbeelden: \[(.*)\],/.exec(blok)?.[1] ?? "").matchAll(/voorbeeld\("([^"]+)"/g)].map((y) => y[1]!))];
    const naam = tests.filter((p) => x.woorden.some((w) => p.includes(w)) && !contract.includes(`tests/${p}`) && !/vormen\/|papierlade/.test(p)).map((p) => `tests/${p}`);
    uit.push(`### ${m}`, "", `- Bron: ${code(x.bron.map((b) => (b.startsWith("../") ? `src/boxbuilder/kern/modulair/${b.slice(3)}` : `${MODULES}/${b}`)))}`, `- Tests van het contract: ${code(contract)}`, `- Andere tests met deze naam: ${code(naam)}`, `- Regelboek: ${hoofdstukken(x.regels)}`, `- Voorbeelden: ${code(voorbeelden)}`, "");
  }
  return uit.join("\n");
}

if (/kaart\.ts$/.test(process.argv[1] ?? "")) writeFileSync(KAART, kaart());
