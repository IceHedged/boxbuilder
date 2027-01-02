// Plan 0.7, S4–S6: rooktest van StabApp Studio in Bound (Bibliotheek → Studio → Export), in de gebouwde app.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { klaar } from "./helpers/kaft";
import { importeer, importeerLotus, maakPng } from "./helpers/stab";
import { menu, nieuwOntwerp, venster, verwachtInfo, zet } from "./helpers/studio";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

/** Klik op een punt van het ontwerp in mm (x langs de rug, y vanaf de rugkant), via het kaftvlak van 210 × 40 mm. */
async function klikMm(page: Page, x: number, y: number) {
  const b = (await page.locator("svg.doek rect").first().boundingBox())!;
  await page.mouse.click(b.x + (b.width * x) / 210, b.y + b.height - (b.height * y) / 40);
}

test("Studio: nieuw ontwerp tekenen tot alle controles slagen, ongedaan maken, opslaan", async ({ page }) => {
  await nieuwOntwerp(page, "Rooktest");

  // lijn: drie gaten en een omslag om de rug
  await page.keyboard.press("l");
  await klikMm(page, 40, 25);
  await klikMm(page, 80, 25);
  await klikMm(page, 120, 25);
  await klikMm(page, 120, 0);
  // plan UI-vernieuwing: de controles staan in een zwevend venster
  const controles = await venster(page, "Controles");
  await expect(controles).toContainText("nog geen knoopgat");
  // na de omslag stopt de lijn; vanaf de rand eerst een gat kiezen, anders een melding en geen nieuw gat (zoals StabApp)
  await klikMm(page, 160, 0);
  await klikMm(page, 170, 20);
  await expect(page.getByRole("status").filter({ hasText: "Een omslag heeft een gat nodig" })).toBeVisible();
  await page.keyboard.press("Escape");
  await verwachtInfo(page, /Gaten\s*3/);
  // knoop en afhechtlijn
  await page.keyboard.press("k");
  await klikMm(page, 40, 25);
  await page.keyboard.press("t");
  await klikMm(page, 60, 25);
  await expect(controles).toContainText("Alle controles geslaagd.");

  // ongedaan maken en opnieuw
  await page.keyboard.press("Control+z");
  await expect(controles).toContainText("nog geen afhechtlijn");
  await page.keyboard.press("Control+y");
  await expect(controles).toContainText("Alle controles geslaagd.");

  // de reeks in de taal van de interface
  const reeks = await venster(page, "Reeks");
  await expect(reeks).toContainText("in 1 (laat aan de voorkant een begindraad hangen");

  await page.keyboard.press("Control+s");
  await expect(page.getByRole("status").filter({ hasText: "Bewaard." })).toBeVisible();
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await expect(page.locator("[data-ontwerp]")).toContainText("Rooktest");
  await expect(page.locator("[data-ontwerp]")).toContainText("3 gaten");
});

test("Bibliotheek → Export: lotus importeren en exporteren", async ({ page }) => {
  await importeerLotus(page);
  await page.getByRole("button", { name: "Exporteren" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: \d+ bestanden\.$/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("a[download$='.pdf']").first()).toBeVisible();
});

test("Bibliotheek: elke miniatuur is direct zichtbaar na het importeren, zonder de sortering te wijzigen", async ({ page }) => {
  await page.goto("/");
  for (const naam of ["lotus", "tortoise-99"]) {
    const kiezer = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Importeren .json" }).click();
    const tekst = readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8");
    await (await kiezer).setFiles({ name: `${naam}.json`, mimeType: "application/json", buffer: Buffer.from(tekst) });
  }
  const kaarten = page.locator("[data-ontwerp]");
  await expect(kaarten).toHaveCount(2);
  for (let i = 0; i < 2; i++) await expect(kaarten.nth(i).locator(".mini svg")).toHaveCount(1);
});

test("Versies (N8): twee keer opslaan, een versie bekijken, terug, en terugzetten", async ({ page }) => {
  await nieuwOntwerp(page, "Versies");
  // plan UI-vernieuwing: Bestand › Versies… opent een dialoog
  const versies = page.getByRole("dialog", { name: "Versies" });
  await menu(page, "Bestand", "Versies…");
  await expect(versies).toContainText("Nog geen versies");
  await page.keyboard.press("Escape");
  await page.keyboard.press("h");
  await klikMm(page, 40, 20);
  await page.keyboard.press("Control+s");
  await menu(page, "Bestand", "Versies…");
  await expect(versies.getByRole("listitem")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await klikMm(page, 80, 20);
  await page.keyboard.press("Control+s");
  await menu(page, "Bestand", "Versies…");
  await expect(versies.getByRole("listitem")).toHaveCount(2);
  await expect(versies.getByRole("listitem").first()).toContainText("gaten +1");
  await page.keyboard.press("Escape");
  await verwachtInfo(page, /Gaten\s*2/);
  // bekijken: alleen lezen; terug geeft de eigen stand (de dialoog sluit na Bekijken)
  await menu(page, "Bestand", "Versies…");
  await versies.getByRole("listitem").last().getByRole("button", { name: "Bekijken" }).click();
  await expect(versies).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "Je bekijkt de versie van" })).toBeVisible();
  await verwachtInfo(page, /Gaten\s*1/);
  await klikMm(page, 120, 20);
  await verwachtInfo(page, /Gaten\s*1/);
  await page.getByRole("button", { name: "Terug naar je ontwerp" }).first().click();
  await verwachtInfo(page, /Gaten\s*2/);
  // terugzetten: eerst een versie van de huidige stand
  await menu(page, "Bestand", "Versies…");
  await versies.getByRole("listitem").last().getByRole("button", { name: "Terugzetten" }).click();
  await menu(page, "Bestand", "Versies…");
  await expect(versies.getByRole("listitem")).toHaveCount(3);
  await page.keyboard.press("Escape");
  await verwachtInfo(page, /Gaten\s*1/);
  await page.keyboard.press("Control+z");
  await verwachtInfo(page, /Gaten\s*2/);
});

test("Rij van kopieën (N7): Ctrl+R, spookbeeld, rood als het niet past, plaatsen als één stap", async ({ page }) => {
  await nieuwOntwerp(page, "Rij");
  await page.keyboard.press("l");
  await klikMm(page, 10, 10);
  await klikMm(page, 20, 15);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+a");
  await page.keyboard.press("Control+r");
  const rij = page.getByRole("dialog", { name: "Rij van kopieën" });
  await expect(rij).toBeVisible();
  await rij.getByLabel("Aantal in de rij (met het origineel)").fill("4");
  // 4 plekken × 2 gaten als spook (het origineel schuift ook naar zijn plek)
  await expect(page.locator("[data-rij-spook]")).toHaveCount(8);
  await expect(page.locator("[data-rij-spook][data-rood='1']")).toHaveCount(0);
  await rij.getByLabel("Aantal in de rij (met het origineel)").fill("30");
  await expect(rij.getByRole("status")).toContainText("passen niet");
  await expect(rij.getByRole("button", { name: "Plaatsen" })).toBeDisabled();
  await rij.getByLabel("Aantal in de rij (met het origineel)").fill("4");
  await rij.getByRole("button", { name: "Plaatsen" }).click();
  await expect(page.getByRole("status").filter({ hasText: "3 kopieën geplaatst." })).toBeVisible();
  await verwachtInfo(page, /Gaten\s*8/);
  await expect(await venster(page, "Modules")).toContainText("rij 4");
  await page.keyboard.press("Control+z");
  await verwachtInfo(page, /Gaten\s*2/);
});

test("Foto als onderlaag (N5): kiezen, schalen met twee punten als rug, tonen met P, bewaard naast het patroon", async ({ page }) => {
  await nieuwOntwerp(page, "Foto");
  // plan UI-vernieuwing: Beeld › Foto als onderlaag… opent een dialoog
  const paneel = page.getByRole("dialog", { name: "Foto als onderlaag" });
  await menu(page, "Beeld", "Foto als onderlaag…");
  // FO1: een bestand dat het systeem niet leest
  let kiezer = page.waitForEvent("filechooser");
  await paneel.getByRole("button", { name: "Foto als onderlaag…" }).click();
  await (await kiezer).setFiles({ name: "boek.heic", mimeType: "image/heic", buffer: Buffer.from("geen foto") });
  await expect(page.getByRole("status").filter({ hasText: "kan boek.heic hier niet lezen" })).toBeVisible();
  // een echte foto van 400 × 100 px: zo breed als de rug, onder op de rugkant
  kiezer = page.waitForEvent("filechooser");
  await paneel.getByRole("button", { name: "Foto als onderlaag…" }).click();
  await (await kiezer).setFiles({ name: "boek.png", mimeType: "image/png", buffer: maakPng(400, 100) });
  await expect(page.locator("[data-foto]")).toHaveCount(1);
  // punten kiezen gebeurt op het canvas: de dialoog gaat dicht, de optiezone telt de punten
  await expect(paneel).toHaveCount(0);
  await expect(page.locator("[data-optiezone]")).toContainText("0 van 2 punten gekozen.");
  await klikMm(page, 10, 5);
  await klikMm(page, 200, 5);
  await expect(page.locator("[data-fotopunt]")).toHaveCount(2);
  await paneel.getByLabel("Afstand").fill("210");
  await paneel.getByRole("button", { name: "Toepassen" }).click();
  await page.keyboard.press("Escape"); // de dialoog dicht, terug naar het canvas
  // het eerste punt ligt nu op (0, 0) en het tweede op (210, 0): de matrix van de foto rekent het na
  const m = (await page.locator("[data-foto]").getAttribute("transform"))!.match(/-?[\d.e-]+/g)!.map(Number);
  const s0 = 210 / 400;
  const A = [10 / s0, (s0 * 100 - 5) / s0];
  const B = [200 / s0, (s0 * 100 - 5) / s0];
  const naar = (p: number[]) => [m[0]! * p[0]! + m[2]! * p[1]! + m[4]!, m[1]! * p[0]! + m[3]! * p[1]! + m[5]!];
  expect(naar(A)[0]).toBeCloseTo(0, 3);
  expect(naar(A)[1]).toBeCloseTo(0, 3);
  expect(naar(B)[0]).toBeCloseTo(210, 3);
  expect(naar(B)[1]).toBeCloseTo(0, 3);
  // FO4: P verbergt en toont
  await page.keyboard.press("p");
  await expect(page.locator("[data-foto]")).toHaveCount(0);
  await page.keyboard.press("p");
  await expect(page.locator("[data-foto]")).toHaveCount(1);
  // FO6: na herladen en openen staat de foto er weer, met dezelfde plaats
  await page.waitForTimeout(600);
  await page.reload();
  await page.locator("[data-ontwerp='foto']").dblclick();
  await expect(page.locator("[data-foto]")).toHaveAttribute("transform", `matrix(${m.join(" ")})`);
});

test("Naaiproef (N4): toevoegen in Export, verschil met kleur, marges voorstellen en overnemen", async ({ page }) => {
  await importeer(page, "tortoise-99");
  // plan UI-vernieuwing: Naaien › Naaiproeven… opent een dialoog; de draadmarges staan in Instellingen › Draadmarges…
  await menu(page, "Naaien", "Naaiproeven…");
  const paneel = page.getByRole("region", { name: "Naaiproeven" });
  await expect(paneel).toContainText("Nog geen naaiproeven");
  await paneel.getByRole("button", { name: "Naaiproef toevoegen" }).click();
  await paneel.getByLabel("Genaaide dikte").fill("3");
  await paneel.getByLabel("Gesneden lengte").fill("100");
  await paneel.getByLabel("Rest aan het eind").fill("40");
  await paneel.getByLabel("Afgeknipt van de beginstaart").fill("5");
  await paneel.getByRole("button", { name: "Proef bewaren" }).click();
  // NP6: gebruikt 55, berekend 70, verschil rood
  const rij = paneel.getByRole("row").nth(1);
  await expect(rij).toContainText("55 cm");
  await expect(rij).toContainText("70 cm");
  await expect(rij).toContainText("-15 cm");
  await expect(rij.locator("[data-kleur]")).toHaveAttribute("data-kleur", "rood");
  // NP4: 2 startproeven + deze = 3 → een voorstel; pas na Overnemen veranderen de marges
  const speling = page.getByRole("dialog", { name: "Draadmarges" }).getByLabel(/Speling/);
  const marges = async () => {
    await page.keyboard.press("Escape");
    await menu(page, "Instellingen", "Draadmarges…");
    const w = await speling.inputValue();
    await page.keyboard.press("Escape");
    await menu(page, "Naaien", "Naaiproeven…");
    return w;
  };
  expect(await marges()).toBe("");
  await paneel.getByRole("button", { name: "Draadmarges voorstellen" }).click();
  await expect(paneel.getByRole("status")).toContainText("Uit 3 naaiproeven");
  expect(await marges()).toBe("");
  await paneel.getByRole("button", { name: "Draadmarges voorstellen" }).click();
  await paneel.getByRole("button", { name: "Overnemen" }).click();
  expect(await marges()).not.toBe("");
  // de proef staat in het patroonbestand: na herladen er nog
  await page.reload();
  await page.locator("[data-ontwerp]").first().click();
  await page.getByRole("button", { name: "Naar Export" }).click();
  await menu(page, "Naaien", "Naaiproeven…");
  await expect(page.getByRole("region", { name: "Naaiproeven" }).getByRole("row")).toHaveCount(2);
});

test("Exportbundel (N9): lotus 210 NL → 6 bestanden met overzichtsblad; als zip één bestand", async ({ page }) => {
  await importeerLotus(page);
  // plan UI-vernieuwing: maten en taal als schakelchips in de werkbalk; de bundel achter de split-knop
  await zet(page.getByRole("group", { name: "Maten" }).getByRole("button", { name: "297" }), false);
  await zet(page.getByRole("group", { name: "Taal" }).getByRole("button", { name: "NL", exact: true }), true);
  await page.getByRole("button", { name: /^Alles voor het atelier, Alles afdrukken/ }).click();
  await page.getByRole("menuitem", { name: "Alles voor het atelier – in een map" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: 6 bestanden\.$/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("a[download='lotus_overzicht_210.pdf']")).toHaveCount(1);
  await page.getByRole("button", { name: /^Alles voor het atelier, Alles afdrukken/ }).click();
  await page.getByRole("menuitem", { name: "Alles voor het atelier – als zip" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: 1 bestanden\.$/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("a[download='lotus – atelier – 210.zip']")).toHaveCount(1);
});

test("Direct afdrukken (N10): 100 %-melding, papiercontrole, afdrukvenster, vraag over de schaalbalk", async ({ page }) => {
  // het systeemvenster kan in een test niet open: print() telt en onthoudt de paginamaten van het document
  await page.addInitScript(() => {
    window.print = () => {
      const top = window.top as unknown as { __afgedrukt?: string[] };
      top.__afgedrukt = [...(top.__afgedrukt ?? []), [...document.querySelectorAll(".pagina")].map((p) => (p as HTMLElement).style.width).join(",")];
    };
  });
  await importeerLotus(page);
  await page.getByRole("button", { name: "Afdrukken… lotus_template_210.pdf" }).click();
  const venster = page.getByRole("dialog", { name: "Afdrukken op 100 %" });
  await expect(venster.getByRole("note")).toContainText("Meet daarna de schaalbalk: hij moet 100 mm zijn.");
  await venster.getByLabel("Papier").selectOption("Letter");
  await expect(venster.getByRole("status")).toContainText("Kies A4");
  await venster.getByLabel("Papier").selectOption("A4");
  await expect(venster.getByRole("status")).toHaveCount(0);
  await venster.getByRole("button", { name: "Afdrukken", exact: true }).click();
  await expect(venster.getByRole("status")).toContainText("Is de schaalbalk op de template 100 mm?");
  expect(await page.evaluate(() => (window as unknown as { __afgedrukt?: string[] }).__afgedrukt)).toEqual(["297mm,297mm"]);
  await venster.getByRole("button", { name: "Nee" }).click();
  await expect(venster.getByRole("status")).toContainText("werkelijke grootte");
  await venster.getByRole("button", { name: "Sluiten" }).click();
  await expect(venster).toHaveCount(0);
});

test("Boek naar doos (N6), KC:KS1-KC:KS12: vanuit Export naar KaftCraft, en de chitsu voor lotus 210 × 148 × 5 in Boxbuilder", async ({ page }) => {
  await importeerLotus(page);
  await menu(page, "Naaien", "Ontwerp kaft en doos…");
  const venster = page.getByRole("dialog", { name: "Ontwerp kaft en doos" });
  await expect(venster).toContainText("210 × 148");
  await venster.getByRole("button", { name: "Chitsu" }).click();
  await klaar(page);
  await expect(page.locator("[data-rug]")).toHaveText("210");
  await expect(page.getByLabel("Dikte boekblok")).toHaveValue("5");
  await menu(page, "Bestand", "Doos openen in Boxbuilder");
  await expect(page.getByRole("button", { name: "Opslaan (Ctrl+S)" })).toBeVisible(); // Boxbuilder 0.8.4: werkbalk
  // KC:DK2: de inhoud van de doos is het boek van buiten gemeten, met de borden (2 × 2 mm) en de draad
  const maat = (id: string) => page.locator(`[data-eigenschappen] #${id}`).inputValue().then((v) => Number(v.replace(",", ".")));
  expect(await maat("W")).toBeGreaterThanOrEqual(148);
  expect(await maat("H")).toBeGreaterThanOrEqual(210);
  expect(await maat("T")).toBeGreaterThanOrEqual(5 + 2 * 2);
});

test("Naaisimulatie (N2): S, de zin van de stap, pijltjes, End, klikken in de Reeks, afspelen, bewerken uit", async ({ page }) => {
  await importeer(page, "tortoise-99");
  await page.getByRole("tab", { name: "Bibliotheek" }).click();
  await page.locator("[data-ontwerp]").first().click();
  await page.getByRole("button", { name: "Openen in Studio" }).click();
  await page.keyboard.press("s");
  const zin = page.getByRole("status", { name: "Huidige stap" });
  await expect(zin).toHaveText("Stap 1: in bij 1");
  await page.keyboard.press("ArrowRight");
  await expect(zin).toHaveText("Stap 2: uit bij 2");
  await expect(page.locator("[data-sim-nu='1']").first()).toBeVisible();
  await page.keyboard.press("End");
  await expect(page.getByRole("group", { name: "Naaisimulatie" })).toContainText(/(\d+) \/ \1/);
  // NS5: een klik op een stap in het venster Reeks springt erheen; Home terug naar 1
  await venster(page, "Reeks");
  await page.locator(".stapregel[data-stap='3']").click();
  await expect(zin).toHaveText(/^Stap 3: /);
  await expect(page.locator(".stapregel.nu")).toHaveAttribute("data-stap", "3");
  await page.keyboard.press("Home");
  await expect(zin).toHaveText("Stap 1: in bij 1");
  // afspelen (4 per seconde) loopt door
  await page.getByRole("group", { name: "Naaisimulatie" }).getByLabel("Snelheid").selectOption("4");
  await page.keyboard.press(" ");
  await expect(zin).not.toHaveText("Stap 1: in bij 1");
  await page.keyboard.press(" ");
  // NS1: bewerken is uit
  await page.locator("svg.doek").click({ position: { x: 600, y: 520 } });
  await page.keyboard.press("Escape");
  await expect(zin).toHaveCount(0);
});
