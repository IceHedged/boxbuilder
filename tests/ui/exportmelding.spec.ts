// Plan 0.8.2, B (EM1–EM8): na een geslaagde PDF-export toont Boxbuilder de melding "Map openen in Verkenner?" naast
// de knop Exporteren. De Tauri-functies (documentenmap, map kiezen, bestand schrijven, toon_in_verkenner) zijn
// nagebootst. Bouwplan 0.8.4, EX5: de export staat in het scherm Export en schrijft in de map (Documenten\Bound\
// Boxbuilder\<naam>, of een gekozen map); er is geen opslaandialoog meer.
import { expect, test, type Page } from "@playwright/test";
import { naarStudio } from "./helpers/box";

type Aanroep = { cmd: string; args: unknown };
const DOCUMENTEN = "C:/Users/test/Documents";

async function bootsTauriNa(page: Page, gekozenMap: string | null = null) {
  await page.addInitScript(
    ({ documenten, gekozenMap }) => {
      const w = window as unknown as Record<string, unknown>;
      const log: { cmd: string; args: unknown }[] = [];
      w.__aanroepen = log;
      let id = 0;
      w.__TAURI_INTERNALS__ = {
        metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
        transformCallback: () => ++id,
        convertFileSrc: (s: string) => s,
        invoke: async (cmd: string, args: unknown) => {
          log.push({ cmd, args: cmd.startsWith("plugin:fs|write") ? "(data)" : args });
          if (cmd === "plugin:path|resolve_directory") return documenten;
          if (cmd === "plugin:path|join") return ((args as { paths: string[] }).paths ?? []).join("/");
          if (cmd === "plugin:dialog|open") return gekozenMap;
          return null;
        },
      };
    },
    { documenten: DOCUMENTEN, gekozenMap },
  );
}

const scherm = (page: Page) => page.locator("[data-export]");

async function naarExport(page: Page) {
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).click();
  await expect(scherm(page).locator("[data-paginanummer]")).toContainText("/");
}

async function exporteer(page: Page) {
  await scherm(page).getByRole("button", { name: "Exporteren", exact: true }).click();
  await expect(scherm(page).locator("[data-laatste]")).not.toContainText("–", { timeout: 60_000 });
}

const aanroepen = (page: Page) => page.evaluate(() => (window as unknown as { __aanroepen: Aanroep[] }).__aanroepen);

test("EM3, EM4, EM8: melding naast Exporteren; Openen geeft het pad aan toon_in_verkenner en sluit de melding", async ({ page }) => {
  test.setTimeout(90_000);
  await bootsTauriNa(page);
  await page.goto("/");
  await naarStudio(page);
  await naarExport(page);
  const map = `${DOCUMENTEN}/Bound/Boxbuilder/Doosje met kraag`;
  await expect(scherm(page).locator(".statusbalk")).toContainText(map);
  await exporteer(page);
  const melding = page.locator("[data-open-map]");
  await expect(melding).toBeVisible();
  await expect(melding).toContainText("Map openen in Verkenner?");
  // EM3: naast (onder) de knop Exporteren
  const knop = await scherm(page).getByRole("button", { name: "Exporteren", exact: true }).boundingBox();
  const vak = await melding.boundingBox();
  expect(knop && vak).toBeTruthy();
  expect(Math.abs(vak!.y - (knop!.y + knop!.height))).toBeLessThan(4);
  await melding.getByRole("button", { name: "Openen" }).click();
  await expect(melding).toHaveCount(0);
  const toon = (await aanroepen(page)).filter((a) => a.cmd === "toon_in_verkenner");
  expect(toon).toEqual([{ cmd: "toon_in_verkenner", args: { pad: `${map}/Doosje met kraag.pdf` } }]);
});

test("EM5: Esc sluit de melding", async ({ page }) => {
  test.setTimeout(90_000);
  await bootsTauriNa(page);
  await page.goto("/");
  await naarStudio(page);
  await naarExport(page);
  await exporteer(page);
  await expect(page.locator("[data-open-map]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-open-map]")).toHaveCount(0);
});

test("EM6, EX5: map kiezen annuleren laat de map staan; een gekozen map krijgt de export", async ({ page }) => {
  test.setTimeout(90_000);
  await bootsTauriNa(page, null);
  await page.goto("/");
  await naarStudio(page);
  await naarExport(page);
  await scherm(page).getByRole("button", { name: /^Map kiezen/ }).click();
  await expect(scherm(page).locator(".statusbalk")).toContainText(`${DOCUMENTEN}/Bound/Boxbuilder/Doosje met kraag`);
  await expect(page.locator("[data-open-map]")).toHaveCount(0);
  expect((await aanroepen(page)).some((a) => a.cmd.startsWith("plugin:fs|write"))).toBe(false);
});

test("EM6: in de browser (geen pad) geen melding; de export is een download", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/");
  await naarStudio(page);
  await naarExport(page);
  await expect(scherm(page).getByRole("button", { name: /^Map kiezen/ })).toBeDisabled();
  const download = page.waitForEvent("download");
  await exporteer(page);
  await download;
  await expect(page.locator("[data-open-map]")).toHaveCount(0);
});
