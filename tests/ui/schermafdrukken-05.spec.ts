// Plan 0.5, hoofdstuk 10: schermafdrukken in docs/0.5/ (na Y2, Y3, Y4, Y9, Y10).
// Alleen met SCHERMAFDRUK=1 (npx playwright test schermafdrukken-05), anders overgeslagen.
import { expect, test } from "@playwright/test";

test.skip(!process.env.SCHERMAFDRUK, "alleen met SCHERMAFDRUK=1");
test.use({ viewport: { width: 1400, height: 900 } });

async function nieuw(page: import("@playwright/test").Page, template: string, preset = "") {
  await page.goto("/");
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator(`button[data-template="${template}"][data-preset="${preset}"]`).first().click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
}

test("Y2: palet en penseel (O3, sjabloon Deksel / bak / binnen, penseel 2)", async ({ page }) => {
  await nieuw(page, "o3");
  await page.getByTestId("toewijzing").getByRole("button", { name: "Deksel / bak / binnen" }).click();
  await page.getByRole("button", { name: "Deksel / bak / binnen" }).blur();
  await page.keyboard.press("2");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/0.5/y2-palet-penseel.png" });
});

test("Y3: chitsu A half open met scharnieren", async ({ page }) => {
  await nieuw(page, "chitsuA", "");
  await page.getByRole("button", { name: "Scharnieren" }).click();
  await page.getByRole("button", { name: "Half open" }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/0.5/y3-chitsu-a-half-open-scharnieren.png" });
});
