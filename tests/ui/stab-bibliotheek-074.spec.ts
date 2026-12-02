// Plan 0.7.4: A6 (dropdowns boven de kaarten), B9 (status), D9 (motieven toevoegen en verwijderen, geen sterren).
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

const patroon = (n: string) => readFileSync(`tests/stab/referentie/patronen/${n}.json`, "utf8");
const motief = (n: string) => JSON.stringify((JSON.parse(readFileSync(`tests/stab/referentie/motieven/${n}_motif.json`, "utf8")) as { bestand: unknown }).bestand);

async function importeerPatronen(page: Page, namen: string[]) {
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importeren .json" }).click();
  await (await kiezer).setFiles(namen.map((n) => ({ name: `${n}.json`, mimeType: "application/json", buffer: Buffer.from(patroon(n)) })));
}

test("A6: de lijst van Sorteren ligt boven de kaarten en een keuze werkt", async ({ page }) => {
  await page.goto("/");
  await importeerPatronen(page, ["lotus", "tornado-210", "tortoise-99", "running-fret-210", "example-figure", "kraakteken-210", "lotus-148", "dom-tower_pattern", "stars-reconstructed", "woven-reconstructed", "marionette-reconstructed", "tornado-spaced"]);
  await expect(page.locator("[data-ontwerp]")).toHaveCount(12);
  await page.getByRole("button", { name: /^Sorteren/ }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  // het midden van de lijst is het bovenste element op dat punt (niet een kaart)
  const b = (await menu.boundingBox())!;
  const boven = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest("[role=menu]") !== null, [b.x + b.width / 2, b.y + b.height - 6]);
  expect(boven).toBe(true);
  await page.getByRole("menuitem", { name: "titel" }).click();
  await expect(menu).toHaveCount(0);
});

test("B9: de status van een patroon wijzigen; geen Engelse term in NL", async ({ page }) => {
  await page.goto("/");
  await importeerPatronen(page, ["lotus"]);
  const kaart = page.locator("[data-ontwerp]").first();
  await kaart.getByRole("button", { name: /Status van/ }).click();
  await expect(page.getByRole("menuitemradio")).toHaveCount(2);
  await expect(page.getByRole("menuitemradio").nth(0)).toHaveText("concept");
  await expect(page.getByRole("menuitemradio").nth(1)).toHaveText("genaaid");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitemradio")).toHaveCount(0);
  await kaart.getByRole("button", { name: /Status van/ }).click();
  await page.getByRole("menuitemradio", { name: "genaaid" }).click();
  await expect(kaart.locator("[data-status]")).toHaveAttribute("data-status", "sewn");
  await page.reload();
  await expect(page.locator("[data-ontwerp]").first().locator("[data-status]")).toHaveAttribute("data-status", "sewn");
  await expect(page.locator("body")).not.toContainText(/\b(sewn|draft|delivered)\b/);
});

test("D9: motieven toevoegen (één geldig, één ongeldig) en verwijderen; geen sterren", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Motieven" }).click();
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Motief toevoegen" }).click();
  await page.getByRole("menuitem", { name: "Motieven importeren" }).click();
  await (await kiezer).setFiles([
    { name: "stars_motif.json", mimeType: "application/json", buffer: Buffer.from(motief("stars")) },
    { name: "kapot_motif.json", mimeType: "application/json", buffer: Buffer.from("{}") },
  ]);
  await expect(page.locator("[data-motief]")).toHaveCount(1);
  await expect(page.locator("[data-toast]")).toContainText("kapot_motif.json");
  await expect(page.locator("[data-motief] [role=radiogroup]")).toHaveCount(0);
  await page.locator("[data-motief='stars']").click();
  page.once("dialog", (d) => void d.accept());
  await page.keyboard.press("Delete");
  await expect(page.locator("[data-motief]")).toHaveCount(0);
});
