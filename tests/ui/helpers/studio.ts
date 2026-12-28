// Plan 0.7.2: hulp voor de UI-tests van de Studio (deel F, I, H, G).
import { expect, type Page } from "@playwright/test";
import { importeer } from "./stab";

/** Een referentiepatroon importeren en openen in de Studio. */
export async function openInStudio(page: Page, naam = "lotus") {
  await importeer(page, naam);
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await page.locator("[data-ontwerp]").first().click();
  await page.getByRole("button", { name: "Openen in Studio" }).click();
  await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
  await page.waitForTimeout(400); // het canvas kent zijn maat en past zich aan
}

/** Plaats en maat van het canvas en van het eerste gat op het scherm (px). */
export async function metingen(page: Page) {
  return page.evaluate(() => {
    const r = (document.querySelector("svg.doek") as SVGElement).getBoundingClientRect();
    const g = (document.querySelector("svg.doek [data-gat]") as SVGElement).getBoundingClientRect();
    return { x: r.x, y: r.y, b: r.width, h: r.height, gx: g.x, gy: g.y };
  });
}

/** Plaats van een element (px, linkerbovenhoek van zijn kader). */
export async function plaats(page: Page, kiezer: string) {
  return page.evaluate((k) => {
    const el = document.querySelector(k);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, b: r.width, h: r.height };
  }, kiezer);
}

// ------------------------------------------------------------------ plan UI-vernieuwing: menu's, vensters, infoblok

/** Een nieuw, leeg ontwerp (Bibliotheek › Nieuw patroon… › dialoog Nieuw ontwerp). */
export async function nieuwOntwerp(page: Page, titel: string) {
  await page.goto("/");
  // LG4: de lege bibliotheek heeft een tweede knop "Nieuw patroon…"; de knop van de werkbalk is er altijd
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Nieuw patroon/ }).click();
  const venster = page.getByRole("dialog", { name: "Nieuw ontwerp" });
  await venster.getByRole("textbox").first().fill(titel);
  await venster.getByRole("button", { name: "Maken" }).click();
  await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
}

/** Een opdracht uit een menu van de menubalk (rij 1); `pad` kan door een submenu gaan. */
export async function menu(page: Page, naam: string, ...pad: (string | RegExp)[]) {
  await page.getByRole("menubar").getByRole("menuitem", { name: naam, exact: true }).click();
  for (const stap of pad) await page.getByRole("menu").last().getByRole("menuitem", { name: stap }).first().click();
}

/** Het infoblok van het menu Ontwerp bevat `tekst`; daarna gaat het menu dicht. */
export async function verwachtInfo(page: Page, tekst: RegExp | string) {
  await page.getByRole("menubar").getByRole("menuitem", { name: "Ontwerp", exact: true }).click();
  await expect(page.getByRole("region", { name: "Ontwerp" })).toContainText(tekst);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Ontwerp" })).toHaveCount(0);
}

/** Een zwevend venster van de Studio (Reeks, Controles, Modules, Stap) openen als het dicht is. */
export async function venster(page: Page, naam: "Reeks" | "Controles" | "Modules" | "Stap") {
  const v = page.getByRole("dialog", { name: naam, exact: true });
  if ((await v.count()) === 0) await menu(page, "Venster", new RegExp(`^${naam}$`));
  await expect(v).toBeVisible();
  return v;
}

/** Een schakelaar (role switch) of een knop met aria-pressed aan- of uitzetten. */
export async function zet(locator: import("@playwright/test").Locator, aan: boolean) {
  const nu = (await locator.getAttribute("aria-checked")) ?? (await locator.getAttribute("aria-pressed"));
  if ((nu === "true") !== aan) await locator.click();
}
