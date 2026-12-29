// Plan 0.5, hoofdstuk 10: schermafdrukken in docs/0.5/ (na Y2, Y3, Y4, Y9, Y10).
// Alleen met SCHERMAFDRUK=1 (npx playwright test schermafdrukken-05), anders overgeslagen.
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu, inStudio, openDicht } from "./helpers/box";
import { kiesUit } from "./helpers/keuzelijst";

test.skip(!process.env.SCHERMAFDRUK, "alleen met SCHERMAFDRUK=1");
test.use({ viewport: { width: 1400, height: 900 } });

async function nieuw(page: import("@playwright/test").Page, template: string, preset = "") {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator(`button[data-template="${template}"][data-preset="${preset}"]`).first().dblclick();
  await inStudio(page);
}

test("Y2: palet en penseel (O3, sjabloon Deksel / bak / binnen, penseel 2)", async ({ page }) => {
  await nieuw(page, "o3");
  await page.getByTestId("toewijzing").getByRole("button", { name: "Deksel / bak / binnen" }).click();
  await page.getByRole("button", { name: "Deksel / bak / binnen" }).blur();
  await page.keyboard.press("2");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "test-results/docs/0.5/y2-palet-penseel.png" });
});

test("Y3: chitsu A half open met scharnieren", async ({ page }) => {
  await nieuw(page, "chitsu", "A");
  await page.getByRole("button", { name: "Scharnieren" }).click();
  await page.getByRole("button", { name: "Half open" }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "test-results/docs/0.5/y3-chitsu-a-half-open-scharnieren.png" });
});

test("Y4: pen van chitsu A slepen (symmetrie, slotje)", async ({ page }) => {
  await nieuw(page, "chitsu", "A");
  // camera rond: kijk op de kant van S1 (de lussen)
  const doek = (await page.locator("canvas").boundingBox())!;
  await page.mouse.move(doek.x + doek.width - 40, doek.y + doek.height - 60);
  await page.mouse.down();
  await page.mouse.move(doek.x + doek.width - 40 + 330, doek.y + doek.height - 80, { steps: 12 });
  await page.mouse.up();
  type Info = { x: number; y: number; perMm: { x: number; y: number } };
  const info = (id: string) => page.getByTestId("weergave3d").evaluate((el, id) => (el as HTMLElement & { sleepinfo: (id: string) => Info }).sleepinfo(id), id);
  const a = await info("pen1");
  const b = await info("pen2");
  const teken = Math.sign((b.x - a.x) * a.perMm.x + (b.y - a.y) * a.perMm.y);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + teken * 20 * a.perMm.x, a.y + teken * 20 * a.perMm.y, { steps: 8 });
  await page.mouse.up();
  const n = await info("pen1");
  await page.mouse.move(n.x, n.y);
  await page.waitForTimeout(300);
  await page.screenshot({ path: "test-results/docs/0.5/y4-pen-slepen.png" });
});

test("Y9: chitsu B open (kopkleppen van bord, linnen in één stuk)", async ({ page }) => {
  await nieuw(page, "chitsu", "B");
  await openDicht(page);
  await page.getByRole("slider", { name: "Open – dicht" }).fill("1");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "test-results/docs/0.5/y9-chitsu-b-open.png" });
});

test("Y10: D7 kappen open, klep open", async ({ page }) => {
  await nieuw(page, "d7");
  await page.getByRole("slider", { name: "Kappen" }).fill("1");
  await openDicht(page);
  await page.getByRole("slider", { name: "Open – dicht" }).fill("1");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "test-results/docs/0.5/y10-d7-kappen-open.png" });
});

test("Y11: veelhoekbak, 8 zijden, kraag + deksel, deksel open", async ({ page }) => {
  await nieuw(page, "veelhoek");
  await kiesUit(page.getByRole("combobox", { name: "Bovenkant" }), 2);
  await openDicht(page);
  await page.locator("[data-open-dicht]").getByRole("slider", { name: "Deksel" }).fill("1");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "test-results/docs/0.5/y11-veelhoekbak-kraag.png" });
});
