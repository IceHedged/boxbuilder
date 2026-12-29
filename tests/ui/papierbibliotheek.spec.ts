// H26 (plan 0.8.2, E): papierbibliotheek (PB12), papier uit de bibliotheek kiezen (PB18), de scan op het model (PR10)
// en de draai (PO8). In de browser staat de bibliotheek in localStorage (PB2).
import { readFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import { naarStudio, inStudio, openDicht, zorgVoorVenster } from "./helpers/box";
import { kiesUit } from "./helpers/keuzelijst";

type Punt = { x: number; y: number };
type Houder = HTMLElement & { schermpunt: (id: string, z: string) => Punt | null; uvVan: (id: string, zijde: number) => [number, number][] };

/** Een echte PNG (b × h, schuine strepen) met pHYs in pixels per meter (PB7). */
function png(b: number, h: number, ppm?: number): Buffer {
  const blok = (soort: string, data: Buffer) => {
    const kop = Buffer.alloc(4);
    kop.writeUInt32BE(data.length);
    const s = Buffer.concat([Buffer.from(soort, "ascii"), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(s) >>> 0);
    return Buffer.concat([kop, s, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(b, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const rijen: number[] = [];
  for (let y = 0; y < h; y++) {
    rijen.push(0);
    for (let x = 0; x < b; x++) rijen.push(...((x + y) % 20 < 10 ? [40, 90, 160] : [230, 200, 120]));
  }
  const delen = [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), blok("IHDR", ihdr)];
  if (ppm) {
    const p = Buffer.alloc(9);
    p.writeUInt32BE(ppm, 0);
    p.writeUInt32BE(ppm, 4);
    p[8] = 1;
    delen.push(blok("pHYs", p));
  }
  delen.push(blok("IDAT", deflateSync(Buffer.from(rijen))), blok("IEND", Buffer.alloc(0)));
  return Buffer.concat(delen);
}

/** Een JPG zonder resolutie (canvas in de browser: JFIF zonder dpi-eenheid). */
async function jpg(page: Page, b: number, h: number): Promise<Buffer> {
  const data = await page.evaluate(([bb, hh]) => {
    const c = document.createElement("canvas");
    c.width = bb!;
    c.height = hh!;
    const g = c.getContext("2d")!;
    g.fillStyle = "#a04040";
    g.fillRect(0, 0, bb!, hh!);
    return c.toDataURL("image/jpeg", 0.9).split(",")[1]!;
  }, [b, h]);
  return Buffer.from(data, "base64");
}

async function nieuw(page: Page, template = "o2") {
  await page.goto("/");
  await naarStudio(page);
  await page.evaluate(() => localStorage.removeItem("bound.boxbuilder.papierbibliotheek"));
  await page.reload(); // Boxbuilder opent weer in het hoofdmenu (HM1)
  await page.locator(`button[data-template="${template}"][data-preset=""]`).dblclick();
  await inStudio(page);
}

async function openBeheer(page: Page) {
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
  await page.getByTestId("bib-openen").click();
  await expect(page.getByTestId("papierbibliotheek")).toBeVisible();
}

/** Eén PNG met dpi in de bibliotheek ("Marmer"), het venster dicht. */
async function metEenPapier(page: Page) {
  await nieuw(page);
  await openBeheer(page);
  const bib = page.getByTestId("papierbibliotheek");
  await bib.getByTestId("bib-invoer").setInputFiles([{ name: "Marmer.png", mimeType: "image/png", buffer: png(300, 150, 11811) }]);
  await expect(bib.getByTestId("bib-breedte")).toHaveValue("25.4");
  await bib.getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.locator(".kaart")).toHaveCount(1);
  await bib.getByRole("button", { name: "Sluiten" }).click();
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^3D/ }).click();
}

test("PB12: twee scans toevoegen (PNG met dpi, JPG zonder), TIFF geweigerd, verhouding, herstart, verwijderen", async ({ page }) => {
  await nieuw(page);
  await openBeheer(page);
  const bib = page.getByTestId("papierbibliotheek");
  const jpgData = await jpg(page, 200, 100);
  await bib.getByTestId("bib-invoer").setInputFiles([
    { name: "Marmer.png", mimeType: "image/png", buffer: png(300, 150, 11811) },
    { name: "Rood.jpg", mimeType: "image/jpeg", buffer: jpgData },
  ]);
  // PB7: de PNG krijgt de maat uit de dpi (300 × 150 px bij 300 dpi = 25,4 × 12,7 mm)
  const formulier = bib.getByTestId("bib-formulier");
  await expect(bib.getByTestId("bib-naam")).toHaveValue("Marmer");
  await expect(bib.getByTestId("bib-breedte")).toHaveValue("25.4");
  await expect(bib.getByTestId("bib-hoogte")).toHaveValue("12.7");
  await formulier.getByRole("button", { name: "Bewaren" }).click();
  // de JPG zonder dpi: geen maat; een verkeerde verhouding geeft de waarschuwing (PB8)
  await expect(bib.getByTestId("bib-naam")).toHaveValue("Rood");
  await expect(bib.getByTestId("bib-breedte")).toHaveValue("0");
  await bib.getByTestId("bib-breedte").fill("200");
  await bib.getByTestId("bib-hoogte").fill("150");
  await expect(bib.getByTestId("bib-verhouding")).toContainText("Het patroon wordt dan uitgerekt");
  await bib.getByRole("button", { name: "Hoogte uit de scan nemen" }).click();
  await expect(bib.getByTestId("bib-hoogte")).toHaveValue("100");
  await expect(bib.getByTestId("bib-verhouding")).toHaveCount(0);
  await formulier.getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.locator(".kaart")).toHaveCount(2);
  await expect(bib.locator(".kaart img")).toHaveCount(2);
  await expect(bib.getByRole("option", { name: /^Marmer / })).toContainText("25,4 × 12,7 mm");
  // PB4: TIFF
  await bib.getByTestId("bib-invoer").setInputFiles([{ name: "scan.tif", mimeType: "image/tiff", buffer: Buffer.from([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0]) }]);
  await expect(bib.getByTestId("bib-melding")).toHaveText("Dit formaat kan Bound niet lezen. Bewaar de scan als JPG of PNG.");
  await expect(bib.locator(".kaart")).toHaveCount(2);
  // PB11: dezelfde naam → Beide bewaren = "Marmer 2"
  await bib.getByTestId("bib-invoer").setInputFiles([{ name: "Marmer.png", mimeType: "image/png", buffer: png(300, 150, 11811) }]);
  await formulier.getByRole("button", { name: "Bewaren" }).click();
  await bib.getByTestId("bib-dubbel").getByRole("button", { name: "Beide bewaren" }).click();
  await expect(bib.locator(".kaart")).toHaveCount(3);
  await expect(bib.locator(".kaart strong")).toContainText(["Marmer", "Marmer 2", "Rood"]);
  // herstart: de bibliotheek is er nog
  await page.reload();
  await naarStudio(page); // HM1: na herstart eerst naar de Studio
  await openBeheer(page);
  await expect(bib.locator(".kaart")).toHaveCount(3);
  // PB10: verwijderen met Del en bevestiging
  await bib.getByRole("option", { name: /^Rood / }).click();
  await page.keyboard.press("Delete");
  await bib.getByTestId("bib-bevestig").getByRole("button", { name: "Verwijderen" }).click();
  await expect(bib.locator(".kaart")).toHaveCount(2);
  await expect(bib.locator(".kaart strong")).toContainText(["Marmer", "Marmer 2"]);
  // PB9: bewerken (dubbelklik): de naam
  await bib.getByRole("option", { name: /^Marmer 2 / }).dblclick();
  await bib.getByTestId("bib-naam").fill("Marmer groen");
  await formulier.getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.locator(".kaart strong")).toContainText(["Marmer", "Marmer groen"]);
});

test("PB13–PB18: + Papier toevoegen → Uit de bibliotheek: extra rol met miniatuur, penseel aan, één vel; bewaren houdt bibliotheek", async ({ page }) => {
  await metEenPapier(page);
  const palet = page.getByTestId("palet");
  const rollen = await palet.locator("button.rol").count();
  await palet.getByRole("button", { name: "Papier toevoegen" }).click();
  await expect(page.getByTestId("papier-menu")).toBeVisible();
  await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
  const bib = page.getByTestId("papierbibliotheek");
  await expect(bib).toHaveAttribute("data-stand", "kies");
  await bib.locator(".kaart").first().click();
  await expect(bib).toHaveCount(0);
  await expect(palet.locator("button.rol")).toHaveCount(rollen + 1);
  const rol = palet.getByRole("button", { name: "Marmer", exact: true });
  await expect(rol.getByTestId("palet-mini")).toBeVisible();
  // controle 0.8.4: het staal toont de scan op schaal 1:10 (1 mm = 96/25,4/10 px), het midden; 25,4 × 12,7 mm = 9,6 × 4,8 px
  await expect(rol.getByTestId("palet-mini")).toHaveCSS("background-size", /^9\.6\d*px 4\.8\d*px$/);
  await expect(rol.getByTestId("palet-mini")).toHaveCSS("background-position", "50% 50%");
  await expect(rol).toHaveAttribute("aria-pressed", "true");
  await expect(palet.getByTestId("palet-naam")).toHaveText("Marmer");
  // PB17: opnieuw kiezen geeft geen tweede rol
  await page.keyboard.press("Escape");
  await palet.getByRole("button", { name: "Papier toevoegen" }).click();
  await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
  await bib.locator(".kaart").first().click();
  await expect(palet.locator("button.rol")).toHaveCount(rollen + 1);
  // PB15: één vel met de maat van de scan
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
  // PB16: het bibliotheekpapier heeft een miniatuur in het papierpaneel
  const soort = page.locator(".soort", { has: page.locator("img.mini") });
  await expect(soort).toHaveCount(1);
  await expect(soort.locator("input.naam")).toHaveValue("Marmer");
  await expect(soort.locator(".vel")).toHaveCount(1);
  await expect(soort.locator(".vel input").nth(0)).toHaveValue("25,4");
  // PB18: bewaren → het bestand heeft de verwijzing
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Opslaan (Ctrl+S)" }).click();
  const pad = await (await download).path();
  const bestand = JSON.parse(readFileSync(pad, "utf8")) as { papiersoorten: { naam: string; bibliotheek?: string }[] };
  expect(bestand.papiersoorten.find((p) => p.naam === "Marmer")?.bibliotheek).toMatch(/^pb/);
});

test("PR10, PR9, PO3, PO8: de scan op de kast van de scharnierdoos; open deksel neemt het patroon mee; draai in de popup", async ({ page }) => {
  await metEenPapier(page);
  // het papier in het palet en op het vlak kast.buiten (lijst "Toewijzen")
  await page.getByTestId("palet").getByRole("button", { name: "Papier toevoegen" }).click();
  await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
  await page.getByTestId("papierbibliotheek").locator(".kaart").first().click();
  await page.keyboard.press("Escape");
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem("bound.boxbuilder.papierbibliotheek")!) as { b: [string, string | null][] }).b.find(([k]) => k.endsWith("bibliotheek.json"))![1]!.match(/"id": "([^"]+)"/)![1]);
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  const keuze = page.getByTestId("toewijzing").locator('li[data-vlak="kast.buiten"] [role=combobox]').first();
  await kiesUit(keuze, "Marmer");
  const weergave = page.getByTestId("weergave3d");
  // PR1, PR9: de textuur is zichtbaar
  await expect(weergave).toHaveAttribute("data-kleuren", new RegExp(`\\b${id}\\b`));
  await page.waitForTimeout(300);
  await weergave.screenshot({ path: "test-results/docs/0.8.2/pr10-scan-op-kast.png" });
  const uv =() => weergave.evaluate((el) => (el as Houder).uvVan("K3", 2));
  const dicht = await uv();
  expect(dicht.length).toBeGreaterThan(0);
  // PR2: ware maat: de UV-breedte = de breedte van K3 / 25,4 (vel 25,4 × 12,7): ruim meer dan één herhaling
  const us = dicht.map((x) => x[0]);
  expect(Math.max(...us) - Math.min(...us)).toBeGreaterThan(2);
  // PR5: deksel open → dezelfde UV's (het patroon gaat mee)
  await openDicht(page);
  await page.getByRole("slider", { name: "Open – dicht" }).fill("1");
  await page.waitForTimeout(300);
  expect(await uv()).toEqual(dicht);
  await openDicht(page);
  await page.getByRole("slider", { name: "Open – dicht" }).fill("0");
  await page.waitForTimeout(300);
  // PO3: penseel uit; klik op de bovenkant van K3 → popup met ⟲ ⟳ Rechtop en de hoek
  const p = await weergave.evaluate((el) => (el as Houder).schermpunt("K3", "boven"));
  expect(p).not.toBeNull();
  await page.mouse.click(p!.x, p!.y);
  const popup = page.getByTestId("draai-popup");
  await expect(popup).toBeVisible();
  await expect(popup).toContainText("0°");
  await popup.getByRole("button", { name: "Draai rechts" }).click();
  await expect(popup).toHaveAttribute("data-hoek", "90");
  // PO2: de UV-richting draait mee
  await expect.poll(async () => JSON.stringify(await uv())).not.toBe(JSON.stringify(dicht));
  // PO5: dezelfde hoek in de lijst
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  await expect(page.getByTestId("toewijzing").locator('li[data-vlak="kast.buiten"] .hoek').first()).toHaveText("90°");
  await popup.getByRole("button", { name: "Rechtop" }).click();
  await expect(popup).toHaveAttribute("data-hoek", "0");
  await expect.poll(async () => JSON.stringify(await uv())).toBe(JSON.stringify(dicht));
  // PO3: Esc sluit de popup
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
  // PO4: penseel aan, muis op het vlak: R = +90°, Shift+R = −90°
  await page.getByTestId("palet").getByRole("button", { name: "Marmer", exact: true }).click();
  await page.mouse.move(p!.x, p!.y);
  await page.waitForTimeout(100);
  await page.keyboard.press("r");
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  await expect(page.getByTestId("toewijzing").locator('li[data-vlak="kast.buiten"] .hoek').first()).toHaveText("90°");
  await page.keyboard.press("Shift+R");
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  await expect(page.getByTestId("toewijzing").locator('li[data-vlak="kast.buiten"] .hoek').first()).toHaveText("0°");
});

test("PR7, B4: scan weg uit de bibliotheek → 3D toont de kleur en het papierpaneel meldt het", async ({ page }) => {
  await metEenPapier(page);
  await page.getByTestId("palet").getByRole("button", { name: "Papier toevoegen" }).click();
  await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
  await page.getByTestId("papierbibliotheek").locator(".kaart").first().click();
  await page.keyboard.press("Escape");
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  await kiesUit(page.getByTestId("toewijzing").locator('li[data-vlak="kast.buiten"] [role=combobox]').first(), "Marmer");
  // de bibliotheek leeg maken (ander pc)
  await openBeheer(page);
  const bib = page.getByTestId("papierbibliotheek");
  await bib.locator(".kaart").first().click();
  await page.keyboard.press("Delete");
  await bib.getByTestId("bib-bevestig").getByRole("button", { name: "Verwijderen" }).click();
  await bib.getByRole("button", { name: "Sluiten" }).click();
  await expect(page.getByTestId("scan-weg")).toHaveText("Scan niet gevonden in de bibliotheek.");
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^3D/ }).click();
  await expect(page.getByTestId("weergave3d")).not.toHaveAttribute("data-kleuren", /\bpb/);
});

test("PB19–PB27 (plan 0.8.3): de bibliotheek is de bron; melding bij openen; alleen lezen; bewerken in bibliotheek; loskoppelen en Ctrl+Z; ✎ en 🗑", async ({ page }) => {
  await metEenPapier(page);
  const palet = page.getByTestId("palet");
  await palet.getByRole("button", { name: "Papier toevoegen" }).click();
  await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
  const bib = page.getByTestId("papierbibliotheek");
  await bib.locator(".kaart").first().click();
  await page.keyboard.press("Escape");
  // ontwerp Y met papier X (25,4 × 12,7) bewaren
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Opslaan (Ctrl+S)" }).click();
  const y = readFileSync(await (await download).path());
  // PB19: ✎ op de kaart (hover) → het formulier; de maat wordt 30 × 15 in de bibliotheek
  await openBeheer(page);
  const kaart = bib.locator(".kaart").first();
  await page.mouse.move(1, 1); // 0.8.4: Opslaan staat in de werkbalk; de muis mag niet op de kaart blijven staan
  await expect(kaart.getByTestId("kaart-bewerken")).not.toBeVisible();
  await kaart.hover();
  await expect(kaart.getByTestId("kaart-bewerken")).toBeVisible();
  await expect(kaart.getByTestId("kaart-verwijderen")).toBeVisible();
  await kaart.getByTestId("kaart-bewerken").click();
  await bib.getByTestId("bib-breedte").fill("30");
  await bib.getByTestId("bib-hoogte").fill("15");
  await bib.getByTestId("bib-formulier").getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.getByTestId("bib-formulier")).toHaveCount(0);
  // PB21: rechtsklik geeft het contextmenu; Esc sluit het (en niet het venster)
  await kaart.click({ button: "right" });
  await expect(page.getByTestId("kaart-menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("kaart-menu")).toHaveCount(0);
  await expect(bib).toBeVisible();
  // PB25c: de vraag bij verwijderen noemt het gevolg en het gebruik
  await kaart.focus();
  await page.keyboard.press("Delete");
  await expect(bib.getByTestId("bib-bevestig")).toContainText("Ontwerpen met dit papier tonen daarna de kleur en de laatste maat.");
  await expect(bib.getByTestId("bib-in-gebruik")).toHaveText("Dit papier is in gebruik in het huidige ontwerp.");
  await bib.getByTestId("bib-bevestig").getByRole("button", { name: "Annuleren" }).click();
  await bib.getByRole("button", { name: "Sluiten" }).click();
  // PB24: het open ontwerp volgt de bibliotheek direct
  const soort = page.locator(".soort", { has: page.getByTestId("loskoppelen") });
  await expect(soort.locator(".vel input").nth(0)).toHaveValue("30");
  // PB25: ontwerp Y openen: melding in het papierpaneel, gerekend met 30
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: "y.boxbuilder", mimeType: "application/json", buffer: y });
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
  await expect(page.getByTestId("bib-gewijzigd").locator("p")).toHaveText("Marmer: gewijzigd in de papierbibliotheek (maat 25,4 × 12,7 → 30 × 15).");
  await expect(soort.locator(".vel input").nth(0)).toHaveValue("30");
  // PB25a: naam en maat alleen te lezen
  await expect(soort.getByTestId("soort-naam")).toHaveAttribute("readonly", "");
  await expect(soort.locator(".vel input").nth(0)).toBeDisabled();
  await page.getByTestId("bib-gewijzigd").getByRole("button", { name: "Sluiten" }).click();
  await expect(page.getByTestId("bib-gewijzigd")).toHaveCount(0);
  // PB25a: "Bewerken in bibliotheek" opent het formulier van dit papier
  await soort.getByTestId("bewerk-in-bib").click();
  await expect(bib.getByTestId("bib-formulier")).toBeVisible();
  await expect(bib.getByTestId("bib-breedte")).toHaveValue("30");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(bib).toHaveCount(0);
  // PB25b: loskoppelen → te wijzigen; Ctrl+Z → weer gekoppeld
  await soort.getByTestId("loskoppelen").click();
  const naam = page.locator(".soort input.naam").filter({ hasNot: page.locator("[readonly]") });
  await expect(page.getByTestId("bewerk-in-bib")).toHaveCount(0);
  await expect(page.getByTestId("loskoppelen")).toHaveCount(0);
  await expect(naam.first()).toBeVisible();
  await page.keyboard.press("Control+z");
  await expect(page.getByTestId("bewerk-in-bib")).toHaveCount(1);
  // PB22: in kiesstand ✎ zichtbaar bij hover; ✎ voegt niets toe aan het palet
  const rollen = await palet.locator("button.rol").count();
  await palet.getByRole("button", { name: "Papier toevoegen" }).click();
  await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
  await expect(bib).toHaveAttribute("data-stand", "kies");
  await kaart.hover();
  await expect(kaart.getByTestId("kaart-bewerken")).toBeVisible();
  await expect(kaart.getByTestId("kaart-verwijderen")).toBeVisible();
  await kaart.getByTestId("kaart-bewerken").click();
  await expect(bib.getByTestId("bib-formulier")).toBeVisible();
  await expect(bib).toBeVisible();
  await expect(palet.locator("button.rol")).toHaveCount(rollen);
});

test("PC12 (plan 0.8.3): categorie bij scans, groepen met titel en aantal, filter, Categorie wijzigen…, ordening onthouden", async ({ page }) => {
  await nieuw(page);
  await openBeheer(page);
  const bib = page.getByTestId("papierbibliotheek");
  const formulier = bib.getByTestId("bib-formulier");
  await bib.getByTestId("bib-invoer").setInputFiles(
    ["Agaat", "Bloem", "Cirkel"].map((n) => ({ name: `${n}.png`, mimeType: "image/png", buffer: png(300, 150, 11811) })),
  );
  await bib.getByTestId("bib-categorie").fill("Marmer");
  await formulier.getByRole("button", { name: "Bewaren" }).click();
  // PC4: de volgende scan krijgt de categorie van de vorige
  await expect(bib.getByTestId("bib-naam")).toHaveValue("Bloem");
  await expect(bib.getByTestId("bib-categorie")).toHaveValue("Marmer");
  // PC3: andere hoofdletters = de bestaande schrijfwijze
  await bib.getByTestId("bib-categorie").fill("MARMER");
  await formulier.getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.getByTestId("bib-naam")).toHaveValue("Cirkel");
  await bib.getByTestId("bib-categorie").fill("");
  await formulier.getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.locator(".kaart")).toHaveCount(3);
  // PC8, PC9: ordenen op categorie (standaard): twee blokken met titel en aantal
  await expect(bib.locator(".groeptitel")).toHaveText(["Marmer · 2", "Zonder categorie · 1"]);
  // PC7: het filter
  await kiesUit(bib.getByTestId("bib-filter"), "Marmer");
  await expect(bib.locator(".kaart")).toHaveCount(2);
  await kiesUit(bib.getByTestId("bib-filter"), "Zonder categorie");
  await expect(bib.locator(".kaart strong")).toHaveText(["Cirkel"]);
  await kiesUit(bib.getByTestId("bib-filter"), "Alle categorieën");
  // PC5: twee kaarten kiezen (Ctrl-klik, over de groepen), dan "Categorie wijzigen…"
  await bib.getByRole("option", { name: /^Agaat / }).click();
  await bib.getByRole("option", { name: /^Cirkel / }).click({ modifiers: ["Control"] });
  await bib.getByRole("option", { name: /^Cirkel / }).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Categorie wijzigen…" }).click();
  await bib.getByTestId("bib-categorie-nieuw").fill("Effen");
  await bib.getByTestId("bib-categorie-venster").getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.locator(".groeptitel")).toHaveText(["Effen · 2", "Marmer · 1"]);
  await expect(bib.locator('[data-groep="c:effen"] .kaart strong')).toHaveText(["Agaat", "Cirkel"]);
  // PC6: ordenen op naam (geen titels), onthouden na herstart
  await kiesUit(bib.getByTestId("bib-orden"), "Naam");
  await expect(bib.locator(".groeptitel")).toHaveCount(0);
  await expect(bib.locator(".kaart strong")).toHaveText(["Agaat", "Bloem", "Cirkel"]);
  await page.reload();
  await naarStudio(page); // HM1: na herstart eerst naar de Studio
  await openBeheer(page);
  await expect(bib.getByTestId("bib-orden")).toHaveAttribute("data-waarde", "naam");
  await expect(bib.locator(".groeptitel")).toHaveCount(0);
});

test("PK9 (plan 0.8.3): hoofdkleur bij een scan; een bibliotheek zonder hoofdkleur krijgt hem bij het laden; ordenen op kleur", async ({ page }) => {
  await nieuw(page);
  await openBeheer(page);
  const bib = page.getByTestId("papierbibliotheek");
  await bib.getByTestId("bib-invoer").setInputFiles([{ name: "Rood.jpg", mimeType: "image/jpeg", buffer: await jpg(page, 200, 100) }]);
  await bib.getByTestId("bib-breedte").fill("200");
  await bib.getByTestId("bib-hoogte").fill("100");
  await bib.getByTestId("bib-formulier").getByRole("button", { name: "Bewaren" }).click();
  await expect(bib.locator(".kaart")).toHaveCount(1);
  const stip = bib.locator(".kaart .hoofdkleur");
  await expect(stip).toHaveAttribute("data-hoofdkleur", /^#[0-9a-f]{6}$/);
  const hoofd = await stip.getAttribute("data-hoofdkleur");
  // PK6: ordenen op kleur: één groep "Rood"
  await kiesUit(bib.getByTestId("bib-orden"), "Kleur");
  await expect(bib.locator(".groeptitel")).toHaveText(["Rood · 1"]);
  // PK4: de bibliotheek van 0.8.2 (zonder hoofdkleur): bij het laden berekend en één keer bewaard
  const json = () =>
    page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem("bound.boxbuilder.papierbibliotheek")!) as { b: [string, string | null][] };
      return JSON.parse(d.b.find(([k]) => k.endsWith("bibliotheek.json"))![1]!) as { papieren: { hoofdkleur?: string }[] };
    });
  expect((await json()).papieren[0]!.hoofdkleur).toBe(hoofd);
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("bound.boxbuilder.papierbibliotheek")!) as { b: [string, string | null][] };
    const i = d.b.findIndex(([k]) => k.endsWith("bibliotheek.json"));
    const j = JSON.parse(d.b[i]![1]!) as { papieren: { hoofdkleur?: string }[] };
    for (const p of j.papieren) delete p.hoofdkleur;
    d.b[i]![1] = JSON.stringify(j);
    localStorage.setItem("bound.boxbuilder.papierbibliotheek", JSON.stringify(d));
  });
  expect((await json()).papieren[0]!.hoofdkleur).toBeUndefined();
  await page.reload();
  await naarStudio(page); // HM1: na herstart eerst naar de Studio
  await openBeheer(page);
  await expect(stip).toHaveAttribute("data-hoofdkleur", hoofd!);
  expect((await json()).papieren[0]!.hoofdkleur).toBe(hoofd);
});

test("PW10 (plan 0.8.3): ware grootte: origineel, 1 = 100 %, 0 = Passend, Esc terug met focus en keuze; zonder origineel de melding", async ({ page }) => {
  await metEenPapier(page);
  await openBeheer(page);
  const bib = page.getByTestId("papierbibliotheek");
  const kaart = bib.locator(".kaart").first();
  await kaart.click();
  await expect(kaart).toHaveAttribute("aria-selected", "true");
  await kaart.hover();
  await kaart.getByTestId("kaart-ware").click();
  const ware = page.getByTestId("ware-grootte");
  await expect(ware).toBeVisible();
  await expect(ware.getByTestId("ware-beeld")).toHaveAttribute("data-bron", "origineel");
  await expect(ware.getByTestId("ware-px")).toHaveText("Scan 300 × 150 px");
  await expect(ware.getByTestId("ware-dpi")).toHaveText("300 dpi");
  await expect(ware).toHaveAttribute("data-passend", "true");
  const passend = await ware.getByTestId("ware-zoom").textContent();
  await page.keyboard.press("1");
  await expect(ware.getByTestId("ware-zoom")).toHaveText("100 %");
  await expect(ware).toHaveAttribute("data-passend", "false");
  await page.keyboard.press("0");
  await expect(ware.getByTestId("ware-zoom")).toHaveText(passend!);
  // een klik wisselt naar 100 % (geen sluiten)
  await ware.locator(".vak").click({ position: { x: 50, y: 50 } });
  await expect(ware.getByTestId("ware-zoom")).toHaveText("100 %");
  // PW8: Esc sluit (niet de bibliotheek); de kaart heeft de focus en blijft gekozen
  await page.keyboard.press("Escape");
  await expect(ware).toHaveCount(0);
  await expect(bib).toBeVisible();
  await expect(kaart).toBeFocused();
  await expect(kaart).toHaveAttribute("aria-selected", "true");
  // PW4: zonder origineel: het werkbeeld met de melding
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("bound.boxbuilder.papierbibliotheek")!) as { b: [string][] };
    d.b = d.b.filter(([k]) => !k.includes(".origineel."));
    localStorage.setItem("bound.boxbuilder.papierbibliotheek", JSON.stringify(d));
  });
  await page.reload();
  await naarStudio(page); // HM1: na herstart eerst naar de Studio
  await openBeheer(page);
  await kaart.hover();
  await kaart.getByTestId("kaart-ware").click();
  await expect(ware.getByTestId("ware-weg")).toHaveText("Origineel niet gevonden. Dit is het werkbeeld.");
  await expect(ware.getByTestId("ware-beeld")).toHaveAttribute("data-bron", "werkbeeld");
  await ware.getByRole("button", { name: "Sluiten (Esc)" }).click();
  await expect(ware).toHaveCount(0);
});

test("controle 0.8.4: iconen van de app op de kaart en in de kop; de maat kleiner dan de naam", async ({ page }) => {
  await metEenPapier(page);
  await openBeheer(page);
  const bib = page.getByTestId("papierbibliotheek");
  // Scan toevoegen en Sluiten zijn iconen (scan-toevoegen, sluiten), met de naam in de tooltip
  for (const [naam, icoon] of [["Scan toevoegen…", "scan-toevoegen"], ["Sluiten", "sluiten"]] as const) {
    const k = bib.locator(".kop").getByRole("button", { name: naam });
    await expect(k).toHaveAttribute("data-tip", naam);
    await expect(k.locator(`[data-icoon="${icoon}"]`)).toHaveCount(1);
  }
  const kaart = bib.locator(".kaart").first();
  await kaart.hover();
  await expect(kaart.getByTestId("kaart-bewerken").locator('[data-icoon="potlood"]')).toHaveCount(1);
  await expect(kaart.getByTestId("kaart-verwijderen").locator('[data-icoon="delete"]')).toHaveCount(1);
  await expect(kaart.getByTestId("kaart-ware").locator('[data-icoon="vergroten"]')).toHaveCount(1);
  for (const id of ["kaart-bewerken", "kaart-verwijderen", "kaart-ware"]) await expect(kaart.getByTestId(id)).not.toHaveText(/[✎🗑⤢]/u);
  const px = (l: ReturnType<Page["locator"]>) => l.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(await px(kaart.locator(".maat"))).toBeLessThan(await px(kaart.locator("strong")));
});
