// Analyse 0.8.1, stap 7: de tabellen van het rapport uit fouten.csv → docs/0.8.1/analyse/top50.md en per-template.md.
// Keuze van "ergste": ernst 3 eerst; dan een standaardkaart of fixture vóór een optiegeval; dan nagekeken in de steekproef
// of op volle grootte gezien door de lezer; ten hoogste één fout per stap, zodat de tabel breed is.
// Gebruik: node scripts/analyse-rapportdelen.cjs
const fs = require("node:fs");
const path = require("node:path");
const MAP = "docs/0.8.1/analyse";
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
const rijen = fs.readFileSync(path.join(MAP, "fouten.csv"), "utf8").split("\n").slice(1).filter((x) => x).map((r) => {
  const [id, geval, stap, beeld, soort, ernst, fout, juist, zeker, steekproef, , png] = velden(r);
  return { id, geval, stap: Number(stap), beeld, soort, ernst: Number(ernst), fout, juist, zeker, steekproef, png };
});
const volgorde = [...fs.readFileSync(path.join(MAP, "matrix.md"), "utf8").matchAll(/^\| `([^`]+)` \| (\w+) \|/gm)].map((m) => ({ id: m[1], template: m[2] }));
const templateVan = new Map(volgorde.map((x) => [x.id, x.template]));
const std = (g) => /-std$/.test(g) || ["o1-pennenbak", "bakkentoren-d5", "o2-li150", "bakkentoren-3-lagen", "o3-vrij"].includes(g);
const score = (x) => x.ernst * 100 + (std(x.geval) ? 30 : 0) + (x.steekproef === "juist" ? 20 : 0) + (x.zeker === "ja" ? 10 : 0);
const gesorteerd = [...rijen].sort((a, b) => score(b) - score(a));
const rel = (p) => p.replace("docs/0.8.1/analyse/", "");
const regel = (x) => `| ${x.id} | \`${x.geval}\` | ${x.beeld} | ${x.soort} | ${x.fout.replace(/\|/g, "/")} | ${x.juist.replace(/\|/g, "/")} | [png](${rel(x.png)}) |`;
const kop = ["| id | geval | beeld | soort | wat is fout | wat is juist | PNG |", "| --- | --- | --- | --- | --- | --- | --- |"];
// top 50: ten hoogste 4 per template en 1 per stap
const top = [];
const perT = new Map();
const stapGezien = new Set();
for (const x of gesorteerd) {
  const t = templateVan.get(x.geval);
  const s = `${x.geval}|${x.stap}`;
  if ((perT.get(t) ?? 0) >= 4 || stapGezien.has(s) || !x.png) continue;
  top.push(x);
  perT.set(t, (perT.get(t) ?? 0) + 1);
  stapGezien.add(s);
  if (top.length === 50) break;
}
fs.writeFileSync(path.join(MAP, "top50.md"), ["# Analyse 0.8.1 – de 50 ergste fouten", "", "Uit [fouten.csv](fouten.csv). Keuze: ernst 3, eerst de standaardkaarten, ten hoogste 4 per template en 1 per stap.", "", ...kop, ...top.map(regel), ""].join("\n"));
// per template: 5 ergste, elk uit een andere stap
const delen = ["# Analyse 0.8.1 – per template de 5 ergste fouten", ""];
for (const t of [...new Set(volgorde.map((x) => x.template))]) {
  const r = gesorteerd.filter((x) => templateVan.get(x.geval) === t && x.png);
  const kies = [];
  const gezien = new Set();
  for (const x of r) {
    const s = `${x.geval}|${x.stap}`;
    if (gezien.has(s)) continue;
    gezien.add(s);
    kies.push(x);
    if (kies.length === 5) break;
  }
  const alle = rijen.filter((x) => templateVan.get(x.geval) === t);
  delen.push(`## ${t}`, "", `Regels: ${alle.length}; ernst 3: ${alle.filter((x) => x.ernst === 3).length}.`, "", ...kop, ...kies.map(regel), "");
}
fs.writeFileSync(path.join(MAP, "per-template.md"), delen.join("\n"));
console.log(`top50: ${top.length} regels; per template geschreven`);
