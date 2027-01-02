// KaftCraft (0.9.17), KT10–KT15: van StabApp naar KaftCraft en terug (KC:KS1–KC:KS10).
import { expect, test, type Page } from "@playwright/test";
import { kiesDoos, metLade, opdracht, patroonTekst, vanStudio, veld } from "../helpers/kaft";
import { importeer } from "../helpers/stab";
import { nieuwOntwerp, openInStudio } from "../helpers/studio";

test.use({ viewport: { width: 1280, height: 800 }, storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });
test.slow(); // het 3D-beeld zonder grafische kaart, zie klaar() in helpers/kaft.ts
test.beforeEach(({ page }) => metLade(page));

async function klikMm(page: Page, x: number, y: number) {
  const b = (await page.locator("svg.doek rect").first().boundingBox())!;
  await page.mouse.click(b.x + (b.width * x) / 210, b.y + b.height - (b.height * y) / 40);
}
/** KC:KS9 */
const terug = async (page: Page) => {
  await page.getByRole("menubar").getByRole("menuitem", { name: "Bestand", exact: true }).click();
  await page.getByRole("menuitem", { name: "Terug naar StabApp Studio" }).click();
};

test("KT10: Studio, Tornado 210, Chitsu: het patroon, de maten en chitsu A, met A, B en C in de keuze", async ({ page }) => {
  await vanStudio(page, "tornado-210", "Chitsu");
  await expect(page.locator("[data-patroonknop]")).toContainText("Tornado");
  await expect(page.locator("[data-rug]")).toHaveText("210");
  await expect(veld(page, "Breedte").first()).toHaveValue("148");
  await expect(veld(page, "Dikte boekblok")).not.toHaveValue("0");
  await expect(page.locator('[data-model="chitsuA"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-model]")).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Boek in doos" })).toHaveAttribute("aria-pressed", "true"); // KC:KS8
});

for (const [patroon, rug, breedte] of [["lotus", "297", "210"], ["lotus-148", "148", "105"]] as const)
  test(`KT11: Export, ${patroon} met rug ${rug}: breedte ${breedte}`, async ({ page }) => {
    await importeer(page, patroon);
    if (rug === "297") await page.getByRole("region", { name: "Export" }).getByRole("button", { name: "210", exact: true }).click(); // KC:KS6: de eerste gekozen maat
    await kiesDoos(page, "Clamshell");
    await expect(page.locator("[data-rug]")).toHaveText(rug);
    await expect(veld(page, "Breedte").first()).toHaveValue(breedte);
  });

test("KT12: het keuzemenu heeft twee kaarten met een beeld dat beweegt; Esc verandert niets", async ({ page }) => {
  await openInStudio(page, "lotus-148");
  await opdracht(page);
  const d = page.getByRole("dialog", { name: "Ontwerp kaft en doos" });
  await expect(d.getByRole("button", { name: /Clamshell|Chitsu|kraag/ })).toHaveText([/Clamshell/, /Chitsu/]);
  await expect(d).not.toContainText("kraag");
  const kaarten = d.locator("canvas");
  await expect(kaarten).toHaveCount(2);
  /** de stand van de doos op deze kaart (__kaart, TK10) of anders het beeld zelf */
  const beeld = (i: number) => kaarten.nth(i).evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  await expect.poll(() => beeld(0).then((u) => u.length)).toBeGreaterThan(1500);
  const rust = await beeld(0);
  await d.getByRole("button", { name: "Clamshell" }).hover();
  await expect.poll(() => beeld(0)).not.toBe(rust);
  const rust2 = await beeld(1);
  await d.getByRole("button", { name: "Chitsu" }).focus();
  await expect.poll(() => beeld(1)).not.toBe(rust2);
  await page.keyboard.press("Escape");
  await expect(d).toHaveCount(0);
  await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
});

test("KT13: een wijziging die niet is opgeslagen gaat mee, en staat er nog na Terug; toetsen in KaftCraft raken de Studio niet", async ({ page }) => {
  await nieuwOntwerp(page, "Proefboek");
  await page.keyboard.press("l");
  for (const [x, y] of [[40, 25], [80, 25], [120, 25], [120, 0]] as const) await klikMm(page, x, y);
  await page.keyboard.press("Escape");
  await page.keyboard.press("k");
  await klikMm(page, 40, 25);
  await page.keyboard.press("t");
  await klikMm(page, 60, 25);
  const gaten = page.locator("svg.doek [data-gat]");
  await expect(gaten).toHaveCount(3);
  const voor = await page.locator("svg.doek").innerHTML();
  await kiesDoos(page, "Clamshell");
  await expect(page.locator("[data-patroonknop]")).toContainText("Proefboek");
  await expect(page.getByText("3 gaten", { exact: false }).first()).toBeVisible();
  await expect(page.locator("main.verborgen")).toBeHidden(); // KC:KS9
  await page.keyboard.press("Control+z");
  await page.keyboard.press("Delete");
  await page.keyboard.press("h");
  await terug(page);
  await expect(gaten).toHaveCount(3);
  expect(await page.locator("svg.doek").innerHTML()).toBe(voor);
  // KC:KS10: de onthouden module blijft StabApp
  expect(await page.evaluate(() => localStorage.getItem("bound.module"))).toBe("stab");
});

test("KT14: twee patronen na elkaar, en de gekozen breedte komt terug (KC:KS5)", async ({ page }) => {
  await vanStudio(page, "lotus-148", "Clamshell");
  await veld(page, "Breedte").first().fill("118");
  await page.keyboard.press("Enter");
  await terug(page);
  await page.getByRole("button", { name: "Niet opslaan" }).click(); // KC:BS4
  await importeerErbij(page, "tortoise-99");
  await kiesDoos(page, "Chitsu");
  await expect(page.locator("[data-rug]")).toHaveText("99");
  await expect(page.locator("[data-patroonknop]")).toContainText(/Tortoise/i);
  await terug(page);
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await page.locator("[data-ontwerp]").filter({ hasText: /Lotus/i }).click();
  await page.getByRole("button", { name: "Openen in Studio" }).click();
  await kiesDoos(page, "Clamshell");
  await expect(page.locator("[data-rug]")).toHaveText("148");
  await expect(veld(page, "Breedte").first()).toHaveValue("118");
});
async function importeerErbij(page: Page, naam: string) {
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importeren .json" }).click();
  await (await kiezer).setFiles({ name: `${naam}.json`, mimeType: "application/json", buffer: Buffer.from(patroonTekst(naam)) });
  await page.locator("[data-ontwerp]").filter({ hasText: /Tortoise/i }).click();
  await page.getByRole("button", { name: "Openen in Studio" }).click();
}

test("KT15: een patroon met fouten: de opdracht is grijs met de reden", async ({ page }) => {
  await nieuwOntwerp(page, "Kapot");
  await page.keyboard.press("h");
  await klikMm(page, 40, 20);
  await page.getByRole("menubar").getByRole("menuitem", { name: "Ontwerp", exact: true }).click();
  const regel = page.getByRole("menuitem", { name: "Ontwerp kaft en doos…" });
  await expect(regel).toHaveAttribute("aria-disabled", "true");
  await expect(regel).toHaveAttribute("data-tip", /knoopgat/);
});
