// Plan 0.2, opdracht na T5: schermafdrukken van het paneel "Vakken" in docs/0.2/.
// Alleen met SCHERMAFDRUK=1 (npx playwright test schermafdrukken), anders overgeslagen.
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu, openDicht, zorgVoorVenster } from "./helpers/box";

test.skip(!process.env.SCHERMAFDRUK, "alleen met SCHERMAFDRUK=1");
test.use({ viewport: { width: 1400, height: 900 } });

async function nieuw(page: import("@playwright/test").Page, template: string) {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator(`button[data-template="${template}"][data-preset=""]`).dblclick();
}

async function typ(page: import("@playwright/test").Page, n: number) {
  await page.locator("#aantal-vakken").fill(String(n));
  await page.waitForTimeout(400);
}

test("n = 6 op O1", async ({ page }) => {
  await nieuw(page, "o1");
  await typ(page, 6);
  await expect(page.locator(".variant")).toHaveCount(8);
  await page.screenshot({ path: "test-results/docs/0.2/vakken-o1-n6.png" });
});

test("n = 3 op O2", async ({ page }) => {
  await nieuw(page, "o2");
  await page.locator('[data-segment="bak"]').click();
  await typ(page, 3);
  await page.locator(".variant").nth(1).click();
  await page.screenshot({ path: "test-results/docs/0.2/vakken-o2-n3.png" });
});

test("een gesleept schot", async ({ page }) => {
  await nieuw(page, "o1");
  const schot = page.locator("rect.schot").first();
  await schot.scrollIntoViewIfNeeded();
  const b = (await schot.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 25, b.y + b.height / 2, { steps: 5 });
  await page.screenshot({ path: "test-results/docs/0.2/vakken-o1-slepen.png" });
  await page.mouse.up();
  await page.getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/docs/0.2/vakken-o1-gesleept-bovenaanzicht.png" });
});

// Plan 0.3, opdracht na W6: paneel "Papier" (O3 met sjabloon "Deksel / bak / binnen") in docs/0.3/.
test("paneel Papier: O3 met sjabloon Deksel / bak / binnen", async ({ page }) => {
  await nieuw(page, "o3");
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8; O-097-41 (0.9.7, stap E)
  const toewijzing = page.getByTestId("toewijzing");
  await toewijzing.getByRole("button", { name: "Deksel / bak / binnen" }).click();
  await toewijzing.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/docs/0.3/papier-o3-sjabloon-dicht.png" });
  await openDicht(page);
  const schuif = page.getByRole("slider", { name: "Open – dicht" });
  await schuif.fill("0.8");
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/docs/0.3/papier-o3-sjabloon-open.png" });
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/docs/0.3/papier-o3-papiersoorten.png" });
});

// Plan 0.4, opdracht na X4: bakkentoren D1 met 5 lagen half open, in docs/0.4/.
test("bakkentoren D1 met 5 lagen half open", async ({ page }) => {
  await nieuw(page, "bakkentoren");
  await openDicht(page);
  await page.getByRole("slider", { name: "Open – dicht" }).fill("0.5");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "test-results/docs/0.4/bakkentoren-d1-half-open.png" });
});

// Plan 0.4, opdracht na X6: paneel Deellijn met D3, in docs/0.4/.
test("paneel Deellijn met D3", async ({ page }) => {
  await nieuw(page, "d3");
  const paneel = page.getByTestId("deellijn");
  await paneel.scrollIntoViewIfNeeded();
  await paneel.getByRole("slider", { name: "Open" }).fill("45");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "test-results/docs/0.4/deellijn-d3.png" });
  await paneel.locator("#dl-hk").fill("106");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "test-results/docs/0.4/deellijn-d3-botsing.png" });
});
