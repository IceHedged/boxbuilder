// Analyse 0.8.1, stap 2: vergelijk een PDF uit de app met de PDF van scripts/analyse-renders.ts.
// Vergelijkt: aantal pagina's, de woorden per pagina (pdftotext, als verzameling met aantallen; zonder de naam van het ontwerp in titel en voet) en het
// aantal getekende paden en afbeeldingen per pagina (pdftocairo -svg). Geen byte-vergelijking (CLAUDE.md, W3).
// Gebruik: node scripts/analyse-vergelijk.cjs <app.pdf> <id>     (id = geval van de matrix)
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const [appPdf, id] = process.argv.slice(2);
const eigen = `docs/0.8.1/analyse/pdf/${id}.pdf`;
const paginas = (pdf) => Number(/Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [pdf], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }))[1]);
const titel = (pdf) => (/Title:\s+(.*)/.exec(execFileSync("pdfinfo", [pdf], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })) ?? [])[1]?.trim() ?? "";
const tekst = (pdf, n) => execFileSync("pdftotext", ["-f", String(n), "-l", String(n), "-enc", "UTF-8", pdf, "-"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
function vormen(pdf, n) {
  const uit = path.join(os.tmpdir(), `analyse-${process.pid}-${n}.svg`);
  execFileSync("pdftocairo", ["-svg", "-f", String(n), "-l", String(n), pdf, uit], { stdio: "ignore" });
  const svg = fs.readFileSync(uit, "utf8");
  fs.rmSync(uit);
  // de tekens van de tekst staan in <defs> (glyphs); de tekening erna
  const lijf = svg.slice(svg.indexOf("</defs>") + 1);
  return { paden: (lijf.match(/<path /g) ?? []).length, beelden: (lijf.match(/<image /g) ?? []).length };
}
// De naam van het ontwerp staat in de titel en de voet; de app noemt het ontwerp naar de kaart, de matrix naar het id.
// De leesvolgorde van pdftotext hangt af van de breedte van de tekst (in node is getBBox een schatting): vergelijk de
// woorden als verzameling met aantallen, niet de volgorde.
const schoon = (t, naam) => t.split(naamA).join("§").split(naamE).join("§").split(/\s+/).filter((w) => w).sort().join(" ");

const nA = paginas(appPdf);
const nE = paginas(eigen);
const naamA = titel(appPdf);
const naamE = titel(eigen);
const regels = [`# Vergelijking app ↔ script: \`${id}\``, "", `- App: \`${appPdf}\` (${nA} pagina's, naam "${naamA}")`, `- Script: \`${eigen}\` (${nE} pagina's, naam "${naamE}")`, ""];
let verschil = nA === nE ? 0 : 1;
const gevlochten = [];
regels.push("| pagina | tekst gelijk | paden app | paden script | afbeeldingen app | afbeeldingen script |", "| ---: | --- | ---: | ---: | ---: | ---: |");
for (let n = 1; n <= Math.min(nA, nE); n++) {
  const tA = schoon(tekst(appPdf, n), naamA);
  const tE = schoon(tekst(eigen, n), naamE);
  const vA = vormen(appPdf, n);
  const vE = vormen(eigen, n);
  // Labels die over elkaar staan (rolnaam over code) geeft pdftotext als door elkaar gevlochten letters, in node anders
  // dan in de app (de breedte van gecentreerde tekst is in node een schatting). Daarom ook: dezelfde tekens per pagina.
  const tekens = (t) => [...t.replace(/ /g, "")].sort().join("");
  const gelijk = tA === tE || tekens(tA) === tekens(tE);
  if (tA !== tE && gelijk) gevlochten.push(n);
  if (!gelijk || vA.paden !== vE.paden || vA.beelden !== vE.beelden) verschil++;
  regels.push(`| ${n} | ${gelijk ? "ja" : "NEE"} | ${vA.paden} | ${vE.paden} | ${vA.beelden} | ${vE.beelden} |`);
  if (!gelijk) {
    const a = tA.split(" ");
    const e = tE.split(" ");
    const tel = (l) => l.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map());
    const [ma, me] = [tel(a), tel(e)];
    const alleenA = [...ma].filter(([w, k]) => k > (me.get(w) ?? 0)).map(([w]) => w);
    const alleenE = [...me].filter(([w, k]) => k > (ma.get(w) ?? 0)).map(([w]) => w);
    regels.push(`|  | alleen app: ${alleenA.slice(0, 12).join(" ")} |  |  |  |  |`, `|  | alleen script: ${alleenE.slice(0, 12).join(" ")} |  |  |  |  |`);
  }
}
if (gevlochten.length) regels.push("", `Pagina met dezelfde tekens maar een andere woordgrens (labels over elkaar): ${gevlochten.join(", ")}.`);
regels.push("", verschil === 0 ? "**Uitkomst: gelijk** (aantal pagina's, tekst per pagina, aantal paden en afbeeldingen per pagina)." : `**Uitkomst: ${verschil} verschil(len).**`, "");
fs.mkdirSync("docs/0.8.1/analyse/vergelijking", { recursive: true });
fs.writeFileSync(`docs/0.8.1/analyse/vergelijking/${id}.md`, regels.join("\n"));
console.log(`${id}: ${nA} / ${nE} pagina's, ${verschil} verschil(len)`);
process.exitCode = verschil === 0 ? 0 : 1;
