// Bouwplan 0.8.4, stap H: maat op het model, stap 1 (6.7, MO2, MO3, MO5).
import { expect, test, type Page } from "@playwright/test";
import { naarStudio, nieuwOntwerp, openDicht } from "./helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const matenKnop = (page: Page) => werkbalk(page).getByRole("button", { name: /^Maten tonen/ });
const lijn = (page: Page, naam: string) => page.locator(`[data-maatlaag] [data-maatlijn="${naam}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  await nieuwOntwerp(page, "d2");
});

test("MO2: muis op een veld of focus in een veld: de maatlijn in vermiljoen met het getal", async ({ page }) => {
  await expect(page.locator("[data-maatlaag]")).toHaveCount(0);
  await page.locator("#Bi").hover();
  await expect(lijn(page, "Bi")).toHaveAttribute("data-actief", "");
  await expect(lijn(page, "Bi").locator("text")).toHaveText("160");
  await expect(lijn(page, "Bi").locator("line")).toHaveAttribute("marker-end", "url(#maatpijl-vermiljoen)");
  // muis weg: de lijn gaat weg; focus in een veld: zijn lijn
  await page.mouse.move(5, 300);
  await expect(lijn(page, "Bi")).toHaveCount(0);
  await page.locator("#D").focus();
  await expect(lijn(page, "D")).toHaveAttribute("data-actief", "");
  await expect(lijn(page, "D").locator("text")).toHaveText("125");
  // een nieuwe waarde: het getal volgt
  await page.locator("#D").fill("130");
  await page.locator("#D").press("Tab");
  await page.locator("#D").focus();
  await expect(lijn(page, "D").locator("text")).toHaveText("130");
});

test("MO3: Maten tonen (werkbalk, Beeld, M): de velden van Eenvoudig in inkt, het actieve veld in vermiljoen", async ({ page }) => {
  await matenKnop(page).click();
  await expect(matenKnop(page)).toHaveAttribute("aria-pressed", "true");
  for (const n of ["Bi", "D", "Hk", "n"]) await expect(lijn(page, n)).toHaveCount(1);
  // berekende maten (Alles) niet
  await expect(lijn(page, "Kx")).toHaveCount(0);
  await expect(page.locator("[data-maatlaag] [data-actief]")).toHaveCount(0);
  await page.locator("#Hk").hover();
  await expect(lijn(page, "Hk")).toHaveAttribute("data-actief", "");
  await expect(lijn(page, "Bi")).not.toHaveAttribute("data-actief", "");
  // M zet ze weer uit (de focus niet in een veld)
  await page.mouse.move(5, 300);
  await page.locator("body").click({ position: { x: 2, y: 300 } });
  await page.keyboard.press("m");
  await expect(page.locator("[data-maatlaag]")).toHaveCount(0);
  // Beeld › Maten tonen
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Beeld" }).click();
  await page.getByRole("menuitem", { name: /Maten tonen/ }).click();
  await expect(lijn(page, "Bi")).toHaveCount(1);
});

test("MO5: de maatlijnen volgen camera en zoom", async ({ page }) => {
  await matenKnop(page).click();
  const lijnBi = lijn(page, "Bi").locator("line");
  const plek = async () => Number(await lijnBi.getAttribute("x1")) + Number(await lijnBi.getAttribute("x2")) * 1000;
  const voor = await plek();
  const doek = page.getByTestId("weergave3d").locator("canvas");
  const box = (await doek.boundingBox())!;
  await page.mouse.move(box.x + box.width / 3, box.y + box.height / 2);
  await page.mouse.wheel(0, -400);
  await expect.poll(plek).not.toBe(voor);
  const naZoom = await plek();
  // draaien
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 3 + 120, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect.poll(plek).not.toBe(naZoom);
});

test("MO3: kraagdoos: ook uitsteek en speling staan onder Eenvoudig", async ({ page }) => {
  await nieuwOntwerp(page, "kraagdoos");
  await matenKnop(page).click();
  for (const n of ["Li", "Wi", "Hi", "u", "s"]) await expect(lijn(page, n)).toHaveCount(1);
  await expect(lijn(page, "hd")).toHaveCount(0);
});

test("MO5: de maat van het deksel volgt Open en dicht", async ({ page }) => {
  await nieuwOntwerp(page, "kraagdoos");
  await openDicht(page);
  await page.locator("[data-eigenschappen]").getByRole("group", { name: "Niveau" }).getByRole("button", { name: "Alles" }).click();
  await page.locator("#hd").hover();
  const hd = lijn(page, "hd").locator("line");
  await expect(hd).toHaveCount(1);
  const y = async () => Number(await hd.getAttribute("y1"));
  const dicht = await y();
  // de schuif zetten zonder de muis van het veld te halen
  await page.locator("[data-open-dicht]").getByRole("slider", { name: "Deksel" }).evaluate((e: HTMLInputElement) => {
    e.value = "1";
    e.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect.poll(y).not.toBe(dicht);
});
