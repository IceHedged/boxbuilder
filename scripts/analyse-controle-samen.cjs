// Analyse 0.8.1, stap 3: voeg de controle per geval samen tot docs/0.8.1/analyse/controle.csv en controle.md
// (een telling per test en per template). Gebruik: node scripts/analyse-controle-samen.cjs
const fs = require("node:fs");
const path = require("node:path");

const MAP = "docs/0.8.1/analyse";
const volgorde = [...fs.readFileSync(path.join(MAP, "matrix.md"), "utf8").matchAll(/^\| `([^`]+)` \| (\w+) \|/gm)].map((m) => ({ id: m[1], template: m[2] }));
const kop = "geval,stap,beeld,test,waarde,grens";
const regels = [kop];
const tests = new Set();
const perGeval = [];
const perTemplate = new Map();
const beeldenMetFout = new Map();
let beelden = 0;
for (const { id, template } of volgorde) {
  const j = path.join(MAP, "controle", `${id}.json`);
  if (!fs.existsSync(j)) {
    perGeval.push({ id, template, ontbreekt: true });
    continue;
  }
  const x = JSON.parse(fs.readFileSync(j, "utf8"));
  const csv = fs.readFileSync(path.join(MAP, "controle", `${id}.csv`), "utf8").split("\n").filter((r) => r);
  regels.push(...csv);
  beelden += x.beelden;
  for (const t of Object.keys(x.telling)) tests.add(t);
  perGeval.push({ id, template, beelden: x.beelden, telling: x.telling });
  const pt = perTemplate.get(template) ?? { beelden: 0, telling: {} };
  pt.beelden += x.beelden;
  for (const [t, n] of Object.entries(x.telling)) pt.telling[t] = (pt.telling[t] ?? 0) + n;
  perTemplate.set(template, pt);
  const set = new Set(csv.map((r) => r.split(",")[2]).filter((b) => b));
  beeldenMetFout.set(id, set.size);
}
const nr = (t) => (/^BC(\d+)$/.exec(t) ? Number(RegExp.$1) : /^A(\d+)$/.exec(t) ? 100 + Number(RegExp.$1) : 50);
const lijst = [...tests].sort((a, b) => nr(a) - nr(b));
const totaal = Object.fromEntries(lijst.map((t) => [t, perGeval.reduce((s, g) => s + (g.telling?.[t] ?? 0), 0)]));
const grens = {};
for (const r of regels.slice(1)) {
  const m = /^[^,]*,[^,]*,[^,]*,([^,]*),.*,"((?:[^"]|"")*)"$/.exec(r);
  if (m && !grens[m[1]]) grens[m[1]] = m[2].replace(/""/g, '"');
}
fs.writeFileSync(path.join(MAP, "controle.csv"), regels.join("\n") + "\n");
const md = [
  "# Analyse 0.8.1 – automatische controle",
  "",
  `Gevallen: ${perGeval.filter((g) => !g.ontbreekt).length}. Beelden: ${beelden}. Uitkomsten (regels in [controle.csv](controle.csv)): ${regels.length - 1}.`,
  `Beelden met ten minste één uitkomst: ${[...beeldenMetFout.values()].reduce((s, n) => s + n, 0)}.`,
  "",
  "BC1–BC16, reserve en N45 zijn de controles van de app (ongewijzigd). A1–A10 zijn nieuw in deze analyse (`scripts/analyse-controle.ts`).",
  "",
  "## Per test",
  "",
  "| test | aantal | gevallen | grens |",
  "| --- | ---: | ---: | --- |",
  ...lijst.map((t) => `| ${t} | ${totaal[t]} | ${perGeval.filter((g) => g.telling?.[t]).length} | ${grens[t] ?? ""} |`),
  "",
  "## Per template",
  "",
  `| template | beelden | ${lijst.join(" | ")} |`,
  `| --- | ---: | ${lijst.map(() => "---:").join(" | ")} |`,
  ...[...perTemplate].map(([t, x]) => `| ${t} | ${x.beelden} | ${lijst.map((c) => x.telling[c] ?? 0).join(" | ")} |`),
  "",
  "## Per geval",
  "",
  `| geval | beelden | ${lijst.join(" | ")} |`,
  `| --- | ---: | ${lijst.map(() => "---:").join(" | ")} |`,
  ...perGeval.map((g) => (g.ontbreekt ? `| \`${g.id}\` | geen controle |` : `| \`${g.id}\` | ${g.beelden} | ${lijst.map((c) => g.telling[c] ?? 0).join(" | ")} |`)),
  "",
];
fs.writeFileSync(path.join(MAP, "controle.md"), md.join("\n"));
console.log(md.slice(2, 4).join("\n"));
console.log(lijst.map((t) => `${t}: ${totaal[t]} (${perGeval.filter((g) => g.telling?.[t]).length} gevallen)`).join("\n"));
