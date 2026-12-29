// Bouwplan 0.8.5, stap I: de bediening van de modulaire doos (MU1–MU10, MU13) en de Magneetdoos (MM10).
// MT7: hoofdmenu → Naaidoos → Niveau op vak 2 → Bak op de nieuwe cel → Bak in de bak → Ongedaan maken → Export → PDF;
// en Magneetdoos → magneet slepen → Export → PDF. MT8: het canvas schuift niet bij Opbouw en Bouwvolgorde.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, toonVenster } from "./helpers/box";

const gereedschap = (page: Page) => page.getByRole("toolbar", { name: "Gereedschap" });
const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const doek = (page: Page) => page.getByTestId("weergave3d");
const PUNT_VAK2: [number, number, number] = [60, 5, 0];
const delen = async (page: Page) => Number(/\d+/.exec((await page.locator("[data-delen]").textContent()) ?? "")?.[0]);

/** Het schermpunt van een punt in de maten van het ontwerp (de doos staat om het midden: x en z vanaf het midden). */
async function scherm(page: Page, p: [number, number, number]) {
  return doek(page).evaluate((h, punt) => (h as HTMLElement & { puntOpScherm: (p: number[]) => { x: number; y: number } }).puntOpScherm(punt), p);
}

/** De doos open (scharnierdoos): de schuif Alles op 1. */
async function open(page: Page) {
  await openDicht(page);
  await page.locator("[data-open-dicht] input[type=range]").first().fill("1");
  await expect(doek(page)).toHaveAttribute("data-open", "1");
}

/** MT7: Export → PDF: de PDF komt als download met de naam van het ontwerp. */
async function naarPdf(page: Page, naam: string) {
  await werkbalk(page).getByRole("button", { name: "PDF", exact: true }).click();
  const scherm = page.locator("[data-export]");
  await expect(scherm).toBeVisible();
  await expect(page.locator("[data-paginanummer]")).toContainText("/", { timeout: 120_000 });
  const download = page.waitForEvent("download", { timeout: 240_000 });
  await scherm.getByRole("button", { name: "Exporteren", exact: true }).click();
  expect((await download).suggestedFilename()).toBe(naam);
}

/** Het bovenaanzicht (SL9): de kleppen open, de camera recht boven de doos: elke cel is te zien. */
async function vanBoven(page: Page) {
  await werkbalk(page).getByRole("button", { name: "Bovenaanzicht" }).click();
  await expect(werkbalk(page).getByRole("button", { name: "Bovenaanzicht" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(300);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

test("MU1: Niveau (N) en Bak (K) alleen bij een modulaire doos; Vrij boetseren is daar grijs met de reden", async ({ page }) => {
  await expect(gereedschap(page).locator("[data-gereedschap]")).toHaveCount(10);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  // 0.8.6 stap J (MU18): ook Deurtje (U): 16 (was 15); 0.8.7 stap F (MU34, de inzet is vrij): ook Inzet (X): 17; 0.9.2 stap D (DI5, V302): ook Dikte (A): 18; 0.9.4 stap D (BE1, het plateau is vrij): ook Plateau (Z): 19
  await expect(gereedschap(page).locator("[data-gereedschap]")).toHaveCount(19);
  await expect(gereedschap(page).locator('[data-gereedschap="dikte"]')).toHaveCount(1);
  await expect(gereedschap(page).locator('[data-gereedschap="inzet"]')).toHaveCount(1);
  await expect(gereedschap(page).locator('[data-gereedschap="deur"]')).toHaveCount(1);
  await expect(gereedschap(page).locator('[data-gereedschap="vrij"]')).toBeDisabled();
  await expect(gereedschap(page).locator('[data-gereedschap="vrij"]')).toHaveAttribute("data-tip", /modulaire doos/);
  await page.locator("body").click({ position: { x: 2, y: 300 } });
  await page.keyboard.press("n");
  await expect(gereedschap(page).locator('[data-gereedschap="niveau"]')).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("k");
  await expect(gereedschap(page).locator('[data-gereedschap="bak"]')).toHaveAttribute("aria-pressed", "true");
  // MB3: Esc = Kiezen
  await page.keyboard.press("Escape");
  await expect(gereedschap(page).locator('[data-gereedschap="kiezen"]')).toHaveAttribute("aria-pressed", "true");
});

test("MT7: Naaidoos → Niveau op vak 2 → Bak op de nieuwe cel → Bak in de bak → Ongedaan maken → Export → PDF", async ({ page }) => {
  test.setTimeout(400_000);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await vanBoven(page);
  const begin = await delen(page);
  // vak 2 is het rechter vak (x > 0); een punt op de bodem, van boven gezien
  const bodem = await scherm(page, PUNT_VAK2);

  // MU2: Niveau op vak 2: twee steunen erbij; MB1: eerst de geest
  await gereedschap(page).locator('[data-gereedschap="niveau"]').click();
  await page.mouse.move(bodem.x, bodem.y);
  await expect(doek(page)).toHaveAttribute("data-geest", /^[1-9]\d*\+0$/);
  await page.mouse.click(bodem.x, bodem.y);
  await expect.poll(() => delen(page)).toBe(begin + 2);
  // MB3: zonder vasthouden terug naar Kiezen
  await expect(gereedschap(page).locator('[data-gereedschap="kiezen"]')).toHaveAttribute("aria-pressed", "true");

  // MU3: Bak op de nieuwe cel (het bovenste niveau van vak 2), en dan een bak in die bak; MB3: dubbelklik houdt vast
  await gereedschap(page).locator('[data-gereedschap="bak"]').dblclick();
  await expect(gereedschap(page).locator('[data-gereedschap="bak"]')).toHaveAttribute("data-vast", "");
  await page.mouse.move(bodem.x + 3, bodem.y);
  await page.mouse.click(bodem.x + 3, bodem.y);
  await expect.poll(() => delen(page)).toBe(begin + 7);
  await page.mouse.move(bodem.x, bodem.y - 3);
  await page.mouse.click(bodem.x, bodem.y - 3);
  await expect.poll(() => delen(page)).toBe(begin + 12);
  await expect(gereedschap(page).locator('[data-gereedschap="bak"]')).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/docs/0.8.5/png/studio/niveau-bak-bak.png" });

  // MU13: Ongedaan maken per handeling: de bak in de bak gaat weg; de tooltip noemt de handeling
  await page.keyboard.press("Escape");
  await expect(werkbalk(page).getByRole("button", { name: /Ongedaan maken: Bak/ })).toBeVisible();
  await page.keyboard.press("Control+z");
  await expect.poll(() => delen(page)).toBe(begin + 7);

  await naarPdf(page, "Naaidoos.pdf");
});

test("MU4 (MB2): een weigering toont reden en remedie en verandert niets", async ({ page }) => {
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await vanBoven(page);
  const begin = await delen(page);
  await gereedschap(page).locator('[data-gereedschap="bak"]').dblclick();
  // vak 2: drie bakken in elkaar (MA8 a); de vierde wordt geweigerd
  const p = await scherm(page, PUNT_VAK2);
  for (const n of [1, 2, 3]) {
    await page.mouse.move(p.x + n, p.y);
    await page.mouse.click(p.x + n, p.y);
    await expect.poll(() => delen(page)).toBe(begin + 5 * n);
  }
  await page.mouse.move(p.x, p.y);
  await page.mouse.click(p.x, p.y);
  await expect(page.locator("[data-weigering]")).toContainText("ten hoogste 3 bakken");
  await page.screenshot({ path: "test-results/docs/0.8.5/png/studio/weigering.png" });
  expect(await delen(page)).toBe(begin + 15);
});

test("MU5, MU8, MT8: Opbouw kiest de cel; het canvas schuift niet bij Opbouw en Bouwvolgorde", async ({ page }) => {
  await nieuwOntwerp(page, "modulair", "naaidoos");
  const voor = await doek(page).boundingBox();
  await toonVenster(page, "Opbouw");
  await toonVenster(page, "Bouwvolgorde");
  await expect(page.locator("[data-opbouw-venster]")).toBeVisible();
  await expect(page.locator("[data-bouwvolgorde-venster] li").first()).toBeVisible();
  expect(await doek(page).boundingBox()).toEqual(voor);
  // de boom: klik op de bak in vak 1 kiest die cel; het pad staat in de optiezone
  await page.locator('[data-opbouw="bak"]').first().click();
  await expect(page.locator("[data-celpad]")).toHaveAttribute("data-celpad", "0.0.1");
  // MU6: de groepen Cel en Losse bak in Eigenschappen
  await expect(page.locator('section[data-eg="cel"]')).toBeVisible();
  await expect(page.locator('section[data-eg="lossebak"]')).toBeVisible();
  await expect(page.locator('section[data-eg="basisdoos"]')).toBeVisible();
  await page.screenshot({ path: "test-results/docs/0.8.5/png/studio/opbouw-bouwvolgorde.png" });
});

test("MU9: Uit elkaar: de schuif tilt de losse bak; een doos zonder losse bak heeft een grijze schuif", async ({ page }) => {
  await nieuwOntwerp(page, "modulair", "leeg");
  await expect(page.locator("[data-uit-elkaar]")).toBeDisabled();
  await nieuwOntwerp(page, "modulair", "naaidoos");
  await expect(page.locator("[data-uit-elkaar]")).toBeEnabled();
  await page.locator("[data-uit-elkaar]").fill("1");
  await expect(page.locator("[data-uit-elkaar]")).toHaveValue("1");
  // zelfde bron als Open en dicht: de doos staat open voordat de bak stijgt
  await expect(doek(page)).toHaveAttribute("data-open", "1");
  await page.screenshot({ path: "test-results/docs/0.8.5/png/studio/uit-elkaar.png" });
});

test("MT7, MM10: Magneetdoos → magneet slepen in x en y → Export → PDF", async ({ page }) => {
  test.setTimeout(400_000);
  await nieuwOntwerp(page, "magneetdoos");
  await open(page);
  await gereedschap(page).locator('[data-gereedschap="sluiting"]').click();
  const plaats = page.getByTestId("sluitingpaneel").locator("input[type=number]");
  const voor = [await plaats.nth(0).inputValue(), await plaats.nth(1).inputValue()];
  const info = await doek(page).evaluate((h) => (h as HTMLElement & { sleepinfo: (id: string) => { x: number; y: number; perMm: { x: number; y: number } } | null }).sleepinfo("magneet1"));
  expect(info).not.toBeNull();
  await page.mouse.move(info!.x, info!.y);
  await page.mouse.down();
  // 6 mm langs de wand en een stuk omhoog op het scherm (de hoogte)
  await page.mouse.move(info!.x + info!.perMm.x * 6, info!.y + info!.perMm.y * 6 - 30, { steps: 4 });
  await page.mouse.up();
  // MG12: beide maten zijn veranderd (x en y), in stappen van 1 mm
  await expect(plaats.nth(0)).not.toHaveValue(voor[0]!);
  await expect(plaats.nth(1)).not.toHaveValue(voor[1]!);
  await page.screenshot({ path: "test-results/docs/0.8.5/png/studio/magneet-slepen.png" });
  await naarPdf(page, "Magneetdoos.pdf");
});

test("MU11: de statusbalk toont het oordeel over de handleiding; na een wijziging 'bezig' en dan opnieuw het oordeel", async ({ page }) => {
  test.setTimeout(120_000);
  await nieuwOntwerp(page, "modulair", "naaidoos");
  const chip = page.locator("[data-handleiding]");
  // de worker rekent naast het tekenen: eerst "bezig", dan "goed" of het aantal fouten
  await expect(chip).toHaveAttribute("data-handleiding", /^(goed|fout)$/, { timeout: 30_000 });
  const ms = Number(await chip.getAttribute("data-ms"));
  const fouten = Number(await chip.getAttribute("data-fouten"));
  console.log(`MU11 Naaidoos: rekentijd in de worker ${ms} ms, ${fouten} fouten, ${await chip.getAttribute("data-bekend")} bekend`);
  // MU11: onder 2 s op de Naaidoos (anders: per onderdeel, of "bezig"): die grens meet
  // tests/ui/modulair-snelheid.spec.ts, alleen (hier lopen de UI-tests naast elkaar en meet de tijd de drukte mee)
  expect(ms).toBeGreaterThan(0);
  await expect(chip).toHaveText(fouten === 0 ? "Handleiding: goed" : fouten === 1 ? "Handleiding: 1 fout" : `Handleiding: ${fouten} fouten`);
  await page.screenshot({ path: "test-results/docs/0.8.5/png/studio/handleiding-oordeel.png" });

  // een wijziging: het oordeel hoort niet meer bij het ontwerp → "bezig"; het canvas en de balk verspringen niet (MT8)
  const vak = await chip.boundingBox();
  await vanBoven(page);
  const bodem = await scherm(page, PUNT_VAK2);
  await gereedschap(page).locator('[data-gereedschap="niveau"]').click();
  await page.mouse.click(bodem.x, bodem.y);
  await expect(chip).toHaveAttribute("data-handleiding", "bezig");
  await expect(chip).toHaveText("Handleiding: bezig");
  expect((await chip.boundingBox())!.width).toBe(vak!.width);
  await expect(chip).toHaveAttribute("data-handleiding", /^(goed|fout)$/, { timeout: 30_000 });

  // ook de Magneetdoos (H28) heeft een oordeel
  await nieuwOntwerp(page, "magneetdoos");
  await expect(chip).toHaveAttribute("data-handleiding", /^(goed|fout)$/, { timeout: 30_000 });
  console.log(`MU11 Magneetdoos: ${await chip.getAttribute("data-ms")} ms, ${await chip.getAttribute("data-fouten")} fouten, ${await chip.getAttribute("data-bekend")} bekend; ${await chip.getAttribute("data-tip")}`);

  // een oude kaart (nullijn, D4) heeft geen oordeel in de statusbalk (0.9.7, stap C3: de Vakkenbak uit het menu is een
  // modulaire doos en heeft er wel een; de Clamshell houdt haar template)
  await nieuwOntwerp(page, "o1");
  await expect(chip).toHaveAttribute("data-handleiding", /^(goed|fout)$/, { timeout: 30_000 });
  await nieuwOntwerp(page, "o3a");
  await expect(chip).toHaveCount(0);
});

test("0.8.6 B3, B6: Cel toont het draagvlak per steun; de gum noemt wat hij weghaalt; dicht liggen de lussen plat", async ({ page }) => {
  await nieuwOntwerp(page, "modulair", "naaidoos");
  // B6 (O9): de doos dicht (de schuif op 0): de lussen liggen plat onder de klep
  await openDicht(page);
  await page.locator("[data-open-dicht] input[type=range]").first().fill("0");
  await expect(doek(page)).toHaveAttribute("data-open", "0");
  await page.screenshot({ path: "test-results/docs/0.8.6/png/studio/lussen-dicht.png" });
  // B3 (MU22): de cel met de bak: draagvlak 2,4 − 1,1 = 1,3
  await toonVenster(page, "Opbouw");
  await page.locator('[data-opbouw="bak"]').first().click();
  await expect(page.locator("#cel-draagvlak")).toHaveValue("1,3");
  await page.screenshot({ path: "test-results/docs/0.8.6/png/studio/draagvlak.png" });
  // B6 (MU20): de gum op een modulaire doos; boven de bak noemt de statusbalk de bak
  await vanBoven(page);
  await page.locator("body").click({ position: { x: 2, y: 300 } });
  await page.keyboard.press("e");
  await expect(page.locator("[data-gum-status]")).toContainText("Gum: klik op een bak of een steun");
  // de bovenrand van wand MB1 van de bak (de binnenbodem is de cel in de bak: daar weigert de gum)
  const p = await scherm(page, [-60, 102.6, -72.5]);
  await page.mouse.move(p.x, p.y);
  await page.mouse.move(p.x + 2, p.y + 1);
  await expect(page.locator("[data-gum-status]")).toContainText("weg: de bak van vak 1");
  await page.screenshot({ path: "test-results/docs/0.8.6/png/studio/gum.png" });
});
