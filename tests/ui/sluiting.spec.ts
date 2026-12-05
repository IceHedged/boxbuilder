// H13, SG1–SG7 (plan 0.5, Y4): pen van chitsu A 20 naar het midden slepen → beide pennen verschuiven (symmetrie);
// het paneel toont het slotje; dubbelklik = terug naar automatisch.
import { expect, test } from "@playwright/test";
import { naarStudio } from "./helpers/box";

type Info = { x: number; y: number; perMm: { x: number; y: number } };

async function nieuw(page: import("@playwright/test").Page, id: string) {
  await page.goto("/");
  await naarStudio(page);
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator(`button[data-template="${id}"]`).first().dblclick();
  await expect(page.getByRole("dialog")).not.toBeVisible();
}

async function info(page: import("@playwright/test").Page, id: string): Promise<Info> {
  return page.getByTestId("weergave3d").evaluate((el, id) => (el as HTMLElement & { sleepinfo: (id: string) => Info }).sleepinfo(id), id);
}

test("SG3, SG4, SG6: chitsu A: pen 1 20 mm naar het midden → 67 en 145, met slotje; dubbelklik = automatisch", async ({ page }) => {
  await nieuw(page, "chitsu");
  const paneel = page.getByTestId("sluitingpaneel");
  await expect(paneel.getByTestId("sluiting-plaatsen")).toContainText("46,6, 165,4");
  await expect(paneel.getByTestId("sluiting-slot")).toHaveCount(0);
  const a = await info(page, "pen1");
  const b = await info(page, "pen2");
  // naar het midden = in de richting van pen 2
  const teken = Math.sign((b.x - a.x) * a.perMm.x + (b.y - a.y) * a.perMm.y);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + teken * 20 * a.perMm.x, a.y + teken * 20 * a.perMm.y, { steps: 8 });
  await page.mouse.up();
  await expect(paneel.getByTestId("sluiting-plaatsen")).toContainText("67, 145");
  await expect(paneel.getByTestId("sluiting-slot")).toBeVisible();
  // SG6: dubbelklik op de greep = terug naar automatisch (S3)
  const n = await info(page, "pen1");
  await page.mouse.dblclick(n.x, n.y);
  await expect(paneel.getByTestId("sluiting-plaatsen")).toContainText("46,6, 165,4");
});

test("SG4: Shift tijdens slepen = alleen deze sluiting", async ({ page }) => {
  await nieuw(page, "chitsu");
  const a = await info(page, "pen1");
  const b = await info(page, "pen2");
  const teken = Math.sign((b.x - a.x) * a.perMm.x + (b.y - a.y) * a.perMm.y);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.keyboard.down("Shift");
  await page.mouse.move(a.x + teken * 20 * a.perMm.x, a.y + teken * 20 * a.perMm.y, { steps: 8 });
  await page.mouse.up();
  await page.keyboard.up("Shift");
  await expect(page.getByTestId("sluitingpaneel").getByTestId("sluiting-plaatsen")).toContainText("67, 165,4");
});

test("SP3–SP5 (plan 0.8.2, C): kabinet: Geen sluitpennen → geen pen en lus in 3D; Pen en lus → alles terug", async ({ page }) => {
  await nieuw(page, "o4");
  const paneel = page.getByTestId("sluitingpaneel");
  await expect(paneel.getByText("Pen en lus")).toBeVisible();
  await expect(paneel.getByTestId("sluiting-pen-en-lus")).toBeChecked();
  await expect.poll(async () => (await info(page, "pen1")) !== null).toBe(true);
  await paneel.getByText("Geen sluitpennen").click();
  // SP4: het paneel blijft, zonder plaatsen, symmetrie en "Automatisch"
  await expect(paneel).toBeVisible();
  await expect(paneel.getByTestId("sluiting-geen")).toBeChecked();
  await expect(paneel.getByTestId("sluiting-plaatsen")).toHaveCount(0);
  await expect(paneel.getByText("Symmetrie", { exact: false })).toHaveCount(0);
  await expect.poll(async () => info(page, "pen1")).toBeNull();
  expect(await info(page, "lus1")).toBeNull();
  await paneel.getByText("Pen en lus").click();
  await expect(paneel.getByTestId("sluiting-plaatsen")).toBeVisible();
  await expect.poll(async () => (await info(page, "pen1")) !== null).toBe(true);
  expect(await info(page, "lus1")).not.toBeNull();
});

test("SP3: chitsu toont geen keuze voor de sluitpennen (B2)", async ({ page }) => {
  await nieuw(page, "chitsu");
  await expect(page.getByTestId("sluitingpaneel")).toBeVisible();
  await expect(page.getByTestId("sluiting-geen")).toHaveCount(0);
});
