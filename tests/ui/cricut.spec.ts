// H25.15 (plan 0.9.11, 6.1, 6.3): de regel Cricut in het exportscherm: standaard uit (CR13), de keuzes eronder (CI11, CM6,
// CR1, CR2, CR11) en onthouden (EX2), het voorbeeld met de legkaarten, de statusbalk, en de bestanden: per mat een
// snijbestand en één PDF met de legkaarten, in de map Cricut. De Tauri-functies zijn in twee tests nagebootst.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { inStudio } from "./helpers/box";

const DOCUMENTEN = "C:/Users/test/Documents";
type Aanroep = { cmd: string; args: unknown; pad?: string; tekst?: string };

/** Zoals in exportmelding.spec.ts, maar met het pad van elk geschreven bestand: dat staat in de headers, niet in de args. */
async function bootsTauriNa(page: Page, gekozenMap: string | null = null) {
  await page.addInitScript(
    ({ documenten, gekozenMap }) => {
      const w = window as unknown as Record<string, unknown>;
      const log: { cmd: string; args: unknown; pad?: string; tekst?: string }[] = [];
      w.__aanroepen = log;
      let id = 0;
      w.__TAURI_INTERNALS__ = {
        metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
        transformCallback: () => ++id,
        convertFileSrc: (s: string) => s,
        invoke: async (cmd: string, args: unknown, opties?: { headers?: Record<string, string> }) => {
          if (cmd.startsWith("plugin:fs|write")) {
            const pad = decodeURIComponent(opties?.headers?.path ?? "");
            log.push({ cmd, args: "(data)", pad, ...(pad.endsWith(".svg") ? { tekst: new TextDecoder().decode(args as Uint8Array) } : {}) });
          } else log.push({ cmd, args });
          if (cmd === "plugin:path|resolve_directory") return documenten;
          if (cmd === "plugin:path|join") return ((args as { paths: string[] }).paths ?? []).join("/");
          if (cmd === "plugin:dialog|open") return gekozenMap;
          return null;
        },
      };
    },
    { documenten: DOCUMENTEN, gekozenMap },
  );
}
const aanroepen = (page: Page) => page.evaluate(() => (window as unknown as { __aanroepen: Aanroep[] }).__aanroepen);

const regel = (page: Page, id: string) => page.locator(`[data-regel="${id}"]`);
const schakelaar = (page: Page, id: string) => regel(page, id).getByRole("switch");
const exportScherm = (page: Page) => page.locator("[data-export]");
const statusbalk = (page: Page) => exportScherm(page).locator(".statusbalk");
const nummer = (page: Page) => page.locator("[data-paginanummer]");
const keuze = (page: Page, id: string) => exportScherm(page).locator(`button[data-cricut="${id}"]`);
/** Het ontwerp Vakkenbak heeft grijsbord van 2 mm en twee papiersoorten zonder vel. */
const BORD = "grijsbord:2";
const materiaal = (page: Page, sleutel: string) => exportScherm(page).locator(`[data-materiaal="${sleutel}"]`);
const veld = (page: Page, sleutel: string, id: string) => materiaal(page, sleutel).locator(`input[data-cricut="${id}"]`);

async function opent(page: Page) {
  await page.goto("/");
  await page.locator('button[data-template="o1"][data-preset=""]').dblclick();
  await inStudio(page);
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).click();
  await expect(exportScherm(page)).toBeVisible();
  await expect(nummer(page)).toContainText("/");
}
/** Alleen de regel Cricut aan (de regels Handleiding, Grijsbord en Papier staan standaard aan). */
async function alleenCricut(page: Page) {
  for (const id of ["handleiding", "grijsbord", "papier"]) await schakelaar(page, id).click();
  await schakelaar(page, "cricut").click();
  await expect(exportScherm(page).locator("[data-cricut-status]")).toBeVisible();
}
async function exporteer(page: Page) {
  await exportScherm(page).getByRole("button", { name: "Exporteren", exact: true }).click();
  await expect(exportScherm(page).locator("[data-laatste]")).not.toContainText("–", { timeout: 60_000 });
}
/** CR7: een snijbestand heeft alleen deze elementen. */
const elementen = (svg: string) => [...new Set([...svg.matchAll(/<([a-zA-Z][\w:-]*)/g)].map((m) => m[1]!))].sort();

const NAMEN = ["Vakkenbak – Cricut – legkaarten.pdf", "Vakkenbak – Cricut – Grijsbord 2 mm – mat 1 (klein).svg", "Vakkenbak – Cricut – Grijsbord 2 mm – mat 2 (klein).svg"];

test("CR13, 6.3: de regel Cricut staat standaard uit; aan: keuzes, legkaarten in het voorbeeld, matten in de statusbalk (CI6)", async ({ page }) => {
  await opent(page);
  // CR13: uit, en dan is er niets van de Cricut te zien
  await expect(schakelaar(page, "cricut")).toHaveAttribute("aria-checked", "false");
  await expect(exportScherm(page).locator("[data-cricut-status]")).toHaveCount(0);
  await expect(exportScherm(page).locator("[data-cricut]")).toHaveCount(0);
  await expect(statusbalk(page)).toContainText("3 delen · 1 PDF");
  await expect(statusbalk(page)).not.toContainText("Cricut");
  const zonder = await nummer(page).innerText();

  await schakelaar(page, "cricut").click();
  // de statusbalk: het aantal matten en wat niet past; de regel telt niet mee in "delen"
  await expect(exportScherm(page).locator("[data-cricut-status]")).toHaveText("Cricut: 2 matten · 0 delen passen niet");
  await expect(statusbalk(page)).toContainText("3 delen · 1 PDF");
  await expect(regel(page, "cricut").locator(".tel")).toHaveText("2 matten");
  // CI11a, CI11b, grijsbord en de pen: alle vier aan
  for (const id of ["overmaten", "bogen", "grijsbord", "pen"]) await expect(keuze(page, id)).toHaveAttribute("aria-pressed", "true");
  await expect(keuze(page, "overmaten")).toHaveText("Cricut snijdt de overmaten");
  await expect(keuze(page, "bogen")).toHaveText("Cricut snijdt de bogen");
  // per materiaal: de vellen van het ontwerp (alleen lezen); papier zonder vel heeft geen maat en geen keuzes (PL6)
  await expect(exportScherm(page).locator("[data-materiaal]")).toHaveCount(3);
  await expect(materiaal(page, BORD)).toContainText("Grijsbord 2 mm");
  await expect(materiaal(page, BORD).locator('[data-cricut="vellen"]')).toHaveText("Vellen: 148 × 210 mm, 210 × 297 mm");
  await expect(materiaal(page, BORD).locator('[data-cricut="matten"]')).toHaveText("2 matten");
  await expect(materiaal(page, "papier:p1").locator('[data-cricut="vellen"]')).toContainText("geen maat");
  await expect(materiaal(page, "papier:p1").locator("button, input")).toHaveCount(0);
  // CM6, CR1, CR2, CR11: de standaard
  await expect(materiaal(page, BORD).locator('button[data-mat="auto"]')).toHaveAttribute("aria-pressed", "true");
  await expect(veld(page, BORD, "rand")).toHaveValue("10");
  await expect(materiaal(page, BORD).locator('button[data-cricut="tegen"]')).toHaveAttribute("aria-pressed", "true");
  await expect(veld(page, BORD, "tussen")).toHaveCount(0);
  await expect(veld(page, BORD, "materiaal")).toHaveValue("");
  // CI6: het scherm zegt welk aantal vellen geldt
  await expect(exportScherm(page).locator('[data-cricut="ci6"]')).toContainText("dan geldt het aantal vellen van de Cricut-indeling");

  // het voorbeeld: de legkaarten staan achteraan; een klik op de regel springt erheen
  const totaal = (s: string) => Number(s.split("/")[1]!.trim().split(" ")[0]);
  await expect.poll(async () => totaal(await nummer(page).innerText())).toBe(totaal(zonder) + 3);
  await regel(page, "cricut").locator(".naam").click();
  await expect(nummer(page)).toContainText("Cricut – legkaarten");
  const beeld = exportScherm(page).locator("[data-voorbeeld] img");
  await expect.poll(() => beeld.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  expect(await beeld.evaluate((i: HTMLImageElement) => i.naturalHeight > i.naturalWidth), "een legkaart is A4 staand").toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect(nummer(page)).toContainText("Grijsbord 2 mm – mat 1 (klein)");

  // 6.3: de statusbalk volgt een andere keuze: met een rand van 120 mm liggen de delen op meer matten
  await veld(page, BORD, "rand").fill("120");
  await veld(page, BORD, "rand").blur();
  await expect(exportScherm(page).locator("[data-cricut-status]")).not.toContainText(" 2 matten");
  await expect(exportScherm(page).locator("[data-cricut-status]")).toHaveText(/^Cricut: \d+ matten · \d+ delen passen niet$/);
  const matten = Number((await exportScherm(page).locator("[data-cricut-status]").innerText()).match(/(\d+) matten/)![1]);
  expect(matten).toBeGreaterThan(2);
  await expect(regel(page, "cricut").locator(".tel")).toHaveText(`${matten} matten`);
});

test("6.3, CR9, CM7: de statusbalk en het materiaal noemen de delen die niet passen; de legkaart noemt ze met de reden", async ({ page }) => {
  await page.goto("/");
  await page.locator('button[data-template="o1"][data-preset=""]').dblclick();
  await inStudio(page);
  // een bak van 400 mm lang: de bodem, twee wanden en een schot zijn langer dan het langste vel grijsbord (297 mm)
  await page.locator("#Li").fill("400");
  await page.locator("#Li").press("Enter");
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).click();
  await expect(exportScherm(page)).toBeVisible();
  await schakelaar(page, "cricut").click();
  await expect(exportScherm(page).locator("[data-cricut-status]")).toHaveText("Cricut: 1 mat · 4 delen passen niet");
  await expect(regel(page, "cricut").locator(".tel")).toHaveText("1 mat");
  // bij het materiaal: hetzelfde getal, met een spatie aan beide kanten van de punt
  await expect(materiaal(page, BORD).locator('[data-cricut="matten"]')).toHaveText("1 mat · 4 delen passen niet");
  await expect(materiaal(page, "papier:p1").locator('[data-cricut="matten"]')).toHaveText("0 matten");
  // geen tekst van de keuzes valt buiten de kolom
  const teBreed = await exportScherm(page)
    .locator(".cricut")
    .evaluate((k) => [k, ...k.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0).map((e) => e.textContent));
  expect(teBreed).toEqual([]);
  // het voorbeeld: de eerste legkaart, met de lijst "Past niet"
  await regel(page, "cricut").locator(".naam").click();
  await expect(nummer(page)).toContainText("Cricut – legkaarten");
  const svg = await exportScherm(page).locator("[data-voorbeeld] img").evaluate(async (i: HTMLImageElement) => (await fetch(i.src)).text());
  expect(svg).toContain("Past niet");
  expect(svg.match(/geen vel is lang genoeg/g)).toHaveLength(4);
});

test("6.1, 6.3: alleen Cricut aan: Exporteren geeft de snijbestanden en de PDF met de legkaarten; Afdrukken is uit", async ({ page }) => {
  test.setTimeout(90_000);
  await opent(page);
  await alleenCricut(page);
  await expect(statusbalk(page)).toContainText("0 delen · geen PDF");
  // Afdrukken slaat de legkaarten over: met alleen Cricut aan is er niets af te drukken
  await exportScherm(page).getByRole("button", { name: "Meer manieren" }).click();
  await expect(page.getByRole("menuitem", { name: /^Afdrukken/ })).toBeDisabled();
  await page.keyboard.press("Escape");

  const downloads: { naam: string; pad: string }[] = [];
  page.on("download", async (d) => downloads.push({ naam: d.suggestedFilename(), pad: await d.path() }));
  await expect(exportScherm(page).getByRole("button", { name: "Exporteren", exact: true })).toBeEnabled();
  await exporteer(page);
  await expect.poll(() => downloads.length, { timeout: 60_000 }).toBe(3);
  // in de browser is er geen map: de naam is het deel na "Cricut/"
  expect(downloads.map((d) => d.naam).sort()).toEqual([...NAMEN].sort());
  await expect(exportScherm(page).locator("[data-toast]")).toContainText("Export klaar: 3 bestanden");
  const pdf = readFileSync(downloads.find((d) => d.naam.endsWith(".pdf"))!.pad);
  expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  expect(pdf.length).toBeGreaterThan(20_000);
  for (const d of downloads.filter((x) => x.naam.endsWith(".svg"))) {
    const svg = readFileSync(d.pad, "utf8");
    // CR7: alleen svg, title, g en path; F3: de titel noemt het materiaal en de mat
    expect(elementen(svg), d.naam).toEqual(["g", "path", "svg", "title"]);
    expect(svg).toMatch(/<title>Grijsbord 2 mm – mat [12]<\/title>/);
  }
});

test("6.1: in de app staan de bestanden in de map Cricut van de exportmap, ook in een zelf gekozen map", async ({ page }) => {
  test.setTimeout(90_000);
  await bootsTauriNa(page, "D:/Eigen map");
  await opent(page);
  await alleenCricut(page);
  const map = `${DOCUMENTEN}/Bound/Boxbuilder/Vakkenbak`;
  await expect(statusbalk(page)).toContainText(map);
  await exporteer(page);
  const geschreven = async () => (await aanroepen(page)).filter((a) => a.cmd.startsWith("plugin:fs|write"));
  let eerst = await geschreven();
  expect(eerst.map((a) => a.pad)).toEqual(NAMEN.map((n) => `${map}/Cricut/${n}`));
  expect(eerst.map((a) => a.cmd)).toEqual(["plugin:fs|write_file", "plugin:fs|write_text_file", "plugin:fs|write_text_file"]);
  for (const a of eerst.slice(1)) expect(elementen(a.tekst!), a.pad).toEqual(["g", "path", "svg", "title"]);
  // de map Cricut is gemaakt
  expect((await aanroepen(page)).some((a) => a.cmd === "plugin:fs|mkdir" && (a.args as { path: string }).path === `${map}/Cricut`)).toBe(true);
  // Map openen wijst het eerste bestand aan, in de map Cricut
  await page.locator("[data-open-map]").getByRole("button", { name: "Openen" }).click();
  expect((await aanroepen(page)).filter((a) => a.cmd === "toon_in_verkenner").map((a) => a.args)).toEqual([{ pad: `${map}/Cricut/${NAMEN[0]}` }]);

  // een zelf gekozen map: de dialoog geeft ook recht op de mappen eronder (recursive), anders weigert Tauri de map Cricut
  await exportScherm(page).getByRole("button", { name: /^Map kiezen/ }).click();
  await expect(statusbalk(page)).toContainText("D:/Eigen map");
  const dialoog = (await aanroepen(page)).filter((a) => a.cmd === "plugin:dialog|open");
  expect(dialoog).toHaveLength(1);
  expect((dialoog[0]!.args as { options: { directory: boolean; recursive: boolean } }).options).toMatchObject({ directory: true, recursive: true });
  await exportScherm(page).getByRole("button", { name: "Exporteren", exact: true }).click();
  await expect.poll(async () => (await geschreven()).length, { timeout: 60_000 }).toBe(6);
  eerst = await geschreven();
  expect(eerst.slice(3).map((a) => a.pad)).toEqual(NAMEN.map((n) => `D:/Eigen map/Cricut/${n}`));
});

test("CR13: met Cricut uit zijn de bestanden als voorheen; met Cricut aan komen er alleen bestanden bij", async ({ page }) => {
  test.setTimeout(120_000);
  await opent(page);
  const namen: string[] = [];
  page.on("download", (d) => namen.push(d.suggestedFilename()));
  const alles = async () => {
    namen.length = 0;
    await exportScherm(page).getByRole("button", { name: "Meer manieren" }).click();
    await page.getByRole("menuitem", { name: /^Alles in één map/ }).click();
    await expect(exportScherm(page).locator("[data-toast]")).toContainText("Export klaar", { timeout: 60_000 });
    const n = Number((await exportScherm(page).locator("[data-toast]").innerText()).match(/(\d+) bestanden/)![1]);
    await expect.poll(() => namen.length, { timeout: 30_000 }).toBe(n);
    return [...namen];
  };
  // uit: "Alles in één map" neemt de Cricut niet mee
  const uit = await alles();
  expect(uit[0]).toBe("Vakkenbak.pdf");
  expect(uit.slice(1).every((n) => n.endsWith(".svg")), JSON.stringify(uit)).toBe(true);
  expect(uit.filter((n) => n.includes("Cricut"))).toEqual([]);
  // Exporteren alleen: de PDF
  namen.length = 0;
  await exporteer(page);
  await expect.poll(() => namen.length).toBe(1);
  expect(namen).toEqual(["Vakkenbak.pdf"]);

  // aan: dezelfde bestanden, en die van de Cricut erbij
  await schakelaar(page, "cricut").click();
  await expect(exportScherm(page).locator("[data-cricut-status]")).toBeVisible();
  const aan = await alles();
  expect(aan.filter((n) => !n.includes("Cricut"))).toEqual(uit);
  expect(aan.filter((n) => n.includes("Cricut")).sort()).toEqual([...NAMEN].sort());
  // Afdrukken kan: de PDF staat aan (de legkaarten gaan niet mee)
  await exportScherm(page).getByRole("button", { name: "Meer manieren" }).click();
  await expect(page.getByRole("menuitem", { name: /^Afdrukken/ })).toBeEnabled();
});

test("EX2, CI11, CM6, CR1, CR2, CR11: alle keuzes van de Cricut blijven na opnieuw laden", async ({ page }) => {
  test.setTimeout(60_000);
  await opent(page);
  await schakelaar(page, "cricut").click();
  await expect(materiaal(page, BORD)).toBeVisible();
  // per materiaal: de mat, de rand, een afstand tussen de delen en de tekst voor Design Space
  await materiaal(page, BORD).locator('button[data-mat="klein"]').click();
  // CR1: een rand kleiner dan 6,35 wordt 6,35
  await veld(page, BORD, "rand").fill("2");
  await veld(page, BORD, "rand").blur();
  await expect(veld(page, BORD, "rand")).toHaveValue("6.35");
  await veld(page, BORD, "rand").fill("12.5");
  await veld(page, BORD, "rand").blur();
  // CR2: niet tegen elkaar = ten minste 3 mm ertussen
  await materiaal(page, BORD).locator('button[data-cricut="tegen"]').click();
  await expect(veld(page, BORD, "tussen")).toHaveValue("3");
  await veld(page, BORD, "tussen").fill("1");
  await veld(page, BORD, "tussen").blur();
  await expect(veld(page, BORD, "tussen")).toHaveValue("3");
  await veld(page, BORD, "tussen").fill("4");
  await veld(page, BORD, "tussen").blur();
  await veld(page, BORD, "materiaal").fill("Heavy Chipboard 2 mm");
  await veld(page, BORD, "materiaal").blur();
  for (const id of ["overmaten", "bogen", "pen"]) await keuze(page, id).click();
  for (const id of ["overmaten", "bogen", "pen"]) await expect(keuze(page, id)).toHaveAttribute("aria-pressed", "false");
  // EX2: alles staat bij de andere keuzes van Export; alleen wat afwijkt van de standaard staat per materiaal
  const bewaard = await page.evaluate(() => JSON.parse(localStorage.getItem("bound.boxbuilder.export")!) as { aan: { cricut: boolean }; cricut: unknown });
  expect(bewaard.aan.cricut).toBe(true);
  expect(bewaard.cricut).toEqual({ overmaten: false, bogen: false, grijsbord: true, pen: false, materialen: { [BORD]: { mat: "klein", rand: 12.5, tussen: 4, materiaal: "Heavy Chipboard 2 mm" } } });

  await page.reload();
  await opent(page);
  await expect(schakelaar(page, "cricut")).toHaveAttribute("aria-checked", "true");
  for (const id of ["overmaten", "bogen", "pen"]) await expect(keuze(page, id)).toHaveAttribute("aria-pressed", "false");
  await expect(keuze(page, "grijsbord")).toHaveAttribute("aria-pressed", "true");
  await expect(materiaal(page, BORD).locator('button[data-mat="klein"]')).toHaveAttribute("aria-pressed", "true");
  await expect(materiaal(page, BORD).locator('button[data-mat="auto"]')).toHaveAttribute("aria-pressed", "false");
  await expect(veld(page, BORD, "rand")).toHaveValue("12.5");
  await expect(materiaal(page, BORD).locator('button[data-cricut="tegen"]')).toHaveAttribute("aria-pressed", "false");
  await expect(veld(page, BORD, "tussen")).toHaveValue("4");
  await expect(veld(page, BORD, "materiaal")).toHaveValue("Heavy Chipboard 2 mm");

  // grijsbord uit: geen materiaal grijsbord, geen pen, geen matten; ook dat blijft, en de keuzes van het materiaal gaan niet weg
  await keuze(page, "grijsbord").click();
  await expect(materiaal(page, BORD)).toHaveCount(0);
  await expect(keuze(page, "pen")).toHaveCount(0);
  await expect(exportScherm(page).locator("[data-cricut-status]")).toHaveText("Cricut: 0 matten · 0 delen passen niet");
  await page.reload();
  await opent(page);
  await expect(keuze(page, "grijsbord")).toHaveAttribute("aria-pressed", "false");
  await expect(materiaal(page, BORD)).toHaveCount(0);
  await keuze(page, "grijsbord").click();
  await expect(veld(page, BORD, "materiaal")).toHaveValue("Heavy Chipboard 2 mm");
  await expect(keuze(page, "pen")).toHaveAttribute("aria-pressed", "false");
  // een standaardwaarde staat niet in de bewaarde keuzes
  await materiaal(page, BORD).locator('button[data-mat="auto"]').click();
  await materiaal(page, BORD).locator('button[data-cricut="tegen"]').click();
  await expect(veld(page, BORD, "tussen")).toHaveCount(0);
  const na = await page.evaluate(() => (JSON.parse(localStorage.getItem("bound.boxbuilder.export")!) as { cricut: { materialen: unknown } }).cricut.materialen);
  expect(na).toEqual({ [BORD]: { rand: 12.5, materiaal: "Heavy Chipboard 2 mm" } });
});
