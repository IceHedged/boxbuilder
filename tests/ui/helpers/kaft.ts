// KaftCraft (0.9.17): hulp voor de UI-tests: beginnen met de proeflade en patronen in de Bibliotheek, en het 3D-beeld.
import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { Proeflade } from "./papierlade";
import { openInStudio } from "./studio";

export const patroonTekst = (naam: string) => readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8");

/** Zet vóór het laden de proeflade (papieren uit tests/fixtures/papierlade) in de browser. */
export async function metLade(page: Page): Promise<void> {
  const json = new Proeflade().json();
  await page.addInitScript((v) => {
    if (!localStorage.getItem("bound.papierlade")) localStorage.setItem("bound.papierlade", v);
  }, json);
}
/** KaftCraft openen vanuit het hoofdmenu (KC:UI7), met de proeflade. */
export async function openKaft(page: Page): Promise<void> {
  await metLade(page);
  await page.goto("/");
  await page.locator('[data-kaart="kaft"]').click();
  await klaar(page);
}
/**
 * KaftCraft staat open. Zonder grafische kaart (de CI, `--disable-gpu`) rekent de processor het eerste 3D-beeld: 2 s op een
 * snelle machine, meer dan 5 s op die van GitHub; zonder dat beeld staat het scherm er in 0,1 s.
 */
export async function klaar(page: Page): Promise<void> {
  await expect(page.locator("[data-eigenschappen]")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("canvas[aria-label='3D']")).toBeVisible();
}
/** Een ontwerp maken met een ander patroon, via het keuzemenu van de Studio. */
export async function vanStudio(page: Page, patroon: string, doos: "Clamshell" | "Chitsu"): Promise<void> {
  await openInStudio(page, patroon);
  await kiesDoos(page, doos);
}
/** Het keuzemenu: in de Studio via Ontwerp, in Export via Naaien. */
export async function opdracht(page: Page): Promise<void> {
  const inStudio = (await page.getByRole("tab", { name: "Studio" }).getAttribute("aria-selected")) === "true";
  await page.getByRole("menubar").getByRole("menuitem", { name: inStudio ? "Ontwerp" : "Naaien", exact: true }).click();
  await page.getByRole("menuitem", { name: "Ontwerp kaft en doos…" }).click();
  await expect(page.getByRole("dialog", { name: "Ontwerp kaft en doos" })).toBeVisible();
}
export async function kiesDoos(page: Page, doos: "Clamshell" | "Chitsu"): Promise<void> {
  await opdracht(page);
  await page.getByRole("dialog", { name: "Ontwerp kaft en doos" }).getByRole("button", { name: doos }).click();
  await klaar(page);
}
/** Een punt op het scherm waar dit deel in 3D te zien is (px van de pagina). */
export async function plekVan(page: Page, deel: string): Promise<{ x: number; y: number }> {
  const canvas = page.locator("canvas[aria-label='3D']");
  let plek: [number, number] | null = null;
  await expect
    .poll(async () => (plek = await canvas.evaluate((e, d) => (e as unknown as { __kaft: { zoekDeel(d: string): [number, number] | null } }).__kaft.zoekDeel(d), deel)), { message: `het deel ${deel} is te zien in 3D` })
    .not.toBeNull();
  const b = (await canvas.boundingBox())!;
  return { x: b.x + plek![0], y: b.y + plek![1] };
}
export const veld = (page: Page, naam: string) => page.locator("[data-eigenschappen]").getByLabel(naam, { exact: true });
