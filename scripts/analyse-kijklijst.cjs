// Analyse 0.8.1, stap 4: de kijklijst voor de visuele controle → docs/0.8.1/analyse/kijklijst.json en kijklijst.md.
// Groep 1 (elk PNG): de standaardkaarten en de fixtures.
// Groep 2 (optie): van een geval met een optie de stappen die anders zijn dan in het standaardgeval van dezelfde kaart
//   (een stap die er niet was, of met andere handelingen, zinnen, delen of panelen). De rest: het contactblad.
// Groep 3 (maat): klein, groot en de exports van de gebruiker: het contactblad; bij twijfel het PNG.
// Gebruik: node scripts/analyse-kijklijst.cjs
const fs = require("node:fs");
const path = require("node:path");

const MAP = "docs/0.8.1/analyse";
const volgorde = [...fs.readFileSync(path.join(MAP, "matrix.md"), "utf8").matchAll(/^\| `([^`]+)` \| (\w+) \| ([^|]+) \|/gm)].map((m) => ({ id: m[1], template: m[2], kaart: m[3].trim() }));
const FIXTURES = new Set(["o2-li150", "bakkentoren-3-lagen", "o3-vrij"]);
const GROEP1 = (id) => /-std$/.test(id) || id === "o1-pennenbak" || id === "bakkentoren-d5" || FIXTURES.has(id);
const GROEP3 = (id) => /-(klein|groot)$/.test(id) || /-export-/.test(id);
/** Het standaardgeval waar een geval mee vergeleken wordt. */
function basisVan(g) {
  if (g.id.startsWith("chitsu-")) return `chitsu-${g.id.split("-")[1]}-std`;
  if (g.id.startsWith("o1-pennenbak")) return "o1-pennenbak";
  return `${g.template}-std`;
}
const zonderGetal = (s) => s.replace(/\d+(,\d+)?/g, "#");
function stappen(id) {
  const x = JSON.parse(fs.readFileSync(path.join(MAP, "index", `${id}.json`), "utf8"));
  const uit = new Map();
  for (const b of x.lijst) {
    const m = JSON.parse(fs.readFileSync(path.join(MAP, "beeldmodel", id, `${b.id}.json`), "utf8")).beeld;
    const sig = [b.soort, zonderGetal(b.zin), m.delen.length, m.delen.filter((d) => d.rol === "actie").length, m.papier.length, m.pijlen.length, m.lijm.length, m.loep ? 1 : 0, m.camera].join("|");
    if (!uit.has(b.stapId)) uit.set(b.stapId, { nummer: b.stap, kop: b.kop, beelden: [], sig: [] });
    uit.get(b.stapId).beelden.push(b.id);
    uit.get(b.stapId).sig.push(sig);
  }
  return uit;
}
const lijst = [];
for (const g of volgorde) {
  const eigen = stappen(g.id);
  const alle = [...eigen.values()].flatMap((s) => s.beelden);
  if (GROEP1(g.id)) lijst.push({ ...g, groep: 1, png: alle, contact: true, aantal: alle.length });
  else if (GROEP3(g.id)) lijst.push({ ...g, groep: 3, png: [], contact: true, aantal: alle.length, basis: basisVan(g) });
  else {
    const basis = stappen(basisVan(g));
    const png = [];
    const anders = [];
    for (const [id, s] of eigen) {
      const b = basis.get(id);
      if (!b || b.sig.join("\n") !== s.sig.join("\n")) {
        png.push(...s.beelden);
        anders.push(`${s.nummer}. ${s.kop}`);
      }
    }
    lijst.push({ ...g, groep: 2, png, contact: true, aantal: alle.length, basis: basisVan(g), anders });
  }
}
fs.writeFileSync(path.join(MAP, "kijklijst.json"), JSON.stringify(lijst, null, 1) + "\n");
const som = (gr) => lijst.filter((x) => x.groep === gr).reduce((s, x) => s + x.png.length, 0);
const md = [
  "# Analyse 0.8.1 – kijklijst voor de visuele controle",
  "",
  `Beelden in de matrix: ${lijst.reduce((s, x) => s + x.aantal, 0)}. Elk beeld staat op een contactblad (126 bladen); elk contactblad wordt bekeken.`,
  `PNG's op volle grootte: ${som(1) + som(2)} (groep 1: ${som(1)} in ${lijst.filter((x) => x.groep === 1).length} gevallen; groep 2: ${som(2)} in ${lijst.filter((x) => x.groep === 2).length} gevallen). Groep 3: ${lijst.filter((x) => x.groep === 3).length} gevallen op het contactblad.`,
  "",
  "- Groep 1: de standaardkaarten en de fixtures. Elk PNG.",
  "- Groep 2: een geval met een optie. De PNG's van de stappen die anders zijn dan in het standaardgeval; de rest op het contactblad.",
  "- Groep 3: klein, groot en de exports van de gebruiker. Het contactblad; bij twijfel het PNG.",
  "",
  "| geval | groep | beelden | PNG's | vergeleken met | stappen die anders zijn |",
  "| --- | ---: | ---: | ---: | --- | --- |",
  ...lijst.map((x) => `| \`${x.id}\` | ${x.groep} | ${x.aantal} | ${x.png.length} | ${x.basis ? `\`${x.basis}\`` : "–"} | ${(x.anders ?? []).join(" · ")} |`),
  "",
];
fs.writeFileSync(path.join(MAP, "kijklijst.md"), md.join("\n"));
console.log(md[3]);
const perT = new Map();
for (const x of lijst) perT.set(x.template, (perT.get(x.template) ?? 0) + x.png.length);
console.log([...perT].map(([t, n]) => `${t}: ${n}`).join(", "));
