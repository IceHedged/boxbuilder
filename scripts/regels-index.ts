// Onderhoud 0.9.9, D3: de inhoudsopgave van het regelboek (docs/regels-index.md): per hoofdstuk en paragraaf de eerste en de
// laatste regel in het bestand, en de nummers van de regels die er aan het begin van een regel of tabelrij staan.
//   node scripts/regels-index.ts        schrijft docs/regels-index.md
// tests/regels-index.test.ts controleert dat het bestand klopt met het regelboek.
import { readFileSync, writeFileSync } from "node:fs";

export const REGELBOEK = "docs/Boxbuilder – bekleedregels kartonnage.md";
export const INDEX = "docs/regels-index.md";

export function regelsIndex(tekst: string): string {
  const regels = tekst.split(/\r?\n/);
  if (regels.at(-1) === "") regels.pop();
  const koppen: { diep: number; naam: string; van: number; tot: number; nummers: string[] }[] = [];
  let code = false;
  regels.forEach((r, i) => {
    if (r.startsWith("```")) code = !code;
    const m = code ? null : /^(#{2,4}) (.+)$/.exec(r);
    if (m) koppen.push({ diep: m[1]!.length, naam: m[2]!.trim(), van: i + 1, tot: regels.length, nummers: [] });
  });
  koppen.forEach((k, i) => {
    k.tot = (koppen.slice(i + 1).find((x) => x.diep <= k.diep)?.van ?? regels.length + 1) - 1;
    // de nummers in het eigen deel (niet in de paragrafen eronder): de regel definieert het nummer als hij ermee begint
    const eigen = regels.slice(k.van, (koppen[i + 1]?.van ?? regels.length + 1) - 1);
    const gezien = new Set<string>();
    for (const r of eigen) {
      const n = /^\s*(?:[-*] |\| )?\s*(?:\*\*)?((?:[A-Z]{1,4}\d{1,3}[a-z]?)(?:(?:, | en |–)[A-Z]{1,4}\d{1,3}[a-z]?)*)\b/.exec(r)?.[1];
      if (n) for (const x of n.split(/, | en /)) gezien.add(x);
    }
    k.nummers = [...gezien];
  });
  return [
    "# Inhoudsopgave van het regelboek",
    "",
    `Gemaakt door \`node scripts/regels-index.ts\` uit \`${REGELBOEK}\`. Niet met de hand wijzigen.`,
    "Lees alleen het stuk dat je nodig hebt: de kolom Regels geeft de eerste en de laatste regel in het bestand.",
    "",
    "| Hoofdstuk | Regels | Nummers die hier staan |",
    "| --- | --- | --- |",
    ...koppen.map((k) => `| ${"· ".repeat(k.diep - 2)}${k.naam.replaceAll("|", "\\|")} | ${k.van}–${k.tot} | ${k.nummers.join(", ")} |`),
    "",
  ].join("\n");
}

if (/regels-index\.ts$/.test(process.argv[1] ?? "")) writeFileSync(INDEX, regelsIndex(readFileSync(REGELBOEK, "utf8")));
