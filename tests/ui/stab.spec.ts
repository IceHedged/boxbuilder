// Plan 0.7, S4–S6: rooktest van StabApp Studio in Bound (Bibliotheek → Studio → Export), in de gebouwde app.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

/** Klik op een punt van het ontwerp in mm (x langs de rug, y vanaf de rugkant), via het kaftvlak van 210 × 40 mm. */
async function klikMm(page: Page, x: number, y: number) {
  const b = (await page.locator("svg.doek rect").first().boundingBox())!;
  await page.mouse.click(b.x + (b.width * x) / 210, b.y + b.height - (b.height * y) / 40);
}

test("Studio: nieuw ontwerp tekenen tot alle controles slagen, ongedaan maken, opslaan", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nieuw…" }).first().click();
  const venster = page.getByRole("dialog", { name: "Nieuw ontwerp" });
  await venster.getByRole("textbox").first().fill("Rooktest");
  await venster.getByRole("button", { name: "Maken" }).click();
  await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();

  // lijn: drie gaten en een omslag om de rug
  await page.keyboard.press("l");
  await klikMm(page, 40, 25);
  await klikMm(page, 80, 25);
  await klikMm(page, 120, 25);
  await klikMm(page, 120, 0);
  const controles = page.getByRole("region", { name: "Controles" });
  await expect(controles).toContainText("nog geen knoopgat");
  // na de omslag stopt de lijn; vanaf de rand eerst een gat kiezen, anders een melding en geen nieuw gat (zoals StabApp)
  await klikMm(page, 160, 0);
  await klikMm(page, 170, 20);
  await expect(page.getByRole("status").filter({ hasText: "Een omslag heeft een gat nodig" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Ontwerp" })).toContainText(/Gaten\s*3/);
  // knoop en afhechtlijn
  await page.keyboard.press("k");
  await klikMm(page, 40, 25);
  await page.keyboard.press("t");
  await klikMm(page, 60, 25);
  await expect(controles).toContainText("Alle controles geslaagd.");

  // ongedaan maken en opnieuw
  await page.keyboard.press("Control+z");
  await expect(controles).toContainText("nog geen afhechtlijn");
  await page.keyboard.press("Control+y");
  await expect(controles).toContainText("Alle controles geslaagd.");

  // de reeks in de taal van de interface
  await page.getByLabel("De gemaakte reeks tonen").check();
  await expect(page.locator("pre.reeks")).toContainText("in 1 (laat aan de voorkant een begindraad hangen");

  await page.keyboard.press("Control+s");
  await expect(page.getByRole("status").filter({ hasText: "Bewaard." })).toBeVisible();
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await expect(page.locator("[data-ontwerp]")).toContainText("Rooktest");
  await expect(page.locator("[data-ontwerp]")).toContainText("3 gaten");
});

test("Bibliotheek → Export: lotus importeren en alle bestanden maken", async ({ page }) => {
  await page.goto("/");
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importeren .json" }).click();
  const tekst = readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8");
  await (await kiezer).setFiles({ name: "lotus.json", mimeType: "application/json", buffer: Buffer.from(tekst) });
  await page.locator("[data-ontwerp]").first().click();
  await page.getByRole("button", { name: "Naar Export" }).click();
  await page.getByRole("button", { name: "Exporteren" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: \d+ bestanden\.$/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("a[download$='.pdf']").first()).toBeVisible();
});
