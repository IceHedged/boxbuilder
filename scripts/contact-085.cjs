// Bouwplan 0.8.5, MH6: contactbladen van de pagina's van een PDF (4 per blad, 2 × 2) voor de eigen controle vóór
// STOP 2. Gebruik: node scripts/contact-085.cjs <map met png's> <doelmap> <naam>
// Bouwplan 0.8.8, HS13 (K-8): het paginanummer staat in een eigen strook onder de pagina, niet over de pagina (daar
// viel het over "Schaal 1:…" rechtsonder).
const fs = require("node:fs");
const path = require("node:path");
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require("@playwright/test"));
}
const STROOK = 34;
(async () => {
  const [map, doel, naam] = process.argv.slice(2);
  fs.mkdirSync(doel, { recursive: true });
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" })).catch(() => chromium.launch({ channel: "chrome" }));
  const page = await browser.newPage({ viewport: { width: 2376, height: 2 * (840 + STROOK) } });
  const lijst = fs.readdirSync(map).filter((x) => x.endsWith(".png")).sort((a, b) => a.localeCompare(b, "nl", { numeric: true })); // (0.9.7: 100 na 99, niet na 10)
  for (let i = 0; i < lijst.length; i += 4) {
    const tegels = lijst.slice(i, i + 4).map((f) => `<div style="position:relative;width:1188px;height:${840 + STROOK}px;float:left"><img style="display:block" src="data:image/png;base64,${fs.readFileSync(path.join(map, f)).toString("base64")}" width="1188" height="840"><b style="position:absolute;right:8px;bottom:3px;font:bold 22px sans-serif;background:#ff0;padding:1px 6px">${f.replace(".png", "")}</b></div>`);
    await page.setContent(`<html><body style="margin:0;background:#888">${tegels.join("")}</body></html>`);
    await page.screenshot({ path: path.join(doel, `${naam}-${String(i / 4 + 1).padStart(2, "0")}.png`) });
  }
  await browser.close();
})();
