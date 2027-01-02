// KaftCraft (0.9.17), KT19: de schermen van de derde module. Zij zijn nieuw, met een 3D-beeld: geen referentie in licht
// (TT6); wel de meting in donker (TT5).
import { expect, type Page } from "@playwright/test";
import { metLade, klaar } from "../kaft";
import type { Scherm } from "./soort";

const RAAM = "gedeeld/ui/raam/";
const KAFT = "kaft/ui/";
const NIEUW = "nieuw in 0.9.17; het 3D-beeld is niet op elke machine gelijk";
const BASIS = [
  `${KAFT}KaftApp.svelte`, `${KAFT}Studio.svelte`, `${KAFT}Werkbalk.svelte`, `${KAFT}Lade.svelte`, `${KAFT}Staal.svelte`, `${KAFT}Beeld3D.svelte`, `${KAFT}Speler.svelte`,
  `${KAFT}Groep.svelte`, `${KAFT}Maatveld.svelte`, `${KAFT}Stofrij.svelte`, `${RAAM}Menubalk.svelte`, `${RAAM}Logo.svelte`, `${RAAM}Icoon.svelte`, `${RAAM}Statusbalk.svelte`,
];
const BOEK = [...BASIS, `${KAFT}Boekpaneel.svelte`, `${KAFT}Scharnierbeeld.svelte`, `${KAFT}Reliefpaneel.svelte`, `${KAFT}Vormbeeld.svelte`];

async function begin(page: Page): Promise<void> {
  await metLade(page);
  await page.goto("/");
  await klaar(page);
  await page.mouse.move(640, 799);
}
const knop = (page: Page, naam: string) => page.getByRole("button", { name: naam, exact: true });

export const SCHERMEN_KAFT: Scherm[] = [
  {
    id: "kaft-boek",
    module: "kaft",
    naam: "KaftCraft: Boek los, met het palet en de eigenschappen",
    componenten: BOEK,
    geenReferentie: NIEUW,
    open: begin,
  },
  {
    id: "kaft-relief",
    module: "kaft",
    naam: "KaftCraft: een vorm op het voorplat, met de pijlen en de velden",
    componenten: BOEK,
    geenReferentie: NIEUW,
    open: async (page) => {
      await begin(page);
      await knop(page, "Ster").click();
      await expect(page.locator("#kaft-relief-l")).toBeVisible();
    },
  },
  {
    id: "kaft-penseel",
    module: "kaft",
    naam: "KaftCraft: het penseel met een papier",
    componenten: BOEK,
    geenReferentie: NIEUW,
    open: async (page) => {
      await begin(page);
      await page.locator("[data-stof]").first().click();
      await expect(page.locator("[data-penseelkaart]")).toBeVisible();
    },
  },
  {
    id: "kaft-doos",
    module: "kaft",
    naam: "KaftCraft: Boek in doos, met het paneel Doos",
    componenten: [...BOEK, `${KAFT}Doospaneel.svelte`],
    geenReferentie: NIEUW,
    open: async (page) => {
      await begin(page);
      await knop(page, "Boek in doos").click();
      await expect(page.locator("[data-model]")).toHaveCount(4);
    },
  },
  {
    id: "kaft-patronen",
    module: "kaft",
    naam: "KaftCraft: het venster Steekpatroon kiezen",
    componenten: [...BOEK, `${KAFT}Patroonkeuze.svelte`, `${RAAM}Dialoog.svelte`],
    geenReferentie: NIEUW,
    open: async (page) => {
      await begin(page);
      await page.locator("[data-patroonknop]").click();
      await expect(page.getByRole("dialog", { name: "Steekpatroon kiezen" })).toBeVisible();
    },
  },
  {
    id: "kaft-keuzemenu",
    module: "kaft",
    naam: "KaftCraft: het keuzemenu Ontwerp kaft en doos (KC:KS2)",
    componenten: [...BOEK, "stab/ui/DoosVenster.svelte", "boxbuilder/ui/hoofdmenu/Templatekaart.svelte"],
    geenReferentie: NIEUW,
    open: async (page) => {
      await begin(page);
      await page.getByRole("menubar").getByRole("menuitem", { name: "Bestand", exact: true }).click();
      await page.getByRole("menuitem", { name: "Ontwerp kaft en doos…" }).click();
      await expect(page.getByRole("dialog", { name: "Ontwerp kaft en doos" })).toBeVisible();
    },
  },
  {
    id: "kaft-export",
    module: "kaft",
    naam: "KaftCraft: het exportscherm met alle bladen",
    componenten: [...BOEK, `${KAFT}Uitvoer.svelte`, `${RAAM}Keuzelijst.svelte`],
    geenReferentie: NIEUW,
    open: async (page) => {
      await begin(page);
      await knop(page, "Exporteren").click();
      await expect(page.locator("[data-blad] img").first()).toHaveAttribute("src", /^blob:/);
    },
  },
];
