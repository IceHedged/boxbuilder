// 27.35 BD4, BD6–BD8, SA1–SA6, VG1, FA27, OB6 (0.9.12, fase F): de kap in de app: de snelle keuzes Trap en Kap maken doos 1, de kap is
// één regel met een eigen paneel, de schuiven openen in de volgorde van VG1, en een sluiting op de kap is te slepen. Met
// FOTO_MAP=<map>: beeld-kap-venster.png, beeld-doos1-dicht.png en beeld-doos1-open.png.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, zorgVoorVenster } from "../../helpers/box";

const bediening = (page: Page) => page.locator("[data-opbouw-venster] [data-ob-bediening]");
const snel = (page: Page, id: string) => bediening(page).locator(`[data-ob-snel="${id}"]`);
const paneel = (page: Page) => bediening(page).locator("[data-ob-kap]");
const regel = (page: Page) => bediening(page).locator('[data-ob-koppeling="scharnier"]');
const vraag = (page: Page) => bediening(page).locator("[data-ob-bevestig]");
const ongedaan = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ });
const foto = async (page: Page, naam: string) => {
  if (!process.env.FOTO_MAP) return;
  await page.mouse.move(700, 90);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${process.env.FOTO_MAP}/${naam}.png` });
};

test.use({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2, actionTimeout: 15_000 });

async function typ(page: Page, id: string, waarde: string) {
  const veld = page.locator(`#${id}`);
  await veld.fill(waarde);
  await veld.press("Tab");
}

/** Een lege zwenkdoos van 260 × 180 × 60 met bakken van 30, zonder iets op de rand. */
async function legeDoos(page: Page) {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await zorgVoorVenster(page, "Opbouw");
  await expect(snel(page, "kap")).toHaveAttribute("aria-disabled", "true");
  await expect(snel(page, "kap")).toHaveAttribute("data-tip", /Onder een kap kan geen zwenkbak direct aan de doos hangen/);
  for (const n of ["zwenkLinks", "zwenkRechts"]) {
    await bediening(page).locator(`[data-ob-romp="${n}"] [data-ob-weg]`).click();
    await vraag(page).locator("[data-ob-weg-ja]").click();
    await expect(bediening(page).locator(`[data-ob-romp="${n}"]`)).toHaveCount(0);
  }
  for (const [id, w] of [["Li", "260"], ["Wi", "180"], ["Hi", "60"]] as const) await typ(page, id, w);
  await bediening(page).locator('[data-ob-gaten="boren"]').click();
}

test("BD6, BD4: de kap erop en weer weg; haar paneel; een vraag als er iets vervalt; Ongedaan maken", async ({ page }) => {
  test.setTimeout(120_000);
  await legeDoos(page);
  await expect(snel(page, "kap")).not.toHaveAttribute("aria-disabled", "true");
  await snel(page, "kap").click();
  await expect(regel(page)).toHaveCount(1);
  await expect(regel(page)).toContainText("Kap");
  await expect(regel(page)).toContainText("voor en achter · scharnier");
  await expect(paneel(page)).toBeVisible();
  await expect(page.locator("#ob-kap-hoogte")).toHaveValue("30");
  // niets gekozen: weer weg zonder vraag
  await expect(snel(page, "kap")).toHaveAttribute("aria-pressed", "true");
  await snel(page, "kap").click();
  await expect(regel(page)).toHaveCount(0);
  await expect(paneel(page)).toHaveCount(0);
  await snel(page, "kap").click();
  // de velden: te laag is geweigerd met de kleinste hoogte
  await typ(page, "ob-kap-hoogte", "20");
  await expect(paneel(page).locator('[data-ob-fout="hoogte"]')).toContainText("ten minste 30 mm");
  await typ(page, "ob-kap-hoogte", "50");
  await expect(page.locator("#ob-kap-hoogte")).toHaveValue("50");
  await typ(page, "ob-kap-hoek", "100");
  await expect(page.locator("#ob-kap-hoek")).toHaveValue("100");
  await paneel(page).locator('[data-ob-kap-sluiting="lint"]').click();
  await expect(paneel(page).locator('[data-ob-kap-sluiting="lint"]')).toHaveAttribute("aria-pressed", "true");
  await paneel(page).locator('[data-ob-kap-aantal="1"]').click();
  await paneel(page).locator("[data-ob-kap-handvat]").click();
  await expect(paneel(page).locator("[data-ob-kap-handvat]")).toHaveAttribute("aria-checked", "true");
  await ongedaan(page).click();
  await expect(paneel(page).locator("[data-ob-kap-handvat]")).toHaveAttribute("aria-checked", "false");
  // OB6: nu vervalt er iets
  await snel(page, "kap").click();
  await expect(vraag(page)).toContainText("Kap weghalen?");
  await expect(vraag(page)).toContainText("Dit vervalt: wat je voor de kap koos");
  await vraag(page).locator("[data-ob-weg-nee]").click();
  await expect(regel(page)).toHaveCount(1);
  await snel(page, "kap").click();
  await vraag(page).locator("[data-ob-weg-ja]").click();
  await expect(regel(page)).toHaveCount(0);
  await ongedaan(page).click();
  await expect(regel(page)).toHaveCount(1);
  // FA27: onder de kap is de koppeling Zwenk grijs met haar reden
  await bediening(page).locator("[data-ob-nieuw]").click();
  await expect(bediening(page).locator('[data-ob-koppeling-keuze="zwenk"]')).toHaveAttribute("data-tip", /Onder een kap/);
});

test("doos 1 met de snelle keuzes: trap, kap en handvat; de schuiven openen de kap eerst; de sluiting is te slepen", async ({ page }) => {
  test.setTimeout(180_000);
  await legeDoos(page);
  await typ(page, "zwenk-hb", "30");
  await snel(page, "kap").click();
  await snel(page, "trap").click();
  await expect(bediening(page).locator("[data-ob-eigenschappen]")).toHaveAttribute("data-ob-eigenschappen", "r3");
  await typ(page, "ob-been", "15");
  await regel(page).locator("[data-ob-kies]").click();
  await expect(paneel(page)).toBeVisible();
  await expect(bediening(page).locator("[data-ob-eigenschappen]")).toHaveCount(0);
  await expect(page.locator("#ob-kap-hoogte")).toHaveValue("93");
  await paneel(page).locator("[data-ob-kap-handvat]").click();
  await expect(paneel(page).locator("[data-ob-kap-handvat]")).toHaveAttribute("aria-checked", "true");
  await paneel(page).locator("[data-ob-kap-handvat]").scrollIntoViewIfNeeded();
  await foto(page, "beeld-kap-venster");
  // SG3: een sluiting op de kap slepen in 3D: de plaats verandert, symmetrisch
  const plaatsen = page.getByTestId("sluiting-plaatsen");
  const was = await plaatsen.innerText();
  await page.locator('[data-gereedschap="sluiting"]').click();
  await page.waitForTimeout(300);
  const pen = await page.getByTestId("weergave3d").evaluate((h) => (h as HTMLElement & { sleepinfo(id: string): { x: number; y: number; perMm: { x: number; y: number } } }).sleepinfo("pen1"));
  const van = { x: pen.x, y: pen.y };
  const naar = { x: pen.x + 20 * pen.perMm.x, y: pen.y + 20 * pen.perMm.y };
  await page.mouse.move(van.x, van.y);
  await page.mouse.down();
  await page.mouse.move((van.x + naar.x) / 2, (van.y + naar.y) / 2, { steps: 4 });
  await page.mouse.move(naar.x, naar.y, { steps: 4 });
  await page.mouse.up();
  await expect(plaatsen).not.toHaveText(was);
  await expect(plaatsen).toContainText("78, 186 mm");
  await expect(page.getByTestId("sluiting-slot")).toBeVisible();
  await page.getByTestId("sluitingpaneel").getByRole("button", { name: "Automatisch" }).click();
  await expect(plaatsen).toHaveText(was);
  await page.locator('[data-gereedschap="kiezen"]').click();
  // BD7, VG1: de schuiven
  // opslaan en weer openen: de kap is er weer
  const download = page.waitForEvent("download");
  await page.keyboard.press("Control+s");
  const bestand = await (await download).path();
  const inhoud = readFileSync(bestand);
  await snel(page, "kap").click();
  await vraag(page).locator("[data-ob-weg-ja]").click();
  await expect(regel(page)).toHaveCount(0);
  const kiezer = page.waitForEvent("filechooser");
  await page.keyboard.press("Control+o");
  await (await kiezer).setFiles({ name: "doos1.boxbuilder", mimeType: "application/json", buffer: inhoud });
  await zorgVoorVenster(page, "Opbouw");
  await expect(regel(page)).toHaveCount(1);
  await openDicht(page);
  await foto(page, "beeld-doos1-dicht");
  const schuif = (naam: string) => page.locator("[data-open-dicht]").getByRole("slider", { name: naam, exact: true });
  await expect(page.locator("[data-open-dicht] [data-beweging]")).toHaveCount(3);
  await schuif("Trap").fill("0.5");
  await expect(schuif("Kap voor")).toHaveValue("1");
  await expect(schuif("Kap achter")).toHaveValue("1");
  await schuif("Kap voor").fill("0");
  await expect(schuif("Trap")).toHaveValue("0");
  await schuif("Alles").fill("0.33");
  await foto(page, "beeld-doos1-half");
  await schuif("Alles").fill("1");
  await foto(page, "beeld-doos1-open");
});
