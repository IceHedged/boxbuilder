// Plan 0.7.1, W0 (WB1): meet de referentie-HTML met Playwright en schrijft tests/gedeeld/wikkel/data/html-referentie.json.
// De tests van de wikkel vergelijken Bound met deze getallen. Alleen opnieuw draaien als de HTML verandert.
import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";

const url = pathToFileURL("docs/referentie/wikkel_workshop_105x99_6up_A4.html").href;
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.goto(url);
await page.evaluate(() => document.fonts.ready);
const zet = (id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); if (e.type === "checkbox") e.checked = v; else e.value = v; e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); }, [id, v]);
const uit = { tekeningen: {}, indeling: {}, passend: {}, afbeelding: {} };

// tekeningen: de svg van het eerste achterpaneel, per binding en per kant
for (const naam of ["yotsume", "asanoha", "kikko", "koki"]) for (const rechts of [true, false]) {
  await zet("f-preset", naam);
  await zet("c-front", rechts);
  uit.tekeningen[`${naam}|${rechts ? "rechts" : "links"}`] = await page.evaluate(() => {
    const svg = document.querySelector(".back svg");
    return {
      polylines: [...svg.querySelectorAll("polyline")].map((p) => ({ punten: p.getAttribute("points"), breedte: p.getAttribute("stroke-width") ?? p.parentElement.getAttribute("stroke-width") })),
      cirkels: [...svg.querySelectorAll("circle")].map((c) => [+c.getAttribute("cx"), +c.getAttribute("cy"), +c.getAttribute("r")]),
    };
  });
}

// indeling in mm (de standaardstand), voor beide kanten
const mm = (px) => px * 25.4 / 96;
for (const rechts of [true, false]) {
  await zet("f-preset", "geen");
  await zet("f-binding", "Vier gaten");
  await zet("f-jp", "yotsume-toji");
  await zet("c-front", rechts);
  uit.indeling[rechts ? "rechts" : "links"] = await page.evaluate((f) => {
    const mm = (px) => px * 25.4 / 96;
    const sheet = document.getElementById("sheet").getBoundingClientRect();
    const rel = (e) => { const r = e.getBoundingClientRect(); return { x: mm(r.left - sheet.left), y: mm(r.top - sheet.top), b: mm(r.width), h: mm(r.height) }; };
    return {
      wikkels: [...document.querySelectorAll(".wrap")].map((e) => { const r = rel(e); return [r.x, r.y]; }),
      voorkant: rel(document.querySelector(".front")).x, achterkant: rel(document.querySelector(".back")).x,
      merk: rel(document.querySelector(".brand")), streep: rel(document.querySelector(".rule")),
      binding: rel(document.querySelector(".binding")), jp: rel(document.querySelector(".jp")),
      snijlijnen: [...document.querySelectorAll(".cuts line")].map((l) => ["x1", "y1", "x2", "y2"].map((a) => +l.getAttribute(a))),
    };
  });
}
await zet("f-jp", "");
uit.indeling.zonderJp = await page.evaluate(() => document.querySelectorAll(".jp").length);

// passend maken: lettergrootte (pt) en aantal regels van de bindingsnaam
for (const naam of ["Vier gaten", "Hennepblad", "Schildpadschil", "Nobel", "Een bijzonder lange naam voor een heel mooi boekje met veel woorden", "Superkalifragilistischexpialigetisch"]) {
  await zet("f-binding", naam);
  uit.passend[naam] = await page.evaluate(() => {
    const box = document.querySelector(".binding");
    const span = box.firstElementChild;
    const pt = parseFloat(box.style.fontSize);
    const lh = pt * 1.05 * 96 / 72;
    return { pt, regels: Math.round(span.getBoundingClientRect().height / lh), overloop: span.scrollWidth > box.clientWidth };
  });
}

// eigen afbeelding (svg met viewBox): draaiing, maat en tekst
const svg = (w, h) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="red"/></svg>`);
const gevallen = [["a", 1000, 500, "bottom", true], ["b", 1000, 200, "bottom", true], ["c", 1000, 500, "bottom", false], ["d", 300, 600, "top", true], ["e", 300, 600, "left", false]];
for (const [id, w, h, kant, rechts] of gevallen) {
  await page.setInputFiles("#f-img", { name: "x.svg", mimeType: "image/svg+xml", buffer: svg(w, h) });
  await page.waitForSelector(".pic");
  await zet("f-side", kant);
  await zet("c-front", rechts);
  uit.afbeelding[id] = { w, h, kant, rechts, ...(await page.evaluate(() => ({ tekst: document.getElementById("img-info").textContent, transform: document.querySelector(".pic img").style.transform, pic: document.querySelector(".pic").getAttribute("style") }))) };
}
await browser.close();
writeFileSync("tests/gedeeld/wikkel/data/html-referentie.json", JSON.stringify(uit, null, 1) + "\n");
console.log("ok", Object.keys(uit.tekeningen).length, "tekeningen");
