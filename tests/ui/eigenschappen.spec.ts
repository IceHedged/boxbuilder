// Bouwplan 0.8.4, stap F: Eigenschappen (6.5, EV1–EV8) en begrippen (6.6, BG1–BG9).
import { expect, test, type Page } from "@playwright/test";
import { naarStudio, nieuwOntwerp } from "./helpers/box";

const eig = (page: Page) => page.locator("[data-eigenschappen]");
const niveau = (page: Page, n: "Eenvoudig" | "Alles") => eig(page).getByRole("group", { name: "Niveau" }).getByRole("button", { name: n });
const groep = (page: Page, id: string) => eig(page).locator(`section[data-eg="${id}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
});

test("EV2: Eenvoudig is standaard en wordt onthouden; Alles toont meer velden; het aantal staat ernaast", async ({ page }) => {
  await expect(niveau(page, "Eenvoudig")).toHaveAttribute("aria-pressed", "true");
  const aantal = async () => Number((await eig(page).locator("[data-aantal-velden]").textContent())!.match(/\d+/)![0]);
  const eenvoudig = await aantal();
  expect(await eig(page).locator(".veld").count()).toBe(eenvoudig);
  await expect(page.locator("#hd")).toHaveCount(0);
  await niveau(page, "Alles").click();
  await expect(page.locator("#hd")).toBeVisible();
  expect(await aantal()).toBeGreaterThan(eenvoudig);
  await page.reload();
  await naarStudio(page);
  await expect(niveau(page, "Alles")).toHaveAttribute("aria-pressed", "true");
});

test("EV3, BG2, BG3: groepen met icoon, naam, plaats en samenvatting; inklappen wordt onthouden", async ({ page }) => {
  const bak = groep(page, "bak");
  const kop = bak.getByRole("button").first();
  await expect(kop).toContainText("Bak");
  await expect(kop.locator("[data-plaats]")).toHaveText("binnen");
  await expect(kop.locator("[data-samenvatting]")).toHaveText(/\d+ × \d+ × \d+/);
  await expect(kop).toHaveAttribute("aria-expanded", "true");
  await kop.click();
  await expect(kop).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#Li")).toBeHidden();
  await page.reload();
  await naarStudio(page);
  await expect(groep(page, "bak").getByRole("button").first()).toHaveAttribute("aria-expanded", "false");
});

test("EV5, BG1: een veld: icoon, woord, getal met eenheid; de oude naam en de letter in de tooltip", async ({ page }) => {
  const rij = eig(page).locator(".veld", { has: page.locator("#Li") });
  await expect(rij.locator("label")).toHaveText("lengte");
  await expect(rij.locator(".icoon")).toHaveCount(1);
  await expect(rij).toHaveAttribute("data-begrip", "x");
  await expect(rij).toHaveAttribute("data-tip", /Li/);
  await expect(rij.locator(".eenheid")).toHaveText("mm");
});

test("BG4: kasten en lades: breedte, diepte; BG7: D2 Mantel · buiten (berekend, onder Alles)", async ({ page }) => {
  await nieuwOntwerp(page, "d2");
  await expect(eig(page).locator(".veld", { has: page.locator("#Bi") }).locator("label")).toHaveText("breedte");
  await expect(eig(page).locator(".veld", { has: page.locator("#D") }).locator("label")).toHaveText("diepte");
  await niveau(page, "Alles").click();
  const mantel = groep(page, "mantel");
  await expect(mantel.getByRole("button").first()).toContainText("Mantel");
  await expect(mantel.locator("#Mx")).toBeDisabled();
});

// In tweeën (0.9.6): met 41 kaarten in het keuzevenster liep de ene test op de Windows-runner tegen de 30 s aan.
// Dezelfde 13 templates en dezelfde controles; geen grens ruimer.
const BG9_TEMPLATES: [string, string][] = [["kraagdoos", ""], ["o1", ""], ["o3a", ""], ["o3", ""], ["o4", ""], ["chitsu", "A"], ["bakkentoren", ""], ["d2", ""], ["d3", ""], ["d4", ""], ["d6", ""], ["d7", ""], ["veelhoek", ""]];
for (const [deel, lijst] of [["1", BG9_TEMPLATES.slice(0, 7)], ["2", BG9_TEMPLATES.slice(7)]] as const) {
  test(`BG9: geen veld op het scherm zonder begrip (alle templates, Alles), deel ${deel}`, async ({ page }) => {
    await niveau(page, "Alles").click();
    for (const [t, p] of lijst) {
      await nieuwOntwerp(page, t, p);
      const velden = eig(page).locator(".veld:visible");
      expect(await velden.count(), t).toBeGreaterThan(0);
      for (const v of await velden.all()) expect(await v.getAttribute("data-begrip"), `${t}: ${await v.textContent()}`).toBeTruthy();
    }
  });
}

test("EV5: slot = berekend; klik = vrijgeven (zelf invullen); nog een klik = weer berekend", async ({ page }) => {
  await nieuwOntwerp(page, "o2");
  await niveau(page, "Alles").click();
  const hs = page.locator("#hs");
  const slot = eig(page).locator(".veld", { has: hs }).locator("button[aria-pressed]");
  await expect(hs).toBeDisabled();
  await expect(slot).toHaveAttribute("aria-label", "Berekend: klik om zelf in te vullen");
  await slot.click();
  await expect(hs).toBeEnabled();
  await expect(slot).toHaveAttribute("aria-pressed", "true");
  await hs.fill("12");
  await expect(hs).toHaveValue("12");
  await slot.click();
  await expect(hs).toBeDisabled();
});

test("EV6: pijl 1 mm, Shift 10, Alt 0,1; een som mag; fout = rand en icoon, reden in de tooltip", async ({ page }) => {
  const li = page.locator("#Li");
  const begin = Number((await li.inputValue()).replace(",", "."));
  await li.focus();
  await page.keyboard.press("ArrowUp");
  await expect(li).toHaveValue(String(begin + 1));
  await page.keyboard.press("Shift+ArrowUp");
  await expect(li).toHaveValue(String(begin + 11));
  await page.keyboard.press("Alt+ArrowDown");
  await expect(li).toHaveValue(String(begin + 10.9).replace(".", ","));
  await li.fill("120+2*3");
  await li.blur();
  await expect(li).toHaveValue("126");
  await li.fill("12a");
  await expect(li).toHaveAttribute("aria-invalid", "true");
  const fout = eig(page).locator(".veld", { has: li }).locator("[data-fout]");
  await expect(fout).toBeVisible();
  await expect(fout).toHaveAttribute("data-tip", /.+/);
});

test("EV7: Nagemeten: de meetlat opent 'gemeten [ ] mm'; een nagemeten maat toont een stip", async ({ page }) => {
  await niveau(page, "Alles").click();
  const rij = eig(page).locator(".veld", { has: page.locator("#Lb") });
  await rij.getByRole("button", { name: /Nameten/ }).click();
  const gemeten = eig(page).locator("#Lb-gemeten");
  await expect(gemeten).toBeVisible();
  await gemeten.fill("100");
  await expect(rij.locator("[data-nagemeten]")).toBeVisible();
  // de groep Nagemeten bestaat niet meer
  await expect(eig(page).getByText("Nagemeten", { exact: true })).toHaveCount(0);
});

test("EV8: de groep Materiaal: dikte grijsbord, omslag, flap alleen onder Alles", async ({ page }) => {
  await expect(page.locator("#t")).toHaveCount(0);
  await niveau(page, "Alles").click();
  const m = groep(page, "materiaal");
  for (const id of ["t", "l", "sk", "o", "f"]) await expect(m.locator(`#${id}`)).toBeVisible();
});

test("EV4: een klik op een deel in 3D opent zijn groep en licht de kop op", async ({ page }) => {
  await nieuwOntwerp(page, "o3");
  const dekselbak = groep(page, "dekselbak").getByRole("button").first();
  await niveau(page, "Alles").click();
  await dekselbak.click();
  await expect(dekselbak).toHaveAttribute("aria-expanded", "false");
  const w = page.getByTestId("weergave3d");
  const punt = await w.evaluate((el) => (el as HTMLElement & { schermpunt: (id: string, z: string) => { x: number; y: number } }).schermpunt("G", "voor"));
  await page.mouse.click(punt.x, punt.y);
  await expect(dekselbak).toHaveAttribute("aria-expanded", "true");
  await expect(groep(page, "dekselbak")).toHaveAttribute("data-licht", "");
});

test("6.4: Sluiting, Vakken en Deellijn: de opties in de optiezone; de groep in Eigenschappen gaat open", async ({ page }) => {
  await nieuwOntwerp(page, "o4");
  const zone = page.locator("[data-optiezone]");
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("p");
  await expect(groep(page, "sluiting").getByRole("button").first()).toHaveAttribute("aria-expanded", "true");
  await expect(groep(page, "sluiting").getByTestId("sluitingpaneel")).toBeVisible();
  await expect(zone.getByRole("checkbox", { name: /^Symmetrie/ })).toBeVisible();
  await page.keyboard.press("w");
  await expect(groep(page, "vakken").getByTestId("vakkenpaneel")).toBeVisible();
  const tal = zone.locator("[data-vakopties] .tal");
  const n = Number(await tal.textContent());
  await zone.locator('[data-optie="vak-erbij"]').click();
  await expect(tal).toHaveText(String(n + 1));
  await zone.getByRole("button", { name: "Rij erbij" }).click();
  await expect(zone.getByRole("button", { name: "Rij weg" })).toBeEnabled();
  // Deellijn (D3): links / rechts
  await nieuwOntwerp(page, "d3");
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("d");
  await zone.locator('[data-scharnier="1"]').click();
  await expect(zone.locator('[data-scharnier="1"]')).toHaveAttribute("aria-pressed", "true");
  await expect(groep(page, "deellijn").getByTestId("deellijn")).toBeVisible();
});
