// Plan 0.8.2, B (EM1–EM8): na een geslaagde PDF-export toont Boxbuilder de melding "Map openen in Verkenner?" naast
// de knop van de handleiding. De Tauri-functies (dialoog, bestand schrijven, toon_in_verkenner) zijn nagebootst.
import { expect, test, type Page } from "@playwright/test";
import { naarStudio } from "./helpers/box";

type Aanroep = { cmd: string; args: unknown };

async function bootsTauriNa(page: Page, pad: string | null) {
  await page.addInitScript((pad) => {
    const w = window as unknown as Record<string, unknown>;
    const log: { cmd: string; args: unknown }[] = [];
    w.__aanroepen = log;
    w.__opslaanPad = pad;
    let id = 0;
    w.__TAURI_INTERNALS__ = {
      metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
      transformCallback: () => ++id,
      convertFileSrc: (s: string) => s,
      invoke: async (cmd: string, args: unknown) => {
        log.push({ cmd, args: cmd === "plugin:fs|write_file" ? "(data)" : args });
        if (cmd === "plugin:dialog|save") return w.__opslaanPad ?? null;
        return null;
      },
    };
  }, pad);
}

async function exporteer(page: Page) {
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).click();
  await page.getByRole("button", { name: "PDF maken" }).click();
  await expect(page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true })).toBeEnabled({ timeout: 60_000 });
}

const aanroepen = (page: Page) => page.evaluate(() => (window as unknown as { __aanroepen: Aanroep[] }).__aanroepen);

test("EM3, EM4, EM8: melding naast de knop; Openen geeft het pad aan toon_in_verkenner en sluit de melding", async ({ page }) => {
  test.setTimeout(90_000);
  const pad = "C:/Users/test/Documents/Doosje.pdf";
  await bootsTauriNa(page, pad);
  await page.goto("/");
  await naarStudio(page);
  await exporteer(page);
  const melding = page.locator("[data-open-map]");
  await expect(melding).toBeVisible();
  await expect(melding).toContainText("Map openen in Verkenner?");
  // EM3: naast (onder) de knop van de handleiding
  const knop = await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).boundingBox();
  const vak = await melding.boundingBox();
  expect(knop && vak).toBeTruthy();
  expect(Math.abs(vak!.y - (knop!.y + knop!.height))).toBeLessThan(4);
  expect(vak!.x + vak!.width).toBeGreaterThan(knop!.x);
  expect(vak!.x).toBeLessThan(knop!.x + knop!.width);
  await melding.getByRole("button", { name: "Openen" }).click();
  await expect(melding).toHaveCount(0);
  const toon = (await aanroepen(page)).filter((a) => a.cmd === "toon_in_verkenner");
  expect(toon).toEqual([{ cmd: "toon_in_verkenner", args: { pad } }]);
});

test("EM5: Esc sluit de melding", async ({ page }) => {
  test.setTimeout(90_000);
  await bootsTauriNa(page, "C:/tmp/a.pdf");
  await page.goto("/");
  await naarStudio(page);
  await exporteer(page);
  await expect(page.locator("[data-open-map]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-open-map]")).toHaveCount(0);
});

test("EM6, EM8: annuleren geeft geen melding", async ({ page }) => {
  test.setTimeout(90_000);
  await bootsTauriNa(page, null);
  await page.goto("/");
  await naarStudio(page);
  await exporteer(page);
  await expect(page.locator("[data-open-map]")).toHaveCount(0);
  expect((await aanroepen(page)).some((a) => a.cmd === "plugin:fs|write_file")).toBe(false);
});

test("EM6: in de browser (geen pad) geen melding", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/");
  await naarStudio(page);
  const download = page.waitForEvent("download");
  await exporteer(page);
  await download;
  await expect(page.locator("[data-open-map]")).toHaveCount(0);
});
