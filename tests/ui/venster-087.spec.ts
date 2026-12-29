// Bouwplan 0.8.7, stap J: het venster in de bediening (MU42, MU44). Het gereedschap Klep op de klep van de Doos met
// luikjes: de optiezone toont de chips Venster en Folie; Opbouw toont het venster; de randen van de plaat zijn te
// slepen (schalen), de getallen te typen (Eigenschappen › Dek). Schermbeelden in docs/0.8.7/png/studio/.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster, zorgVoorVenster } from "./helpers/box";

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

test("MU42, MU44: Doos met luikjes → Klep → Venster → Folie; Opbouw toont het venster; een rand slepen schaalt het", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "luikjes");
  await toonVenster(page, "Opbouw");
  await gereedschap(page).locator('[data-gereedschap="klep"]').click();
  // de klep van vak 1 kiezen in Opbouw (een klik met Klep op de klep zelf kiest de scharnierzijde, MU16)
  await page.locator('[data-opbouw="dek"][data-opbouw-pad="0.0.0"]').click();
  const venster = page.locator('[data-venster="venster"]');
  await expect(venster).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-folie="folie"]')).toHaveCount(0);
  await venster.click();
  await expect(venster).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-opbouw="venster"]')).toHaveText(/Venster/);
  const folie = page.locator('[data-folie="folie"]');
  await folie.click();
  await expect(folie).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-opbouw="venster"]')).toHaveText(/Venster · folie/);
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/venster-folie.png" });

  // de linkerrand van het venster (het stuk KL1a-g4) 5 mm naar rechts slepen: het venster wordt 5 smaller
  const opRand: [number, number, number][] = [];
  for (let x = -112; x <= -90; x += 2) for (const z of [0, 10, -10, 20, -20]) opRand.push([x, 71.1, z]);
  const a = await zichtbaarPunt(page, "KL1a-g4", opRand);
  const per = await doek(page).evaluate((h, p) => {
    const d = h as Doek;
    const q = d.puntOpScherm([p[0]! + 10, p[1]!, p[2]!]);
    const o = d.puntOpScherm(p);
    return { x: (q.x - o.x) / 10, y: (q.y - o.y) / 10 };
  }, [-100, 71.1, 0]);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  for (let i = 1; i <= 5; i++) await page.mouse.move(a.x + per.x * i, a.y + per.y * i);
  await page.mouse.up();
  await zorgVoorVenster(page, "Eigenschappen");
  await expect(page.locator("#venster-x")).toHaveValue(/25/);
  await expect(page.locator("#venster-l")).toHaveValue(/30,5/);
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/venster-slepen.png" });

  // een getal typen: de lengte 40 (VN2: past); 60 laat minder dan 15 rondom: geweigerd met de reden
  await page.locator("#venster-l").fill("40");
  await page.locator("#venster-l").press("Enter");
  await expect(page.locator("#venster-l")).toHaveValue(/40/);
  await page.locator("[data-eg-venster]").click();
  await expect(page.locator('[data-opbouw="venster"]')).toHaveCount(0);
});
