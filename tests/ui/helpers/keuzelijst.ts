// Controle 0.8.4: de keuzelijsten van Boxbuilder zijn geen <select> meer (Keuzelijst.svelte): openen met een klik en
// een optie kiezen uit de lijst van de app. De gekozen waarde staat in data-waarde, de tekst op de knop.
import type { Locator } from "@playwright/test";

/** Kies een optie op tekst (exact) of patroon, of op volgnummer (0 = de eerste). */
export async function kiesUit(lijst: Locator, optie: string | RegExp | number): Promise<void> {
  await lijst.click();
  const id = await lijst.getAttribute("aria-controls");
  const opties = lijst.page().locator(`[id="${id}"]`).getByRole("option");
  await (typeof optie === "number" ? opties.nth(optie) : lijst.page().locator(`[id="${id}"]`).getByRole("option", { name: optie, exact: typeof optie === "string" })).click();
}
