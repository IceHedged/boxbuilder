// H27.33, V652 en V648 (antwoord 7b van STOP 1; ronde 0.9.6, versie 0.9.7, stap D; V830 tot en met V832): de modulaire
// toren heeft het gereedschap Deellijn (D), het paneel Deellijn en "Naar alle lagen", zoals de Bakkentoren (H17.2, H19.2);
// het menu Bewerken → Vrij boetseren weigert een modulaire doos. Met FOTO_MAP=<map> maakt de test schermbeelden.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp } from "../../helpers/box";

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const ongedaan = (page: Page) => werkbalk(page).getByRole("button", { name: /^Ongedaan maken/ });
const opnieuw = (page: Page) => werkbalk(page).getByRole("button", { name: /^Opnieuw/ });
const groep = (page: Page, naam: string) => page.locator(`section[data-eg="${naam}"]`);
const gereedschap = (page: Page, naam: string) => page.locator(`[data-gereedschap="${naam}"]`);
const zone = (page: Page) => page.locator("[data-optiezone]");
type Doek = HTMLElement & { blokMidden: (id: string) => [number, number, number] | null; puntOpScherm: (p: [number, number, number]) => { x: number; y: number } };
const midden = (page: Page, id: string) => page.getByTestId("weergave3d").evaluate((h, id) => (h as Doek).blokMidden(id), id);

async function foto(page: Page, naam: string) {
  if (!process.env.FOTO_MAP) return;
  for (const [b, h] of [[1280, 800], [1600, 900]] as const) {
    await page.setViewportSize({ width: b, height: h });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${process.env.FOTO_MAP}/${naam}-${b}.png` });
  }
  await page.setViewportSize({ width: 1280, height: 800 });
}

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
});

async function kiesToren(page: Page) {
  await page.locator('[data-basis="toren"]').click();
  await expect(page.locator('[data-basis="toren"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-werk-romp]")).toHaveCount(5);
}

test("V652, V830: Deellijn (D) bij de modulaire toren: de scharnierhoek in de optiezone en in het paneel, Ongedaan maken en Opnieuw", async ({ page }) => {
  test.setTimeout(120_000);
  // een andere basis: grijs, met de reden
  await expect(gereedschap(page, "deellijn")).toBeDisabled();
  await expect(gereedschap(page, "deellijn")).toHaveAttribute("data-tip", /Alleen bij de basis Toren/);
  await kiesToren(page);
  await expect(gereedschap(page, "deellijn")).toBeEnabled();
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("d");
  await expect(gereedschap(page, "deellijn")).toHaveAttribute("aria-pressed", "true");
  const paneel = groep(page, "deellijn").getByTestId("deellijn");
  await expect(paneel).toBeVisible();
  // de diagonaal in het bovenaanzicht: van de hoek links achter (boven) naar rechts voor
  const lijn = paneel.locator("line.lijn");
  const y = async () => Number(await lijn.getAttribute("y2")) - Number(await lijn.getAttribute("y1"));
  await expect(lijn).toHaveCount(1);
  expect(await y()).toBeGreaterThan(0);
  // de voorbeelden van D3 (a en b) horen niet bij de toren
  await expect(zone(page).locator("[data-voorbeeld]")).toHaveCount(0);
  await expect(zone(page).locator('[data-scharnier="0"]')).toHaveAttribute("aria-pressed", "true");
  await foto(page, "deellijn-achter");

  // de optiezone: het scharnier voor; de lijn, het paneel Bakken en 3D volgen (M9: de toren spiegelt)
  const a = (await midden(page, "L1A"))!;
  await zone(page).locator('[data-scharnier="1"]').click();
  await expect(zone(page).locator('[data-scharnier="1"]')).toHaveAttribute("aria-pressed", "true");
  expect(await y()).toBeLessThan(0);
  await expect(paneel.getByRole("radio", { name: "Voor" })).toBeChecked();
  await expect(groep(page, "bakken").getByRole("radio", { name: "Voor" })).toBeChecked();
  await expect.poll(async () => Math.sign((await midden(page, "L1A"))![2])).toBe(-Math.sign(a[2]));
  await foto(page, "deellijn-voor");
  await expect(ongedaan(page)).toHaveAttribute("data-tip", /Scharnierhoek: Voor/);
  await ongedaan(page).click();
  await expect(zone(page).locator('[data-scharnier="0"]')).toHaveAttribute("aria-pressed", "true");
  await opnieuw(page).click();
  await expect(paneel.getByRole("radio", { name: "Voor" })).toBeChecked();
  // het paneel zelf: terug naar achter
  await paneel.getByRole("radio", { name: "Achter" }).check();
  await expect(zone(page).locator('[data-scharnier="0"]')).toHaveAttribute("aria-pressed", "true");

  // de schuif Open in graden (KB2: 120) en de botsingscontrole van H17.6
  const open = paneel.getByRole("slider", { name: "Open" });
  await expect(open).toHaveAttribute("max", "120");
  await open.fill("60");
  await expect(paneel.locator(".schuif span")).toHaveText("60°");
  await expect(paneel).toContainText("Alle onderdelen vrij tot 120°.");

  // een andere basis: het gereedschap gaat terug naar Kiezen en de groep is weg
  await page.locator('[data-basis="bak"]').click();
  await expect(gereedschap(page, "deellijn")).toBeDisabled();
  await expect(gereedschap(page, "kiezen")).toHaveAttribute("aria-pressed", "true");
  await expect(groep(page, "deellijn")).toHaveCount(0);
});

test("V652, V831: Naar alle lagen in de modulaire toren: elke bak krijgt de vakken; één stap Ongedaan maken; een weigering noemt de bak", async ({ page }) => {
  test.setTimeout(120_000);
  await kiesToren(page);
  const bakken = groep(page, "bakken");
  await expect(bakken.locator("[data-laag-alle]")).toHaveCount(0);
  await bakken.locator('[data-laag-vakken="2"]').click();
  const alle = bakken.locator('[data-laag-alle="2"]');
  await expect(alle).toHaveText("Naar alle lagen");
  await expect(alle).toHaveAttribute("data-tip", "Zet de vakken van bak 2 in alle bakken van de toren");
  // bak 2 in twee vakken (de groep Vakken)
  const vak = groep(page, "vakken").getByTestId("vakkenpaneel");
  await expect(vak).toBeVisible();
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("w");
  const tal = zone(page).locator("[data-vakopties] .tal");
  await expect(tal).toHaveText("1");
  await zone(page).locator('[data-optie="vak-erbij"]').click();
  await expect(tal).toHaveText("2");
  await expect(ongedaan(page)).toHaveAttribute("data-tip", /Vakken/);
  await page.waitForTimeout(500); // OM1: 400 ms rust: de volgende handeling is een eigen stap
  await alle.click();
  for (const i of [1, 5, 3]) {
    await bakken.locator(`[data-laag-vakken="${i}"]`).click();
    await expect(tal).toHaveText("2");
  }
  await expect(ongedaan(page)).toHaveAttribute("data-tip", /Vakken/);
  await foto(page, "naar-alle-lagen");
  await ongedaan(page).click();
  await expect(tal).toHaveText("1");
  await bakken.locator('[data-laag-vakken="2"]').click();
  await expect(tal).toHaveText("2");

  // een inzet in bak 1; bak 2 krijgt drie vakken: in bak 1 past dat niet (de inzet vraagt 40)
  await bakken.locator('[data-laag-vakken="1"]').click();
  // Vakken zette het bovenaanzicht aan: terug naar de dichte toren; een klik op het dak werkt in bak 1 (RP1)
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await page.waitForTimeout(500);
  await gereedschap(page, "inzet").click();
  const p = await page.getByTestId("weergave3d").evaluate((h) => (h as Doek).puntOpScherm([20, 160, -10]));
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
  await expect(groep(page, "inzet")).toBeVisible();
  await page.keyboard.press("w");
  await bakken.locator('[data-laag-vakken="2"]').click();
  await zone(page).locator('[data-optie="vak-erbij"]').click();
  await expect(tal).toHaveText("3");
  await alle.click();
  const fout = bakken.locator("[data-toren-alle-fout]");
  await expect(fout).toContainText("De vakken zijn niet gekopieerd: ze passen niet in bak 1.");
  await fout.scrollIntoViewIfNeeded();
  await foto(page, "naar-alle-weigering");
  await bakken.locator('[data-laag-vakken="3"]').click();
  await expect(tal, "er veranderde niets").toHaveText("1");
  await expect(fout).toHaveCount(0);
  // V845: ook een andere maat haalt de melding weg (de toren is groter: de vakken passen nu wel)
  await bakken.locator('[data-laag-vakken="2"]').click();
  await alle.click();
  await expect(fout).toHaveCount(1);
  await bakken.locator("#Ab").fill("200");
  await bakken.locator("#Ab").press("Enter");
  await expect(fout).toHaveCount(0);
  await alle.click();
  await expect(fout).toHaveCount(0);
  await bakken.locator('[data-laag-vakken="1"]').click();
  await expect(tal).toHaveText("3");

  // RP4 (V577): een toren met inhoud: het paneel Deellijn verwijst naar Meldingen en de schuif houdt 120° (helft B)
  await page.keyboard.press("d");
  const paneel = groep(page, "deellijn").getByTestId("deellijn");
  await expect(paneel.locator("[data-dl-kb5]")).toBeVisible();
  const schuif = paneel.getByRole("slider", { name: "Open" });
  await expect(schuif).toHaveAttribute("max", "120");
  // V845 (RP3): met een los deksel gaat het deksel eerst af; de schuif toont en zet de hoek van helft B, niet die van het deksel
  await bakken.getByRole("radio", { name: "Deksel" }).check();
  await schuif.fill("60");
  await expect(paneel.locator(".schuif span")).toHaveText("60°");
  await werkbalk(page).getByRole("button", { name: /^Open en dicht/ }).click();
  // het deksel is af (1) en helft B staat op de helft: samen 0,75 van de schuif van alle scharnieren
  await expect(page.locator('[data-beweging="deksel"]')).toHaveValue("1");
  await expect(page.locator("[data-open-dicht-schuif]")).toHaveValue("0.75");
  await foto(page, "deellijn-deksel-60");
});

test("V648, V832: het menu Bewerken → Vrij boetseren weigert een modulaire doos, met de reden; ook de knop en F", async ({ page }) => {
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Bewerken" }).click();
  const regel = page.getByRole("menuitem", { name: /^Vrij boetseren/ });
  await expect(regel).toHaveAttribute("aria-disabled", "true");
  await expect(regel).toHaveAttribute("data-tip", "Niet bij een modulaire doos: een module volgt de maat van haar cel");
  await foto(page, "menu-vrij");
  await page.keyboard.press("Escape");
  await expect(gereedschap(page, "vrij")).toBeDisabled();
  await page.locator("body").click({ position: { x: 2, y: 200 } });
  await page.keyboard.press("f");
  await expect(gereedschap(page, "niveau"), "de gereedschappen van de modulaire doos staan er nog").toBeEnabled();
  // een andere template: het menu werkt zoals altijd
  await nieuwOntwerp(page, "d3");
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Bewerken" }).click();
  await regel.click();
  await expect(page.locator('[data-gereedschap="vrij"]')).toHaveAttribute("aria-pressed", "true");
});

for (const [preset, naam] of [["", "Bakkentoren"], ["d5", "D5"]] as const) {
  test(`OZ1, V824, V830–V832, V840 (stap C3 en D samen): de omgezette ${naam} uit het menu: Deellijn, Naar alle lagen, Ongedaan maken, het losse deksel en 3D`, async ({ page }) => {
    test.setTimeout(120_000);
    await nieuwOntwerp(page, "bakkentoren", preset);
    await expect(page.locator('[data-basis="toren"]')).toHaveAttribute("aria-pressed", "true");
    await foto(page, `omgezet-${naam}-dicht`);
    const bakken = groep(page, "bakken");
    // Deellijn: het scharnier naar de andere hoek en met Ongedaan maken terug
    await page.locator("body").click({ position: { x: 2, y: 200 } });
    await page.keyboard.press("d");
    const paneel = groep(page, "deellijn").getByTestId("deellijn");
    await expect(paneel).toBeVisible();
    const eerst = await zone(page).locator('[data-scharnier="0"]').getAttribute("aria-pressed");
    await zone(page).locator(`[data-scharnier="${eerst === "true" ? 1 : 0}"]`).click();
    await expect(zone(page).locator('[data-scharnier="0"]')).toHaveAttribute("aria-pressed", eerst === "true" ? "false" : "true");
    await ongedaan(page).click();
    await expect(zone(page).locator('[data-scharnier="0"]')).toHaveAttribute("aria-pressed", eerst!);
    // open met de schuif van het paneel: 60 graden, vrij tot 120
    await paneel.getByRole("slider", { name: "Open" }).fill("60");
    await expect(paneel.locator(".schuif span")).toHaveText("60°");
    // V892: D5 (een los deksel, geen inhoud) heeft fasen, zoals elke toren met inhoud: het paneel verwijst naar Meldingen
    await expect(paneel).toContainText(preset ? "Deze toren beweegt in fasen" : "Alle onderdelen vrij tot 120°.");
    await foto(page, `omgezet-${naam}-60`);
    // bak 1 een vak erbij; Naar alle lagen; Ongedaan maken geeft bak 2 zijn eigen vakken terug
    await bakken.locator('[data-laag-vakken="2"]').click();
    await page.locator("body").click({ position: { x: 2, y: 200 } });
    await page.keyboard.press("w");
    const tal = zone(page).locator("[data-vakopties] .tal");
    const oud = (await tal.textContent())!;
    await bakken.locator('[data-laag-vakken="1"]').click();
    await zone(page).locator('[data-optie="vak-erbij"]').click();
    const nieuw = (await tal.textContent())!;
    await page.waitForTimeout(500); // OM1
    await bakken.locator('[data-laag-alle="1"]').click();
    await bakken.locator('[data-laag-vakken="2"]').click();
    await expect(tal).toHaveText(nieuw);
    expect(nieuw).not.toBe(oud);
    await foto(page, `omgezet-${naam}-alle`);
    await ongedaan(page).click();
    await expect(tal).toHaveText(oud);
    // het losse deksel: open gaat het omhoog; Ongedaan maken haalt het weg (D5 heeft het al: daar eerst het dak erop en eraf)
    const [deksel, dak] = [bakken.getByRole("radio", { name: "Deksel" }), bakken.getByRole("radio", { name: "Dak" })];
    await (preset ? dak : deksel).check();
    if (preset) await ongedaan(page).click();
    await expect(deksel).toBeChecked();
    await werkbalk(page).getByRole("button", { name: /^Open en dicht/ }).click();
    await page.locator("[data-open-dicht-schuif]").fill("1");
    await expect(page.locator("[data-open-dicht-schuif]")).toHaveValue("1");
    await foto(page, `omgezet-${naam}-deksel`);
    if (!preset) {
      await ongedaan(page).click();
      await expect(dak).toBeChecked();
    }
  });
}
