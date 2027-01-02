// Plan 0.9.8, TT5: de schermen van het hoofdmenu van Bound (het startvenster, hoofdstuk 4; module "start").
// Deze schermen zijn in 0.9.8 nieuw gebouwd: zij hebben geen referentie in licht (TT6 slaat de module "start" over).
// De illustraties van de drie kaarten (src/start/illustratie, TypeScript) zijn een <canvas> of, zonder WebGL, een SVG.
import { expect, type Page } from "@playwright/test";
import type { Scherm } from "./soort";

const RAAM = "gedeeld/ui/raam/";
/** HM1–HM7: Bound kiest het scherm; het startvenster met de menubalk, het logo en de drie kaarten */
const HOOFDMENU = ["start/Bound.svelte", "start/Startvenster.svelte", `${RAAM}Menubalk.svelte`, `${RAAM}Logo.svelte`, `${RAAM}Icoon.svelte`];

const kop = (page: Page) => page.getByRole("heading", { level: 1, name: "Bound", exact: true });
/** een menu van de menubalk openen (HM1) */
const menu = (page: Page, naam: string) => page.getByRole("menubar").getByRole("menuitem", { name: naam, exact: true }).click();

/** Het hoofdmenu staat er: de kop, de drie kaarten met hun illustratie, en de muis op een rustig punt (geen hover, AN1). */
async function hoofdmenu(page: Page): Promise<void> {
  await expect(kop(page)).toBeVisible();
  await expect(page.locator("[data-kaart]")).toHaveCount(3);
  await expect(page.locator("[data-kaart] .illustratie :is(canvas, svg)").first()).toBeVisible();
  await page.mouse.move(640, 799);
}

export const SCHERMEN_START: Scherm[] = [
  {
    id: "start-hoofdmenu",
    module: "start",
    naam: "Hoofdmenu van Bound: menubalk, logo, kop, de drie kaarten met de illustraties en Onthoud mijn keuze",
    componenten: HOOFDMENU,
    open: async (page) => {
      await hoofdmenu(page);
    },
  },
  {
    id: "start-menu-beeld-thema",
    module: "start",
    naam: "Hoofdmenu van Bound: het menu Beeld met het submenu Thema (TK1)",
    componenten: [...HOOFDMENU, `${RAAM}Dropdown.svelte`],
    open: async (page) => {
      await hoofdmenu(page);
      await menu(page, "Beeld");
      await page.getByRole("menuitem", { name: /^Thema/ }).hover();
      await expect(page.getByRole("menuitem", { name: "Donker", exact: true })).toBeVisible();
    },
  },
  {
    id: "start-over-bound",
    module: "start",
    naam: "Hoofdmenu van Bound: het venster Over Bound (LG6)",
    componenten: [...HOOFDMENU, `${RAAM}Dropdown.svelte`, `${RAAM}Dialoog.svelte`, `${RAAM}OverBound.svelte`],
    open: async (page) => {
      await hoofdmenu(page);
      await menu(page, "Help");
      await page.getByRole("menuitem", { name: "Over Bound" }).click();
      await expect(page.getByRole("dialog", { name: "Over Bound" })).toBeVisible();
      await page.mouse.move(640, 799);
    },
  },
  {
    id: "start-onbekend-bestand",
    module: "start",
    naam: "Hoofdmenu van Bound: de melding bij een bestand dat Bound niet herkent (HM2)",
    componenten: [...HOOFDMENU, `${RAAM}Toast.svelte`],
    open: async (page) => {
      await hoofdmenu(page);
      const wacht = page.waitForEvent("filechooser");
      await page.keyboard.press("Control+o"); // HM2: Ctrl+O
      await (await wacht).setFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ a: 1 })) });
      await expect(page.getByRole("status").filter({ hasText: "Bound herkent dit bestand niet: x.json" })).toBeVisible();
      await page.mouse.move(640, 799);
    },
  },
];
