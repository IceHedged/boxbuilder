// Plan 0.7.1, WT-10 (WB1): het vel van Bound naast het vel van de referentie-HTML (yotsume, 99 mm), op 300 dpi.
// Vergeleken wordt het SVG dat Bound ook in de PDF zet (K3), in dezelfde browser als de HTML; de PDF zelf staat in WT-11.
// (pdftoppm staat niet op de CI-runner, een browser wel.) Eerst zonder tekstvakken, dan met.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { wikkel99 } from "../../src/gedeeld/wikkel/formaten/wikkel-99";
import { maakVelSvg } from "../../src/gedeeld/wikkel/svg";
import { expand, leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { tekenPatroon } from "../../src/stab/wikkel/bron-patroon";

test.use({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 300 / 96 });

const lettertype = (n: string) => readFileSync(`src/gedeeld/fonts/${n}`).toString("base64");

async function htmlVel(page: Page, rechts: boolean, metTekst: boolean): Promise<string> {
  await page.goto(pathToFileURL("docs/referentie/wikkel_workshop_105x99_6up_A4.html").href);
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(
    ([rechts, tekst]) => {
      const zet = (id: string, v: string | boolean) => {
        const e = document.getElementById(id) as HTMLInputElement;
        if (e.type === "checkbox") e.checked = v as boolean;
        else e.value = v as string;
        e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
      };
      zet("f-preset", "yotsume");
      zet("c-front", rechts as boolean);
      zet("f-binding", tekst ? "Vier gaten" : "");
      zet("f-jp", tekst ? "yotsume-toji" : "");
      zet("f-brand", tekst ? "Atelier Zadoks" : "");
    },
    [rechts, metTekst] as const,
  );
  return (await page.screenshot({ clip: { x: 0, y: 0, width: 794, height: 1123 } })).toString("base64");
}

async function boundVel(page: Page, rechts: boolean, metTekst: boolean): Promise<string> {
  const r = leesPatroon(readFileSync("tests/gedeeld/wikkel/data/yotsume-99.json", "utf8"));
  if (!r.ok) throw new Error("ongeldig testpatroon");
  const svg = maakVelSvg(wikkel99, {
    merk: metTekst ? "Atelier Zadoks" : "",
    binding: metTekst ? "Vier gaten" : "",
    jp: metTekst ? "yotsume-toji" : "",
    voorkantRechts: rechts,
    snijlijnen: true,
    afbeelding: tekenPatroon(expand(r.patroon as Patroon, 99), wikkel99, rechts),
  });
  const face = (n: string, stijl: string) => `@font-face{font-family:"Sorts Mill Goudy";font-style:${stijl};src:url(data:font/ttf;base64,${lettertype(n)}) format("truetype")}`;
  await page.setContent(`<style>${face("SortsMillGoudy-Regular.ttf", "normal")}${face("SortsMillGoudy-Italic.ttf", "italic")}html,body{margin:0;background:#fff}svg{display:block}</style>${svg}`);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([document.fonts.load('15px "Sorts Mill Goudy"'), document.fonts.load('italic 15px "Sorts Mill Goudy"')]));
  return (await page.screenshot({ clip: { x: 0, y: 0, width: 794, height: 1123 } })).toString("base64");
}

/** Het deel van de pixels dat meer dan 25 % in helderheid verschilt. */
async function verschil(page: Page, a: string, b: string): Promise<number> {
  return page.evaluate(
    async ([a, b]) => {
      const laad = async (s: string) => {
        const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
        const c = new OffscreenCanvas(bm.width, bm.height);
        const x = c.getContext("2d")!;
        x.drawImage(bm, 0, 0);
        return x.getImageData(0, 0, bm.width, bm.height);
      };
      const [p, q] = await Promise.all([laad(a!), laad(b!)]);
      let n = 0;
      for (let i = 0; i < p.data.length; i += 4) if (Math.abs(p.data[i]! - q.data[i]!) > 64) n++;
      return n / (p.data.length / 4);
    },
    [a, b] as const,
  );
}

for (const rechts of [true, false])
  test(`WT-10: yotsume-99, voorkant ${rechts ? "rechts" : "links"}: Bound = HTML`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 300 / 96 });
    const [p1, p2, p3] = [await ctx.newPage(), await ctx.newPage(), await ctx.newPage()];
    // zonder tekstvakken: streng
    const zonder = await verschil(p3, await htmlVel(p1, rechts, false), await boundVel(p2, rechts, false));
    expect(zonder, "zonder tekst").toBeLessThan(0.004);
    // met tekst (kerning en regelplaatsing van de browser wijken iets af van onze maten)
    const met = await verschil(p3, await htmlVel(p1, rechts, true), await boundVel(p2, rechts, true));
    expect(met, "met tekst").toBeLessThan(0.01);
    await ctx.close();
  });
