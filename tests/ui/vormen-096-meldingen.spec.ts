// 27.31 ZN1, ZN4, TO2, LO2, RP4 (V630, V631; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G: de antwoorden 5b, 6a en
// 7b bij STOP 2): wat de app TOELAAT en MELDT, in de echte app. Een lade in de wand waar de twee zwenkbakken elkaar
// raken, met een klep in de doos; een losse bak in de doos onder de open zwenkbak; een klep onder de rand die naar een
// wand scharniert, in de toren en de ladetoren. Per ontwerp: de melding met reden en remedie in het venster Meldingen,
// de rode delen in 3D, en een schermbeeld in docs/0.9.6/scherm/. De ontwerpen zijn de bestanden
// tests/fixtures/0.9.6/meldingen-*.boxbuilder (tests/h27-096-zwenk-meldingen.test.ts bewaakt ze).
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openDicht, zorgVoorVenster } from "./helpers/box";

type Doek = HTMLElement & { blokMaat: (id: string) => number[] | null };

const werkbalk = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" });
const doek = (page: Page) => page.getByTestId("weergave3d");
const MAP = "test-results/docs/0.9.6/scherm";

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, actionTimeout: 15_000 });
test.beforeAll(() => mkdirSync(MAP, { recursive: true }));
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
});

async function open(page: Page, naam: string, eerste: string) {
  const kiezer = page.waitForEvent("filechooser");
  await werkbalk(page).getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: `${naam}.boxbuilder`, mimeType: "application/json", buffer: readFileSync(`tests/fixtures/0.9.6/${naam}.boxbuilder`) });
  await expect.poll(() => doek(page).evaluate((h, id) => (h as Doek).blokMaat(id) !== null, eerste)).toBe(true);
}
const rood = async (page: Page) => ((await doek(page).getAttribute("data-rood")) ?? "").split(" ").filter(Boolean);
async function foto(page: Page, naam: string) {
  await page.mouse.move(640, 792);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${MAP}/${naam}.png` });
}
const botsingen = (page: Page) => page.locator("[data-meldingen] [data-botsing]");

test("V630 (5b): een lade in de wand aan de naad mag; botst zij met de klep in de doos, dan staat dat met reden en remedie in Meldingen en zijn de delen rood", async ({ page }) => {
  await open(page, "meldingen-zwenk-naadlade", "zwenkLinks~LV1a");
  // KB5 loopt in de werker: de lade en de klep kleuren rood
  await expect.poll(async () => (await rood(page)).length, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  const delen = await rood(page);
  expect(delen).toContain("KL1a");
  expect(delen).toContain("zwenkLinks~LV1a");
  await zorgVoorVenster(page, "Meldingen");
  // één regel voor de lade en de klep, met de eigen reden en remedie (niet de gewone tekst van KB5)
  await expect(botsingen(page)).toHaveCount(1);
  await expect(botsingen(page)).toHaveAttribute("data-botsing-reden", "naadLade");
  await expect(botsingen(page)).toContainText("Zwenkbak links");
  await expect(botsingen(page)).toContainText("Klep (KL1)");
  await expect(botsingen(page)).toContainText(/botsen als de lade opengaat \(2 mm, bij \d+ % van de beweging\)\. De lade zit in de wand waar de twee zwenkbakken elkaar raken en schuift over de doos\. Trek haar alleen open als de klep dicht is .*, of zet de lade in de buitenwand van de bak\./);
  await expect(page.locator("[data-meldingen-chip]")).toHaveAttribute("data-botsingen", "1");
  // de schuif van de lade zet eerst de bakken uit (RP3, V577): de lade ligt dan boven de doos
  await openDicht(page);
  const schuif = page.locator('[data-open-dicht] input[data-beweging="zwenkLinks~0.0.0"]');
  await expect(schuif).toBeEnabled();
  await schuif.evaluate((el) => {
    const i = el as HTMLInputElement;
    i.value = "1";
    i.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect.poll(async () => (await doek(page).getAttribute("data-lades")) ?? "").toContain("zwenkLinks~0.0.0:1");
  // (de schuif Open – dicht speelt de fasen in gelijke delen: 0,5 = fase 1, de bakken, helemaal open)
  await expect(doek(page)).toHaveAttribute("data-open", "0.5");
  expect(await rood(page)).toEqual(delen);
  await page.locator("[data-open-dicht]").locator("xpath=ancestor::*[@role='dialog'][1]").getByRole("button", { name: /Sluit/ }).click();
  await foto(page, "meldingen-zwenk-naadlade");
  // een klik op de melding kiest de cel van de lade (in Opbouw de gekozen regel)
  await botsingen(page).getByRole("button").click();
  await zorgVoorVenster(page, "Opbouw");
  await expect(page.locator("[data-opbouw-venster] .knoop.gekozen").filter({ hasText: "Lade" }).first()).toBeVisible();
});

test("V630 (6a): een losse bak in de doos onder de open zwenkbak mag, met een melding (reden en remedie)", async ({ page }) => {
  await open(page, "meldingen-zwenk-losse-bak", "A");
  await zorgVoorVenster(page, "Meldingen");
  const kern = page.locator("[data-meldingen] [data-kernmelding]");
  await expect(kern).toHaveCount(1);
  await expect(kern).toHaveText(/Een losse bak of een inzet staat in een vak van de doos tegen de linker- of de rechterwand: de open zwenkbak ligt 2,9 mm over dat vak\. Til de bak of de inzet er schuin uit, of kies een vak dat niet tegen de linker- of de rechterwand ligt\./);
  // geen botsing van KB5: niets rood
  await expect(page.locator("[data-meldingen-chip]")).toHaveAttribute("data-botsingen", "0", { timeout: 30_000 });
  expect(await rood(page)).toEqual([]);
  await foto(page, "meldingen-zwenk-losse-bak");
});

for (const [naam, klep, romp, hoek] of [
  ["meldingen-toren-klep-wand", "laag2~KL1a", "Bak 2", "90"],
  ["meldingen-ladetoren-klep-wand", "KL1a", "Romp links", "92"],
] as const) {
  // V633 (O-096-61): de klep stopt vóór de wand: geen botsing en niets rood meer; de kern meldt hoe ver zij open kan
  test(`V631 (7b), V633: ${naam}: een klep onder de rand die naar een wand scharniert mag; zij gaat open tot de wand, met een melding (reden en remedie) en zonder botsing`, async ({ page }) => {
    await open(page, naam, klep);
    await zorgVoorVenster(page, "Meldingen");
    const kern = page.locator("[data-meldingen] [data-kernmelding]");
    await expect(kern).toHaveCount(1);
    await expect(kern).toContainText(new RegExp(`ligt onder de rand en scharniert tegen de wand: zij kan niet helemaal open \\(tot ${hoek}°, niet tot 100°\\)\\. Kies een scharnierkant die niet tegen de wand ligt, of zet de klep op het bovenste niveau\\.`));
    await expect(kern).toContainText(romp);
    await expect(page.locator("[data-meldingen-chip]")).toHaveAttribute("data-botsingen", "0", { timeout: 30_000 });
    await expect(botsingen(page)).toHaveCount(0);
    expect(await rood(page)).toEqual([]);
    await foto(page, naam);
  });
}

// ---- stap G, het nakijken (V632) en de meldingen van V627 en V629 uit een bestand
test("V632 (5): de lade aan de naad en een klep die van haar af scharniert: de botsing (de lade uit, de klep half open) staat in Meldingen", async ({ page }) => {
  await open(page, "meldingen-zwenk-naadlade-kruis", "zwenkLinks~LV1a");
  await expect.poll(async () => (await rood(page)).length, { timeout: 30_000 }).toBeGreaterThanOrEqual(2);
  expect(await rood(page)).toContain("KL1a");
  await zorgVoorVenster(page, "Meldingen");
  await expect(botsingen(page)).toHaveCount(1);
  await expect(botsingen(page)).toHaveAttribute("data-botsing-reden", "naadLade");
  await expect(botsingen(page)).toContainText("Klep (KL1)");
  await expect(botsingen(page)).toContainText(/botsen als de lade opengaat \(2 mm, bij \d+ % van de beweging\)\. De lade zit in de wand waar de twee zwenkbakken elkaar raken/);
  await foto(page, "meldingen-zwenk-naadlade-kruis");
});

test("V627 (2b): een bestand met een frontplaat in de ladetoren opent met een melding per romp; de chip Frontplaat is grijs met reden en remedie", async ({ page }) => {
  await open(page, "meldingen-ladetoren-frontplaat", "A");
  await zorgVoorVenster(page, "Meldingen");
  const kern = page.locator("[data-meldingen] [data-kernmelding]");
  await expect(kern.filter({ hasText: "1 × een frontplaat op een lade: daarmee sluiten de rompen van de ladetoren niet en blijft er een naad. Haal de frontplaat weg (de chip Frontplaat bij de lade)." })).toHaveCount(1);
  // een lade van de linker romp kiezen (Opbouw): de chip Frontplaat is grijs
  await zorgVoorVenster(page, "Opbouw");
  await page.locator('[data-opbouw="lade"][data-opbouw-pad="0.0.2"]').click();
  const chip = page.locator('section[data-eg="lade"] [data-eg-frontplaat="frontplaat"]');
  await expect(chip).toHaveAttribute("aria-disabled", "true");
  await expect(chip).toHaveAttribute("data-tip", "Met een frontplaat sluiten de rompen van de ladetoren niet: er blijft een naad. Kies een lade zonder frontplaat.");
  await chip.hover();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${MAP}/meldingen-ladetoren-frontplaat.png` });
});

test("V629 (4a), V632 (4): een bestand met een klep met een lipje recht boven een lade in de ladetoren opent met een melding per romp", async ({ page }) => {
  await open(page, "meldingen-ladetoren-lipje", "KL1a");
  await zorgVoorVenster(page, "Meldingen");
  const kern = page.locator("[data-meldingen] [data-kernmelding]");
  await expect(kern.filter({ hasText: "Een klep of een los dekseltje boven een lade heeft een lipje of een halve maan aan de voorrand: het dek blijft daardoor achter de voorrand en van boven blijft er een spleet. Kies de knop (de chip Greep bij het dek): het dek loopt dan door tot de voorrand." })).toHaveCount(2);
  await foto(page, "meldingen-ladetoren-lipje");
});
