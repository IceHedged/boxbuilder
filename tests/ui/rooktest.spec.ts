// Bouwplan H1: UI-rooktest. Start de app in de browser en loopt de hoofdschermen langs.
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu, inStudio, openDicht, zorgVoorVenster } from "./helpers/box";

// Elke test krijgt een nieuwe browsercontext: lege opslag, dus de taal volgt de locale (nl-NL).
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
});

test("start in het Nederlands met een doosje met kraag", async ({ page }) => {
  await expect(page).toHaveTitle(/Doosje met kraag – Boxbuilder/);
  await expect(page.getByRole("button", { name: "Nieuw (Ctrl+N)" })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  // H1: bodem A = Li × Wi
  await zorgVoorVenster(page, "Stuklijst"); // 0.8.4, 6.8: de kartondelen
  await expect(page.getByRole("row", { name: /Bodem/ })).toContainText("112 × 72");
});

test("taalkeuze: Engels en terug", async ({ page }) => {
  await zorgVoorVenster(page, "Stuklijst"); // "Board parts" is de kop van het venster Stuklijst
  // RM4: Beeld › Taal
  const menu = (naam: string) => page.locator(".menubalk:visible .menus > .menu > button", { hasText: naam }).click();
  await menu("Beeld");
  await page.getByRole("menuitem", { name: /Taal/ }).hover();
  await page.getByRole("menuitem", { name: "English" }).click();
  await expect(page.getByRole("button", { name: "New (Ctrl+N)" })).toBeVisible();
  await expect(page.getByText("Board parts")).toBeVisible();
  await menu("View");
  await page.getByRole("menuitem", { name: /Language/ }).hover();
  await page.getByRole("menuitem", { name: "Nederlands" }).click();
  await expect(page.getByRole("button", { name: "Nieuw (Ctrl+N)" })).toBeVisible();
});

test("Li wijzigen: kartondelen rekenen direct mee", async ({ page }) => {
  const li = page.locator("#Li");
  await li.fill("150");
  await zorgVoorVenster(page, "Stuklijst"); // 0.8.4, 6.8: de kartondelen
  await expect(page.getByRole("row", { name: /Bodem/ })).toContainText("150 × 72");
  await expect(page.getByRole("row", { name: /Lange wand/ }).first()).toContainText("154 × 68");
  // ongeldige invoer wordt rood en verandert niets
  await li.fill("abc");
  await expect(li).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("row", { name: /Bodem/ })).toContainText("150 × 72");
});

test("uitslagen en papier", async ({ page }) => {
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Uitslag/ }).click();
  await expect(page.getByText("Kruis – Buiten bak · 286 × 246")).toBeVisible();
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
  await expect(page.getByText("Status per papiersoort", { exact: false })).toBeVisible();
  await expect(page.getByText("Geen maat").first()).toBeVisible();
  // vel toevoegen en maat invullen: bouwplan M5, vel 385 × 245 → kruis bak past niet (246 > 245), met reden
  await page.getByRole("button", { name: "+ vel" }).first().click();
  await page.locator("#p1-v0-b").fill("385");
  await page.locator("#p1-v0-h").fill("245");
  await expect(page.getByText("246 > 245", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Sierpapier/ })).not.toContainText("Geen maat");
});

test("deksel open en dicht", async ({ page }) => {
  // 6.2: het losse deksel met de schuif Deksel in het venster Open en dicht
  await openDicht(page);
  const deksel = page.locator("[data-open-dicht]").getByRole("slider", { name: "Deksel" });
  await deksel.fill("1");
  await expect(deksel).toHaveValue("1");
  await deksel.fill("0");
  await expect(deksel).toHaveValue("0");
});

test("templatekeuze: O1 vakkenbak (plan 0.2, 2.4)", async ({ page }) => {
  await naarHoofdmenu(page);
  // HM2: "Nieuw" gaat naar Hoofdmenu › Templates (vervangt het venster Kies een template)
  await expect(page.getByRole("tablist", { name: "Hoofdmenu" })).toBeVisible();
  await page.locator('button[data-template="o1"][data-preset=""]').dblclick();
  await inStudio(page);
  await expect(page.locator("canvas")).toBeVisible();
  // H11.6: O1 buiten 229 × 154 × 37; kort schot 73,5 × 33,5 (4×)
  await expect(page.getByText("229 × 154 × 37").first()).toBeVisible();
  await zorgVoorVenster(page, "Stuklijst"); // 0.8.4, 6.8: de kartondelen
  await expect(page.getByRole("row", { name: /Kort schot/ })).toContainText("73,5 × 33,5");
  await page.locator("#Li").fill("250");
  await expect(page.getByRole("row", { name: /Doorlopend schot/ })).toContainText("249,5 × 33,5");
});

test("templatekeuze: O2 scharnierdoos", async ({ page }) => {
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o2"]').first().dblclick();
  await expect(page.getByText("145,5 × 102 × 30,5").first()).toBeVisible();
});

// Plan 0.2 T5: paneel "Vakken" (H12.3) en schotten slepen (H12.5).
async function o1(page: import("@playwright/test").Page) {
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o1"][data-preset=""]').dblclick();
  await expect(page.getByTestId("vakkenpaneel")).toBeVisible();
}

test("vakken: getal typen → varianten; klik → stuklijst en 3D veranderen", async ({ page }) => {
  await o1(page);
  await page.locator("#aantal-vakken").fill("4");
  // H12.3 punt 2: na 150 ms varianten, zonder knop; "Huidig" is de eerste kaart
  await expect(page.locator(".variant").first()).toContainText("Huidig");
  await expect(page.locator(".variant")).not.toHaveCount(1);
  await page.locator('.variant[data-variant="rijen 2 + 2"]').click();
  // 2 + 2: 1 lang schot, 2 korte schotten
  await zorgVoorVenster(page, "Stuklijst"); // 0.8.4, 6.8: de kartondelen
  await expect(page.getByRole("row", { name: /Kort schot/ })).toContainText("2×");
});

test("vakken: + en − per rij", async ({ page }) => {
  await o1(page);
  await page.locator('[data-actie="vak-erbij-0"]').click();
  await zorgVoorVenster(page, "Stuklijst"); // 0.8.4, 6.8: de kartondelen
  await expect(page.getByRole("row", { name: /Kort schot/ })).toContainText("5×");
  await page.locator('[data-actie="vak-weg-1"]').click();
  await expect(page.getByRole("row", { name: /Kort schot/ })).toContainText("4×");
});

test("vakken: slepen verandert twee vakken en zet ze vast (SL2, SL6)", async ({ page }) => {
  await o1(page);
  const schot = page.locator("rect.schot").first();
  await schot.scrollIntoViewIfNeeded();
  const b = (await schot.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 20, b.y + b.height / 2, { steps: 5 });
  await page.mouse.up();
  const teksten = await page.locator(".diagram text").allTextContents();
  expect(teksten[0]).toContain("🔒");
  expect(teksten[1]).toContain("🔒");
  expect(teksten[2]).not.toContain("🔒");
  expect(teksten[0]).not.toContain("73 × 73,5");
  // de andere rij blijft gelijk
  expect(teksten[3]).toContain("73 × 73,5");
});

test("vakken: ongeldige bewerking → melding, ontwerp gelijk (H12.3 punt 7)", async ({ page }) => {
  await o1(page);
  await zorgVoorVenster(page, "Stuklijst"); // 0.8.4, 6.8: de kartondelen
  const voor = await page.getByRole("row", { name: /Kort schot/ }).textContent();
  // rij 1 is 73,6 mm diep: vanaf 10 vakken is elk vak smaller dan 1 : 4 (V4)
  for (let i = 0; i < 8; i++) await page.locator('[data-actie="vak-erbij-0"]').click();
  await expect(page.locator(".vakken .fout[role=alert]")).toContainText("Gaat niet");
  const na = await page.getByRole("row", { name: /Kort schot/ }).textContent();
  expect(na).not.toBe(voor); // eerdere geldige stappen gingen wel door
  const aantal = await page.locator(".rij .getal").first().textContent();
  expect(Number(aantal)).toBeLessThan(11);
});

// H8, plan 0.2 T12: vrij boetseren: aan, handeling vastleggen, pop-up bij uitschakelen.
test("vrij boetseren: aan, deel kiezen, pop-up met drie keuzes; vorm terugzetten", async ({ page }) => {
  await page.getByRole("button", { name: "Vrij boetseren" }).first().click();
  await expect(page.getByTestId("vrijpaneel")).toBeVisible();
  // een handeling vastleggen via "Nieuw los deel"
  await page.getByRole("button", { name: "Nieuw los deel" }).click();
  await expect(page.getByTestId("vrijpaneel")).toContainText("1 handelingen");
  await page.getByRole("button", { name: "Klaar met vrij boetseren" }).click();
  const popup = page.getByRole("dialog", { name: "Vrij boetseren uitschakelen" });
  await expect(popup).toBeVisible();
  await expect(popup).toContainText("vrij onderdeel");
  await expect(popup.getByRole("button", { name: "Parameters aanpassen" })).toBeVisible();
  await expect(popup.getByRole("button", { name: "Blijf in vrij boetseren" })).toBeVisible();
  await popup.getByRole("button", { name: "Vorm terugzetten" }).click();
  await expect(popup).not.toBeVisible();
  await zorgVoorVenster(page, "Stuklijst"); // 0.8.4, 6.8: de kartondelen
  await expect(page.getByRole("row", { name: /Bodem/ })).toContainText("112 × 72");
});

// Plan 0.3, W6 (H16.4) en plan 0.5, Y2 (H16.6): sjabloon met de rollen van het palet, 3D-kleur per vlak en penseel.
test("papier: sjabloon Deksel / bak / binnen op O3 → 3 kleuren in 3D; penseel 2 op de voorwand van de dekselbak", async ({ page }) => {
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o3"]').first().dblclick();
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  const toewijzing = page.getByTestId("toewijzing");
  await toewijzing.getByRole("button", { name: "Deksel / bak / binnen" }).click();
  // Sierpapier 1, Sierpapier 2 en Binnenpapier, elk met een eigen kleur in 3D
  const weergave = page.getByTestId("weergave3d");
  for (const kleur of ["#7fb3d5", "#e8dcc8", "#c98b6b"]) {
    await expect(weergave).toHaveAttribute("data-kleuren", new RegExp(kleur));
  }
  const dekselbak = toewijzing.getByRole("combobox", { name: "Papier Dekselbak buiten" });
  const sier2 = await dekselbak.locator("option", { hasText: "Sierpapier 2" }).getAttribute("value");
  await expect(dekselbak).not.toHaveValue(sier2!);
  await page.getByTestId("palet").getByRole("button", { name: /Sierpapier 2/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Penseel Sierpapier 2" })).toBeVisible();
  const punt = await weergave.evaluate((el) => (el as HTMLElement & { schermpunt: (id: string, z: string) => { x: number; y: number } }).schermpunt("G", "voor"));
  await page.mouse.click(punt.x, punt.y);
  await expect(dekselbak).toHaveValue(sier2!);
  // Esc = penseel uit
  await page.keyboard.press("Escape");
  await expect(page.getByRole("status").filter({ hasText: "Penseel" })).toHaveCount(0);
});

// Plan 0.3, W7: uitslagen voor elk vlak, per groep; klik = het vlak licht op in 3D.
test("uitslagen: O3 dekselbak (strook om 3 wanden) en kast; klik licht het vlak op in 3D", async ({ page }) => {
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o3"]').first().dblclick();
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Uitslag/ }).click();
  await expect(page.getByText("Strook om 3 wanden – Dekselbak buiten · 529 × 112")).toBeVisible();
  await expect(page.locator('section[data-vlak="kast.buiten"]')).toBeVisible();
  await page.locator('section[data-vlak="dekselbak.buiten"] button.tekening').first().click();
  await expect(page.getByTestId("weergave3d")).toHaveAttribute("data-kleuren", /#ff7a00/);
});

test("bakkentoren (X4): n van 5 naar 6 (totale hoogte vast) → hb 24,5; per laag A/B wisselen", async ({ page }) => {
  await naarHoofdmenu(page);
  await page.locator('button[data-template="bakkentoren"][data-preset=""]').dblclick();
  const paneel = page.getByTestId("bakkentoren");
  await expect(paneel.locator("#hb")).toHaveValue("30");
  await paneel.locator("#n").fill("6");
  await expect(paneel.locator("#hb")).toHaveValue("24,5");
  await expect(paneel.locator("li[data-laag]")).toHaveCount(6);
  const laag2 = paneel.locator('li[data-laag="2"]');
  await expect(laag2.getByRole("button", { name: "B", exact: true })).toHaveAttribute("aria-pressed", "true");
  await laag2.getByRole("button", { name: "A", exact: true }).click();
  await expect(laag2.getByRole("button", { name: "A", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(paneel.getByTestId("botsing")).toContainText("vrij tot 120°");
  // K2: bakhoogte vast → H volgt
  await paneel.getByRole("radio", { name: "Bakhoogte" }).check();
  await paneel.locator("#hb").fill("30");
  await expect(paneel.locator("#H")).toHaveValue("191");
});

test("deellijn (X6): kraag 106 → rood deksel en voorstel 100; punt b slepen naar het midden → vastgeklikt op H/2", async ({ page }) => {
  await naarHoofdmenu(page);
  await page.locator('button[data-template="d3"][data-preset=""]').dblclick();
  const paneel = page.getByTestId("deellijn");
  await expect(paneel.getByTestId("dl-hoek")).toHaveText("37°");
  await expect(paneel.getByTestId("dl-naad")).toHaveText("142,8 mm");
  await expect(paneel).toContainText("vrij tot 120°");
  // DL-b: kraag 106 → botsing; bij 30° open zijn kraag en deksel rood; voorstel 100 (DL3)
  await paneel.locator("#dl-hk").fill("106");
  await expect(paneel).toContainText("Maak de kraag maximaal 100 mm hoog");
  await paneel.getByRole("slider", { name: "Open" }).fill("30");
  await expect(page.getByTestId("weergave3d")).toHaveAttribute("data-rood", /DZR/);
  // b slepen naar ongeveer het midden (57 + 2) → vastklikken op 57
  await paneel.locator("#dl-hk").fill("50");
  const b = paneel.locator('circle[data-punt="b"]');
  const svg = paneel.getByRole("img", { name: "Deellijn" }); // 0.8.4: de velden hebben ook iconen (svg)
  await svg.scrollIntoViewIfNeeded();
  const doos = (await svg.boundingBox())!;
  const p = (await b.boundingBox())!;
  const schaal = doos.width / 272; // viewBox 240 + 2 × 16
  const doelY = doos.y + (16 + (114 - 59) * (240 / 114)) * schaal;
  await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2);
  await page.mouse.down();
  await page.mouse.move(p.x + p.width / 2, doelY, { steps: 6 });
  await page.mouse.up();
  await expect(paneel.locator("#dl-b")).toHaveValue("57");
});

test("papier (X10, K14): O5 \"Per lade\" geeft elke lade een eigen regel; \"Alle lades\" terug", async ({ page }) => {
  await naarHoofdmenu(page);
  await page.locator('button[data-template="o5"][data-preset=""]').dblclick();
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  const toewijzing = page.getByTestId("toewijzing");
  await expect(toewijzing.locator('li[data-vlak="lade.buiten"]')).toHaveCount(1);
  await toewijzing.getByTestId("per-lade").click();
  await expect(toewijzing.locator('li[data-vlak^="lade"]')).toHaveCount(9);
  await expect(toewijzing.locator('li[data-vlak="lade3.front"]')).toBeVisible();
  await toewijzing.getByTestId("per-lade").click();
  await expect(toewijzing.locator('li[data-vlak^="lade"]')).toHaveCount(3);
});
