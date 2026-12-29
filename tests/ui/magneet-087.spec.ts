// Bouwplan 0.8.7, stap G: de basis Magneetdoos in de bediening (MU40) en het deel van MT37 "Basis Magneetdoos → Lade voor →
// de magneten staan boven de opening" (MG20). Schermbeelden in docs/0.8.7/png/studio/.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const doek = (page: Page) => page.getByTestId("weergave3d");
type Doek = HTMLElement & { puntOpScherm: (p: number[]) => { x: number; y: number } };
const basis = (page: Page, waarde: string) => page.locator(`[data-basis="${waarde}"]`);

// de schermbeelden zijn voor de gebruiker: scherp (deviceScaleFactor 2)
test.use({ deviceScaleFactor: 2 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

test("MU40, MT37: Basis Magneetdoos → Lade voor → de magneten staan boven de opening; een lade achter maakt Magneetdoos grijs", async ({ page }) => {
  test.setTimeout(300_000);
  await nieuwOntwerp(page, "modulair", "leeg");
  await toonVenster(page, "Opbouw");

  // MU40: Bak · Scharnierdoos · Magneetdoos; 27.31, V574 (0.9.6, stap D): en Toren · Ladetoren · Zwenkniveaus; Bak staat aan
  await expect(page.locator("[data-basis]")).toHaveCount(6);
  await expect(basis(page, "toren")).toHaveText("Toren");
  await expect(basis(page, "ladetoren")).toHaveText("Ladetoren");
  await expect(basis(page, "zwenk")).toHaveText("Zwenkniveaus");
  await expect(basis(page, "bak")).toHaveText("Bak");
  await expect(basis(page, "scharnier")).toHaveText("Scharnierdoos");
  await expect(basis(page, "magneet")).toHaveText("Magneetdoos");
  await expect(basis(page, "bak")).toHaveAttribute("aria-pressed", "true");

  // Basis Magneetdoos
  await basis(page, "magneet").click();
  await expect(basis(page, "magneet")).toHaveAttribute("aria-pressed", "true");
  // de sluiting: de magneten met hun plaats (MM10), zonder lade op de normale hoogte (11)
  const paneel = page.getByTestId("sluitingpaneel");
  await expect(paneel).toBeVisible();
  const hoogte = paneel.getByLabel("Hoogte");
  await expect(hoogte).toHaveCount(2);
  await expect(hoogte.first()).toHaveValue("11");

  // Niveau en Lade voor op niveau 1
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(300);
  const midden = await doek(page).evaluate((h) => (h as Doek).puntOpScherm([0, 5, 0]));
  await gereedschap(page).locator('[data-gereedschap="niveau"]').click();
  await page.mouse.move(midden.x, midden.y);
  await page.mouse.click(midden.x, midden.y);
  const knoop = (soort: string, pad: string) => page.locator(`[data-opbouw="${soort}"][data-opbouw-pad="${pad}"]`);
  await expect(knoop("niveau", "0.0.1")).toBeVisible();
  await knoop("niveau", "0.0.0").click();
  await gereedschap(page).locator('[data-gereedschap="lade"]').click();
  await page.mouse.move(midden.x + 2, midden.y);
  await page.mouse.click(midden.x + 2, midden.y);
  await expect(knoop("lade", "0.0.0")).toContainText("Lade voor");

  // MG20: de magneten staan boven de opening (de opening is lager dan de magneet)
  const y = Number(await hoogte.first().inputValue());
  expect(y).toBeGreaterThan(11);
  await expect(hoogte.nth(1)).toHaveValue(String(y));
  await paneel.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/magneet-basis.png" });

  // MU40, MG19: een lade achter breekt de Magneetdoos: terug naar Bak, lade achter, dan is Magneetdoos grijs met de reden
  await basis(page, "bak").click();
  await expect(basis(page, "bak")).toHaveAttribute("aria-pressed", "true");
  await knoop("lade", "0.0.0").click();
  await page.locator('[data-eg-lade-kant="achter"]').click();
  await expect(knoop("lade", "0.0.0")).toContainText("Lade achter");
  await expect(basis(page, "magneet")).toHaveAttribute("aria-disabled", "true");
  await expect(basis(page, "magneet")).toHaveAttribute("data-tip", /voorkant of aan een zijkant/);
  await basis(page, "magneet").hover();
  await page.screenshot({ path: "test-results/docs/0.8.7/png/studio/magneet-basis-grijs.png" });
  // de klik op de grijze chip verandert niets (de tip ligt over de chip: zonder wachten)
  await basis(page, "magneet").dispatchEvent("click");
  await expect(basis(page, "bak")).toHaveAttribute("aria-pressed", "true");
  await expect(knoop("lade", "0.0.0")).toContainText("Lade achter");
});
