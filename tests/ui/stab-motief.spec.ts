// Plan 0.7.2, deel H (MI1–MI9, MT-1 t/m MT-5): motief invoegen in de Studio. Rooktest in de gebouwde app.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

/** Een leeg ontwerp (210 × 40, raster 2,5) en een geldig motief (lotus-blossom) in de bibliotheek. */
async function begin(page: Page) {
  await page.goto("/");
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("tab", { name: "Motieven" }).click();
  await page.getByRole("button", { name: "Motief toevoegen" }).click(); // plan 0.7.4, D2
  await page.getByRole("menuitem", { name: "Motieven importeren" }).click();
  const mf = (JSON.parse(readFileSync("tests/stab/referentie/motieven/lotus-blossom_motif.json", "utf8")) as { bestand: unknown }).bestand;
  await (await kiezer).setFiles({ name: "lotus-blossom_motif.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(mf)) });
  await expect(page.locator("[data-motief='lotus-blossom']")).toBeVisible();
  await page.getByRole("tab", { name: "Patronen" }).click();
  // LG4: de lege lijst Patronen heeft een tweede knop "Nieuw patroon…"; de knop van de werkbalk is er altijd
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Nieuw patroon/ }).click();
  const venster = page.getByRole("dialog", { name: "Nieuw ontwerp" });
  await venster.getByRole("textbox").first().fill("Proef");
  await venster.getByRole("button", { name: "Maken" }).click();
  await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
  await page.waitForTimeout(300);
}

/** Plaats op het scherm van x mm langs de rug (via het kaftvlak van 210 mm). */
async function opRug(page: Page, x: number, y = 20) {
  const b = (await page.locator("svg.doek rect").first().boundingBox())!;
  return { px: b.x + (b.width * x) / 210, py: b.y + b.height - (b.height * y) / 40 };
}

test("MI1–MI5, MT-1, MT-5: toets I, kiezen, spook volgt de cursor, Enter zet neer als module, Ctrl+Z", async ({ page }) => {
  await begin(page);
  await page.keyboard.press("i");
  const venster = page.getByRole("dialog", { name: "Motief invoegen" });
  await expect(venster).toBeVisible();
  // MI2: zoeken op naam of tag
  await venster.getByRole("searchbox").fill("zzzz");
  await expect(venster.getByText("Geen geldig motief gevonden.")).toBeVisible();
  await venster.getByRole("searchbox").fill("lotus");
  await venster.locator("[data-motief-kies='lotus-blossom']").click();
  await expect(venster).toBeHidden();
  // MI3: het motief is een spook (8 gaten); de cursor sleept de middellijn langs de rug
  await expect(page.locator("svg.doek [data-spook]")).toHaveCount(13);
  const { px, py } = await opRug(page, 105);
  await page.mouse.move(px, py);
  await expect(page.locator("svg.doek [data-spook][data-rood='1']")).toHaveCount(0);
  await expect(page.locator("svg.doek [data-gat]")).toHaveCount(0); // nog niets neergezet
  await page.keyboard.press("Enter");
  await expect(page.locator("svg.doek [data-gat]")).toHaveCount(13);
  await expect(page.locator("svg.doek [data-spook]")).toHaveCount(0); // het spook is weg na neerzetten
  // MI4: een module met de naam van het motief; melding
  await expect(page.getByRole("status").filter({ hasText: /ingevoegd als module "Lotus blossom"/ })).toBeVisible();
  await page.getByRole("button", { name: "Modules", exact: true }).click(); // het venster Modules
  await expect(page.getByRole("dialog", { name: "Modules" })).toContainText("Lotus blossom");
  // MT-5: één stap ongedaan
  await page.keyboard.press("Control+z");
  await expect(page.locator("svg.doek [data-gat]")).toHaveCount(0);
  await page.keyboard.press("Control+y");
  await expect(page.locator("svg.doek [data-gat]")).toHaveCount(13);
});

test("MT-3, MI6: een gat buiten de rug is rood, Enter doet niets; Esc stopt", async ({ page }) => {
  await begin(page);
  await page.keyboard.press("i");
  await page.getByRole("dialog", { name: "Motief invoegen" }).locator("[data-motief-kies='lotus-blossom']").click();
  const { px, py } = await opRug(page, 2); // de gaten op x < 0 vallen buiten de rug
  await page.mouse.move(px, py);
  const rood = await page.locator("svg.doek [data-spook][data-rood='1']").count();
  expect(rood).toBeGreaterThan(0);
  expect(rood).toBeLessThan(13);
  await page.keyboard.press("Enter");
  await expect(page.locator("svg.doek [data-gat]")).toHaveCount(0);
  await expect(page.locator("svg.doek [data-spook]")).toHaveCount(13); // het spook blijft staan
  await page.keyboard.press("Escape");
  await expect(page.locator("svg.doek [data-spook]")).toHaveCount(0);
});

test("MI3: het motief blijft met zijn rugrand op de rugrand: pijltoetsen verschuiven alleen langs de rug", async ({ page }) => {
  await begin(page);
  await page.keyboard.press("i");
  await page.getByRole("dialog", { name: "Motief invoegen" }).locator("[data-motief-kies='lotus-blossom']").click();
  const voor = await page.locator("svg.doek [data-spook]").first().boundingBox();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  const na = await page.locator("svg.doek [data-spook]").first().boundingBox();
  expect(Math.abs(na!.y - voor!.y)).toBeLessThan(0.5);
  expect(na!.x).toBeGreaterThan(voor!.x + 1);
});

test("MI1: in de Bibliotheek bij een motief de knop 'Invoegen in het open ontwerp'; MI9: uit in de motiefmodus", async ({ page }) => {
  await begin(page);
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await page.getByRole("tab", { name: "Motieven" }).click();
  const knop = page.locator("[data-motief-invoegen='lotus-blossom']");
  await expect(knop).toBeEnabled();
  await knop.click();
  await expect(page.getByRole("tab", { name: "Studio" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("svg.doek [data-spook]")).toHaveCount(13);
  await page.keyboard.press("Escape");
  // MI9: het motief zelf openen (motiefmodus): Motief invoegen is grijs, met de reden
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await page.getByRole("tab", { name: "Motieven" }).click();
  await page.locator("[data-motief='lotus-blossom']").getByRole("button", { name: "Openen" }).click();
  const invoegen = page.getByRole("button", { name: "Motief invoegen…" });
  await expect(invoegen).toBeDisabled();
  await expect(invoegen).toHaveAttribute("data-tip", /motiefmodus/); // de reden in de tooltip (DM6)
  // en de toets I doet dan niets behalve een melding
  await page.keyboard.press("i");
  await expect(page.getByRole("dialog", { name: "Motief invoegen" })).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "niet in de motiefmodus" })).toBeVisible();
});
