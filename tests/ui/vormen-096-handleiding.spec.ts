// Bouwplan 0.9, ronde 0.9.5 "nieuwe vormen" (versie 0.9.6), stap E (RP5, V585, V592): de toren met een klep op bak 2 in
// de app: de stuklijst, de uitslagen en de bouwvolgorde noemen de bak, en de chip Handleiding is goed.
import { expect, test } from "@playwright/test";
import { nieuwOntwerp, toonVenster } from "./helpers/box";

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });

test("toren met een klep op bak 2: namen met de bak; de handleiding is goed", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  const doek = page.getByTestId("weergave3d");
  type Doek = HTMLElement & { blokIds: () => string[]; blokMidden: (id: string) => [number, number, number] | null; puntOpScherm: (p: [number, number, number]) => { x: number; y: number } };
  const ids = () => doek.evaluate((h) => (h as Doek).blokIds());
  await page.locator('[data-basis="toren"]').click();
  await expect.poll(ids).toContain("L5A");
  await page.locator("#n").fill("2");
  await page.locator("#n").blur();
  await expect.poll(ids).not.toContain("L5A");
  await page.getByTestId("bakkentoren").getByRole("radio", { name: "Deksel" }).check();
  await page.locator('[data-werk-romp="laag2"]').first().click();
  await page.locator("[data-alleen-romp]").first().click();
  await page.locator('[data-gereedschap="klep"]').click();
  await page.keyboard.press("Control+0");
  await page.waitForTimeout(500);
  const p = await doek.evaluate((h) => {
    const m = (h as Doek).blokMidden("L2A")!;
    return (h as Doek).puntOpScherm([m[0], m[1] + 3, m[2]]);
  });
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
  await expect.poll(ids).toContain("laag2~KL1a");
  await page.keyboard.press("Escape");
  await toonVenster(page, "Stuklijst");
  await expect(page.locator('[data-testid="stuklijst"] tr[data-regel^="KL1T2"] td').first()).toHaveText("Klep · Bak 2");
  await toonVenster(page, "Bouwvolgorde");
  await expect(page.locator("[data-bouwvolgorde] li", { hasText: "Bak 2: Bak bouwen" })).toHaveCount(1);
  await expect(page.locator("[data-bouwvolgorde] li", { hasText: /^\d+\s*Bakken verlijmen/ })).toHaveCount(1);
  await page.keyboard.press("F6");
  await expect(page.locator('section[data-vlak="laag2~bak.buiten"] h2')).toContainText("Bak 2 · Bak buiten");
  await expect(page.locator("[data-handleiding]")).toHaveAttribute("data-handleiding", "goed", { timeout: 60_000 });
});

test("zwenkniveaus: de armen in de uitslagen, de volgorde van ZN3 en een goede handleiding (V601–V604)", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await expect(page.locator('[data-basis="zwenk"]')).toHaveAttribute("aria-pressed", "true");
  await toonVenster(page, "Bouwvolgorde");
  const stappen = page.locator("[data-bouwvolgorde] li");
  for (const naam of ["Arm: gaten voor de splitpennen", "Armen op de doos", "Zwenkbakken op de armen"]) await expect(stappen.filter({ hasText: naam }), naam).toHaveCount(1);
  await page.keyboard.press("F6");
  await expect(page.locator('section[data-vlak="arm.buiten"] h2')).toContainText("Armen");
  await expect(page.locator("[data-handleiding]")).toHaveAttribute("data-handleiding", "goed", { timeout: 60_000 });
});
