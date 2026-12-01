// Plan 0.7.1, W6: rooktest van de wikkel in Export, in de gebouwde app (WT-8 in het scherm, WE1–WE9).
import { expect, test } from "@playwright/test";
import { importeer, maakPng } from "./helpers/stab";
import { zet } from "./helpers/studio";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }, { name: "boxbuilder.taal", value: "nl" }] }] } });

test("WZ2: een patroon van 210 mm heeft geen deel Wikkel en geen vinkje", async ({ page }) => {
  await importeer(page, "lotus");
  await expect(page.getByRole("region", { name: "Export" })).toBeVisible();
  await expect(page.locator("[data-wikkel]")).toHaveCount(0);
  await expect(page.getByText("Wikkel (PDF)")).toHaveCount(0);
});

test("patroon 99 mm: deel Wikkel, voorbeeld, eigen afbeelding, fout bij een onleesbaar bestand, exporteren", async ({ page }) => {
  await importeer(page, "tortoise-99");
  await page.locator("[data-wikkel-tandwiel]").click(); // plan UI-vernieuwing: het wikkelpaneel achter het tandwiel
  const deel = page.locator("section[data-wikkel]");
  await expect(deel).toBeVisible();
  await expect(deel.getByRole("heading", { level: 3 })).toContainText("Wikkel voor rug 99 mm");
  // WE2: de naam is de titel, de merknaam "Atelier Zadoks"
  await expect(deel.getByLabel("Merknaam")).toHaveValue("Atelier Zadoks");
  await expect(deel.getByLabel("Naam van de binding")).toHaveValue(/tortoise/i);
  // WE7: het voorbeeld heeft zes wikkels met de tekening van het patroon
  const vel = deel.locator("[data-vel] svg");
  await expect(vel).toBeVisible();
  await expect(vel.locator("[data-wikkel]")).toHaveCount(6);
  await expect(vel.locator("polyline")).not.toHaveCount(0);
  await deel.getByLabel("Naam van de binding").fill("Schildpadschil");
  await deel.getByLabel("Merknaam").fill("Atelier Test");
  await expect(vel.locator("text", { hasText: "Schildpadschil" })).toHaveCount(6);
  // WE3/WE4: een eigen afbeelding; WA3: de gedrukte maat
  await deel.locator('input[type="file"]').setInputFiles({ name: "x.png", mimeType: "image/png", buffer: maakPng(1000, 200) });
  await expect(deel.locator("[data-maat]")).toHaveText("Afbeelding wordt 85,0 mm lang en 17,0 mm diep gedrukt.");
  await expect(vel.locator("image")).toHaveCount(6);
  await deel.getByLabel("Rugkant van de afbeelding").selectOption("boven");
  // WE5: een bestand dat geen afbeelding is: melding, de oude keuze blijft
  await deel.locator('input[type="file"]').setInputFiles({ name: "x.txt", mimeType: "text/plain", buffer: Buffer.from("geen afbeelding") });
  await expect(deel.getByRole("alert")).toContainText("Probeer een PNG, JPG of SVG");
  await expect(deel.locator("[data-maat]")).toBeVisible();
  // WE6: snijlijnen uit
  await deel.getByLabel("Snijlijnen").uncheck();
  await expect(vel.locator("[data-snij]")).toHaveCount(0);
  // WE9: exporteren maakt `<naam> – wikkel 99.pdf`
  await zet(page.getByRole("switch", { name: "Wikkel (PDF)" }), true);
  await page.getByRole("button", { name: "Exporteren" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: \d+ bestanden\.$/ })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("a[download$='wikkel 99.pdf']")).toHaveCount(1);
});
