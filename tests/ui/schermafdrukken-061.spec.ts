// Plan 0.6.1, hoofdstuk 12: schermafdrukken in docs/0.6.1/ na W2, W3, W4, W6, W7 en W8.
// Alleen met SCHERMAFDRUK=1 (npx playwright test schermafdrukken-061), anders overgeslagen.
import { test, type Page } from "@playwright/test";

test.skip(!process.env.SCHERMAFDRUK, "alleen met SCHERMAFDRUK=1");
test.use({ viewport: { width: 1400, height: 900 } });

async function nieuw(page: Page, template: string, preset = "") {
  await page.goto("/");
  await page.getByRole("button", { name: "Nieuw" }).click();
  await page.locator(`button[data-template="${template}"][data-preset="${preset}"]`).click();
  await page.waitForTimeout(400);
}

// W2: bakkentoren met 5 lagen, open: de bodem van elke bak (ook bak 5, bovenaan) binnen in binnenpapier (BZ-a).
test("W2: bakkentoren 5 lagen, bak 5 binnen in binnenpapier", async ({ page }) => {
  await nieuw(page, "bakkentoren");
  await page.getByRole("slider", { name: "Open – dicht" }).fill("1");
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/0.6.1/w2-bakkentoren-5-lagen-binnen.png" });
});

// W3: molenwiek met alle lades open, penseel Binnenpapier op de binnenkant van lade 1 (PZ1, PZ2, PZ4).
test("W3: D6 met penseel binnen, lades open", async ({ page }) => {
  await nieuw(page, "d6");
  for (const lade of await page.getByRole("slider", { name: "Lade" }).all()) await lade.fill("1");
  await page.waitForTimeout(400);
  const p = await page.getByTestId("weergave3d").evaluate((el) => (el as HTMLElement & { schermpunt: (i: string, z: string) => { x: number; y: number } }).schermpunt("LV1a", "voor"));
  await page.locator("canvas").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("4");
  await page.mouse.move(p.x, p.y);
  await page.waitForTimeout(400);
  await page.screenshot({ path: "docs/0.6.1/w3-d6-penseel-binnen-lades-open.png" });
});

// De pagina's uit docs/0.6.1/svg (tests/h20-schermafdrukken-061.test.ts) als PNG in docs/0.6.1/.
test("pagina's van de handleiding als PNG", async ({ page }) => {
  const { existsSync, readdirSync, readFileSync } = await import("node:fs");
  const map = "docs/0.6.1/svg";
  if (!existsSync(map)) return;
  await page.setViewportSize({ width: 1188, height: 840 });
  for (const naam of readdirSync(map).filter((f) => f.endsWith(".svg"))) {
    const svg = readFileSync(`${map}/${naam}`, "utf8").replace(/width="297mm" height="210mm"/, 'width="1188" height="840"').replace(/width="210mm" height="297mm"/, 'width="840" height="1188"');
    await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await page.screenshot({ path: `docs/0.6.1/${naam.replace(/\.svg$/, ".png")}`, fullPage: true });
  }
});
