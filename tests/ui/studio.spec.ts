// Bouwplan 0.8.4, stap E: de Studio (6.1–6.4, 6.8–6.11), de menu's van RM2 en T6 (het canvas schuift niet).
import { expect, test, type Page } from "@playwright/test";
import { naarStudio, nieuwOntwerp, toonVenster } from "./helpers/box";

const balk = (page: Page) => page.locator(".menubalk:visible");
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const doek = (page: Page) => page.getByTestId("weergave3d").boundingBox();

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
});

test("6.1: rij 1 30 px, werkbalk 36 px, statusbalk 24 px; rechts in de werkbalk de primaire knop PDF", async ({ page }) => {
  // de hoogte zonder de randlijn van 1 px (zoals in StabApp)
  const hoogte = (l: ReturnType<Page["locator"]>) => l.evaluate((e) => e.clientHeight);
  expect(await hoogte(balk(page))).toBe(30);
  expect(await hoogte(werkbalk(page))).toBe(36);
  expect(await hoogte(page.locator("[data-studio-status]"))).toBe(24);
  await expect(werkbalk(page).locator(".primair")).toHaveText("PDF");
  // 6.2: de vaste zone
  for (const naam of ["Nieuw", "Openen", "Opslaan", "Ongedaan maken", "Opnieuw", "3D", "Uitslag", "Vellen", "Passend", "Bovenaanzicht", "Maten tonen", "Scharnieren tonen", "Open en dicht"])
    await expect(werkbalk(page).getByRole("button", { name: naam }).first(), naam).toBeVisible();
});

test("RM2: de menu's van de Studio; Ontwerp begint met een infoblok", async ({ page }) => {
  await expect(balk(page).locator(".menus > .menu > button")).toHaveText(["Bestand", "Bewerken", "Beeld", "Ontwerp", "Bekleden", "Venster", "Help"]);
  await balk(page).locator(".menus > .menu > button", { hasText: "Ontwerp" }).click();
  const info = page.locator("[data-ontwerp-info]");
  await expect(info).toContainText("Doosje met kraag");
  await expect(info).toContainText("×");
});

test("6.3, GR2: tien gereedschappen; Meten grijs; Deellijn alleen bij d2, d3 en de bakkentoren", async ({ page }) => {
  await expect(gereedschap(page).locator("[data-gereedschap]")).toHaveCount(10);
  await expect(gereedschap(page).locator('[data-gereedschap="meten"]')).toBeDisabled();
  await expect(gereedschap(page).locator('[data-gereedschap="deellijn"]')).toBeDisabled();
  await nieuwOntwerp(page, "d2");
  await expect(gereedschap(page).locator('[data-gereedschap="deellijn"]')).toBeEnabled();
});

test("BB-B11: de sneltoetsen kiezen het gereedschap; S blijft Scharnieren tonen", async ({ page }) => {
  // het kabinet (o4): sluiting en linnen scharnieren
  await nieuwOntwerp(page, "o4");
  const aan = () => gereedschap(page).locator("button[aria-pressed=true]").getAttribute("data-gereedschap");
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  for (const [toets, id] of [["b", "penseel"], ["e", "gum"], ["i", "pipet"], ["p", "sluiting"], ["v", "kiezen"]] as const) {
    await page.keyboard.press(toets);
    expect(await aan(), toets).toBe(id);
  }
  await page.keyboard.press("s");
  await expect(werkbalk(page).getByRole("button", { name: "Scharnieren tonen" })).toHaveAttribute("aria-pressed", "true");
});

test("T6: het canvas schuift niet bij openen en sluiten van vensters en bij elk gereedschap", async ({ page }) => {
  await nieuwOntwerp(page, "d2");
  const begin = await doek(page);
  for (const v of ["Gereedschap", "Eigenschappen", "Palet", "Stuklijst", "Bekleding", "Meldingen"]) {
    await toonVenster(page, v);
    expect(await doek(page), v).toEqual(begin);
    await toonVenster(page, v);
    expect(await doek(page), v).toEqual(begin);
  }
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  for (const toets of ["b", "i", "e", "r", "p", "d", "v"]) {
    await page.keyboard.press(toets);
    expect(await doek(page), toets).toEqual(begin);
  }
});

test("6.10: 3D · Uitslag · Vellen met F5, F6, F7", async ({ page }) => {
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("F6");
  await expect(werkbalk(page).getByRole("button", { name: "Uitslag" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Kruis – Buiten bak · 286 × 246")).toBeVisible();
  await page.keyboard.press("F7");
  await expect(page.getByTestId("grijsbord")).toBeVisible();
  await page.keyboard.press("F5");
  await expect(page.getByTestId("weergave3d")).toBeVisible();
});

test("6.9: de statusbalk: buitenmaat, delen, karton, vellen", async ({ page }) => {
  const status = page.locator("[data-studio-status]");
  await expect(status.locator("[data-buitenmaat]")).toContainText("×");
  await expect(status.locator("[data-delen]")).toContainText(/\d+ delen/);
  await expect(status.locator("[data-karton]")).toContainText("dm²");
  await expect(status.locator("[data-vellen]")).toContainText(/\d+/);
});

test("6.2, DW4: Open en dicht: de schuif Alles volgt standBij (D5: eerst het deksel af)", async ({ page }) => {
  await nieuwOntwerp(page, "bakkentoren", "d5");
  await werkbalk(page).getByRole("button", { name: "Open en dicht" }).click();
  const venster = page.locator("[data-open-dicht]");
  await venster.getByRole("slider", { name: "Alles" }).fill("0.25");
  const w = page.getByTestId("weergave3d");
  // V892 (0.9.7): deze toren heeft openingsfasen; `data-open` is fase 1 (het deksel). Helft B is fase 2: tests/h27-097-nakijken-stop2
  await expect(w).toHaveAttribute("data-open", "0.5");
  await expect(w).toHaveAttribute("data-lades", "deksel:0.5");
  await venster.getByRole("slider", { name: "Alles" }).fill("0.75");
  await expect(w).toHaveAttribute("data-open", "1");
  await expect(w).toHaveAttribute("data-lades", "deksel:1");
});

test("GR5: Vrij boetseren is een modus: label bij de titel, ander gereedschap, Doorvoeren in de optiezone", async ({ page }) => {
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("f");
  await expect(balk(page).locator("[data-modus]")).toHaveText("Vrij boetseren");
  await expect(gereedschap(page).locator('[data-gereedschap="vrij"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-optiezone]").getByRole("button", { name: "Doorvoeren" })).toBeVisible();
  await page.keyboard.press("f");
  await expect(balk(page).locator("[data-modus]")).toHaveCount(0);
});

test("DW3: geen knoppen en schuiven meer op de 3D-weergave", async ({ page }) => {
  await nieuwOntwerp(page, "o2");
  const vlak = page.locator("[data-werk]");
  await expect(vlak.locator(".schuiven, .vrijknop, .boven, .deksel, .scharnierbalk")).toHaveCount(0);
});

type MetSchermpunt = HTMLElement & { schermpunt: (id: string, z: string) => { x: number; y: number } };

test("6.3, BB-B10: Pipet: het papier van het vlak wordt het actieve papier (daarna Penseel)", async ({ page }) => {
  await nieuwOntwerp(page, "o3");
  const w = page.getByTestId("weergave3d");
  // eerst Sierpapier 2 op de dekselbak, dan het penseel uit
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("2");
  const punt = await w.evaluate((el) => (el as MetSchermpunt).schermpunt("G", "voor"));
  await page.mouse.click(punt.x, punt.y);
  await page.keyboard.press("Escape");
  await page.keyboard.press("i");
  expect(await gereedschap(page).locator("button[aria-pressed=true]").getAttribute("data-gereedschap")).toBe("pipet");
  await page.mouse.click(punt.x, punt.y);
  await expect(gereedschap(page).locator('[data-gereedschap="penseel"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-optiezone]").getByRole("status")).toContainText("Sierpapier 2");
});

test("DW2: Kiezen: een klik op een deel kleurt het in vermiljoen; nog een klik = niets gekozen", async ({ page }) => {
  await nieuwOntwerp(page, "o3");
  const w = page.getByTestId("weergave3d");
  const punt = await w.evaluate((el) => (el as MetSchermpunt).schermpunt("G", "voor"));
  await page.mouse.click(punt.x, punt.y);
  await expect(w).toHaveAttribute("data-gekozen", /.+/);
  await page.keyboard.press("Escape"); // de draaipopup (PO3) zou een tweede klik niet hinderen
  await page.mouse.click(punt.x, punt.y);
  await expect(w).toHaveAttribute("data-gekozen", "");
});
