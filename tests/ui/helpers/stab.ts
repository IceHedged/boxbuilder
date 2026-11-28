// Plan 0.7: hulp voor de UI-tests van StabApp Studio.
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";

/** Lotus importeren in de Bibliotheek en naar Export (stab.spec.ts en stab-snelheid.spec.ts). */
export async function importeerLotus(page: Page) {
  await page.goto("/");
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importeren .json" }).click();
  const tekst = readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8");
  await (await kiezer).setFiles({ name: "lotus.json", mimeType: "application/json", buffer: Buffer.from(tekst) });
  await page.locator("[data-ontwerp]").first().click();
  await page.getByRole("button", { name: "Naar Export" }).click();
}
