// Plan 0.9.8, TT4 (TK1–TK3): Beeld › Thema wisselt; de keuze blijft na herladen; "Systeem" volgt het systeem;
// geen lichte flits bij de start in donker; het menu staat in de drie menubalken (hoofdmenu, StabApp, Boxbuilder).
import { expect, test, type Page } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

const DONKER = "rgb(42, 38, 32)"; // TH2: --papier in donker (#2a2620)
const LICHT = "rgb(250, 245, 234)"; // TH2: --papier in licht (#faf5ea)

const thema = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-thema"));
const achtergrond = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const menu = (page: Page, naam: string) => page.locator(".menubalk:visible .menus > .menu > button", { hasText: naam }).click();
async function kiesThema(page: Page, naam: string) {
  await menu(page, "Beeld");
  await page.getByRole("menuitem", { name: /Thema/ }).hover();
  await page.getByRole("menuitem", { name: naam, exact: true }).click();
}

test("TK1: Beeld › Thema › Donker wisselt, en de keuze blijft na herladen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await thema(page)).toBe("licht");
  expect(await achtergrond(page)).toBe(LICHT);
  await kiesThema(page, "Donker");
  expect(await thema(page)).toBe("donker");
  expect(await achtergrond(page)).toBe(DONKER);
  expect(await page.evaluate(() => localStorage.getItem("bound.thema"))).toBe("donker");
  await page.reload();
  expect(await thema(page)).toBe("donker");
  expect(await achtergrond(page)).toBe(DONKER);
  // het vinkje staat bij de keuze
  await menu(page, "Beeld");
  await page.getByRole("menuitem", { name: /Thema/ }).hover();
  await expect(page.getByRole("menuitem", { name: "Donker", exact: true }).locator('[data-icoon="goed"]')).toHaveCount(1);
  await page.getByRole("menuitem", { name: "Licht", exact: true }).click();
  expect(await thema(page)).toBe("licht");
  expect(await achtergrond(page)).toBe(LICHT);
});

test("TK2: Systeem (de standaard) volgt het systeem, ook zonder herladen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await page.evaluate(() => localStorage.getItem("bound.thema"))).toBeNull();
  expect(await thema(page)).toBe("donker");
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => thema(page)).toBe("licht");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => thema(page)).toBe("donker");
  // een eigen keuze volgt het systeem niet meer
  await kiesThema(page, "Licht");
  expect(await thema(page)).toBe("licht");
  await page.emulateMedia({ colorScheme: "light" });
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await thema(page)).toBe("licht");
  // terug naar Systeem: weer het systeem
  await kiesThema(page, "Systeem");
  expect(await thema(page)).toBe("donker");
});

test("TK3: geen lichte flits: bij de start in donker is het eerste beeld donker", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("bound.thema", "donker"));
  // het eerste beeld van de app: het ogenblik waarop #app zijn eerste kind krijgt
  await page.addInitScript(() => {
    const kijk = () => {
      const app = document.getElementById("app");
      if (!app) return void requestAnimationFrame(kijk);
      const noteer = () => {
        const w = window as unknown as { __eersteBeeld?: { thema: string | null; achtergrond: string } };
        if (app.childElementCount && !w.__eersteBeeld)
          w.__eersteBeeld = { thema: document.documentElement.getAttribute("data-thema"), achtergrond: getComputedStyle(document.body).backgroundColor };
      };
      new MutationObserver(noteer).observe(app, { childList: true });
      noteer();
    };
    kijk();
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Bound" })).toBeVisible();
  const eerste = await page.evaluate(() => (window as unknown as { __eersteBeeld?: { thema: string | null; achtergrond: string } }).__eersteBeeld);
  expect(eerste).toEqual({ thema: "donker", achtergrond: DONKER });
  expect(await achtergrond(page)).toBe(DONKER);
});

for (const [naam, module] of [
  ["het hoofdmenu", null],
  ["StabApp Studio", "stab"],
  ["Boxbuilder 3D Suite", "boxbuilder"],
] as const) {
  test(`TK1: Beeld › Thema staat in de menubalk van ${naam}`, async ({ page }) => {
    if (module) await page.addInitScript((m) => localStorage.setItem("bound.module", m), module);
    await page.goto("/");
    if (module) await expect(page.getByRole("button", { name: "Terug naar het startvenster" })).toBeVisible();
    await kiesThema(page, "Donker");
    expect(await thema(page)).toBe("donker");
    expect(await achtergrond(page)).toBe(DONKER);
  });
}
