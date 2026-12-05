// H16.6, PZ4 (plan 0.6.1, W3): rooktest penseel. Een klik met het penseel op de binnenkant van de bovenste bak (bakkentoren
// D1, D5) of van een lade (D6) kleurt alleen het binnenvlak; vaste punten op de buitenkant houden hun kleur.
import { expect, test, type Page } from "@playwright/test";
import { naarStudio, naarHoofdmenu, inStudio, openDicht, zorgVoorVenster } from "./helpers/box";

type Punt = { x: number; y: number };
type Houder = HTMLElement & { schermpunt: (id: string, z: string) => Punt | null };

async function nieuw(page: Page, template: string, preset = "") {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator(`button[data-template="${template}"][data-preset="${preset}"]`).dblclick();
  await inStudio(page);
  await openDicht(page);
  const open = page.getByRole("slider", { name: "Open – dicht" });
  if (await open.count()) await open.fill("1");
  for (const lade of await page.getByRole("slider", { name: "Lade" }).all()) await lade.fill("1");
  await page.waitForTimeout(500);
}

/** Kleur (r, g, b) van een schermpunt. */
async function kleur(page: Page, p: Punt): Promise<string> {
  const beeld = await page.screenshot({ clip: { x: Math.round(p.x), y: Math.round(p.y), width: 1, height: 1 } });
  return beeld.toString("base64");
}

const gevallen = [
  { naam: "bakkentoren D1", template: "bakkentoren", preset: "", binnen: "bak.binnen", buiten: "bak.buiten", label: "Bak binnen", klik: ["L5A", "L5B1", "L5B2", "L5C1", "L5C2"], vast: [["L5B1", "achter"], ["L5C1", "links"], ["L1B2", "voor"], ["L1C2", "rechts"]] },
  { naam: "bakkentoren D5", template: "bakkentoren", preset: "d5", binnen: "bak.binnen", buiten: "bak.buiten", label: "Bak binnen", klik: ["L2A", "L2B1", "L2B2", "L2C1", "L2C2"], vast: [["L2B1", "achter"], ["L2C1", "links"], ["L1B2", "voor"], ["L1C2", "rechts"]] },
  { naam: "molenwiek (D6)", template: "d6", preset: "", binnen: "lade.binnen", buiten: "lade.buiten", label: "binnen", klik: ["LB1", "LZ1a", "LZ1b", "LV1a", "LV1b"], vast: [1, 2, 3, 4].flatMap((n) => [[`LZ${n}a`, "links"], [`LZ${n}b`, "rechts"], [`LZ${n}a`, "voor"], [`LZ${n}b`, "achter"], [`LV${n}a`, "achter"], [`LV${n}a`, "links"]] as [string, string][]) },
] as const;

for (const g of gevallen) {
  test(`PZ4: penseel op de binnenkant: ${g.naam}`, async ({ page }) => {
    await nieuw(page, g.template, g.preset);
    const weergave = page.getByTestId("weergave3d");
    const punt = (id: string, z: string) => weergave.evaluate((el, [i, zz]) => (el as Houder).schermpunt(i!, zz!), [id, z]);
    await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
    const binnen = page.getByTestId("toewijzing").getByRole("combobox").and(page.locator(`li[data-vlak="${g.binnen}"] [role=combobox]`)).first();
    await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
    const buiten = page.getByTestId("toewijzing").getByRole("combobox").and(page.locator(`li[data-vlak="${g.buiten}"] [role=combobox]`)).first();
    const buitenVoor = (await buiten.getAttribute("data-waarde")) ?? "";
    await page.locator("canvas").click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("2");
    // vaste punten op de buitenkant: alleen punten waar de hover het buitenvlak noemt
    const vast: Punt[] = [];
    for (const [i, z] of g.vast) {
      const p = await punt(i, z);
      if (!p) continue;
      await page.mouse.move(p.x, p.y);
      await page.waitForTimeout(60);
      if (/· [^·]*buiten/i.test((await page.getByRole("status").allInnerTexts()).join(" "))) vast.push(p);
    }
    await page.mouse.move(2, 2);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    const voor = await Promise.all(vast.map((p) => kleur(page, p)));
    expect(vast.length).toBeGreaterThanOrEqual(2);
    await page.locator("canvas").click({ position: { x: 5, y: 5 } });
    await page.keyboard.press("2");
    // een zichtbaar punt op de binnenkant: de hover noemt het binnenvlak
    let klik: Punt | null = null;
    let geklikt = "";
    zoek: for (const id of g.klik) {
      for (const z of ["boven", "onder", "links", "rechts", "voor", "achter"]) {
        const p = await punt(id, z);
        if (!p) continue;
        await page.mouse.move(p.x, p.y);
        await page.waitForTimeout(60);
        const status = (await page.getByRole("status").allInnerTexts()).join(" ");
        if (new RegExp(`· [^·]*${g.label}`).test(status)) {
          klik = p;
          await page.mouse.move(2, 2);
          await page.keyboard.press("Escape");
          await page.waitForTimeout(200);
          geklikt = await kleur(page, p);
          await page.locator("canvas").click({ position: { x: 5, y: 5 } });
          await page.keyboard.press("2");
          break zoek;
        }
      }
    }
    expect(klik).not.toBeNull();
    await page.mouse.click(klik!.x, klik!.y);
    await page.keyboard.press("Escape");
    await page.mouse.move(2, 2);
    await page.waitForTimeout(300);
    await expect(binnen).toHaveText("Sierpapier 2");
    await expect(buiten).toHaveAttribute("data-waarde", buitenVoor);
    expect(await kleur(page, klik!)).not.toBe(geklikt);
    const na = await Promise.all(vast.map((p) => kleur(page, p)));
    expect(na).toEqual(voor);
  });
}
