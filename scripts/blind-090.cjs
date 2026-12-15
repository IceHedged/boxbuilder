// Bouwplan 0.9, MT57 (blinde lezer per ronde): knip een lijst van beelden uit de SVG-pagina's, zonder de zin eronder,
// in een vaste gemengde volgorde. De lezer krijgt alleen de doelmap: de beelden, de pagina's "Zo lees je de
// tekeningen" van de handleidingen waar ze uit komen, en (optioneel) hele pagina's van vellen en de kolom NODIG.
// De echte zinnen staan apart (de lijst, buiten de map van de lezer). Zoals scripts/blind-085.cjs, met een lijst.
// Gebruik: BEELDEN="magneetPen:7a,7b;venster:11b" [BLADEN="magneetPen:21,24"] [NODIG="magneetPen:12"] [ZAAD=90]
//          node scripts/blind-090.cjs <map met svg/<ontwerp>/> <doelmap> <lijst.json>
const fs = require("node:fs");
const path = require("node:path");
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require("@playwright/test"));
}
const lijstVan = (tekst) =>
  (tekst ?? "")
    .split(";")
    .filter(Boolean)
    .map((deel) => {
      const [ontwerp, rest] = deel.split(":");
      return [ontwerp, rest.split(",")];
    });
// (mulberry32: dezelfde volgorde bij hetzelfde zaad)
function mengen(lijst, zaad) {
  let a = zaad >>> 0;
  const kans = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const uit = [...lijst];
  for (let i = uit.length - 1; i > 0; i--) {
    const j = Math.floor(kans() * (i + 1));
    [uit[i], uit[j]] = [uit[j], uit[i]];
  }
  return uit;
}
(async () => {
  const [bron, doel, lijst] = process.argv.slice(2);
  fs.rmSync(doel, { recursive: true, force: true });
  fs.mkdirSync(doel, { recursive: true });
  const browser = await chromium.launch({}).catch(() => chromium.launch({ channel: "msedge" })).catch(() => chromium.launch({ channel: "chrome" }));
  const PX = 8; // px per mm
  const page = await browser.newPage({ viewport: { width: 1188, height: 840 }, deviceScaleFactor: 2 });
  const toon = async (svg) => page.setContent(`<html><body style="margin:0;background:#fff">${svg.replace(/width="297mm" height="210mm"/, 'width="1188" height="840"')}</body></html>`);
  const knip = (k) => ({ x: (k[0] * PX) / 2, y: (k[1] * PX) / 2, width: (k[2] * PX) / 2, height: (k[3] * PX) / 2 });
  const beelden = lijstVan(process.env.BEELDEN);
  // 1. de beelden: eerst verzamelen, dan mengen, dan uitsnijden onder een naam die het ontwerp en de stap niet verraadt
  const gevonden = [];
  for (const [ontwerp, ids] of beelden) {
    const zinnen = new Map(JSON.parse(fs.readFileSync(path.join(bron, ontwerp, "zinnen.json"), "utf8")).map((z) => [z.beeld, z]));
    const nodig = new Set(ids);
    for (const f of fs.readdirSync(path.join(bron, ontwerp)).filter((x) => x.endsWith(".svg")).sort()) {
      const s = fs.readFileSync(path.join(bron, ontwerp, f), "utf8");
      const kaders = [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="none" stroke="#c9c6bf"/g)].map((m) => m.slice(1, 5).map(Number));
      const letters = [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-family="[^"]*" font-size="4" font-weight="bold" fill="#111">(\w+)<\/text>/g)];
      for (const m of letters.filter((m) => nodig.has(m[3]))) {
        const [x, y] = [Number(m[1]), Number(m[2])];
        const k = kaders.find((k) => k[0] <= x && x <= k[0] + k[2] && k[1] <= y && y <= k[1] + k[3]);
        if (!k) continue;
        nodig.delete(m[3]);
        gevonden.push({ ontwerp, pagina: f, kader: k, ...zinnen.get(m[3]) });
      }
    }
    if (nodig.size) throw new Error(`${ontwerp}: niet gevonden: ${[...nodig].join(", ")}`);
  }
  const steekproef = [];
  let n = 0;
  for (const g of mengen(gevonden, Number(process.env.ZAAD ?? 90))) {
    n += 1;
    const naam = `beeld-${String(n).padStart(3, "0")}.png`;
    await toon(fs.readFileSync(path.join(bron, g.ontwerp, g.pagina), "utf8"));
    await page.screenshot({ path: path.join(doel, naam), clip: knip(g.kader) });
    const { kader: _kader, ...rest } = g;
    steekproef.push({ bestand: naam, ...rest });
  }
  // 2. de legenda's van de handleidingen waar de beelden uit komen
  let l = 0;
  for (const ontwerp of [...new Set(beelden.map(([o]) => o))]) {
    const titels = JSON.parse(fs.readFileSync(path.join(bron, ontwerp, "titels.json"), "utf8"));
    for (const [i, t] of titels.entries()) {
      if (!/lees je de tekeningen|How to read/.test(t)) continue;
      l += 1;
      await toon(fs.readFileSync(path.join(bron, ontwerp, `${String(i + 1).padStart(2, "0")}.svg`), "utf8"));
      await page.screenshot({ path: path.join(doel, `legenda-${l}.png`) });
    }
  }
  // 3. hele pagina's (de vellen, HT6) en de kolom NODIG van een stappagina (HT7)
  n = 0;
  for (const [ontwerp, nrs] of lijstVan(process.env.BLADEN)) {
    for (const nr of nrs) {
      n += 1;
      const naam = `vel-${n}.png`;
      await toon(fs.readFileSync(path.join(bron, ontwerp, `${nr.padStart(2, "0")}.svg`), "utf8"));
      await page.screenshot({ path: path.join(doel, naam) });
      steekproef.push({ bestand: naam, ontwerp, pagina: `${nr.padStart(2, "0")}.svg`, soort: "vel" });
    }
  }
  n = 0;
  for (const [ontwerp, nrs] of lijstVan(process.env.NODIG)) {
    for (const nr of nrs) {
      n += 1;
      const naam = `nodig-${n}.png`;
      const s = fs.readFileSync(path.join(bron, ontwerp, `${nr.padStart(2, "0")}.svg`), "utf8");
      const m = s.match(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="#f7f6f3" stroke="none"/);
      if (!m) throw new Error(`${ontwerp} ${nr}: geen kolom NODIG`);
      await toon(s);
      await page.screenshot({ path: path.join(doel, naam), clip: knip(m.slice(1, 5).map(Number)) });
      steekproef.push({ bestand: naam, ontwerp, pagina: `${nr.padStart(2, "0")}.svg`, soort: "nodig" });
    }
  }
  await browser.close();
  fs.writeFileSync(lijst, JSON.stringify(steekproef, null, 2));
  console.log(steekproef.length, "bestanden;", l, "legenda's");
})();
