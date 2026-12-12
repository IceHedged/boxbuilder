// Bouwplan 0.8.8, 5.3: leest een profiel van `node --cpu-prof` (MEET_PROFIEL=<map> npm run meet) en toont de plaatsen
// waar de meeste tijd zit: per functie de eigen tijd en de tijd met alles wat zij aanroept, en de eigen tijd per bestand.
// Gebruik: node scripts/profiel-top.mjs <bestand.cpuprofile> [aantal]
// Een functie zonder naam heet naar haar bestand en regel.
import { readFileSync } from "node:fs";
import { SourceMap } from "node:module";
import { fileURLToPath } from "node:url";

const [, , bestand, aantalTekst] = process.argv;
if (!bestand) {
  console.error("gebruik: node scripts/profiel-top.mjs <bestand.cpuprofile> [aantal]");
  process.exit(1);
}
const aantal = Number(aantalTekst ?? 10);
const profiel = JSON.parse(readFileSync(bestand, "utf8"));
const knopen = new Map(profiel.nodes.map((n) => [n.id, n]));
const eigen = new Map();
const dt = profiel.timeDeltas;
for (let i = 0; i < profiel.samples.length; i++) eigen.set(profiel.samples[i], (eigen.get(profiel.samples[i]) ?? 0) + (dt[i] ?? 0));
const totaalUs = [...eigen.values()].reduce((a, b) => a + b, 0);

// de plaats in de bundel → het bronbestand en de regel (scripts/meet.mjs schrijft de kaart van de bron naast de bundel)
const kaarten = new Map();
function bron(frame) {
  const { url, lineNumber, columnNumber } = frame;
  if (!url.startsWith("file://")) return { bestand: url || "(node)", regel: 0 };
  if (!kaarten.has(url)) {
    let kaart = null;
    try {
      kaart = new SourceMap(JSON.parse(readFileSync(fileURLToPath(url) + ".map", "utf8")));
    } catch {
      // geen kaart: de naam van het bestand zelf
    }
    kaarten.set(url, kaart);
  }
  const p = kaarten.get(url)?.findEntry(lineNumber, columnNumber);
  if (!p?.originalSource) return { bestand: url.replace(/^.*\//, ""), regel: lineNumber + 1 };
  return { bestand: p.originalSource.replace(/^.*\/(src|scripts|tests|node_modules)\//, "$1/"), regel: p.originalLine + 1 };
}

// de tijd met alles wat een functie aanroept: elke functie telt één keer per pad (geen dubbele telling bij recursie)
const ouder = new Map();
for (const n of profiel.nodes) for (const k of n.children ?? []) ouder.set(k, n.id);
const plaatsen = new Map();
const plaats = (n) => plaatsen.get(n.id) ?? plaatsen.set(n.id, bron(n.callFrame)).get(n.id);
const sleutel = (n) => (n.callFrame.functionName ? `${n.callFrame.functionName} · ${plaats(n).bestand}` : `(regel ${plaats(n).regel}) · ${plaats(n).bestand}`);
const perFunctie = new Map();
const perBestand = new Map();
for (const [id, us] of eigen) {
  const n = knopen.get(id);
  const f = perFunctie.get(sleutel(n)) ?? { eigen: 0, samen: 0 };
  f.eigen += us;
  perFunctie.set(sleutel(n), f);
  const b = plaats(n).bestand;
  perBestand.set(b, (perBestand.get(b) ?? 0) + us);
  const gezien = new Set();
  for (let p = id; p !== undefined; p = ouder.get(p)) {
    const s = sleutel(knopen.get(p));
    if (gezien.has(s)) continue;
    gezien.add(s);
    const g = perFunctie.get(s) ?? { eigen: 0, samen: 0 };
    g.samen += us;
    perFunctie.set(s, g);
  }
}
const pct = (us) => `${((100 * us) / totaalUs).toFixed(1)} %`;
const ms = (us) => `${Math.round(us / 1000)}`;
const rij = (c) => `| ${c.join(" | ")} |`;
const stil = (s) => !/^\((root|program|idle)\)/.test(s);
console.log(`Profiel ${bestand.replace(/^.*[\\/]/, "")}: ${ms(totaalUs)} ms\n`);
console.log(`De ${aantal} functies met de meeste eigen tijd\n`);
console.log(rij(["Functie · bestand", "eigen (ms)", "eigen", "met aanroepen"]));
console.log(rij(["---", "---", "---", "---"]));
for (const [s, f] of [...perFunctie].filter(([s]) => stil(s)).sort((a, b) => b[1].eigen - a[1].eigen).slice(0, aantal)) console.log(rij([s, ms(f.eigen), pct(f.eigen), pct(f.samen)]));
console.log(`\nDe ${aantal} functies met de meeste tijd met aanroepen (zonder de meting zelf)\n`);
console.log(rij(["Functie · bestand", "met aanroepen (ms)", "met aanroepen", "eigen"]));
console.log(rij(["---", "---", "---", "---"]));
for (const [s, f] of [...perFunctie].filter(([s]) => stil(s) && !/meet-proef|· (node|\(node\))|^(evaluate|run) /.test(s)).sort((a, b) => b[1].samen - a[1].samen).slice(0, aantal)) console.log(rij([s, ms(f.samen), pct(f.samen), pct(f.eigen)]));
console.log(`\nEigen tijd per bestand\n`);
console.log(rij(["Bestand", "eigen (ms)", "eigen"]));
console.log(rij(["---", "---", "---"]));
for (const [b, us] of [...perBestand].sort((a, b) => b[1] - a[1]).slice(0, aantal + 5)) console.log(rij([b, ms(us), pct(us)]));
