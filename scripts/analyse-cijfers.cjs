// Analyse 0.8.1, stap 2: de cijfers van de renders → docs/0.8.1/analyse/cijfers.md en cijfers.csv.
// Per geval: pagina's, stappen, beelden, rekentijd per beeld, en hoeveel beelden nieuw zijn (niet gelijk aan een beeld
// van een eerder geval van dezelfde template: zelfde beeldmodel en zelfde zin).
// Gebruik: node scripts/analyse-cijfers.cjs
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const MAP = "docs/0.8.1/analyse";
const volgorde = [...fs.readFileSync(path.join(MAP, "matrix.md"), "utf8").matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
const gezien = new Map();
const rijen = [];
for (const id of volgorde) {
  const pad = path.join(MAP, "index", `${id}.json`);
  if (!fs.existsSync(pad)) {
    rijen.push({ id, ontbreekt: true });
    continue;
  }
  const x = JSON.parse(fs.readFileSync(pad, "utf8"));
  if (!gezien.has(x.template)) gezien.set(x.template, new Set());
  const set = gezien.get(x.template);
  let nieuw = 0;
  const nieuwe = [];
  for (const b of x.lijst) {
    const m = JSON.parse(fs.readFileSync(path.join(MAP, "beeldmodel", id, `${b.id}.json`), "utf8"));
    const { id: _i, letter: _l, ...beeld } = m.beeld;
    const h = crypto.createHash("sha1").update(JSON.stringify(beeld) + m.zinTekst).digest("hex");
    if (!set.has(h)) {
      set.add(h);
      nieuw++;
      nieuwe.push(b.id);
    }
  }
  const ms = x.lijst.map((b) => b.ms);
  rijen.push({ id, template: x.template, paginas: x.paginas, stappaginas: x.stappaginas, stappen: x.stappen, beelden: x.beelden, nieuw, nieuwe, msModel: x.msModel, msPaginas: x.msPaginas, msPdf: x.msPdf, msBeeld: Math.round(((x.msModel + x.msPaginas) / Math.max(1, x.beelden)) * 10) / 10, msTekenMax: Math.max(0, ...ms), pdfKb: Math.round(x.pdfBytes / 1024), fout: x.exportFout ? x.exportFout.split("\n")[0].slice(0, 120) : "" });
}
const goed = rijen.filter((r) => !r.ontbreekt);
const som = (k) => goed.reduce((s, r) => s + r[k], 0);
const perTemplate = new Map();
for (const r of goed) {
  const t = perTemplate.get(r.template) ?? { gevallen: 0, stappen: 0, beelden: 0, nieuw: 0, paginas: 0 };
  t.gevallen++;
  t.stappen += r.stappen;
  t.beelden += r.beelden;
  t.nieuw += r.nieuw;
  t.paginas += r.paginas;
  perTemplate.set(r.template, t);
}
const md = [
  "# Analyse 0.8.1 – cijfers van de renders",
  "",
  `Gevallen: ${goed.length} van ${rijen.length}. Pagina's: ${som("paginas")} (stappagina's: ${som("stappaginas")}). Stappen: ${som("stappen")}. Beelden: ${som("beelden")}.`,
  `Nieuwe beelden (niet gelijk aan een beeld van een eerder geval van dezelfde template): ${som("nieuw")}.`,
  `Gevallen waarbij de export van de app stopt: ${goed.filter((r) => r.fout).length}.`,
  "",
  "## Per template",
  "",
  "| template | gevallen | pagina's | stappen | beelden | nieuwe beelden |",
  "| --- | ---: | ---: | ---: | ---: | ---: |",
  ...[...perTemplate].map(([t, x]) => `| ${t} | ${x.gevallen} | ${x.paginas} | ${x.stappen} | ${x.beelden} | ${x.nieuw} |`),
  "",
  "## Per geval",
  "",
  "ms per beeld = (beeldmodel + pagina's) / beelden. ms tekenen max = de langste aanroep van `beeldSvg` voor één beeld.",
  "",
  "| id | pagina's | stappen | beelden | nieuw | ms model | ms pagina's | ms PDF | ms per beeld | ms tekenen max | PDF kB | export stopt |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
  ...rijen.map((r) => (r.ontbreekt ? `| \`${r.id}\` | – | – | – | – | – | – | – | – | – | – | geen render |` : `| \`${r.id}\` | ${r.paginas} | ${r.stappen} | ${r.beelden} | ${r.nieuw} | ${r.msModel} | ${r.msPaginas} | ${r.msPdf} | ${r.msBeeld} | ${r.msTekenMax} | ${r.pdfKb} | ${r.fout} |`)),
  "",
];
fs.writeFileSync(path.join(MAP, "cijfers.md"), md.join("\n"));
fs.writeFileSync(path.join(MAP, "nieuwe-beelden.json"), JSON.stringify(Object.fromEntries(goed.map((r) => [r.id, r.nieuwe])), null, 0) + "\n");
console.log(md.slice(2, 5).join("\n"));
console.log([...perTemplate].map(([t, x]) => `${t}: ${x.gevallen} gevallen, ${x.beelden} beelden, ${x.nieuw} nieuw`).join("\n"));
