// Plan 0.5, 8.3 en 8.4 (Y8): O1 "Heeft deksel"; bakkentoren hd vastzetten en sd.
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu, inStudio, toonVenster } from "./helpers/box";

async function nieuw(page: import("@playwright/test").Page, id: string, preset = "") {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator(`button[data-template="${id}"][data-preset="${preset}"]`).dblclick();
  await inStudio(page);
  await toonVenster(page, "Stuklijst"); // 0.8.4, 6.8: de kartondelen staan in het venster Stuklijst
}

test("8.3: O1 Heeft deksel → F 230,5 × 155,5; hd 15 vast te zetten", async ({ page }) => {
  await nieuw(page, "o1");
  await expect(page.locator("#hd")).toHaveCount(0);
  await page.getByLabel("Heeft deksel").check();
  await expect(page.getByRole("row", { name: /^F\b/ })).toContainText("230,5 × 155,5");
  // 0.8.4, EV2: een berekende maat staat onder Alles
  await page.locator("[data-eigenschappen]").getByRole("button", { name: "Alles" }).click();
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
