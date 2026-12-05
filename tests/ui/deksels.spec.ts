// Plan 0.5, 8.3 en 8.4 (Y8): O1 "Heeft deksel"; bakkentoren hd vastzetten en sd.
import { expect, test } from "@playwright/test";
import { naarStudio } from "./helpers/box";

async function nieuw(page: import("@playwright/test").Page, id: string, preset = "") {
  await page.goto("/");
  await naarStudio(page);
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator(`button[data-template="${id}"][data-preset="${preset}"]`).dblclick();
  await expect(page.getByRole("dialog")).not.toBeVisible();
}

test("8.3: O1 Heeft deksel → F 230,5 × 155,5; hd 15 vast te zetten", async ({ page }) => {
  await nieuw(page, "o1");
  await expect(page.locator("#hd")).toHaveCount(0);
  await page.getByLabel("Heeft deksel").check();
  await expect(page.getByRole("row", { name: /^F\b/ })).toContainText("230,5 × 155,5");
  await expect(page.locator("#hd")).toHaveValue("15");
});

test("8.4: bakkentoren D5: hd vastzetten en sd", async ({ page }) => {
  await nieuw(page, "bakkentoren", "d5");
  const paneel = page.getByTestId("bt-deksel");
  await expect(paneel.locator("#bt-hd")).toHaveValue("56");
  await paneel.getByRole("checkbox").check();
  await paneel.locator("#bt-hd").fill("40");
  await paneel.locator("#bt-sd").fill("2");
  await expect(page.getByRole("row", { name: /^H\b/ })).toContainText("131 × 42");
});
