// Analyse 0.8.1, stap 4: voeg de bestanden van de lezers (docs/0.8.1/analyse/visueel/*.csv) samen tot fouten.csv.
// Eén regel per fout per beeld (een regel met "7b;7c" wordt twee regels), met een id F-<nr> en het pad naar het PNG.
// Een oordeel uit de steekproef (visueel/steekproef.csv: geval,beeld,soort,oordeel,opmerking) komt in de kolom "steekproef".
// Gebruik: node scripts/analyse-fouten.cjs
const fs = require("node:fs");
const path = require("node:path");

const MAP = "docs/0.8.1/analyse";
const SOORTEN = ["plaatsing", "kijkhoek", "kleur", "vouwreeks", "scharnier", "sluiting", "tekenvolgorde", "tekst", "opmaak", "constructie"];

/** Een CSV-regel met aanhalingstekens. */
function velden(regel) {
  const uit = [];
  let v = "";
  let in_ = false;
  for (let i = 0; i < regel.length; i++) {
    const c = regel[i];
    if (in_) {
      if (c === '"' && regel[i + 1] === '"') (v += '"'), i++;
      else if (c === '"') in_ = false;
      else v += c;
    } else if (c === '"') in_ = true;
    else if (c === ",") uit.push(v), (v = "");
    else v += c;
  }
  uit.push(v);
  return uit;
}
/** Regels van een CSV; een veld tussen aanhalingstekens mag een regeleinde hebben. */
function regelsVan(tekst) {
  const uit = [];
  let r = "";
  let in_ = false;
  for (const c of tekst.replace(/^﻿/, "").replace(/\r/g, "")) {
    if (c === '"') in_ = !in_;
    if (c === "\n" && !in_) {
      if (r.trim()) uit.push(r);
      r = "";
    } else r += c;
  }
  if (r.trim()) uit.push(r);
  return uit;
}
const q = (s) => `"${String(s).replace(/"/g, '""')}"`;

const volgorde = [...fs.readFileSync(path.join(MAP, "matrix.md"), "utf8").matchAll(/^\| `([^`]+)` \| (\w+) \|/gm)].map((m) => ({ id: m[1], template: m[2] }));
const templateVan = new Map(volgorde.map((x) => [x.id, x.template]));
const rang = new Map(volgorde.map((x, i) => [x.id, i]));
const steek = new Map();
const sp = path.join(MAP, "visueel", "steekproef.csv");
if (fs.existsSync(sp)) for (const r of regelsVan(fs.readFileSync(sp, "utf8")).slice(1)) {
  const [geval, beeld, soort, oordeel, opmerking] = velden(r);
  steek.set(`${geval}|${beeld}|${soort}`, { oordeel, opmerking: opmerking ?? "" });
}

const rijen = [];
const afwijkend = [];
for (const f of fs.readdirSync(path.join(MAP, "visueel")).filter((x) => x.endsWith(".csv") && x !== "steekproef.csv").sort()) {
  const lezer = f.replace(/\.csv$/, "");
  for (const r of regelsVan(fs.readFileSync(path.join(MAP, "visueel", f), "utf8")).slice(1)) {
    const v = velden(r);
    if (v.length < 8) {
      afwijkend.push(`${f}: ${r.slice(0, 80)}`);
      continue;
    }
    const [geval, stap, beelden, soort, ernst, fout, juist, zeker] = v.map((x) => x.trim());
    if (!templateVan.has(geval)) {
      afwijkend.push(`${f}: onbekend geval ${geval}`);
      continue;
    }
    const index = JSON.parse(fs.readFileSync(path.join(MAP, "index", `${geval}.json`), "utf8"));
    const bestaat = new Set(index.lijst.map((b) => b.id));
    for (const beeld of beelden.split(/[;\s]+/).filter((x) => x)) {
      // een bereik "7b-7d" of een beeld dat niet bestaat: meld het, maar houd de regel
      const ok = bestaat.has(beeld);
      if (!ok) afwijkend.push(`${f}: beeld ${geval} ${beeld} bestaat niet`);
      rijen.push({ lezer, geval, template: templateVan.get(geval), stap: Number(stap) || Number(/^\d+/.exec(beeld)?.[0] ?? 0), beeld, soort: SOORTEN.includes(soort) ? soort : `?${soort}`, ernst: Number(ernst) || 2, fout, juist, zeker: /^ja/i.test(zeker) ? "ja" : "nee", png: ok ? `docs/0.8.1/analyse/png/${geval}/${beeld}.png` : "" });
    }
  }
}
rijen.sort((a, b) => rang.get(a.geval) - rang.get(b.geval) || a.stap - b.stap || a.beeld.localeCompare(b.beeld));
rijen.forEach((x, i) => {
  x.id = `F-${String(i + 1).padStart(4, "0")}`;
  const s = steek.get(`${x.geval}|${x.beeld}|${x.soort}`);
  x.steekproef = s ? s.oordeel : "";
  x.opmerking = s ? s.opmerking : "";
});
const kop = "id,geval,stap,beeld,soort,ernst,wat_is_fout,wat_is_juist,zeker,steekproef,opmerking_steekproef,png";
fs.writeFileSync(path.join(MAP, "fouten.csv"), [kop, ...rijen.map((x) => [x.id, x.geval, x.stap, x.beeld, x.soort, x.ernst, q(x.fout), q(x.juist), x.zeker, x.steekproef, q(x.opmerking), x.png].join(","))].join("\n") + "\n");

// tellingen
const tel = (sleutel) => {
  const m = new Map();
  for (const x of rijen) m.set(sleutel(x), (m.get(sleutel(x)) ?? 0) + 1);
  return m;
};
const perSoort = tel((x) => x.soort);
const templates = [...new Set(volgorde.map((x) => x.template))];
const metRegels = new Set(rijen.map((x) => x.geval));
const md = [
  "# Analyse 0.8.1 – fouten uit de visuele controle (telling)",
  "",
  `Regels in [fouten.csv](fouten.csv): ${rijen.length} (één regel per fout per beeld). Beelden met ten minste één fout: ${new Set(rijen.map((x) => `${x.geval}/${x.beeld}`)).size}. Ernst 3: ${rijen.filter((x) => x.ernst === 3).length}; ernst 2: ${rijen.filter((x) => x.ernst === 2).length}; ernst 1: ${rijen.filter((x) => x.ernst === 1).length}.`,
  `Op volle grootte bekeken door de lezer (zeker = ja): ${rijen.filter((x) => x.zeker === "ja").length}. Nagekeken in de steekproef: ${rijen.filter((x) => x.steekproef).length}.`,
  "",
  "## Per soort en per template",
  "",
  `| template | ${SOORTEN.join(" | ")} | totaal | ernst 3 |`,
  `| --- | ${SOORTEN.map(() => "---:").join(" | ")} | ---: | ---: |`,
  ...templates.map((t) => {
    const r = rijen.filter((x) => x.template === t);
    return `| ${t} | ${SOORTEN.map((s) => r.filter((x) => x.soort === s).length).join(" | ")} | ${r.length} | ${r.filter((x) => x.ernst === 3).length} |`;
  }),
  `| **totaal** | ${SOORTEN.map((s) => perSoort.get(s) ?? 0).join(" | ")} | ${rijen.length} | ${rijen.filter((x) => x.ernst === 3).length} |`,
  "",
  "## Gevallen zonder regel",
  "",
  "Een geval zonder regel is niet foutloos: de lezer meldt een fout van een optie- of maatgeval alleen als het standaardgeval die fout niet heeft.",
  "",
  volgorde.filter((x) => !metRegels.has(x.id)).map((x) => `\`${x.id}\``).join(", "),
  "",
  ...(afwijkend.length ? ["## Regels die het script niet kon plaatsen", "", ...afwijkend.map((x) => `- ${x}`), ""] : []),
];
fs.writeFileSync(path.join(MAP, "fouten.md"), md.join("\n"));
console.log(md[2]);
console.log([...perSoort].map(([s, n]) => `${s}: ${n}`).join(", "));
console.log(`zonder regel: ${volgorde.filter((x) => !metRegels.has(x.id)).length} gevallen; afwijkend: ${afwijkend.length}`);
if (afwijkend.length) console.log(afwijkend.slice(0, 15).join("\n"));
