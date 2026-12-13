// Bouwplan 0.8.4, stap I: Export (hoofdstuk 7, EX1–EX7) en de rooktest T5.
import { expect, test, type Page } from "@playwright/test";
import { naarHoofdmenu, naarStudio, nieuwOntwerp } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const exportScherm = (page: Page) => page.locator("[data-export]");
const regel = (page: Page, id: string) => page.locator(`[data-regel="${id}"]`);
const nummer = (page: Page) => page.locator("[data-paginanummer]");
const totaal = async (page: Page) => Number(/\/ (\d+)/.exec((await nummer(page).textContent()) ?? "")?.[1] ?? 0);

async function naarExport(page: Page) {
  await werkbalk(page).getByRole("button", { name: "PDF", exact: true }).click();
  await expect(exportScherm(page)).toBeVisible();
  await expect(nummer(page)).toContainText("/");
}

test("T5: hoofdmenu → D2 → Studio → breedte 170 → Ongedaan maken → 160 → penseel op een deur → Export → PDF", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/");
  await naarHoofdmenu(page);
  await page.locator('button[data-template="d2"][data-preset=""]').dblclick();
  await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
  const bi = page.locator("#Bi");
  await bi.fill("170");
  await bi.press("Tab");
  await werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ }).click();
  await expect(bi).toHaveValue("160");
  // penseel 2 op de voorwand van de linkerdeur (de deuren staan open zodat je de buitenkant ziet)
  await page.locator("canvas").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("2");
  await expect(page.getByRole("status").filter({ hasText: "Penseel Sierpapier 2" })).toBeVisible();
  const punt = await page.getByTestId("weergave3d").evaluate((el) => (el as HTMLElement & { schermpunt: (id: string, z: string) => { x: number; y: number } }).schermpunt("DVL", "voor"));
  await page.mouse.click(punt.x, punt.y);
  await expect(werkbalk(page).getByRole("button", { name: /^Ongedaan maken: bekleding/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await naarExport(page);
  const download = page.waitForEvent("download");
  await exportScherm(page).getByRole("button", { name: "Exporteren", exact: true }).click();
  const d = await download;
  expect(d.suggestedFilename()).toBe("Ladekast met diagonale deuren.pdf");
  await expect(exportScherm(page).locator("[data-laatste]")).not.toContainText("–");
});

test("EX6, H8.7: een open log van vrij boetseren: eerst de vraag; Zoals in 3D exporteert, Annuleren niet", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/");
  await naarStudio(page);
  await page.getByRole("button", { name: "Vrij boetseren" }).first().click();
  await page.getByRole("button", { name: "Nieuw los deel" }).click();
  await expect(page.getByTestId("vrijpaneel")).toContainText("1 handelingen");
  await naarExport(page);
  const knop = exportScherm(page).getByRole("button", { name: "Exporteren", exact: true });
  await knop.click();
  const vraag = page.getByTestId("vrij-export");
  await expect(vraag).toBeVisible();
  const knoppen = vraag.getByRole("button");
  await expect(knoppen).toHaveCount(3);
  await knoppen.nth(2).click(); // annuleren
  await expect(vraag).toHaveCount(0);
  await expect(exportScherm(page).locator("[data-laatste]")).toContainText("–");
  await knop.click();
  const download = page.waitForEvent("download");
  await page.getByTestId("vrij-export").getByRole("button").nth(1).click(); // zoals in 3D
  expect((await download).suggestedFilename()).toBe("Doosje met kraag.pdf");
});

test.describe("Export", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await naarStudio(page);
    await nieuwOntwerp(page, "o1");
    await naarExport(page);
  });

  test("EX1, EX7: lijst, voorbeeld, werkbalk en statusbalk; Ctrl+H en de schermkeuze", async ({ page }) => {
    await expect(page.getByRole("list", { name: "Wat je maakt" })).toBeVisible();
    for (const r of ["handleiding", "grijsbord", "papier", "print", "uitslagen"]) await expect(regel(page, r)).toBeVisible();
    await expect(page.locator("[data-voorbeeld] img")).toBeVisible();
    await expect(exportScherm(page).locator(".statusbalk")).toContainText("3 delen · 1 PDF");
    await expect(exportScherm(page).locator(".statusbalk")).toContainText("laatste export: –");
    await expect(exportScherm(page).getByRole("toolbar", { name: "Werkbalk" })).toBeVisible();
    // de keuzes van de menubalk van Export (RM3)
    for (const m of ["Bestand", "Instellingen", "Beeld", "Help"]) await expect(page.locator(".menubalk:visible .menus > .menu > button", { hasText: m })).toBeVisible();
    await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
    await expect(exportScherm(page)).toHaveCount(0);
  });

  test("EX2: een regel uit: zijn keuzes verdwijnen en zijn pagina's ook; de schakelaar wordt onthouden", async ({ page }) => {
    const voor = await totaal(page);
    await expect(page.locator(".onder").getByRole("button", { name: "voorblad" })).toBeVisible();
    await regel(page, "handleiding").getByRole("switch").click();
    await expect(regel(page, "handleiding").getByRole("switch")).toHaveAttribute("aria-checked", "false");
    await expect(page.getByRole("button", { name: "voorblad" })).toHaveCount(0);
    await expect.poll(() => totaal(page)).toBeLessThan(voor);
    await expect(exportScherm(page).locator(".statusbalk")).toContainText("2 delen · 1 PDF");
    // Print 1:1 aan: de keuzes grijsbord en papier verschijnen, er komen pagina's bij
    const zonder = await totaal(page);
    await regel(page, "print").getByRole("switch").click();
    await expect(page.locator(".onder").getByRole("button", { name: "grijsbord", exact: true })).toBeVisible();
    await expect.poll(() => totaal(page)).toBeGreaterThan(zonder);
    await page.reload();
    await naarStudio(page);
    await naarExport(page);
    await expect(regel(page, "handleiding").getByRole("switch")).toHaveAttribute("aria-checked", "false");
    await expect(regel(page, "print").getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  test("EX2, EX3: zonder voorblad begint de PDF met het snijoverzicht", async ({ page }) => {
    await expect(nummer(page)).toContainText("1 / ");
    await expect(nummer(page)).toContainText("Vakkenbak");
    await page.locator(".onder").getByRole("button", { name: "voorblad" }).click();
    await expect(nummer(page)).toContainText("Snijoverzicht");
  });

  test("EX4: een klik op een regel springt naar zijn eerste pagina; bladeren met de pijlen en ← →", async ({ page }) => {
    await regel(page, "papier").locator(".naam").click();
    const tekst = await nummer(page).textContent();
    expect(tekst).not.toMatch(/^1 \//);
    await expect(regel(page, "papier")).toHaveClass(/gekozen/);
    const n = Number(/^(\d+)/.exec(tekst ?? "")?.[1]);
    await page.keyboard.press("ArrowRight");
    await expect(nummer(page)).toContainText(`${n + 1} /`);
    await page.keyboard.press("ArrowLeft");
    await expect(nummer(page)).toContainText(`${n} /`);
    await exportScherm(page).getByRole("button", { name: "Vorige pagina" }).click();
    await expect(nummer(page)).toContainText(`${n - 1} /`);
    await regel(page, "handleiding").locator(".naam").click();
    await expect(nummer(page)).toContainText("1 /");
    await expect(exportScherm(page).getByRole("button", { name: "Vorige pagina" })).toBeDisabled();
  });

  test("EX5: taal EN, grijsbord-paneel, papier voor de print, meldingen en de split-knop", async ({ page }) => {
    await page.locator(".onder").getByRole("button", { name: "voorblad" }).click();
    await expect(nummer(page)).toContainText("Snijoverzicht");
    await exportScherm(page).getByRole("group", { name: "Taal van de PDF" }).getByRole("button", { name: "EN" }).click();
    await expect(nummer(page)).not.toContainText("Snijoverzicht");
    // het paneel Grijsbord (inhoud van het Grijsbordpaneel), dicht met Escape
    await page.locator("[data-grijsbordknop]").click();
    await expect(page.getByRole("dialog", { name: "Grijsbord" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Grijsbord" })).toHaveCount(0);
    // en met een klik ernaast
    await page.locator("[data-grijsbordknop]").click();
    await expect(page.getByRole("dialog", { name: "Grijsbord" })).toBeVisible();
    await exportScherm(page).locator(".statusbalk").click();
    await expect(page.getByRole("dialog", { name: "Grijsbord" })).toHaveCount(0);
    // papier voor de print
    await exportScherm(page).getByRole("button", { name: "Papier voor de print 1:1" }).click();
    await page.getByRole("menuitem", { name: "A3" }).click();
    await expect(exportScherm(page).getByRole("button", { name: "Papier voor de print 1:1" })).toContainText("print op A3");
    // meldingen
    await page.locator("[data-meldingen]").click();
    await expect(page.getByRole("dialog", { name: "Meldingen" })).toBeVisible();
    await page.keyboard.press("Escape");
    // split-knop: PDF, Alles in één map, Afdrukken
    await exportScherm(page).getByRole("button", { name: "Meer manieren" }).click();
    for (const n of [/^PDF/, /^Alles in één map/, /^Afdrukken/]) await expect(page.getByRole("menuitem", { name: n })).toBeVisible();
  });

  test("EX5: Alles in één map: PDF en de uitslagen als SVG (in de browser: downloads)", async ({ page }) => {
    test.setTimeout(90_000);
    const namen: string[] = [];
    page.on("download", (d) => namen.push(d.suggestedFilename()));
    await exportScherm(page).getByRole("button", { name: "Meer manieren" }).click();
    await page.getByRole("menuitem", { name: /^Alles in één map/ }).click();
    await expect.poll(() => namen.length, { timeout: 60_000 }).toBeGreaterThan(2);
    expect(namen[0]).toBe("Vakkenbak.pdf");
    expect(namen.slice(1).every((n) => n.endsWith(".svg")), JSON.stringify(namen)).toBe(true);
  });
});
