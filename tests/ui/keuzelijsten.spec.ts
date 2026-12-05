// Controle 0.8.4 (opmerking van de gebruiker): geen systeemvensters na een handeling. De keuzelijst, de kleurkiezer en
// het voorstelveld zijn van de app (Keuzelijst, Kleurkiezer, Voorstelveld in src/gedeeld/ui/raam/).
import { expect, test, type Page } from "@playwright/test";
import { inStudio, naarStudio } from "./helpers/box";

async function nieuw(page: Page) {
  await page.goto("/");
  await naarStudio(page);
  await page.reload();
  await page.locator('button[data-template="o2"][data-preset=""]').dblclick();
  await inStudio(page);
}

async function vellen(page: Page) {
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
}

test("keuzelijst: lijst van de app, pijlen en Enter kiezen, Esc sluit zonder te kiezen, klik ernaast sluit", async ({ page }) => {
  await nieuw(page);
  await vellen(page);
  await expect(page.locator("select")).toHaveCount(0);
  const soort = page.locator(".soort").first().getByRole("combobox", { name: "Soort" });
  await expect(soort).toHaveAttribute("data-waarde", "papier");
  // openen met een klik: een listbox in de stijl van de app, de huidige keuze met een vinkje
  await soort.click();
  const lijst = page.locator(`[id="${await soort.getAttribute("aria-controls")}"]`);
  await expect(lijst).toBeVisible();
  await expect(soort).toHaveAttribute("aria-expanded", "true");
  await expect(lijst.getByRole("option", { selected: true })).toHaveCount(1);
  expect(await lijst.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
    await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
  );
  // Esc sluit; de keuze blijft
  await page.keyboard.press("Escape");
  await expect(lijst).toHaveCount(0);
  await expect(soort).toHaveAttribute("data-waarde", "papier");
  await expect(soort).toBeFocused();
  // toetsen: pijl omlaag opent, pijl omlaag gaat naar de volgende, Enter kiest
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(soort).toHaveAttribute("data-waarde", "linnen");
  // klik ernaast sluit zonder te kiezen
  await soort.click();
  await expect(lijst).toBeVisible();
  await page.mouse.click(5, 300);
  await expect(lijst).toHaveCount(0);
  await expect(soort).toHaveAttribute("data-waarde", "linnen");
});

test("kleurkiezer: stalen en hexveld van de app in plaats van het kleurvenster van Windows", async ({ page }) => {
  await nieuw(page);
  await vellen(page);
  await expect(page.locator('input[type="color"]')).toHaveCount(0);
  const knop = page.locator(".soort").first().getByRole("button", { name: "Kleur in de app" });
  await knop.click();
  const venster = page.getByRole("dialog", { name: "Kleur in de app" });
  await expect(venster).toBeVisible();
  await venster.getByRole("button", { name: "#3d6a8f" }).click();
  await expect(venster).toHaveCount(0);
  await expect(knop).toHaveAttribute("data-kleur", "#3d6a8f");
  // een eigen kleur: alleen #rrggbb; Esc sluit
  await knop.click();
  const hex = venster.getByRole("textbox");
  await hex.fill("#12ab");
  await expect(venster.getByRole("button", { name: "OK" })).toBeDisabled();
  await hex.fill("#12ab34");
  await hex.press("Enter");
  await expect(knop).toHaveAttribute("data-kleur", "#12ab34");
  await knop.click();
  await page.keyboard.press("Escape");
  await expect(venster).toHaveCount(0);
});

test("voorstelveld: de categorieën als lijst van de app (geen datalist); pijl en Enter nemen een voorstel over", async ({ page }) => {
  await nieuw(page);
  await page.evaluate(() => localStorage.removeItem("bound.boxbuilder.papierbibliotheek"));
  await vellen(page);
  await page.getByTestId("bib-openen").click();
  const bib = page.getByTestId("papierbibliotheek");
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==",
    "base64",
  );
  await bib.getByTestId("bib-invoer").setInputFiles([
    { name: "Agaat.png", mimeType: "image/png", buffer: png },
    { name: "Bloem.png", mimeType: "image/png", buffer: png },
  ]);
  const formulier = bib.getByTestId("bib-formulier");
  await bib.getByTestId("bib-breedte").fill("100");
  await bib.getByTestId("bib-hoogte").fill("100");
  await bib.getByTestId("bib-categorie").fill("Marmer");
  await formulier.getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.getByTestId("bib-naam")).toHaveValue("Bloem");
  await expect(page.locator("datalist")).toHaveCount(0);
  const veld = bib.getByTestId("bib-categorie");
  await veld.fill("ma");
  const lijst = page.locator(`[id="${await veld.getAttribute("aria-controls")}"]`);
  await expect(lijst.getByRole("option")).toHaveText(["Marmer"]);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(veld).toHaveValue("Marmer");
  await expect(lijst).toHaveCount(0);
  // het formulier is niet bewaard door die Enter
  await expect(bib.getByTestId("bib-naam")).toHaveValue("Bloem");
});
