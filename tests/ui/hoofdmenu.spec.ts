// Bouwplan 0.8.4, stap D: BoxApp, rij 1, hoofdmenu met drie tabs (HM1–HM6, RM1, RM3, RM4) en de templatekaart in
// WebGL (TK1–TK4, TK13; tests TK10 a, b, g).
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const kaart = (page: Page, sleutel: string) => page.locator(`[data-kaart="${sleutel}"]`);

/** Het beeld van een kaart als data-URL (het 2D-canvas). */
async function beeld(page: Page, sleutel: string): Promise<string> {
  return kaart(page, sleutel).locator("canvas").evaluate((c: HTMLCanvasElement) => c.toDataURL());
}

async function wachtTotGetekend(page: Page, sleutel: string) {
  await expect(kaart(page, sleutel).locator("canvas")).toHaveAttribute("data-getekend", "ja");
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("HM1, RM1: Boxbuilder opent in het hoofdmenu met drie grote tabs en de schermkeuze", async ({ page }) => {
  const tabs = page.getByRole("tablist", { name: "Hoofdmenu" }).getByRole("tab");
  await expect(tabs).toHaveCount(3);
  // controle 0.8.4 (gebruiker): alleen de hoofdkop in elke tab, geen subregel ("19 modellen · kies en begin")
  await expect(tabs).toHaveText(["Templates", "Ontwerpen", "Papier"]);
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  expect((await tabs.nth(0).boundingBox())!.height).toBeCloseTo(72, 0);
  // RM1: Hoofdmenu · Studio · Export
  const schermen = page.locator(".menubalk:visible .schermen [role=tab]");
  await expect(schermen).toHaveText(["Hoofdmenu", "Studio", "Export"]);
  await expect(schermen.nth(0)).toHaveAttribute("aria-selected", "true");
  // RM3: menu's van het hoofdmenu
  await expect(page.locator(".menubalk:visible .menus > .menu > button")).toHaveText(["Bestand", "Bewerken", "Beeld", "Help"]);
});

// 0.8.5 (G4; MU12, MG14): een derde groep Modulair (3 kaarten) en de Magneetdoos bij de dozen (13)
test("HM2, MU12: drie groepen met kop en aantal; alleen de naam onder de kaart", async ({ page }) => {
  await expect(page.locator("[data-groep]")).toHaveCount(3);
  await expect(page.locator('[data-groep="modulair"] h3')).toContainText("Modulair");
  // 0.8.6 (MU26, K9): ook Sieradendoos, Theedoos, Doos met luikjes en Ladedoos
  // 0.8.7 (MU46): ook Magneetdoos met inzet, Magneetdoos met lade en Doos met venster
  // 0.9.0 (MT55): ook Magneetdoos met pen en lus en Magneetdoos met magneetfolie
  // hotfix 0.9.1 (SV11 g): ook de Inzet met eigen vorm; ronde 0.9.2 (MT55): de Doos met eigen dikten
  // versie 0.9.3 (MT55): de Doos met klepstop, valklep en geheim vak; versie 0.9.4 (MT55, V423): de Doos met grijpgat,
  // bed en acrylspiegel; versie 0.9.5 (MT55): het Ladekastje met frontplaten
  await expect(page.locator('[data-groep="modulair"] [data-kaart]')).toHaveCount(21);
  await expect(page.locator('[data-groep="dozen"] h3')).toContainText("Dozen");
  await expect(page.locator('[data-groep="dozen"] h3')).toContainText("13");
  await expect(page.locator('[data-groep="kasten"] h3')).toContainText("Kasten en lades");
  await expect(page.locator('[data-groep="kasten"] [data-kaart]')).toHaveCount(7);
  const k = kaart(page, "d2");
  await expect(k).toHaveText("Ladekast met diagonale deuren");
  const maat = await k.boundingBox();
  expect(maat!.width).toBeGreaterThanOrEqual(214);
  // de tekening is 150 px hoog (de rand eronder telt niet mee)
  expect(await k.locator("canvas").evaluate((c) => c.clientHeight)).toBe(150);
});

test("HM2: klik kiest, dubbelklik maakt een nieuw ontwerp en opent de Studio", async ({ page }) => {
  await kaart(page, "d2").click();
  await expect(kaart(page, "d2")).toHaveAttribute("aria-pressed", "true");
  await kaart(page, "d2").dblclick();
  await expect(page.locator(".menubalk:visible .schermen [role=tab]").nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(page).toHaveTitle(/Ladekast met diagonale deuren – Boxbuilder/);
  // terug naar het hoofdmenu: Enter op een gekozen kaart opent ook
  await page.locator(".menubalk:visible .schermen [role=tab]").nth(0).click();
  await kaart(page, "d4").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveTitle(/Vleugelkubus – Boxbuilder/);
});

test("RM4: Beeld › Taal wisselt naar het Engels", async ({ page }) => {
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Beeld" }).click();
  await page.getByRole("menuitem", { name: /Taal/ }).hover();
  await page.getByRole("menuitem", { name: "English" }).click();
  await expect(page.getByRole("tablist", { name: "Main menu" }).getByRole("tab").nth(0)).toContainText("Templates");
  await expect(page.locator('[data-groep="dozen"] h3')).toContainText("Boxes");
});

test("HM4: Papier toont de papierbibliotheek als tab", async ({ page }) => {
  await page.getByRole("tablist", { name: "Hoofdmenu" }).getByRole("tab", { name: /Papier/ }).click();
  await expect(page.locator("[data-papiertab]")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("HM3: Ontwerpen: een geopend ontwerp staat in de lijst en opent weer in de Studio", async ({ page }) => {
  await kaart(page, "d4").dblclick();
  await page.locator(".menubalk:visible .schermen [role=tab]").nth(0).click();
  await page.getByRole("tablist", { name: "Hoofdmenu" }).getByRole("tab", { name: /Ontwerpen/ }).click();
  await expect(page.locator("[data-ontwerpkaart]")).toHaveCount(1);
  await expect(page.locator("[data-ontwerpkaart]")).toContainText("Vleugelkubus");
  await page.locator("[data-ontwerpkaart]").dblclick();
  await expect(page).toHaveTitle(/Vleugelkubus – Boxbuilder/);
});

// TK10 (a): geen sprong aan het begin en het einde van de hover
for (const sleutel of ["d4", "d3", "bakkentoren-d5", "chitsu-A"]) {
  test(`TK10 (a): ${sleutel}: eerste en laatste beeld van de hover = de stilstaande kaart`, async ({ page }) => {
    await wachtTotGetekend(page, sleutel);
    const stil = await beeld(page, sleutel);
    const canvas = kaart(page, sleutel).locator("canvas");
    // het eerste beeld van de hover: k = 0 (smoothstep), t = 0 → hetzelfde kader
    const eerste = await canvas.evaluate((c: HTMLCanvasElement & { __kaart?: { beeldBij(t: number, k: number): string } }) => c.__kaart!.beeldBij(0, 0));
    expect(eerste).toBe(stil);
    await kaart(page, sleutel).hover();
    await expect(canvas).toHaveAttribute("data-speelt", "ja");
    await expect(canvas).toHaveAttribute("data-speelt", "nee", { timeout: 10_000 });
    expect(await beeld(page, sleutel)).toBe(stil);
  });
}

test("TK10 (b): D7: in het laatste open beeld is de bovenplaat zichtbaar (KU1)", async ({ page }) => {
  await wachtTotGetekend(page, "d7");
  const zichtbaar = await kaart(page, "d7")
    .locator("canvas")
    .evaluate((c: HTMLCanvasElement & { __kaart?: { zichtbaarBij(t: number, k: number, id: string): boolean } }) => c.__kaart!.zichtbaarBij(1, 1, "KU1"));
  expect(zichtbaar).toBe(true);
});

test("TK10 (g), TK13: hover op Vakkenbak, Pennenbak en Veelhoekbak verandert geen pixel", async ({ page }) => {
  for (const sleutel of ["o1", "o1-pennenbak", "veelhoek"]) {
    await wachtTotGetekend(page, sleutel);
    const stil = await beeld(page, sleutel);
    await kaart(page, sleutel).hover();
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(150);
      expect(await beeld(page, sleutel), `${sleutel} na ${(i + 1) * 150} ms`).toBe(stil);
    }
    await expect(kaart(page, sleutel).locator("canvas")).toHaveAttribute("data-speelt", "nee");
  }
});

test("TK3: met prefers-reduced-motion meteen open in het kader klein", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await wachtTotGetekend(page, "d4");
  const stil = await beeld(page, "d4");
  await kaart(page, "d4").hover();
  const canvas = kaart(page, "d4").locator("canvas");
  await expect(canvas).toHaveAttribute("data-t", "1");
  await expect(canvas).toHaveAttribute("data-k", "1");
  expect(await beeld(page, "d4")).not.toBe(stil);
});

// O-097-42 (0.9.7, stap F; V901): in de lijst Ontwerpen staat bij een modulaire doos haar basis, op 1280 breed niet
// afgekapt; bij een andere kaart verandert niets
for (const [code, regel] of [["nl", /^Modulaire doos · Toren · .*bewerkt/], ["en", /^Modular box · Tower · /]] as const)
  test(`Ontwerpen: een modulaire doos noemt haar basis (${code})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const bestand = (n: string) => readFileSync(`tests/fixtures/${n}.boxbuilder`, "utf8");
    const rij = (id: string, tekst: string) => ({ id, naam: JSON.parse(tekst).naam ?? id, tekst, bewerkt: "2026-12-27T10:00:00.000Z" });
    const rijen = [rij("toren", bestand("0.9.6/toren")), rij("ladetoren", bestand("0.9.6/ladetoren")), rij("zwenk", bestand("0.9.6/zwenk"))];
    await page.addInitScript(([r, c]) => {
      localStorage.setItem("bound.boxbuilder.ontwerpen", r!);
      localStorage.setItem("boxbuilder.taal", c!);
    }, [JSON.stringify(rijen), code] as const);
    await page.goto("/");
    await page.getByRole("tab", { name: code === "nl" ? /^Ontwerpen/ : /^Designs/ }).click();
    const sub = page.locator('[data-ontwerpkaart="toren"] .nm > span');
    await expect(sub).toHaveText(regel);
    await expect(page.locator('[data-ontwerpkaart="ladetoren"] .nm > span')).toContainText(code === "nl" ? "Modulaire doos · Ladetoren · " : "Modular box · Drawer tower · ");
    // elke regel staat er helemaal: niets valt buiten de kaart
    for (const s of await page.locator("[data-ontwerpkaart] .nm > span").all()) expect(await s.evaluate((e) => [e.scrollWidth <= e.clientWidth, getComputedStyle(e).textOverflow, e.getBoundingClientRect().bottom <= e.closest("button")!.getBoundingClientRect().bottom])).toEqual([true, "clip", true]);
    if (process.env.FOTO) await page.screenshot({ path: `${process.env.FOTO}-${code}.png` });
  });
