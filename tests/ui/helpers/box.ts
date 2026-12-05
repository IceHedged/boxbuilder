// Bouwplan 0.8.4, stap D: Boxbuilder opent in het hoofdmenu (HM1). De oudere UI-tests beginnen in de Studio met het
// standaardontwerp (Doosje met kraag): deze hulp gaat daarheen via de schermkeuze in rij 1 (RM1).
import { expect, type Page } from "@playwright/test";

export async function naarStudio(page: Page) {
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await expect(page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
}
