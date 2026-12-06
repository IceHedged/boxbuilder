// Bouwplan 0.8.5, MH6: contactbladen van de pagina's van een PDF (4 per blad, 2 × 2) voor de eigen controle vóór
// STOP 2. Gebruik: node scripts/contact-085.cjs <map met png's> <doelmap> <naam>
const fs = require("node:fs");
const path = require("node:path");
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require("@playwright/test"));
}
(async () => {
  const [map, doel, naam] = process.argv.slice(2);
  fs.mkdirSync(doel, { recursive: true });
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" })).catch(() => chromium.launch({ channel: "chrome" }));
  const page = await browser.newPage({ viewport: { width: 2376, height: 1680 } });
  const lijst = fs.readdirSync(map).filter((x) => x.endsWith(".png")).sort();
  for (let i = 0; i < lijst.length; i += 4) {
    const tegels = lijst.slice(i, i + 4).map((f) => `<div style="position:relative;width:1188px;height:840px;float:left"><img src="data:image/png;base64,${fs.readFileSync(path.join(map, f)).toString("base64")}" width="1188" height="840"><b style="position:absolute;right:8px;bottom:6px;font:bold 22px sans-serif;background:#ff0;padding:2px 6px">${f.replace(".png", "")}</b></div>`);
    await page.setContent(`<html><body style="margin:0;background:#888">${tegels.join("")}</body></html>`);
    await page.screenshot({ path: path.join(doel, `${naam}-${String(i / 4 + 1).padStart(2, "0")}.png`) });
  }
  await browser.close();
})();
