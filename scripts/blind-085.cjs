// Bouwplan 0.8.5, MH5 (blinde lezer, AG5): knip de beelden van de nieuwe en gewijzigde recepten uit de SVG-pagina's,
// zonder de zin eronder. De lezer krijgt alleen de map met PNG's en de pagina "Zo lees je de tekeningen".
// De zinnen staan apart (steekproef.json, buiten de map van de lezer).
// Gebruik: node scripts/blind-085.cjs <map met svg/<ontwerp>/> <doelmap> <steekproef.json>
const fs = require("node:fs");
const path = require("node:path");
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require("@playwright/test"));
}
// MH5: steunen bekleden en plaatsen, bak passen (ook de schuifbak), lussen, magneten, schotten in een bak plaatsen
// Bouwplan 0.8.6 (B4, W3): RECEPT en ONTWERPEN uit de omgeving voor een kleinere steekproef (de gewijzigde beelden)
const RECEPT = process.env.RECEPT ? new RegExp(process.env.RECEPT) : /^(steunen\..*\.buiten|samen\.steunenPlaatsen|samen\.bakPassen|.*\.lussen$|bak\.magneet|samen\.schottenPlaatsen)/;
const ONTWERPEN = process.env.ONTWERPEN ? process.env.ONTWERPEN.split(",") : ["naaidoos", "schrijfdoos", "bakInBak", "magneetdoos", "drie-niveaus", "rondom-en-schuifbak"];
(async () => {
  const [bron, doel, lijst] = process.argv.slice(2);
  fs.mkdirSync(doel, { recursive: true });
  const browser = await chromium.launch({}).catch(() => chromium.launch({ channel: "msedge" })).catch(() => chromium.launch({ channel: "chrome" }));
  const PX = 8; // px per mm
  const page = await browser.newPage({ viewport: { width: 1188, height: 840 }, deviceScaleFactor: 2 });
  const steekproef = [];
  let n = 0;
  for (const ontwerp of ONTWERPEN) {
    const zinnen = JSON.parse(fs.readFileSync(path.join(bron, ontwerp, "zinnen.json"), "utf8")).filter((z) => RECEPT.test(z.stap));
    const nodig = new Map(zinnen.map((z) => [z.beeld, z]));
    for (const f of fs.readdirSync(path.join(bron, ontwerp)).filter((x) => x.endsWith(".svg")).sort()) {
      const s = fs.readFileSync(path.join(bron, ontwerp, f), "utf8");
      const kaders = [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="none" stroke="#c9c6bf"/g)].map((m) => m.slice(1, 5).map(Number));
      const letters = [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-family="[^"]*" font-size="4" font-weight="bold" fill="#111">(\w+)<\/text>/g)];
      const treffers = letters.filter((m) => nodig.has(m[3]));
      if (!treffers.length) continue;
      await page.setContent(`<html><body style="margin:0;background:#fff">${s.replace(/width="297mm" height="210mm"/, 'width="1188" height="840"')}</body></html>`);
      for (const m of treffers) {
        const [x, y] = [Number(m[1]), Number(m[2])];
        const k = kaders.find((k) => k[0] <= x && x <= k[0] + k[2] && k[1] <= y && y <= k[1] + k[3]);
        if (!k) continue;
        n += 1;
        // de naam van het bestand verraadt het ontwerp en de stap niet
        const naam = `beeld-${String(n).padStart(3, "0")}.png`;
        await page.screenshot({ path: path.join(doel, naam), clip: { x: (k[0] * PX) / 2, y: (k[1] * PX) / 2, width: (k[2] * PX) / 2, height: (k[3] * PX) / 2 } });
        steekproef.push({ bestand: naam, ontwerp, pagina: f, ...nodig.get(m[3]) });
      }
    }
  }
  await browser.close();
  fs.writeFileSync(lijst, JSON.stringify(steekproef, null, 2));
  console.log(steekproef.length, "beelden");
})();
