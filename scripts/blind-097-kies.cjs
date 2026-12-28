// Plan 0.9.7, ronde 0.9.6 "omzetten en herzien", stap G (MT57): kies de beelden voor de blinde lezers uit alle oude kaarten.
// Elke zin die na het weglaten van codes en getallen verschilt, komt één keer voor; daarna krijgt elke kaart er beelden
// bij tot het minimum (verspreid over haar handleiding). Schrijft de drie lijsten voor scripts/blind-090.cjs.
// Gebruik: [MIN=15] node scripts/blind-097-kies.cjs <map met svg/<ontwerp>/> <uitvoer.sh>
const fs = require("node:fs");
const path = require("node:path");
const [bron, uit] = process.argv.slice(2);
const MIN = Number(process.env.MIN ?? 15);
const kaarten = fs.readdirSync(bron).filter((d) => d.startsWith("oud-")).sort();
const kaal = (z) => z.replace(/\b[A-Z]{1,4}\d*[a-zA-Z]{0,2}\b(?![a-z])/g, "#").replace(/[\d,.]+/g, "9");
const gezien = new Set();
const beelden = [], nodig = [], bladen = [];
let telling = 0, alles = 0;
for (const k of kaarten) {
  const z = JSON.parse(fs.readFileSync(path.join(bron, k, "zinnen.json"), "utf8"));
  const keuze = new Set();
  z.forEach((b, i) => {
    const s = `${b.soort}|${kaal(b.zin)}`;
    if (!gezien.has(s)) keuze.add(i);
    gezien.add(s);
  });
  const rest = z.map((_, i) => i).filter((i) => !keuze.has(i));
  const tekort = Math.min(rest.length, Math.max(0, MIN - keuze.size));
  for (let n = 0; n < tekort; n++) keuze.add(rest[Math.floor(((n + 0.5) * rest.length) / tekort)]);
  const ids = [...keuze].sort((a, b) => a - b).map((i) => z[i].beeld);
  beelden.push(`${k}:${ids.join(",")}`);
  telling += ids.length;
  alles += z.length;
  // twee kolommen NODIG en één vel per kaart, op een vaste plaats in de handleiding
  const paginas = fs.readdirSync(path.join(bron, k)).filter((f) => f.endsWith(".svg")).sort();
  const lees = (f) => fs.readFileSync(path.join(bron, k, f), "utf8");
  const stap = paginas.filter((f) => /fill="#f7f6f3" stroke="none"/.test(lees(f)) && />(NODIG|Nodig)</.test(lees(f)));
  if (stap.length) nodig.push(`${k}:${[...new Set([stap[Math.floor(stap.length / 4)], stap[Math.floor((3 * stap.length) / 4)]])].map((f) => parseInt(f)).join(",")}`);
  const titels = JSON.parse(fs.readFileSync(path.join(bron, k, "titels.json"), "utf8"));
  const vellen = titels.map((t, i) => [t, i + 1]).filter(([t]) => /^(Papier|Vel|Grijsbord|Linnen|P\d)|snijvel|aftekentekening/i.test(t));
  if (vellen.length) bladen.push(`${k}:${vellen[kaarten.indexOf(k) % vellen.length][1]}`);
}
fs.writeFileSync(uit, `export BEELDEN="${beelden.join(";")}"\nexport NODIG="${nodig.join(";")}"\nexport BLADEN="${bladen.join(";")}"\n`);
console.log(`${telling} van ${alles} beelden, ${gezien.size} verschillende zinnen, ${nodig.length} × NODIG, ${bladen.length} × vel`);
