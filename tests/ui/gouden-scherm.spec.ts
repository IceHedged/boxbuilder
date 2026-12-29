// Onderhoud 0.9.9, 4.3 (deel 3 van de meetlat): de opbouw (HTML) van het paneel Eigenschappen (met daarin het paneel
// Modulair) en van het venster Opbouw, voor elke voorbeeldkaart van de groep Modulair en voor elke basis: in de
// beginstand, na elke keuze in Opbouw, en na elke schakelaar van de basis. Per stand een afdruk in tests/gouden/scherm.json.
// Weggelaten: de klassen svelte-… (zij hangen af van het pad van een bestand) en commentaar in de HTML (de ankers van Svelte:
// niet te zien, en zij veranderen als een stuk van een component een eigen component wordt).
// Genormaliseerd: het nummer in aria-controls="keuzelijst-…" (Keuzelijst.svelte maakt het bij elke start willekeurig; A5).
// De HTML zelf staat na een run in test-results-scherm/ (niet in de repo), om een verschil te bekijken.
// Schrijven (alleen fase A, R3): GOUDEN=schrijf npx playwright test gouden-scherm --project=ui
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { zorgVoorVenster } from "./helpers/box";

const SCHRIJF = process.env.GOUDEN === "schrijf";
const MAP = process.env.GOUDEN_MAP ?? "tests/gouden";
const HTML = "test-results-scherm";
const KAARTEN = ["leeg", "naaidoos", "schrijfdoos", "sieradendoos", "theedoos", "luikjes", "ladedoos", "magneetInzet", "magneetLade", "venster", "magneetPen", "magneetFolie", "inzetEigen", "materiaal", "dekDeurWand", "vrijeVorm", "ladekastje", "toren", "ladetoren", "zwenkdoos", "sierdoos"];
const BASISSEN = ["bak", "scharnier", "magneet", "toren", "ladetoren", "zwenk"];

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });

/** De HTML van een element, met de waarde en het vinkje van elk veld (die staan niet in de HTML). */
const opbouw = (page: Page, kiezer: string) =>
  page.locator(kiezer).evaluate((el) => {
    const velden = [...el.querySelectorAll("input, select, textarea")].map((v) => `${v.id}=${(v as HTMLInputElement).value}|${(v as HTMLInputElement).checked}|${(v as HTMLInputElement).disabled}`);
    const kopie = el.cloneNode(true) as HTMLElement;
    for (const k of [kopie, ...kopie.querySelectorAll("*")]) {
      const over = [...k.classList].filter((c) => !c.startsWith("svelte-"));
      if (k.hasAttribute("class")) k.setAttribute("class", over.join(" "));
    }
    return `${kopie.outerHTML.replace(/<!--.*?-->/gs, "").replace(/keuzelijst-[a-z0-9]+/g, "keuzelijst-n")}\n${velden.join("\n")}\n`;
  });

/** Beide vensters, als zij stil staan (twee keer dezelfde opbouw). */
async function vastleggen(page: Page): Promise<string> {
  const lees = async () => `${await opbouw(page, ".eigenschappen")}\n${await opbouw(page, "[data-opbouw-boom]")}`;
  let vorige = await lees();
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(60);
    const nu = await lees();
    if (nu === vorige) return nu;
    vorige = nu;
  }
  throw new Error("het paneel staat niet stil");
}

/** De afdrukken van één ontwerp: vergelijken met de basislijn, of schrijven in een eigen bestand (daarna samengevoegd). */
class Afdrukken {
  readonly uit: Record<string, string> = {};
  constructor(readonly naam: string) {}
  async neem(page: Page, stand: string) {
    const html = await vastleggen(page);
    const id = `${this.naam} · ${stand}`;
    this.uit[id] = createHash("sha256").update(html).digest("base64url").slice(0, 12);
    mkdirSync(HTML, { recursive: true });
    writeFileSync(`${HTML}/${id.replace(/[^\w.=-]+/g, "_")}.html`, html);
  }
  klaar() {
    if (SCHRIJF) {
      mkdirSync(`${HTML}/deel`, { recursive: true });
      writeFileSync(`${HTML}/deel/${this.naam.replace(/\W+/g, "_")}.json`, JSON.stringify(this.uit));
      const alles: Record<string, string> = Object.assign({}, ...readdirSync(`${HTML}/deel`).map((f) => JSON.parse(readFileSync(`${HTML}/deel/${f}`, "utf8"))));
      mkdirSync(MAP, { recursive: true });
      writeFileSync(`${MAP}/scherm.json`, `{\n${Object.keys(alles).sort().map((k) => `${JSON.stringify(k)}: ${JSON.stringify(alles[k])}`).join(",\n")}\n}\n`);
      return;
    }
    const basis = existsSync(`${MAP}/scherm.json`) ? (JSON.parse(readFileSync(`${MAP}/scherm.json`, "utf8")) as Record<string, string>) : {};
    const oud = Object.fromEntries(Object.entries(basis).filter(([k]) => k.startsWith(`${this.naam} · `)));
    expect(this.uit).toEqual(oud);
  }
}

async function begin(page: Page, preset: string) {
  await page.goto("/");
  await page.locator(`button[data-template="modulair"][data-preset="${preset}"]`).dblclick();
  await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
  await zorgVoorVenster(page, "Opbouw");
  await page.locator(".eigenschappen").getByRole("button", { name: "Alles", exact: true }).click();
  await expect(page.locator("[data-opbouw-boom]")).toBeVisible();
  await page.mouse.move(640, 795);
}

test.describe.configure({ mode: SCHRIJF ? "serial" : "parallel" }); // schrijven: één werker schrijft het bestand
test.beforeAll(() => {
  if (!SCHRIJF) return;
  if (process.env.GOUDEN_MAP === undefined && existsSync("tests/gouden/BASIS")) throw new Error("R3: de basislijn is geschreven");
});

for (const k of KAARTEN) {
  test(`meetlat deel 3: de kaart ${k}: Eigenschappen, Modulair en Opbouw`, async ({ page }) => {
    test.setTimeout(240_000);
    const a = new Afdrukken(`kaart ${k}`);
    await begin(page, k);
    await a.neem(page, "begin");
    // elke knoop van Opbouw: elke romp en elke soort (de eerste van elke soort per romp)
    const knopen = await page.locator("[data-opbouw-boom] button.knoop").evaluateAll((l) => l.map((e) => [e.getAttribute("data-opbouw")!, e.getAttribute("data-opbouw-pad")!] as const));
    const gezien = new Set<string>();
    for (const [soort, pad] of knopen) {
      const sleutel = `${pad.includes("~") ? pad.split("~")[0] : ""}|${soort}`;
      if (gezien.has(sleutel)) continue;
      gezien.add(sleutel);
      await page.locator(`[data-opbouw-boom] button[data-opbouw="${soort}"][data-opbouw-pad="${pad}"]`).first().dispatchEvent("click");
      await a.neem(page, `${soort} ${pad}`);
    }
    a.klaar();
  });
}

for (const b of BASISSEN) {
  test(`meetlat deel 3: de basis ${b} en haar schakelaars`, async ({ page }) => {
    test.setTimeout(240_000);
    const a = new Afdrukken(`basis ${b}`);
    await begin(page, "leeg");
    const groep = page.locator('section[data-eg="basisdoos"]');
    await page.locator(`[data-basis="${b}"]`).dispatchEvent("click");
    await expect(page.locator(`[data-basis="${b}"]`)).toHaveAttribute("aria-pressed", "true");
    await a.neem(page, "begin");
    // elke schakelaar aan (of uit) en weer terug
    const vinkjes = groep.locator('label.vink input[type="checkbox"]');
    for (let i = 0; i < (await vinkjes.count()); i++) {
      await vinkjes.nth(i).dispatchEvent("click");
      await a.neem(page, `schakelaar ${i + 1}`);
      await vinkjes.nth(i).dispatchEvent("click");
      await a.neem(page, `schakelaar ${i + 1} terug`);
    }
    // elke chip van de groep (niet de basis zelf): de rompen, de voetjes, de grepen, de klepstop …
    const chips = await groep.locator("button.chip:not([data-basis])").evaluateAll((l) => l.map((e) => [e.textContent ?? "", [...e.attributes].find((x) => x.name.startsWith("data-") && x.name !== "data-tip")?.name ?? ""] as const));
    for (const [tekst, data] of chips) {
      const chip = groep.locator(`button.chip${data ? `[${data}]` : ""}`).filter({ hasText: new RegExp(`^${tekst.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) }).first();
      if (!(await chip.count())) continue;
      await chip.dispatchEvent("click");
      await a.neem(page, `chip ${data} ${tekst}`);
    }
    // een maat van de basis buiten de regels: de weigering onder het veld
    for (const id of ["zwenk-hb", "ladetoren-dm"]) {
      const veld = groep.locator(`#${id}`);
      if (!(await veld.count())) continue;
      for (const w of ["5", "55"]) {
        await veld.fill(w);
        await veld.blur();
        await a.neem(page, `veld ${id} = ${w}`);
      }
    }
    a.klaar();
  });
}

test.afterAll(() => {
  if (process.env.GOUDEN_OPRUIMEN) rmSync(HTML, { recursive: true, force: true });
});
