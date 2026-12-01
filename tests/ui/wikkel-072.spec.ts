// Plan 0.7.2, W-5: rooktest van de nieuwe wikkelopties in Export: gemengd vel, stempel onder, dubbelzijdig, twee vellen.
import { expect, test } from "@playwright/test";
import { importeer } from "./helpers/stab";
import { zet } from "./helpers/studio";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }, { name: "boxbuilder.taal", value: "nl" }] }] } });

test("gemengd vel, stempel onder, dubbelzijdig en twee vellen", async ({ page }) => {
  await importeer(page, "tortoise-99");
  await page.locator("[data-wikkel-tandwiel]").click(); // plan UI-vernieuwing: het wikkelpaneel achter het tandwiel
  const deel = page.locator("section[data-wikkel]");
  await expect(deel).toBeVisible();
  const vel = deel.locator("[data-vel] svg");
  await deel.getByLabel("Naam van de binding").fill("Schildpadschil");

  // WV5, WV6: stempelvak onder → streepje op top 19,5 (en niet meer op 69,5)
  await expect(vel.locator('rect[y="69.5"]')).toHaveCount(6);
  await deel.getByLabel("Stempelvak").selectOption("onder");
  await expect(vel.locator('rect[y="19.5"]')).toHaveCount(6);
  await expect(vel.locator('rect[y="69.5"]')).toHaveCount(0);
  await deel.getByLabel("Stempelvak").selectOption("boven");

  // WV2, WV3: gemengd vel: raster van 2 × 3 vakken; een eigen naam in vak 2; daarna kopiëren naar alle vakken
  await deel.getByRole("checkbox", { name: "Verschillende wikkels op één vel" }).check();
  const vakken = deel.locator("[data-vakken] [data-vak]");
  await expect(vakken).toHaveCount(6);
  await vakken.nth(1).click();
  await deel.getByRole("group", { name: /Inhoud van vak 2/ }).getByLabel("Naam van de binding").fill("Tweede");
  await expect(vel.locator("text", { hasText: "Tweede" })).toHaveCount(1);
  await expect(vel.locator("text", { hasText: "Schildpadschil" })).toHaveCount(5);
  await deel.getByRole("button", { name: "Vak kopiëren naar alle vakken" }).click();
  await expect(vel.locator("text", { hasText: "Tweede" })).toHaveCount(6);
  await deel.getByRole("checkbox", { name: "Verschillende wikkels op één vel" }).uncheck();

  // WV1: het veld weigert 21
  const vellen = deel.getByLabel("Aantal vellen (1–20)");
  await vellen.fill("21");
  await vellen.blur();
  await expect(vellen).toHaveValue("1");
  await vellen.fill("2");
  await vellen.blur();
  await expect(vellen).toHaveValue("2");

  // WD4: de titel staat in de taal van Export (hier Nederlands); Engels geeft "Sewing order"
  await zet(page.getByRole("group", { name: "Taal" }).getByRole("button", { name: "NL", exact: true }), true);

  // WD1, WD11: dubbelzijdig, met de knop Buitenkant / Binnenkant
  await deel.getByLabel("Dubbelzijdig: naaivolgorde binnenin").check();
  await expect(deel.getByText("Druk dubbelzijdig af, omslaan langs de lange zijde, op 100 %.").first()).toBeVisible();
  await deel.getByRole("button", { name: "Binnenkant" }).click();
  const binnen = deel.locator("[data-vel] svg [data-binnen]");
  await expect(binnen).toHaveCount(6);
  await expect(deel.locator("[data-vel] svg text", { hasText: "Naaivolgorde" })).toHaveCount(6);
  await zet(page.getByRole("group", { name: "Taal" }).getByRole("button", { name: "EN", exact: true }), true);
  await expect(deel.locator("[data-vel] svg text", { hasText: "Sewing order" })).toHaveCount(6);
  await zet(page.getByRole("group", { name: "Taal" }).getByRole("button", { name: "NL", exact: true }), true);
  await deel.getByRole("button", { name: "Buitenkant" }).click();
  await expect(vel.locator("[data-wikkel]")).toHaveCount(6);

  // PDF: 2 vellen dubbelzijdig = 4 pagina's
  await zet(page.getByRole("switch", { name: "Wikkel (PDF)" }), true);
  await page.getByRole("button", { name: "Exporteren" }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Klaar: \d+ bestanden\.$/ })).toBeVisible({ timeout: 30_000 });
  const koppeling = page.locator("a[download$='wikkel 99.pdf']");
  await expect(koppeling).toHaveCount(1);
  const paginas = await koppeling.evaluate(async (a) => {
    const tekst = new TextDecoder("latin1").decode(await (await fetch((a as HTMLAnchorElement).href)).arrayBuffer());
    return (tekst.match(/\/Type \/Page\b/g) ?? []).length;
  });
  expect(paginas).toBe(4);
});
