// Bouwplan 0.9, MT57 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G): verdeel de map van scripts/blind-090.cjs over
// N lezers. Elke lezer krijgt een deelmap `deel-k` met zijn beelden (om de beurt, in de gemengde volgorde; de namen
// blijven gelijk), zijn deel van de kolommen NODIG en de vellen, de legenda's en een leeg antwoordblad `uitleg.md`.
// In een deelmap staat niets dat de zin, de stap of het ontwerp van een beeld noemt.
// De legenda's: elke handleiding toont alleen de tekens die zij gebruikt. De lezer weet niet uit welke handleiding een
// beeld komt, dus hij krijgt de kleinste rij legenda's die samen elke regel van alle legenda's bevat (gretig gekozen).
// De lijst (buiten de deelmappen) krijgt per bestand het veld `deel`.
// Gebruik: BEELDEN="<zoals bij blind-090.cjs>" [DELEN=3] node scripts/blind-096-delen.cjs <map met svg/<ontwerp>/> <doelmap> <lijst.json>
const fs = require("node:fs");
const path = require("node:path");
const [bron, doel, lijst] = process.argv.slice(2);
const DELEN = Number(process.env.DELEN ?? 3);
const ontwerpen = [...new Set((process.env.BEELDEN ?? "").split(";").filter(Boolean).map((d) => d.split(":")[0]))];
const steekproef = JSON.parse(fs.readFileSync(lijst, "utf8"));
const map = (k) => path.join(doel, `deel-${k}`);
for (let k = 1; k <= DELEN; k++) {
  fs.rmSync(map(k), { recursive: true, force: true });
  fs.mkdirSync(map(k), { recursive: true });
}
// 1. de beelden, de kolommen NODIG en de vellen: om de beurt
const teller = { beeld: 0, nodig: 0, vel: 0 };
const inhoud = Array.from({ length: DELEN }, () => []);
for (const s of steekproef) {
  const soort = s.bestand.split("-")[0];
  const k = (teller[soort]++ % DELEN) + 1;
  fs.renameSync(path.join(doel, s.bestand), path.join(map(k), s.bestand));
  s.deel = k;
  inhoud[k - 1].push(s.bestand);
}
// 2. de legenda's: legenda-i.png hoort bij ontwerp i (de volgorde van BEELDEN); de regels komen uit de SVG
const regels = ontwerpen.map((o) => {
  const titels = JSON.parse(fs.readFileSync(path.join(bron, o, "titels.json"), "utf8"));
  const i = titels.findIndex((t) => /lees je de tekeningen|How to read/.test(t));
  const svg = fs.readFileSync(path.join(bron, o, `${String(i + 1).padStart(2, "0")}.svg`), "utf8");
  // de regels van één alinea aan elkaar: de afbreking verschilt per handleiding
  return new Set([...svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).filter((t) => t && !/pagina \d+ (van|of) \d+/.test(t)));
});
const alle = new Set(regels.flatMap((r) => [...r]));
const gekozen = [];
while (alle.size) {
  let beste = -1, winst = 0;
  regels.forEach((r, i) => {
    const w = [...r].filter((t) => alle.has(t)).length;
    if (w > winst) [beste, winst] = [i, w];
  });
  gekozen.push(beste);
  for (const t of regels[beste]) alle.delete(t);
}
gekozen.forEach((i, n) => {
  for (let k = 1; k <= DELEN; k++) fs.copyFileSync(path.join(doel, `legenda-${i + 1}.png`), path.join(map(k), `legenda-${n + 1}.png`));
});
for (const f of fs.readdirSync(doel).filter((f) => /^legenda-\d+\.png$/.test(f))) fs.rmSync(path.join(doel, f));
// 3. het antwoordblad
for (let k = 1; k <= DELEN; k++) {
  const b = inhoud[k - 1];
  const rij = (f) => `### ${f}\n\n- Wat ik zou doen:\n- Tekens die ik lees:\n- Wat ik niet begrijp:\n`;
  fs.writeFileSync(
    path.join(map(k), "uitleg.md"),
    [
      `# Antwoordblad, deel ${k}`,
      "",
      "In deze map staan tekeningen uit bouwhandleidingen voor dozen van karton en papier. Bij elke tekening hoort in de handleiding één zin; die zin staat er hier niet bij.",
      "",
      `Lees eerst de legenda's (legenda-1.png tot en met legenda-${gekozen.length}.png). Gebruik alleen wat in deze map staat.`,
      "",
      "Schrijf bij elk bestand hieronder drie dingen op:",
      "",
      "1. **Wat ik zou doen**: de handeling, met welk deel en op welke plaats, in één of twee zinnen. Noem de codes en de maten die je leest.",
      "2. **Tekens die ik lees**: elke pijl, elk symbool, elke code, elke maat en elke lijn die je ziet, en wat zij volgens jou betekenen.",
      "3. **Wat ik niet begrijp**: alles wat onduidelijk of dubbelzinnig is, wat ontbreekt, of wat niet in een legenda staat. Schrijf \"niets\" als alles duidelijk is.",
      "",
      "Een bestand `beeld-…` is één tekening van één handeling. Een bestand `nodig-…` is de kolom met wat je voor een stap nodig hebt: schrijf op wat je klaarlegt en voor welk werk je denkt dat het is. Een bestand `vel-…` is een hele pagina met een vel: schrijf op wat je ermee doet.",
      "",
      "Raad niet: lees je iets niet uit de tekening, schrijf dat dan op bij 3.",
      "",
      ...b.filter((f) => f.startsWith("beeld-")).map(rij),
      ...b.filter((f) => !f.startsWith("beeld-")).map(rij),
    ].join("\n"),
  );
}
fs.writeFileSync(lijst, JSON.stringify(steekproef, null, 2));
console.log(inhoud.map((b, i) => `deel-${i + 1}: ${b.length} bestanden`).join("; "), `; ${gekozen.length} legenda's per deel (van ${ontwerpen.map((_, i) => i).filter((i) => gekozen.includes(i)).map((i) => ontwerpen[i]).join(", ")})`);
