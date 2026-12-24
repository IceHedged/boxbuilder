// Plan 0.8 (W10, STOP 1): SVG-pagina's (A4 liggend) naar PNG met de Chromium van Playwright.
// Gebruik: node scripts/svg-naar-png.cjs <map met .svg> [doelmap]
const fs = require("node:fs");
const path = require("node:path");
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require("@playwright/test"));
}
(async () => {
  const map = process.argv[2];
  const doel = process.argv[3] ?? path.join(map, "..", "png");
  fs.mkdirSync(doel, { recursive: true });
  const opties = fs.existsSync("/opt/pw-browsers/chromium") ? {} : {};
  // (0.8.5: zonder de Chromium van Playwright: de browser van het systeem, Edge of Chrome)
  const browser = await chromium
    .launch(opties)
    .catch(() => chromium.launch({ channel: "msedge" }))
    .catch(() => chromium.launch({ channel: "chrome" }))
    .catch(() => chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }));
  const page = await browser.newPage({ viewport: { width: 1188, height: 840 }, deviceScaleFactor: Number(process.env.SCHAAL ?? 2) });
  for (const f of fs.readdirSync(map).filter((x) => x.endsWith(".svg")).sort()) {
    const svg = fs.readFileSync(path.join(map, f), "utf8").replace(/width="297mm" height="210mm"/, 'width="1188" height="840"');
    // (0.9.6: een tekening in pixels die hoger is dan de pagina, krijgt haar eigen maat: anders valt de onderkant weg)
    const maat = /<svg[^>]* width="(\d+)" height="(\d+)"/.exec(svg);
    const eigen = !!maat && Number(maat[2]) > 840;
    await page.setViewportSize(eigen ? { width: Number(maat[1]), height: Number(maat[2]) } : { width: 1188, height: 840 });
    await page.setContent(`<html><body style="margin:0;background:#fff">${svg}</body></html>`);
    await page.screenshot({ path: path.join(doel, f.replace(/\.svg$/, ".png")) });
  }
  await browser.close();
})();
