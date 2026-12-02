// Analyse 0.8.1, stap 2: SVG → PNG met de Chromium van Playwright (staat al in devDependencies; geen nieuwe bibliotheek).
// Per geval (docs/0.8.1/analyse/index/<id>.json, gemaakt door scripts/analyse-renders.ts):
//   - elk beeld als PNG van 1600 px breed  → docs/0.8.1/analyse/png/<id>/<stap><letter>.png
//   - één contactblad met alle beelden      → docs/0.8.1/analyse/contact/<id>.png
// Gebruik: node scripts/analyse-png.cjs [id of begin van een id, ...]   (zonder argument: alle gevallen)
//   - STAP=1: per stap één blad met de beelden van die stap, 3 naast elkaar (800 px per beeld), voor de eerste blik
//     van de visuele controle → docs/0.8.1/analyse/stap/<id>/<stap>.png (alleen dit, geen PNG per beeld)
//   - BLIND=1: elk beeld zonder zin en zonder letter-context (alleen het kader) → docs/0.8.1/analyse/blind/<id>/<beeld>.png
// CONTACT=1: alleen de contactbladen. WERKERS=4: aantal pagina's tegelijk.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require("@playwright/test"));
}

const MAP = process.env.ANALYSE_MAP ?? "docs/0.8.1/analyse";
const BREED = 1600;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function pngVan(page, svgPad, pngPad) {
  const svg = fs.readFileSync(svgPad, "utf8");
  const vb = /viewBox="([\d.\- ]+)"/.exec(svg)[1].split(" ").map(Number);
  const hoog = Math.round((BREED * vb[3]) / vb[2]);
  const inhoud = svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${BREED}" height="${hoog}"`);
  await page.setViewportSize({ width: BREED, height: hoog });
  await page.setContent(`<html><body style="margin:0;background:#fff">${inhoud}</body></html>`);
  await page.screenshot({ path: pngPad, clip: { x: 0, y: 0, width: BREED, height: hoog } });
}

async function blindVan(page, svgPad, pngPad, kader) {
  // alleen het kader: de zin onder het beeld valt buiten de uitsnede
  const svg = fs.readFileSync(svgPad, "utf8");
  const vb = [kader.x - 1, kader.y - 1, kader.b + 2, kader.h + 2];
  const hoog = Math.round((BREED * vb[3]) / vb[2]);
  const inhoud = svg.replace(/width="[\d.]+mm" height="[\d.]+mm" viewBox="[\d. -]+"/, `width="${BREED}" height="${hoog}" viewBox="${vb.join(" ")}"`);
  await page.setViewportSize({ width: BREED, height: hoog });
  await page.setContent(`<html><body style="margin:0;background:#fff">${inhoud}</body></html>`);
  await page.screenshot({ path: pngPad, clip: { x: 0, y: 0, width: BREED, height: hoog } });
}

async function stapbladen(page, index) {
  const doel = path.resolve(MAP, "stap", index.id);
  fs.rmSync(doel, { recursive: true, force: true });
  fs.mkdirSync(doel, { recursive: true });
  const stappen = new Map();
  for (const b of index.lijst) {
    if (!stappen.has(b.stap)) stappen.set(b.stap, { kop: b.kop, onderdeel: b.onderdeel, lijst: [] });
    stappen.get(b.stap).lijst.push(b);
  }
  for (const [nr, s] of stappen) {
    const cellen = s.lijst.map((b) => `<figure><figcaption><b>${esc(b.id)}</b> · ${esc(b.soort)}${b.vanAchter ? " · van achter" : ""}</figcaption><img src="${pathToFileURL(path.resolve(MAP, "svg", index.id, `${b.id}.svg`)).href}"/></figure>`).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      body{margin:12px;font-family:Segoe UI,Arial,sans-serif;background:#fff;color:#111;width:2376px}
      h1{font-size:30px;margin:0 0 8px} small{font-weight:normal;color:#555}
      .rij{display:grid;grid-template-columns:repeat(${Math.min(3, s.lijst.length)},1fr);gap:10px}
      figure{margin:0;border:1px solid #ccc;padding:4px} figcaption{font-size:20px;margin-bottom:2px} img{width:100%;display:block}
    </style></head><body><h1>${esc(index.id)} · ${nr}. ${esc(s.kop)}${s.onderdeel ? ` <small>(${esc(s.onderdeel)})</small>` : ""}</h1><div class="rij">${cellen}</div></body></html>`;
    const tijdelijk = path.join(doel, `${nr}.html`);
    fs.writeFileSync(tijdelijk, html);
    await page.setViewportSize({ width: 2400, height: 1000 });
    await page.goto(pathToFileURL(tijdelijk).href, { waitUntil: "load" });
    await page.screenshot({ path: path.join(doel, `${String(nr).padStart(2, "0")}.png`), fullPage: true });
    fs.rmSync(tijdelijk);
  }
}

async function contactblad(page, index) {
  const stappen = new Map();
  for (const b of index.lijst) {
    if (!stappen.has(b.stap)) stappen.set(b.stap, { kop: b.kop, onderdeel: b.onderdeel, lijst: [] });
    stappen.get(b.stap).lijst.push(b);
  }
  const blokken = [...stappen].map(([nr, s]) => {
    const cellen = s.lijst
      .map((b) => {
        const src = pathToFileURL(path.resolve(MAP, "svg", index.id, `${b.id}.svg`)).href;
        return `<figure><figcaption><b>${esc(b.id)}</b> · ${esc(b.soort)}${b.vanAchter ? " · van achter" : ""}</figcaption><img src="${src}"/></figure>`;
      })
      .join("");
    return `<h2>${nr}. ${esc(s.kop)}${s.onderdeel ? ` <small>(${esc(s.onderdeel)})</small>` : ""}</h2><div class="rij">${cellen}</div>`;
  });
  const fout = index.exportFout ? `<p class="fout">De export van de app stopt: ${esc(index.exportFout.slice(0, 400))}</p>` : "";
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:16px;font-family:Segoe UI,Arial,sans-serif;background:#fff;color:#111;width:2368px}
    h1{font-size:30px;margin:0 0 4px} p{margin:0 0 8px;font-size:18px;color:#444} .fout{color:#b00020;font-weight:bold}
    h2{font-size:22px;margin:18px 0 6px;border-top:2px solid #222;padding-top:6px} small{font-weight:normal;color:#555}
    .rij{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
    figure{margin:0;border:1px solid #ccc;padding:4px} figcaption{font-size:16px;margin-bottom:2px}
    img{width:100%;display:block}
  </style></head><body>
  <h1>${esc(index.id)} – ${esc(index.kaart)}</h1>
  <p>${esc(index.opties)} · ${esc(index.maten)} · ${index.stappen} stappen · ${index.beelden} beelden · ${index.paginas} pagina's</p>${fout}
  ${blokken.join("\n")}</body></html>`;
  const tijdelijk = path.resolve(MAP, "contact", `${index.id}.html`);
  fs.writeFileSync(tijdelijk, html);
  await page.setViewportSize({ width: 2400, height: 1200 });
  await page.goto(pathToFileURL(tijdelijk).href, { waitUntil: "load" });
  await page.screenshot({ path: path.resolve(MAP, "contact", `${index.id}.png`), fullPage: true });
  fs.rmSync(tijdelijk);
}

(async () => {
  const kies = process.argv.slice(2);
  const ids = fs
    .readdirSync(path.join(MAP, "index"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""))
    .filter((id) => kies.length === 0 || kies.some((k) => id === k || id.startsWith(`${k}-`)));
  fs.mkdirSync(path.join(MAP, "contact"), { recursive: true });
  // De Chromium van Playwright; is die niet gedownload (npx playwright install chromium), dan de Edge van Windows.
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: "msedge" }));
  const werkers = Number(process.env.WERKERS ?? 4);
  const paginas = await Promise.all(Array.from({ length: werkers }, () => browser.newPage({ deviceScaleFactor: 1 })));
  const t0 = Date.now();
  let klaar = 0;
  for (const id of ids) {
    const index = JSON.parse(fs.readFileSync(path.join(MAP, "index", `${id}.json`), "utf8"));
    if (process.env.STAP) {
      await stapbladen(paginas[0], index);
      console.log(`${id}: stapbladen`);
      continue;
    }
    if (process.env.BLIND) {
      const doel = path.join(MAP, "blind", id);
      fs.mkdirSync(doel, { recursive: true });
      const kies = process.env.BLIND === "1" ? null : new Set(JSON.parse(fs.readFileSync(process.env.BLIND, "utf8"))[id] ?? []);
      for (const b of index.lijst) if (!kies || kies.has(b.id)) await blindVan(paginas[0], path.join(MAP, "svg", id, `${b.id}.svg`), path.join(doel, `${b.id}.png`), b.kader);
      console.log(`${id}: blind`);
      continue;
    }
    if (!process.env.CONTACT) {
      const doel = path.join(MAP, "png", id);
      fs.rmSync(doel, { recursive: true, force: true });
      fs.mkdirSync(doel, { recursive: true });
      const rij = [...index.lijst];
      await Promise.all(
        paginas.map(async (page) => {
          for (let b = rij.shift(); b; b = rij.shift()) await pngVan(page, path.join(MAP, "svg", id, `${b.id}.svg`), path.join(doel, `${b.id}.png`));
        }),
      );
    }
    await contactblad(paginas[0], index);
    klaar += index.lijst.length;
    console.log(`${id}: ${index.lijst.length} beelden (${klaar} in ${Math.round((Date.now() - t0) / 1000)} s)`);
  }
  await browser.close();
})();
