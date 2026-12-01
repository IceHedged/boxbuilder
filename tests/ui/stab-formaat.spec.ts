// Plan 0.7.2, deel G (FW1–FW10): Formaat wijzigen in de Studio en in de Bibliotheek. Rooktest in de gebouwde app.
import { expect, test } from "@playwright/test";
import { importeer } from "./helpers/stab";
import { openInStudio } from "./helpers/studio";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

test("FW1, FW6, FW8: Studio: voorbeeld op het canvas, Toepassen in het ontwerp, één stap Ongedaan maken", async ({ page }) => {
  await openInStudio(page, "tortoise-99");
  const gaten = await page.locator("svg.doek [data-gat]").count();
  await page.getByRole("button", { name: "Formaat wijzigen…" }).click();
  const venster = page.getByRole("dialog", { name: "Formaat wijzigen" });
  await expect(venster).toBeVisible();
  await expect(venster.locator("[data-formaat-huidig]")).toContainText("99 mm");
  await venster.locator("[data-formaat-rug]").selectOption("210");
  // FW6: het voorbeeld toont elk gat als spook
  await expect(page.locator("[data-formaat-spook]")).toHaveCount(gaten);
  // FW3: voor een getekend patroon staat vast in het midden aan
  await expect(venster.locator("[data-formaat-methode]")).toHaveValue("midden");
  await venster.locator("[data-formaat-kopie]").uncheck();
  await venster.locator("[data-formaat-toepassen]").click();
  await expect(venster).toHaveCount(0);
  await expect(page.locator("[data-formaat-spook]")).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "Formaat gewijzigd: rugmaat 210 mm" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Ongedaan maken: formaat wijzigen/ })).toBeEnabled();
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("button", { name: /^Ongedaan maken \(Ctrl\+Z\)$/ })).toBeDisabled();
});

test("FW2: een grens en een fout in het venster blokkeren Toepassen", async ({ page }) => {
  await openInStudio(page, "tortoise-99");
  await page.getByRole("button", { name: "Formaat wijzigen…" }).click();
  const venster = page.getByRole("dialog", { name: "Formaat wijzigen" });
  await venster.locator("[data-formaat-diepte]").fill("3");
  await expect(venster.locator("[data-formaat-fout]")).toContainText("bindingsdiepte");
  await expect(venster.locator("[data-formaat-toepassen]")).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(venster).toHaveCount(0);
});

test("FW1, FW8: Bibliotheek: opnieuw verdelen als kopie '<titel> <maat>'", async ({ page }) => {
  await importeer(page, "lotus");
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await page.locator("[data-ontwerp]").first().click();
  await page.locator("[data-formaat-bib]").click();
  const venster = page.getByRole("dialog", { name: "Formaat wijzigen" });
  await expect(venster.locator("[data-formaat-methode]")).toHaveValue("verdelen"); // FW3
  await venster.locator("[data-formaat-rug]").selectOption("eigen");
  await venster.locator("[data-formaat-eigen]").fill("148");
  await venster.locator("[data-formaat-toevoegen]").check();
  await venster.locator("[data-formaat-toepassen]").click();
  await expect(page.getByRole("status").filter({ hasText: /Kopie .* 148/ })).toBeVisible();
  await expect(page.locator("[data-ontwerp]")).toHaveCount(2);
});
