// Bouwplan 0.8.7, stap I: de magneet op een klep en een deurtje in de bediening (MU41, MG23, MG24). Het gereedschap
// Sluiting (M) op de klep of het deurtje: een klik zet de magneet aan of uit; de optiezone toont de chip "Magneet",
// de magneet, het paar en "Automatisch". Schermbeelden in docs/0.8.7/png/studio/.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { puntOpScherm: (p: number[]) => { x: number; y: number }; blokOp: (x: number, y: number) => string | null };

test.use({ deviceScaleFactor: 2 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

/** Het eerste punt van de lijst waar het blok `id` zichtbaar is. */
async function zichtbaarPunt(page: Page, id: string, punten: [number, number, number][]) {
  const p = await doek(page).evaluate(
    (h, { id, punten }) => {
      const d = h as Doek;
      return punten.map((q) => d.puntOpScherm(q)).find((s) => d.blokOp(s.x, s.y) === id) ?? null;
    },
    { id, punten },
  );
  expect(p, `${id} is nergens zichtbaar`).not.toBeNull();
  return p!;
}

test("MU41: Doos met luikjes → Sluiting → klik op de klep: magneet aan (magneetvlak); op het deurtje: aan; nog een klik: uit", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "luikjes");
  await toonVenster(page, "Opbouw");
  await gereedschap(page).locator('[data-gereedschap="sluiting"]').click();
  await expect(gereedschap(page).locator('[data-gereedschap="sluiting"]')).toHaveAttribute("aria-pressed", "true");

  // de klep (KL1a, bovenkant op 71,1)
  const opKlep: [number, number, number][] = [];
  for (let x = -110; x <= -50; x += 10) for (const z of [0, 20, -20, 35]) opKlep.push([x, 71.1, z]);
  const k = await zichtbaarPunt(page, "KL1a", opKlep);
  await page.mouse.move(k.x, k.y);
  await page.mouse.click(k.x, k.y);
  const aan = page.locator("[data-vanger-aan]");
  await expect(aan).toHaveAttribute("aria-pressed", "true");
  await expect(aan).toContainText("Magneet");
  await expect(page.getByTestId("vanger-magneet")).toContainText("blok 10 × 10 × 1,5");
  await expect(page.locator('[data-vanger-paar="magneet"]')).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/magneet-klep.png" });

  // het deurtje (DE1a, buitenkant op z = 47)
  const opDeur: [number, number, number][] = [];
  for (let x = 55; x <= 105; x += 10) for (const y of [36, 25, 45]) opDeur.push([x, y, 47]);
  const d = await zichtbaarPunt(page, "DE1a", opDeur);
  await page.mouse.move(d.x, d.y);
  await page.mouse.click(d.x, d.y);
  await expect(aan).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-vanger-paar="staal"]').click();
  await expect(page.locator('[data-vanger-paar="staal"]')).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/magneet-deurtje.png" });

  // nog een klik op het deurtje: de magneet is weg
  await page.mouse.move(d.x, d.y);
  await page.mouse.click(d.x, d.y);
  await expect(aan).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByTestId("vanger-magneet")).toHaveCount(0);
});
