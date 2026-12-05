// Bouwplan 0.8.4, stap G: ongedaan maken en opnieuw (6.12, OM1–OM3), materiaalprofielen (8, MP4–MP7), T5 (deel).
import { expect, test, type Page } from "@playwright/test";
import { naarStudio, nieuwOntwerp } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const opnieuw = (page: Page) => werkbalk(page).getByRole("button", { name: /^Opnieuw/ });
const eig = (page: Page) => page.locator("[data-eigenschappen]");
const profiel = (page: Page) => eig(page).getByRole("combobox", { name: "Materiaalprofiel" });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
});

test("T5 (deel), OM2: D2 breedte 170 → Ongedaan maken → 160; de tooltip noemt de handeling; Ctrl+Y = opnieuw", async ({ page }) => {
  await nieuwOntwerp(page, "d2");
  await expect(ongedaan(page)).toBeDisabled();
  await page.locator("#Bi").fill("170");
  await page.locator("#Bi").blur();
  await expect(ongedaan(page)).toBeEnabled();
  await expect(ongedaan(page)).toHaveAttribute("aria-label", "Ongedaan maken: breedte 170 (Ctrl+Z)");
  await ongedaan(page).click();
  await expect(page.locator("#Bi")).toHaveValue("160");
  await expect(opnieuw(page)).toHaveAttribute("aria-label", "Opnieuw: breedte 170 (Ctrl+Y)");
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("Control+y");
  await expect(page.locator("#Bi")).toHaveValue("170");
  await page.keyboard.press("Control+z");
  await expect(page.locator("#Bi")).toHaveValue("160");
  await page.keyboard.press("Control+Shift+z");
  await expect(page.locator("#Bi")).toHaveValue("170");
  // het menu Bewerken noemt de handeling ook
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Bewerken" }).click();
  await expect(page.getByRole("menuitem", { name: /Ongedaan maken: breedte 170/ })).toBeVisible();
});

test("OM1: typen in een veld = één stap", async ({ page }) => {
  const li = page.locator("#Li");
  await li.fill("1");
  await li.fill("12");
  await li.fill("120");
  await li.blur();
  await expect(ongedaan(page)).toBeEnabled();
  await ongedaan(page).click();
  await expect(li).toHaveValue("112");
  await expect(ongedaan(page)).toBeDisabled();
});

test("OM3: Nieuw (een template openen) wist de geschiedenis", async ({ page }) => {
  await page.locator("#Li").fill("120");
  await page.locator("#Li").blur();
  await expect(ongedaan(page)).toBeEnabled();
  await nieuwOntwerp(page, "o1");
  await expect(ongedaan(page)).toBeDisabled();
});

test("MP4, MP5, MP7: profiel kiezen in één stap; een waarde wijzigen = •; bijwerken en als nieuw bewaren", async ({ page }) => {
  // MP7: een nieuw ontwerp krijgt het standaardprofiel
  await nieuwOntwerp(page, "o1");
  await expect(profiel(page).locator("option:checked")).toHaveText("Standaard");
  await eig(page).getByRole("group", { name: "Niveau" }).getByRole("button", { name: "Alles" }).click();
  await page.locator("#t").fill("2,5");
  await page.locator("#t").blur();
  await expect(profiel(page).locator("option:checked")).toHaveText("Standaard •");
  await eig(page).getByRole("button", { name: "Als nieuw profiel bewaren" }).click();
  await expect(profiel(page).locator("option:checked")).toHaveText("Standaard 2");
  // OM1: een stap na 400 ms rust (anders zijn t = 2,5 en terug naar Standaard samen geen verandering)
  await page.waitForTimeout(450);
  await profiel(page).selectOption({ label: "Standaard" });
  await expect(page.locator("#t")).toHaveValue("2");
  // MP4: het kiezen is één stap
  await ongedaan(page).click();
  await expect(page.locator("#t")).toHaveValue("2,5");
  await expect(profiel(page).locator("option:checked")).toHaveText("Standaard 2");
  // Profiel bijwerken
  await page.locator("#o").fill("18");
  await page.locator("#o").blur();
  await expect(profiel(page).locator("option:checked")).toHaveText("Standaard 2 •");
  await eig(page).getByRole("button", { name: "Profiel bijwerken" }).click();
  await expect(profiel(page).locator("option:checked")).toHaveText("Standaard 2");
});

test("MP6: Bekleden › Materiaalprofielen…: nieuw, hernoemen, dupliceren, verwijderen, standaard", async ({ page }) => {
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Bekleden" }).click();
  await page.getByRole("menuitem", { name: /Materiaalprofielen/ }).click();
  const d = page.getByRole("dialog", { name: "Materiaalprofielen" });
  await expect(d.locator("[data-profiel]")).toHaveCount(1);
  await d.getByRole("button", { name: "Nieuw" }).click();
  await expect(d.locator("[data-profiel]")).toHaveCount(2);
  const tweede = d.locator("[data-profiel]").nth(1);
  await tweede.getByRole("textbox", { name: "Naam" }).fill("Dun");
  await tweede.getByRole("textbox", { name: "Naam" }).blur();
  await tweede.getByRole("button", { name: "Dupliceren" }).click();
  await expect(d.locator("[data-profiel]")).toHaveCount(3);
  await tweede.getByRole("radio", { name: "Standaard voor nieuwe ontwerpen" }).check();
  await d.locator("[data-profiel]").nth(2).getByRole("button", { name: "Verwijderen" }).click();
  await expect(d.locator("[data-profiel]")).toHaveCount(2);
  await d.getByRole("button", { name: "Sluiten" }).first().click();
  // MP7: het nieuwe standaardprofiel
  await nieuwOntwerp(page, "o2");
  await expect(profiel(page).locator("option:checked")).toHaveText("Dun");
});
