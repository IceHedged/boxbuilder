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
