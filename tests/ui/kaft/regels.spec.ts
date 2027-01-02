// KaftCraft (0.9.17): de regels van het scherm die geen eigen KT-nummer hebben: het penseel (KC:KP1, KC:KP2, KC:KP4–KC:KP7),
// het scherm (KC:UI2–KC:UI6), de standen (KC:KR9, KC:KD7, KC:KD8), de doos (KC:KD4), de papieren (KC:GA1) en de SVG-lijst (KC:RL18).
import { expect, test, type Page } from "@playwright/test";
import { klaar, openKaft, veld } from "../helpers/kaft";
import { importeer } from "../helpers/stab";

test.use({ viewport: { width: 1400, height: 900 }, storageState: { cookies: [], origins: [] } });
test.slow(); // het 3D-beeld zonder grafische kaart, zie klaar() in helpers/kaft.ts

const knop = (page: Page, naam: string) => page.getByRole("button", { name: naam, exact: true });
const kop = (page: Page, deel: string) => page.locator(`[data-groep="${deel}"] summary`);
const penseel = (page: Page) => page.locator("[data-penseelkaart]");
/** Het 3D-beeld (de haak voor de tests): `f` krijgt het beeld `b` en de staat `k`. */
interface Haak {
  p: { voor: number; achter: number; doos: number };
  zetStand(q: string, v: number): void;
  boek: { p: { voor: number; achter: number } };
  doos: { plaat(id: string): unknown; punt(k: unknown, x: number, y: number): number[]; randen: number[][] };
  k: { doos: { vlakken: { id: string; linnen: boolean; papier: string | null }[] }; verf(d: string, p: unknown): boolean; zet(n: { W: number }): void; ongedaan(): void };
}
const in3D = <T>(page: Page, f: (b: Haak) => T): Promise<T> => page.locator("canvas[aria-label='3D']").evaluate((e, s) => (new Function("b", `return (${s})(b)`))((e as unknown as { __kaft: unknown }).__kaft), f.toString()) as Promise<T>;

test("KC:KP1, KC:KP2, KC:KP5: het penseel pakken en wegleggen, met de muis en met toetsen", async ({ page }) => {
  await openKaft(page);
  const papier = page.locator('[data-stof="P048"]');
  await papier.click();
  await expect(penseel(page)).toBeVisible();
  await papier.click(); // hetzelfde papier nog een keer: weg
  await expect(penseel(page)).toHaveCount(0);
  await papier.click();
  await kop(page, "voor").click({ position: { x: 120, y: 12 } });
  await expect(kop(page, "voor")).toContainText("rood_op");
  await page.keyboard.press("Escape");
  await expect(penseel(page)).toHaveCount(0);
  // zonder penseel kiest een klik een deel, en verandert er niets
  await kop(page, "schut").click();
  await expect(kop(page, "schut")).not.toContainText("rood_op");
  // "In dit ontwerp" toont het gebruikte papier; toets 1 pakt het, 0 de gum
  await expect(page.locator("[data-gebruikt]")).toHaveCount(1);
  await page.keyboard.press("1");
  await expect(penseel(page)).toContainText("rood_op");
  await page.keyboard.press("0");
  await expect(penseel(page)).toContainText("Gum");
  await page.keyboard.press("Escape");
  // KC:KP5: het staal in het zijpaneel neemt het papier op
  await page.locator('[data-staal="voor"]').click();
  await expect(penseel(page)).toContainText("rood_op");
});

test("KC:KP4, KC:KP6, KC:KP7: linnen op een scharnier, een eigen papier voor het achterplat, en garen", async ({ page }) => {
  await openKaft(page);
  await page.locator('[data-stof="P048"]').click();
  await kop(page, "voor").click({ position: { x: 120, y: 12 } });
  await expect(kop(page, "achter")).not.toContainText("linnen_donkerblauw");
  await page.locator('[data-stof="pbmxalfyt5"]').click();
  await kop(page, "achter").click({ position: { x: 120, y: 12 } });
  await expect(kop(page, "achter")).toContainText("linnen_donkerblauw");
  await expect(kop(page, "voor")).toContainText("rood_op");
  // garen: waar je ook klikt, de binding krijgt het
  await knop(page, "Garen").first().click();
  await page.locator('[data-garen="G002"]').click();
  await kop(page, "voor").click({ position: { x: 120, y: 12 } });
  await kop(page, "garen").click({ position: { x: 10, y: 12 } }); // de pijl klapt open, ook met het penseel
  await expect(page.locator('[data-groep="garen"]')).toContainText("Oranje garen");
  await expect(kop(page, "voor")).toContainText("rood_op");
  await page.keyboard.press("Escape");
  // een linnen scharnier van de doos neemt geen papier (de chitsu heeft er een)
  await knop(page, "Doos los").click();
  await page.locator('[data-model="chitsuB"]').click();
  const uit = await in3D(page, (b) => {
    const v = b.k.doos.vlakken.find((q) => q.linnen)!;
    return [b.k.verf(`d:${v.id}`, { soort: "stof", id: "P048" }), b.k.verf(`d:${v.id}`, { soort: "stof", id: "pbmxalfyt5" })];
  });
  expect(uit).toEqual([false, true]);
});

test("KC:UI2, KC:UI4: de delen van het scherm en het menu Bestand", async ({ page }) => {
  await openKaft(page);
  const x = async (s: string) => (await page.locator(s).boundingBox())!;
  const [lade, doek, rechts, rail] = [await x("[data-lade]"), await x("canvas[aria-label='3D']"), await x("[data-eigenschappen]"), await x('[data-rail="voor"]')];
  expect(lade.x + lade.width).toBeLessThanOrEqual(doek.x + 1);
  expect(doek.x + doek.width).toBeLessThanOrEqual(rechts.x + 1);
  expect(rail.y).toBeGreaterThan(doek.y + doek.height / 2);
  await expect(page.locator("[data-groep]")).toHaveCount(await page.locator("[data-eigenschappen] [data-groep]").count());
  await page.getByRole("menubar").getByRole("menuitem", { name: "Bestand", exact: true }).click();
  const regels = (await page.getByRole("menu").getByRole("menuitem").allInnerTexts()).map((r) => r.split("\n")[0]!.trim());
  for (const r of ["Nieuw", "Openen…", "Opslaan", "Opslaan als…", "Ontwerp kaft en doos…", "Steekpatroon kiezen…", "Garenlade openen…", "Exporteren…", "Doos opslaan als Boxbuilder-bestand…", "Doos openen in Boxbuilder", "Terug naar het startvenster"]) expect(regels).toContain(r);
  expect(regels.filter((r) => /koppelen|StabApp/.test(r))).toEqual([]); // vanuit het hoofdmenu is er geen StabApp om naar terug te gaan
});

test("KC:UI3: 80 stappen terug, ook als een knop de focus heeft, niet in een tekstveld", async ({ page }) => {
  await openKaft(page);
  const breedte = veld(page, "Breedte").first();
  const begin = await breedte.inputValue();
  // 80 stappen in één keer, zonder 80 keer te tekenen
  await in3D(page, (b) => {
    for (let i = 1; i <= 80; i++) b.k.zet({ W: 148 + i });
  });
  await expect(breedte).toHaveValue("228");
  // in een tekstveld is Ctrl+Z van het veld zelf
  await breedte.focus();
  await page.keyboard.press("Control+z");
  await breedte.blur();
  await expect(breedte).toHaveValue("228");
  // met de focus op een knop wel
  await knop(page, "Passend (Ctrl+0)").focus();
  await page.keyboard.press("Control+z");
  await expect(breedte).toHaveValue("227");
  await in3D(page, (b) => {
    for (let i = 0; i < 79; i++) b.k.ongedaan();
  });
  await expect(breedte).toHaveValue(begin);
  await page.keyboard.press("Control+y");
  await expect(breedte).toHaveValue("149");
});

test("KC:UI5: Steekpatroon kiezen toont de Bibliotheek, elke rugmaat een regel, met een tekening en een zoekveld", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bound.module", "stab"));
  await importeer(page, "lotus");
  await knop(page, "Terug naar het startvenster").click();
  await page.locator('[data-kaart="kaft"]').click();
  await klaar(page);
  await page.locator("[data-patroonknop]").click();
  const rijen = page.locator("[data-patroon]");
  await expect(rijen).toHaveCount(2);
  await expect(rijen.locator("svg")).toHaveCount(2);
  await page.getByPlaceholder("Zoek een patroon").fill("xyz");
  await expect(page.getByText("Geen patroon gevonden.")).toBeVisible();
  await page.getByPlaceholder("Zoek een patroon").fill("lot");
  await page.locator('[data-patroon="lotus"][data-maat="297"]').click();
  await expect(page.locator("[data-rug]")).toHaveText("297");
});

test("KC:UI6, KC:KR9: met minder beweging springt de kaft; een andere Notebook-kant gaat dicht", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openKaft(page);
  await page.getByRole("group", { name: "Scharnier voor" }).getByRole("button", { name: "Notebook" }).click();
  await page.getByRole("group", { name: "Scharnier achter" }).getByRole("button", { name: "Enkel" }).click();
  await page.locator("canvas[aria-label='3D']").focus().catch(() => undefined);
  await page.locator('[data-rail="voor"] button').first().click();
  expect(await in3D(page, (b) => ({ ...b.p }))).toMatchObject({ voor: 1, achter: 0 });
  // met het toetsenbord: de schuif van de achterkant
  const schuif = page.locator('[data-rail="achter"] input');
  await schuif.focus();
  await page.keyboard.press("End");
  expect(await in3D(page, (b) => ({ ...b.p }))).toMatchObject({ voor: 0, achter: 1 });
});

test("KC:KD4, KC:KD7, KC:KD8: de doos volgt het boek, valt plat open en heeft een dicht boek", async ({ page }) => {
  await openKaft(page);
  await in3D(page, (b) => b.zetStand("voor", 1));
  await knop(page, "Boek in doos").click();
  expect(await in3D(page, (b) => ({ ...b.boek.p }))).toMatchObject({ voor: 0, achter: 0 });
  // alleen het model en de dikte van het bord zijn te wijzigen, bij een chitsu ook de dunne platen
  const paneel = page.locator("[data-eigenschappen]");
  await expect(paneel.getByRole("checkbox", { name: "Dunne platen in linnen laten" })).toHaveCount(0);
  await expect(paneel.locator('input[id^="kaft-doos"]')).toHaveCount(1);
  // open: de rug (K2) ligt plat op de tafel, met zijn buitenkant op de hoogte van de bodem
  const hoog = await in3D(page, (b) => {
    b.zetStand("doos", 1);
    const rug = [0, 1, 2, 3, 4, 5].map((i) => b.doos.plaat(`clamshell/K2/${i}`)).find(Boolean);
    const z = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => b.doos.punt(rug, x! * 3, y! * 20)[2]!);
    return { spreiding: Math.max(...z) - Math.min(...z), boven: Math.min(...z) - Math.min(...b.doos.randen.map((r) => r[2]!)) };
  });
  expect(hoog.spreiding).toBeLessThan(0.01);
  expect(hoog.boven).toBeLessThan(4);
  await page.locator('[data-model="chitsuB"]').click();
  await expect(paneel.getByRole("checkbox", { name: "Dunne platen in linnen laten" })).toHaveCount(1);
});

test("KC:GA1, KC:RL18: KaftCraft schrijft niet in de Papierlade; de lijst met SVG's begint leeg en blijft bewaard", async ({ page }) => {
  await openKaft(page);
  const lade = () => page.evaluate(() => localStorage.getItem("bound.papierlade"));
  const voor = await lade();
  const relief = page.locator('[data-groep="relief"]');
  await expect(relief.getByRole("button", { name: /Uit de lijst halen/ })).toHaveCount(0);
  await page.locator('[data-stof="P048"]').click();
  await kop(page, "voor").click({ position: { x: 120, y: 12 } });
  const wacht = page.waitForEvent("filechooser");
  await relief.getByRole("button", { name: "SVG laden…" }).click();
  await (await wacht).setFiles({ name: "ruit.svg", mimeType: "image/svg+xml", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 0 40 20 20 40 0 20Z"/></svg>') });
  await expect(relief.getByRole("button", { name: "ruit", exact: true })).toBeVisible();
  expect(await lade()).toBe(voor);
  await page.reload();
  await page.locator('[data-kaart="kaft"]').click();
  await klaar(page);
  await expect(page.locator('[data-groep="relief"]').getByRole("button", { name: "ruit", exact: true })).toBeVisible();
});
