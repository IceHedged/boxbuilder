// Opent de mockup en schrijft ../referentie.json: de maten die de mockup geeft. De tests in tests/kaft/ vergelijken daarmee.
//   npx playwright install chromium && node docs/ui-mockup-kaft/bron/referentie.mjs [map voor beelden]
// CHROMIUM=<pad> gebruikt een browser die er al is.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const MAP = resolve(dirname(fileURLToPath(import.meta.url)), ".."), beelden = process.argv[2];
const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const g = await (await b.newContext({ reducedMotion: "reduce", viewport: { width: 1500, height: 950 } })).newPage();
g.setDefaultTimeout(60000);
g.on("pageerror", (e) => { console.error("FOUT", e.message); process.exitCode = 1; });
await g.goto(pathToFileURL(join(MAP, "index.html")).href);
await g.waitForFunction("window.KAFT");

const formaten = await g.evaluate(() => {
  // de lijst wordt na elke klik opnieuw gemaakt: zoek de knop elke keer op
  const uit = {}, lijst = [...document.querySelectorAll("[data-patroon]")].map((k) => [k.dataset.patroon, k.dataset.maat]);
  for (const [p, m] of lijst) { document.querySelector(`[data-patroon="${p}"][data-maat="${m}"]`).click(); uit[`${p}/${m}`] = KAFT.S.W; } return uit;
});
const SCH = { "enkel-vast": ["enkel", "geen"], "notebook-vast": ["notebook", "geen"], "vast-notebook": ["geen", "notebook"], "enkel-enkel": ["enkel", "enkel"] };
const ontwerpen = [];
for (const [patroon, maat] of Object.keys(formaten).map((s) => s.split("/")))
  for (const [naam, [voor, achter]] of Object.entries(SCH))
    for (const T of [5, 12, 20])
      ontwerpen.push(await g.evaluate(({ patroon, maat, naam, voor, achter, T }) => {
        [...document.querySelectorAll("[data-patroon]")].find((k) => k.dataset.patroon === patroon && k.dataset.maat === maat).click();
        const r = (v) => Math.round(v * 1e4) / 1e4;
        KAFT.zet({ blik: "boek", T, c: 2, relief: [], strook: true, hoek: true, kado: true, sch: { voor: { soort: voor, k: 7, strip: 0 }, achter: { soort: achter, k: 7, strip: 0 } } });
        const m = KAFT.m, st = STUKKEN.maak(KAFT.S, m, []);
        return { patroon, rug: m.H, omslag: naam, T, W: m.W, c: 2, draad: r(m.d), h: r(m.h), strook: m.strook, linnen: m.linnen, hoek: m.hoek, fout: m.fout,
          keten: Object.fromEntries(Object.entries(m.keten).map(([q, l]) => [q, l.map((d) => [d.naam, r(d.a), r(d.b)])])),
          borden: st.borden.map((b) => [b.code, b.naam, b.dikte, r(b.b), r(b.h)]), delen: st.delen.map((d) => [d.code, d.naam, r(d.b), r(d.h)]) };
      }, { patroon, maat, naam, voor, achter, T }));
const dozen = [];
for (const soort of ["clamshell", "chitsuA", "chitsuB", "chitsuC"]) for (const voor of ["enkel", "notebook"]) {
  await g.evaluate(({ soort, voor }) => { document.querySelector('[data-patroon="tornado-210"]').click(); KAFT.zet({ blik: "samen", doosAan: true, T: 12, relief: [], doos: { ...KAFT.S.doos, soort, t: 2 }, sch: { voor: { soort: voor, k: 7, strip: 0 }, achter: { soort: "geen", k: 7, strip: 0 } } }); }, { soort, voor });
  await g.waitForFunction((s) => KAFT.DM && KAFT.S.doos.soort === s, soort); await g.waitForTimeout(500);
  dozen.push(await g.evaluate(({ soort, voor }) => ({ patroon: "tornado-210", rug: 210, W: 148, T: 12, c: 2, omslag: `${voor}-vast`, soort, t: 2, boekBuiten: { hoogte: KAFT.DM.maat.hoogte, breedte: KAFT.DM.maat.breedte, dikte: KAFT.DM.maat.dikte }, doosBuiten: KAFT.DM.D.buiten, karton: KAFT.DM.D.karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal]), meldingen: KAFT.DM.D.meldingen.map((q) => q.code) }), { soort, voor }));
}
const json = (l) => "[\n" + l.map((x) => JSON.stringify(x)).join(",\n") + "\n]";
writeFileSync(join(MAP, "referentie.json"), `{"formaten": ${JSON.stringify(formaten)},\n"ontwerpen": ${json(ontwerpen)},\n"dozen": ${json(dozen)}}\n`);
console.log(formaten, ontwerpen.length, "ontwerpen", dozen.length, "dozen");

if (beelden) {
  const foto = async (naam, doe, wacht = 900) => { if (doe) await g.evaluate(doe); await g.waitForTimeout(wacht); await g.screenshot({ path: join(beelden, `${naam}.jpg`), type: "jpeg", quality: 82 }); };
  const kant = (voor) => ({ voor: { soort: voor, k: 7, strip: 0 }, achter: { soort: "geen", k: 7, strip: 0 } });
  await g.evaluate((sch) => KAFT.zet({ sch, strook: false, hoek: false, kado: false }), kant("enkel"));
  await foto("1-boek-enkel", () => KAFT.zet({ blik: "boek", T: 12, maten: true }, 0));
  await g.evaluate((sch) => KAFT.zet({ sch, maten: false, strook: true, hoek: true }, 0.35), kant("notebook"));
  await foto("2-notebook-half-open");
  await foto("3-relief", () => { KAFT.zet({ sch: { voor: { soort: "enkel", k: 7, strip: 0 }, achter: { soort: "geen", k: 7, strip: 0 } } }, 0); KAFT.kiesVorm(0, "voor", true); KAFT.voegToe({ vorm: "svg", ...RELIEFVORMEN[0] }); KAFT.zetVorm({ l: 60 }); });
  await foto("4-boek-in-doos", () => { KAFT.S.doos.soort = "clamshell"; KAFT.DOE["blik-samen"] ? KAFT.DOE["blik-samen"]() : KAFT.zet({ blik: "samen" }); }, 1800);
  await foto("5-doos-chitsu", () => KAFT.zet({ blik: "doos", doos: { ...KAFT.S.doos, soort: "chitsuC" } }), 1800);
  await foto("6-keuzemenu", () => KAFT.DOE.ontwerpkd(), 1500);
  await g.keyboard.press("Escape");
  await foto("7-export", () => { KAFT.zet({ blik: "boek" }); KAFT.uitvoer(); }, 3500);
  await g.keyboard.press("Escape");
  await foto("8-donker", () => KAFT.zet({ thema: "donker" }));
}
await b.close();
