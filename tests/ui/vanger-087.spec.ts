// Bouwplan 0.8.7, stap H: de ladevanger in de bediening (MU41). Het gereedschap Sluiting (M) op een lade: een klik zet
// de ladevanger aan of uit; de optiezone toont magneet, paar en "Automatisch"; slepen verplaatst een paar binnen MG6.
// Schermbeelden in docs/0.8.7/png/studio/.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & {
  puntOpScherm: (p: number[]) => { x: number; y: number };
  blokOp: (x: number, y: number) => string | null;
  sleepinfo: (id: string) => { x: number; y: number; perMm: { x: number; y: number } } | null;
};

// de schermbeelden zijn voor de gebruiker: scherp (deviceScaleFactor 2)
test.use({ deviceScaleFactor: 2 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

/** Het eerste punt van de lijst waar het blok `id` zichtbaar is (niet achter een ander deel). */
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

test("MU41: Sieradendoos → Sluiting → klik op de lade: ladevanger aan; staalplaatje; slepen binnen MG6; nog een klik: uit", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "sieradendoos");
  await toonVenster(page, "Opbouw");

  // MU41: Sluiting (M) op de voorkant van de lade (LV1a)
  await gereedschap(page).locator('[data-gereedschap="sluiting"]').click();
  await expect(gereedschap(page).locator('[data-gereedschap="sluiting"]')).toHaveAttribute("aria-pressed", "true");
  const punten: [number, number, number][] = [];
  for (let x = -100; x <= 100; x += 20) for (const y of [25, 35, 15]) punten.push([x, y, 82]);
  const p = await zichtbaarPunt(page, "LV1a", punten);
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);

  // de optiezone: aan, vier magneten (blok 10 × 10 × 1,5 aan), het paar, Automatisch
  const aan = page.locator("[data-vanger-aan]");
  await expect(aan).toHaveAttribute("aria-pressed", "true");
  const magneet = page.getByTestId("vanger-magneet");
  await expect(magneet).toContainText("blok 10 × 10 × 1,5");
  await expect(page.locator('[data-vanger-paar="magneet"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-vanger-auto="auto"]')).toHaveAttribute("aria-pressed", "true");

  // MG4: een schijf uit de keuzelijst
  await magneet.click();
  await page.getByRole("option", { name: "schijf Ø 10 × 1,5" }).click();
  await expect(magneet).toContainText("schijf Ø 10 × 1,5");
  // MG3: een staalplaatje in de lade
  await page.locator('[data-vanger-paar="staal"]').click();
  await expect(page.locator('[data-vanger-paar="staal"]')).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/vanger-aan.png" });

  // MU41, MG6: slepen aan de magneet in de achtergrens (vanger1.1, in de achterwand B): ver naar links, hij stopt op de rand
  const info = await doek(page).evaluate((h) => (h as Doek).sleepinfo("vanger1.1"));
  expect(info).not.toBeNull();
  const opbouw = page.locator('[data-opbouw="lade"]');
  await page.mouse.move(info!.x, info!.y);
  await page.mouse.down();
  await page.mouse.move(info!.x - info!.perMm.x * 200, info!.y - info!.perMm.y * 200, { steps: 8 });
  await page.mouse.up();
  // de plaats is vastgezet: Automatisch staat uit
  await expect(page.locator('[data-vanger-auto="auto"]')).toHaveAttribute("aria-pressed", "false");
  await expect(opbouw.first()).toBeVisible();
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/vanger-slepen.png" });
  // "Automatisch": de plaats van S3
  await page.locator('[data-vanger-auto="auto"]').click();
  await expect(page.locator('[data-vanger-auto="auto"]')).toHaveAttribute("aria-pressed", "true");

  // nog een klik op de lade: de ladevanger is weg
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
  await expect(aan).toHaveAttribute("aria-pressed", "false");
  await expect(magneet).toHaveCount(0);
});
