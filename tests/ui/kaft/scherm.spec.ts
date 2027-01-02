// KaftCraft (0.9.17), KT16–KT18: het penseel, het reliëf en de bestanden.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openKaft, plekVan, veld } from "../helpers/kaft";

test.use({ viewport: { width: 1400, height: 900 }, storageState: { cookies: [], origins: [] } });
test.slow(); // het 3D-beeld zonder grafische kaart, zie klaar() in helpers/kaft.ts
const menu = async (page: import("@playwright/test").Page, m: string, regel: string | RegExp) => {
  await page.getByRole("menubar").getByRole("menuitem", { name: m, exact: true }).click();
  await page.getByRole("menuitem", { name: regel }).click();
};
/** de kop van de groep noemt het papier van het deel */
const kop = (page: import("@playwright/test").Page, deel: string) => page.locator(`[data-groep="${deel}"] summary`);

test("KT16: het penseel in 3D en in het zijpaneel; gum; ongedaan maken", async ({ page }) => {
  await openKaft(page);
  const voor = kop(page, "voor");
  await expect(voor).toContainText(/Effen kleur/);
  // in 3D
  await page.locator('[data-stof="P048"]').click();
  const plek = await plekVan(page, "voor");
  await page.mouse.click(plek.x, plek.y);
  await expect(voor).toContainText(/rood_op/);
  // in het zijpaneel, met hetzelfde penseel
  await kop(page, "schut").click();
  await expect(kop(page, "schut")).toContainText(/rood_op/);
  // KC:KP3: de gum: het schutblad houdt zijn papier, een optioneel deel gaat uit
  const strook = page.getByRole("checkbox", { name: "Materiaal onder de binding" });
  await strook.check();
  await page.locator("[data-lade]").getByRole("button", { name: "Gum" }).click();
  await kop(page, "schut").click();
  await expect(page.getByText("Dit deel kan niet zonder papier.")).toBeVisible();
  await expect(kop(page, "schut")).toContainText(/rood_op/);
  const stuk = await plekVan(page, "strook");
  await page.mouse.click(stuk.x, stuk.y);
  await expect(strook).not.toBeChecked();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-penseel]")).toHaveCount(0);
  // ongedaan maken: eerst de gum, dan het vinkje, het schutblad en het voorplat
  await page.keyboard.press("Control+z");
  await expect(strook).toBeChecked();
  for (let i = 0; i < 3; i++) await page.keyboard.press("Control+z");
  await expect(voor).toContainText(/Effen kleur/);
  await expect(kop(page, "schut")).not.toContainText(/rood_op/);
  await page.keyboard.press("Control+y");
  await expect(voor).toContainText(/rood_op/);
});

test("KT17: reliëf: een vorm toevoegen, slepen, een veld, groeperen, een SVG laden, en een lijn die zichzelf kruist", async ({ page }) => {
  await openKaft(page);
  const lijst = page.locator('[data-groep="relief"]');
  await lijst.getByRole("button", { name: "Cirkel", exact: true }).click();
  const breedte = page.locator("#kaft-relief-l");
  const was = Number((await breedte.inputValue()).replace(",", "."));
  // slepen aan de pijl van de breedte
  const pijl = page.locator('[data-pijl="r.l"]');
  const b = (await pijl.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 40, b.y + b.height / 2 - 4, { steps: 6 });
  await page.mouse.up();
  await expect.poll(async () => Number((await breedte.inputValue()).replace(",", "."))).toBeGreaterThan(was + 2);
  await breedte.fill("30");
  await breedte.press("Enter");
  await expect(lijst).toContainText("30 ×");
  // groeperen
  await lijst.getByRole("button", { name: "Ster", exact: true }).click();
  await lijst.getByRole("checkbox", { name: /Kies deze erbij/ }).first().check();
  await lijst.getByRole("button", { name: "Groeperen" }).click();
  await expect(lijst.getByRole("button", { name: /Groep verwijderen/ })).toBeVisible();
  await page.keyboard.press("Control+Shift+g");
  await expect(lijst.getByRole("button", { name: /Groep verwijderen/ })).toHaveCount(0);
  // een SVG
  const laad = async (naam: string, d: string) => {
    const wacht = page.waitForEvent("filechooser");
    await lijst.getByRole("button", { name: "SVG laden…" }).click();
    await (await wacht).setFiles({ name: naam, mimeType: "image/svg+xml", buffer: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="${d}"/></svg>`) });
  };
  const weg = lijst.getByRole("button", { name: /Vorm verwijderen/ });
  await expect(weg).toHaveCount(2);
  await laad("ruit.svg", "M20 0 40 20 20 40 0 20Z");
  await expect(lijst.getByRole("button", { name: "ruit", exact: true })).toBeVisible();
  const na = await weg.count();
  await laad("strik.svg", "M0 0 40 40 40 0 0 40Z");
  await expect(page.getByText("Een lijn in deze SVG kruist zichzelf.")).toBeVisible();
  await expect(weg).toHaveCount(na);
});

test("KT18: opslaan, openen, exporteren en de doos openen in Boxbuilder", async ({ page }) => {
  await openKaft(page);
  await veld(page, "Breedte").first().fill("139");
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-titel]")).toContainText("•");
  let wacht = page.waitForEvent("download");
  await menu(page, "Bestand", /^Opslaan(?! als)/);
  const bestand = await wacht;
  expect(bestand.suggestedFilename()).toMatch(/\.kaftcraft$/);
  await expect(page.locator("[data-titel]")).not.toContainText("•");
  const tekst = readFileSync(await bestand.path(), "utf8");
  // een ander ontwerp, en dan het bestand terug
  await menu(page, "Bestand", /^Nieuw/);
  await expect(page.locator("[data-titel]")).not.toContainText("•");
  await expect(veld(page, "Breedte").first()).toHaveValue("139"); // KC:KS5: de breedte hoort bij het patroon en de rugmaat
  await veld(page, "Breedte").first().fill("150");
  const kies = async (naam: string, inhoud: string, vraagt: boolean) => {
    const k = page.waitForEvent("filechooser");
    await menu(page, "Bestand", /^Openen…/);
    if (vraagt) await page.getByRole("button", { name: "Niet opslaan" }).click(); // KC:BS4
    await (await k).setFiles({ name: naam, mimeType: "application/json", buffer: Buffer.from(inhoud) });
  };
  await kies("x.kaftcraft", tekst, true);
  await expect(veld(page, "Breedte").first()).toHaveValue("139");
  await kies("kapot.kaftcraft", "{", false);
  await expect(page.getByText("Het is geen geldig bestand (geen JSON).")).toBeVisible();
  await expect(veld(page, "Breedte").first()).toHaveValue("139"); // KC:BS7
  // exporteren: het snijdocument is een PDF
  await page.getByRole("button", { name: "Exporteren", exact: true }).click();
  await expect(page.locator("[data-blad] img").first()).toHaveAttribute("src", /^blob:/);
  wacht = page.waitForEvent("download");
  await page.getByRole("button", { name: "Alleen het snijdocument (PDF)" }).click();
  const pdf = readFileSync(await (await wacht).path());
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  await expect(page.locator("[data-uitvoermelding]")).toContainText("1");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-uitvoer]")).toHaveCount(0);
  await menu(page, "Bestand", "Doos openen in Boxbuilder");
  await expect(page.getByRole("button", { name: "Opslaan (Ctrl+S)" })).toBeVisible();
  const w = Number((await page.locator("[data-eigenschappen] #W").inputValue()).replace(",", "."));
  expect(w).toBeGreaterThanOrEqual(139);
});

test("KT18, KC:KS11: een oud bestand van een doos met kraag opent in Boxbuilder", async ({ page }) => {
  const oud = readFileSync("tests/fixtures/kaft/oud-kraagdoos.boxbuilder", "utf8"); // gemaakt met 0.9.14
  await page.goto("/");
  const wacht = page.waitForEvent("filechooser");
  await page.keyboard.press("Control+o");
  await (await wacht).setFiles({ name: "oud.boxbuilder", mimeType: "application/json", buffer: Buffer.from(oud) });
  await expect(page.getByRole("button", { name: "Opslaan (Ctrl+S)" })).toBeVisible();
  await expect(page.locator("[data-eigenschappen] #Li")).toBeVisible();
});
