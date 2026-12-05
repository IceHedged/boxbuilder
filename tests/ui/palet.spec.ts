// H16.6 (plan 0.5, Y2): één palet en één penseel in alle templates (PS1–PS7).
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { naarStudio, naarHoofdmenu, inStudio, zorgVoorVenster } from "./helpers/box";

const PALET = ["Sierpapier 1", "Sierpapier 2", "Sierpapier 3", "Binnenpapier", "Linnen", "Gum"];

async function nieuw(page: import("@playwright/test").Page, id: string) {
  await page.goto("/");
  await naarStudio(page);
  await naarHoofdmenu(page);
  await page.locator(`button[data-template="${id}"]`).first().dblclick();
  await inStudio(page);
}

for (const id of ["kraagdoos", "o3", "chitsu", "bakkentoren", "d7"]) {
  test(`PS1, PS3: hetzelfde palet boven de 3D-weergave: ${id}`, async ({ page }) => {
    await nieuw(page, id);
    const palet = page.getByTestId("palet");
    for (const naam of PALET) await expect(palet.getByRole("button", { name: new RegExp(naam) })).toBeVisible();
    await expect(palet.getByRole("button", { name: /Papier toevoegen/ })).toBeVisible();
  });
}

test("PS4: penseel 2 op de dekselbak van O3b; sneltoets 0 = gum; Esc = uit", async ({ page }) => {
  await nieuw(page, "o3");
  const weergave = page.getByTestId("weergave3d");
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  const dekselbak = page.getByTestId("toewijzing").getByRole("combobox", { name: "Papier Dekselbak buiten" });
  const sier2 = await dekselbak.locator("option", { hasText: "Sierpapier 2" }).getAttribute("value");
  await page.locator("canvas").click({ position: { x: 5, y: 5 } });
  await page.keyboard.press("2");
  await expect(page.getByRole("status").filter({ hasText: "Penseel Sierpapier 2" })).toBeVisible();
  const punt = await weergave.evaluate((el) => (el as HTMLElement & { schermpunt: (id: string, z: string) => { x: number; y: number } }).schermpunt("G", "voor"));
  await page.mouse.click(punt.x, punt.y);
  await expect(dekselbak).toHaveValue(sier2!);
  // 0 = gum: het vlak wordt niet bekleed
  await page.keyboard.press("0");
  await expect(page.getByRole("status").filter({ hasText: "Gum" })).toBeVisible();
  await page.mouse.click(punt.x, punt.y);
  await expect(dekselbak).toHaveValue("");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("status").filter({ hasText: "Gum" })).toHaveCount(0);
});

test("PS5: penseel in de lijst Toewijzen", async ({ page }) => {
  await nieuw(page, "o1");
  await zorgVoorVenster(page, "Bekleding"); // 0.8.4, 6.8
  const toewijzing = page.getByTestId("toewijzing");
  const bak = toewijzing.getByRole("combobox", { name: "Papier Bak buiten" });
  const sier3 = await bak.locator("option", { hasText: "Sierpapier 3" }).getAttribute("value");
  await page.getByTestId("palet").getByRole("button", { name: /Sierpapier 3/ }).click();
  await toewijzing.locator('li[data-vlak="bak.buiten"] button.naam').click();
  await expect(bak).toHaveValue(sier3!);
});

test("PS1, PB13: Papier toevoegen → Nieuw papier (kleur) → Sierpapier 4 met penseel aan", async ({ page }) => {
  await nieuw(page, "o1");
  await page.getByTestId("palet").getByRole("button", { name: /Papier toevoegen/ }).click();
  // PB13 (plan 0.8.2): eerst een menu; "Nieuw papier (kleur)" = het gedrag van voor 0.8.2
  await page.getByRole("menuitem", { name: "Nieuw papier (kleur)" }).click();
  await expect(page.getByTestId("papier-menu")).toHaveCount(0);
  await expect(page.getByTestId("palet").getByRole("button", { name: /Sierpapier 4/ })).toHaveAttribute("aria-pressed", "true");
});

test("PS7: een bestand van 0.4 opent met dezelfde kleuren", async ({ page }) => {
  await page.goto("/");
  await naarStudio(page);
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Openen" }).click();
  await (await kiezer).setFiles({ name: "o3.boxbuilder", mimeType: "application/json", buffer: readFileSync("tests/fixtures/0.4/o3-dekselBakBinnen.boxbuilder") });
  const weergave = page.getByTestId("weergave3d");
  const oud = JSON.parse(readFileSync("tests/fixtures/0.4/o3-dekselBakBinnen.boxbuilder", "utf8")) as { papiersoorten: { kleur: string; id: string }[]; bekleding: { papier: string | null }[] };
  const gebruikt = new Set(oud.bekleding.map((b) => b.papier));
  for (const p of oud.papiersoorten.filter((x) => gebruikt.has(x.id))) await expect(weergave).toHaveAttribute("data-kleuren", new RegExp(p.kleur));
  await expect(page.getByTestId("palet").getByRole("button", { name: /Sierpapier 1/ })).toBeVisible();
});
