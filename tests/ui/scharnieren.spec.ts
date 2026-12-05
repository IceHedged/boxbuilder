// H21 (plan 0.5, Y3): weergave "Scharnieren" (SZ1–SZ5).
import { expect, test } from "@playwright/test";
import { naarStudio } from "./helpers/box";

async function nieuw(page: import("@playwright/test").Page, id: string) {
  await page.goto("/");
  await naarStudio(page);
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator(`button[data-template="${id}"]`).first().dblclick();
  await expect(page.getByRole("dialog")).not.toBeVisible();
}

test("SZ1, SZ2, SZ4, SZ5: chitsu A: Scharnieren aan (sneltoets S), legenda, half open", async ({ page }) => {
  await nieuw(page, "chitsu");
  const weergave = page.getByTestId("weergave3d");
  await expect(page.getByTestId("scharnier-legenda")).toHaveCount(0);
  await page.locator("canvas").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("s");
  await expect(page.getByRole("button", { name: "Scharnieren" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("scharnier-legenda")).toBeVisible();
  // SZ2: de stroken in de accentkleur
  await expect(weergave).toHaveAttribute("data-kleuren", /#d6336c/);
  await page.getByRole("button", { name: "Half open" }).click();
  await expect(weergave).toHaveAttribute("data-half-open", "45");
  // de schuif zet "Half open" uit
  await page.getByRole("slider", { name: "Open – dicht" }).fill("0.2");
  await expect(weergave).toHaveAttribute("data-half-open", "");
  // S werkt niet tijdens typen in een veld (de schuif heeft de focus)
  await page.keyboard.press("s");
  await expect(page.getByTestId("scharnier-legenda")).toBeVisible();
  await page.locator("canvas").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("s");
  await expect(page.getByTestId("scharnier-legenda")).toHaveCount(0);
});

test("SZ1: templates zonder scharnier hebben geen schakelaar", async ({ page }) => {
  await nieuw(page, "o1");
  await expect(page.getByRole("button", { name: "Scharnieren" })).toHaveCount(0);
});
