// H21 (plan 0.5, Y3): weergave "Scharnieren" (SZ1–SZ5).
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu, inStudio, openDicht } from "./helpers/box";

async function nieuw(page: import("@playwright/test").Page, id: string) {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator(`button[data-template="${id}"]`).first().dblclick();
  await inStudio(page);
}

test("SZ1, SZ2, SZ4, SZ5: chitsu A: Scharnieren aan (sneltoets S), legenda, half open", async ({ page }) => {
  await nieuw(page, "chitsu");
  const weergave = page.getByTestId("weergave3d");
  await expect(page.getByTestId("scharnier-legenda")).toHaveCount(0);
  await page.locator("canvas").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("s");
  await expect(page.getByRole("button", { name: "Scharnieren tonen (S)" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("scharnier-legenda")).toBeVisible();
  // SZ2: de stroken in de accentkleur
  await expect(weergave).toHaveAttribute("data-kleuren", /#e34234/); // 0.8.4: vermiljoen uit het thema
  await page.getByRole("button", { name: "Half open" }).click();
  await expect(weergave).toHaveAttribute("data-half-open", "45");
  // de schuif zet "Half open" uit
  await openDicht(page);
  await page.getByRole("slider", { name: "Open – dicht" }).fill("0.2");
  await expect(weergave).toHaveAttribute("data-half-open", "");
  // S werkt niet tijdens typen in een veld (de schuif heeft de focus)
  await page.keyboard.press("s");
  await expect(page.getByTestId("scharnier-legenda")).toBeVisible();
  await page.locator("canvas").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("s");
  await expect(page.getByTestId("scharnier-legenda")).toHaveCount(0);
});

test("SZ1: templates zonder scharnier: de schakelaar is grijs (0.8.4: vaste plaats in de werkbalk)", async ({ page }) => {
  await nieuw(page, "o1");
  await expect(page.getByRole("button", { name: "Scharnieren tonen (S)" })).toBeDisabled();
});
