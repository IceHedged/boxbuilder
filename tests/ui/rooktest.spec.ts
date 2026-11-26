// Bouwplan H1: UI-rooktest. Start de app in de browser en loopt de hoofdschermen langs.
import { expect, test } from "@playwright/test";

// Elke test krijgt een nieuwe browsercontext: lege opslag, dus de taal volgt de locale (nl-NL).
test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("start in het Nederlands met een doosje met kraag", async ({ page }) => {
  await expect(page).toHaveTitle(/Doosje met kraag – Boxbuilder/);
  await expect(page.getByRole("button", { name: "Nieuw" })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  // H1: bodem A = Li × Wi
  await expect(page.getByRole("row", { name: /Bodem/ })).toContainText("112 × 72");
});

test("taalkeuze: Engels en terug", async ({ page }) => {
  await page.getByRole("combobox", { name: "Taal" }).selectOption("en");
  await expect(page.getByRole("button", { name: "New" })).toBeVisible();
  await expect(page.getByText("Board parts")).toBeVisible();
  await page.getByRole("combobox", { name: "Language" }).selectOption("nl");
  await expect(page.getByRole("button", { name: "Nieuw" })).toBeVisible();
});

test("Li wijzigen: kartondelen rekenen direct mee", async ({ page }) => {
  const li = page.locator("#Li");
  await li.fill("150");
  await expect(page.getByRole("row", { name: /Bodem/ })).toContainText("150 × 72");
  await expect(page.getByRole("row", { name: /Lange wand/ }).first()).toContainText("154 × 68");
  // ongeldige invoer wordt rood en verandert niets
  await li.fill("abc");
  await expect(li).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("row", { name: /Bodem/ })).toContainText("150 × 72");
});

test("uitslagen en papier", async ({ page }) => {
  await page.getByRole("tab", { name: "Uitslagen" }).click();
  await expect(page.getByText("Kruis – Buiten bak · 286 × 246")).toBeVisible();
  await page.getByRole("tab", { name: "Papier" }).click();
  await expect(page.getByText("Status per papiersoort", { exact: false })).toBeVisible();
  await expect(page.getByText("Geen maat").first()).toBeVisible();
  // vel toevoegen en maat invullen: bouwplan M5, vel 385 × 245 → kruis bak past niet (246 > 245), met reden
  await page.getByRole("button", { name: "+ vel" }).first().click();
  await page.locator("#p1-v0-b").fill("385");
  await page.locator("#p1-v0-h").fill("245");
  await expect(page.getByText("246 > 245", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Sierpapier/ })).not.toContainText("Geen maat");
});

test("deksel open en dicht", async ({ page }) => {
  await page.getByRole("button", { name: "Deksel open" }).click();
  await expect(page.getByRole("button", { name: "Deksel dicht" })).toBeVisible();
});

test("templatekeuze: O1 vakkenbak (plan 0.2, 2.4)", async ({ page }) => {
  await page.getByRole("button", { name: "Nieuw" }).click();
  await expect(page.getByRole("dialog", { name: "Kies een template" })).toBeVisible();
  await page.locator('button[data-template="o1"][data-preset=""]').click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  // H11.6: O1 buiten 229 × 154 × 37; kort schot 73,5 × 33,5 (4×)
  await expect(page.getByText("229 × 154 × 37")).toBeVisible();
  await expect(page.getByRole("row", { name: /Kort schot/ })).toContainText("73,5 × 33,5");
  await page.locator("#Li").fill("250");
  await expect(page.getByRole("row", { name: /Doorlopend schot/ })).toContainText("249,5 × 33,5");
});

test("templatekeuze: O2 scharnierdoos", async ({ page }) => {
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator('button[data-template="o2"]').first().click();
  await expect(page.getByText("145,5 × 102 × 30,5")).toBeVisible();
});
