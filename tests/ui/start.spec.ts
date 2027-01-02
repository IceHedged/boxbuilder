// Plan 0.7, S0 (3.1): Bound start met het keuzevenster; keuze onthouden; terug naar start.
// Plan 0.9.8, hoofdstuk 4 (HM1–HM9, 4.3) en TT8 (AN1–AN5): het hoofdmenu met de menubalk en de drie kaarten.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

test.use({ storageState: { cookies: [], origins: [] } });

const kop = (page: Page) => page.getByRole("heading", { level: 1, name: "Bound", exact: true });
/** een menu van de menubalk openen (HM1) */
const menu = (page: Page, naam: string) => page.getByRole("menubar").getByRole("menuitem", { name: naam, exact: true }).click();
/** TT8: loopt de animatie van deze kaart? null = geen WebGL (de kaart toont dan het stilstaande beeld, IL5) */
const bezig = (page: Page, module: "stab" | "kaft" | "boxbuilder") =>
  page.evaluate((m) => {
    const canvas = document.querySelector(`[data-kaart="${m}"] canvas`) as (HTMLCanvasElement & { __illustratie?: { bezig(): boolean } }) | null;
    return canvas?.__illustratie ? canvas.__illustratie.bezig() : null;
  }, module);

test("startvenster: drie keuzes, Boxbuilder kiezen en terug", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Bound");
  await expect(kop(page)).toBeVisible();
  await expect(page.getByText("Ontwerpstudio voor boekbinden en kartonnage.")).toBeVisible();
  await expect(page.getByRole("button", { name: /StabApp Studio/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /KaftCraft/ })).toBeVisible();
  await page.getByRole("button", { name: /Boxbuilder 3D Suite/ }).click();
  await expect(page.getByRole("button", { name: "Nieuw" })).toBeVisible();
  // zonder vinkje: na herladen weer het startvenster
  await page.reload();
  await expect(kop(page)).toBeVisible();
});

test("onthoud mijn keuze, en de knop terug vergeet de keuze", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Onthoud mijn keuze").check();
  await page.getByRole("button", { name: /StabApp Studio/ }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Terug naar het startvenster" })).toBeVisible();
  await page.getByRole("button", { name: "Terug naar het startvenster" }).click();
  await expect(kop(page)).toBeVisible();
  await page.reload();
  await expect(kop(page)).toBeVisible();
});

test("Libron is het lettertype van de schermen", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const letter = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(letter).toMatch(/^"?Libron/);
  expect(await page.evaluate(() => document.fonts.check('16px "Libron"'))).toBe(true);
});

test("HM1, HM2, HM8: de menubalk van het hoofdmenu; de taal wisselt via Beeld › Taal (geen <select>)", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("select")).toHaveCount(0);
  // HM1: Bestand, Beeld, Help; geen schermkeuze; rechts de versie
  await expect(page.getByRole("menubar").getByRole("menuitem")).toHaveText(["Bestand", "Beeld", "Help"]);
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.locator(".menubalk")).toContainText(/\d+\.\d+\.\d+/);
  // HM8: de vraag is vervallen; KC:UI7: sinds 0.9.17 zijn er drie kaarten
  await expect(page.getByText("Wat ga je maken?")).toHaveCount(0);
  await expect(page.locator("[data-kaart]")).toHaveCount(3);
  // HM2: Bestand heeft Openen… en Afsluiten
  await menu(page, "Bestand");
  await expect(page.getByRole("menuitem", { name: /Openen…/ })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Afsluiten" })).toBeVisible();
  await page.keyboard.press("Escape");
  // HM8: Beeld › Taal
  await menu(page, "Beeld");
  await page.getByRole("menuitem", { name: /Taal/ }).hover();
  await page.getByRole("menuitem", { name: "English" }).click();
  await expect(page.getByText("Design studio for bookbinding and boxmaking.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Japanese stabbinding/ })).toBeVisible();
  await expect(page.getByLabel("Remember my choice")).toBeVisible();
  await menu(page, "View");
  await page.getByRole("menuitem", { name: /Language/ }).hover();
  await page.getByRole("menuitem", { name: "Nederlands" }).click();
  await expect(page.getByRole("button", { name: /Japanse steekbindingen/ })).toBeVisible();
  await expect(kop(page)).toBeVisible();
});

test("HM2: Help › Over Bound opent het venster", async ({ page }) => {
  await page.goto("/");
  await menu(page, "Help");
  await page.getByRole("menuitem", { name: "Over Bound" }).click();
  await expect(page.getByRole("dialog")).toContainText("Bound");
});

test("HM2: een bestand openen kiest de module; een onbekend bestand geeft een melding", async ({ page }) => {
  await page.goto("/");
  const kies = async (naam: string, tekst: string) => {
    const wacht = page.waitForEvent("filechooser");
    await page.keyboard.press("Control+o"); // HM2: Ctrl+O
    await (await wacht).setFiles({ name: naam, mimeType: "application/json", buffer: Buffer.from(tekst) });
  };
  await kies("x.json", JSON.stringify({ a: 1 }));
  await expect(page.getByRole("status").filter({ hasText: "Bound herkent dit bestand niet: x.json" })).toBeVisible();
  await expect(kop(page)).toBeVisible();
  // een .json met holes dat de kern niet kan lezen: dezelfde melding, en het hoofdmenu blijft staan
  await kies("kapot.json", JSON.stringify({ holes: 5 }));
  await expect(page.getByRole("status").filter({ hasText: "Bound herkent dit bestand niet: kapot.json" })).toBeVisible();
  await expect(kop(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Terug naar het startvenster" })).toHaveCount(0);
  // een patroon opent StabApp Studio, met het patroon in de Studio
  await kies("lotus.json", readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8"));
  await expect(page.getByRole("button", { name: "Terug naar het startvenster" })).toBeVisible();
  await expect(page.getByRole("application", { name: "Ontwerp (canvas)" })).toBeVisible();
});

test("HM2, LG6: Ctrl+O doet niets achter het venster Over Bound", async ({ page }) => {
  await page.goto("/");
  let gevraagd = 0;
  page.on("filechooser", () => gevraagd++);
  await menu(page, "Help");
  await page.getByRole("menuitem", { name: "Over Bound" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Control+o");
  await page.waitForTimeout(300);
  expect(gevraagd).toBe(0);
  // zonder het venster vraagt Ctrl+O wel om een bestand (de meting hierboven kan dus iets zien)
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("Control+o");
  await expect.poll(() => gevraagd).toBe(1);
});

test("HM5: Tab bereikt de kaarten, de focus heeft de ring in vermiljoen en Enter opent de module", async ({ page }) => {
  await page.goto("/");
  await expect(kop(page)).toBeVisible();
  const stab = page.locator('[data-kaart="stab"]');
  const heeftFocus = () => stab.evaluate((e) => e === document.activeElement);
  // eerst de menubalk (Bestand, Beeld, Help), dan de eerste kaart
  let tabs = 0;
  while (tabs < 6 && !(await heeftFocus())) {
    await page.keyboard.press("Tab");
    tabs++;
  }
  await expect(stab).toBeFocused();
  expect(tabs).toBeGreaterThan(1); // de menubalk komt vóór de kaarten
  // de ring: 2 px vermiljoen (getComputedStyle geeft rgb; een proefelement geeft de waarde van het token)
  const ring = await stab.evaluate((e) => {
    const proef = document.createElement("span");
    proef.style.color = "var(--vermiljoen)";
    document.body.append(proef);
    const vermiljoen = getComputedStyle(proef).color;
    proef.remove();
    const s = getComputedStyle(e);
    return { stijl: s.outlineStyle, breedte: s.outlineWidth, kleur: s.outlineColor, vermiljoen };
  });
  expect(ring.vermiljoen).toBe("rgb(227, 66, 52)");
  expect(ring).toMatchObject({ stijl: "solid", breedte: "2px", kleur: ring.vermiljoen });
  // de volgorde: kaart 1, kaart 2 (KaftCraft, KC:UI7), kaart 3, het vinkje
  await page.keyboard.press("Tab");
  await expect(page.locator('[data-kaart="kaft"]')).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator('[data-kaart="boxbuilder"]')).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Onthoud mijn keuze")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator('[data-kaart="boxbuilder"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Nieuw" })).toBeVisible();
});

test("HM6: het vinkje is met het toetsenbord te zetten en is dan een inktvlak (TH8)", async ({ page }) => {
  await page.goto("/");
  const vinkje = page.getByLabel("Onthoud mijn keuze");
  const vlak = () => vinkje.evaluate((e) => getComputedStyle(e).backgroundColor);
  const kleuren = await page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    return { papier: s.backgroundColor, inkt: s.color };
  });
  expect(await vlak()).toBe(kleuren.papier);
  await vinkje.focus();
  await page.keyboard.press("Space");
  await expect(vinkje).toBeChecked();
  expect(await vlak()).toBe(kleuren.inkt);
  expect(await vinkje.evaluate((e) => getComputedStyle(e, "::before").borderBottomColor)).toBe(kleuren.papier);
});

test("IN7, IL5: zonder WebGL toont de kaart het stilstaande beeld, en dat volgt het thema", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  // geen WebGL: getContext geeft null voor webgl en webgl2 (het 2D-doek van themaKleur blijft werken)
  await page.addInitScript(() => {
    const echt = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, ...a: unknown[]) => unknown;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) {
      return /webgl/i.test(String(a[0])) ? null : echt.apply(this, a);
    } as unknown as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/");
  await expect(kop(page)).toBeVisible();
  await expect(page.locator("[data-kaart] canvas")).toHaveCount(0);
  const vullingen = (m: string) => page.locator(`[data-kaart="${m}"] .rust svg g`).evaluateAll((g) => g.map((e) => e.getAttribute("fill")).join(" "));
  const licht = { stab: await vullingen("stab"), boxbuilder: await vullingen("boxbuilder") };
  expect(licht.stab.length).toBeGreaterThan(20);
  await menu(page, "Beeld");
  await page.getByRole("menuitem", { name: /^Thema/ }).hover();
  await page.getByRole("menuitem", { name: "Donker", exact: true }).click();
  await expect.poll(() => vullingen("stab")).not.toBe(licht.stab);
  await expect.poll(() => vullingen("boxbuilder")).not.toBe(licht.boxbuilder);
  // en terug: weer precies de lichte tekening (dat de kaft in donker licht is, meet tests/start/illustratie.test.ts)
  await menu(page, "Beeld");
  await page.getByRole("menuitem", { name: /^Thema/ }).hover();
  await page.getByRole("menuitem", { name: "Licht", exact: true }).click();
  await expect.poll(() => vullingen("stab")).toBe(licht.stab);
});

test("HM9: bij 1024 × 640 past het hoofdmenu zonder schuiven; onder 1000 px (KC:UI7) staan de kaarten onder elkaar", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.goto("/");
  const vak = async (m: string) => (await page.locator(`[data-kaart="${m}"]`).boundingBox())!;
  const [a, b, c] = [await vak("stab"), await vak("boxbuilder"), await vak("kaft")];
  expect(Math.abs(a.width - c.width) + Math.abs(a.y - c.y)).toBeLessThan(1);
  expect(Math.abs(a.width - b.width)).toBeLessThan(1); // HM4: even breed
  expect(Math.abs(a.y - b.y)).toBeLessThan(1); // naast elkaar
  const onthoud = (await page.getByLabel("Onthoud mijn keuze").boundingBox())!;
  expect(onthoud.y + onthoud.height).toBeLessThanOrEqual(640);
  // .start is position: fixed met overflow: hidden: het document schuift nooit. Gemeten wordt daarom de inhoud zelf:
  // zij is niet hoger dan haar vak, en de kop begint onder de menubalk (gecentreerde inhoud valt anders boven uit beeld).
  const past = await page.evaluate(() => {
    const inhoud = document.querySelector(".start .inhoud")!;
    return {
      hoogte: inhoud.scrollHeight,
      vak: inhoud.clientHeight,
      kop: document.querySelector(".start h1")!.getBoundingClientRect().top,
      balk: document.querySelector(".start .menubalk")!.getBoundingClientRect().bottom,
    };
  });
  expect(past.hoogte).toBeLessThanOrEqual(past.vak);
  expect(past.kop).toBeGreaterThanOrEqual(past.balk);
  await page.setViewportSize({ width: 980, height: 640 });
  expect((await vak("boxbuilder")).y).toBeGreaterThan((await vak("stab")).y + 100);
});

test("TT8 (AN1, AN2): hover op een kaart start de animatie; de muis weg stopt haar", async ({ page }) => {
  await page.goto("/");
  test.skip((await bezig(page, "stab")) === null, "geen WebGL in deze browser: de kaart toont het stilstaande beeld (IL5)");
  expect(await bezig(page, "stab")).toBe(false); // IL4: in rust loopt er geen lus
  await page.locator('[data-kaart="stab"]').hover();
  await expect.poll(() => bezig(page, "stab")).toBe(true);
  expect(await bezig(page, "boxbuilder")).toBe(false);
  await page.getByRole("heading", { level: 1 }).hover();
  await expect.poll(() => bezig(page, "stab")).toBe(false); // AN2: in 0,55 s terug naar de ruststand
});

test("KC:UI7: de kaart van KaftCraft beweegt ook, en opent KaftCraft", async ({ page }) => {
  await page.goto("/");
  if ((await bezig(page, "kaft")) !== null) {
    await page.locator('[data-kaart="kaft"]').hover();
    await expect.poll(() => bezig(page, "kaft")).toBe(true);
  }
  await page.locator('[data-kaart="kaft"]').click();
  await expect(page.locator("[data-eigenschappen]")).toBeVisible();
  await page.getByRole("button", { name: "Terug naar het startvenster" }).click();
  await expect(kop(page)).toBeVisible();
});

test("TT8 (AN1): focus op een kaart start de animatie", async ({ page }) => {
  await page.goto("/");
  test.skip((await bezig(page, "boxbuilder")) === null, "geen WebGL in deze browser (IL5)");
  await page.locator('[data-kaart="boxbuilder"]').focus();
  await expect.poll(() => bezig(page, "boxbuilder")).toBe(true);
});

test("TT8 (AN3): met prefers-reduced-motion start de animatie niet", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  test.skip((await bezig(page, "stab")) === null, "geen WebGL in deze browser (IL5)");
  await page.locator('[data-kaart="stab"]').hover();
  await page.waitForTimeout(300);
  expect(await bezig(page, "stab")).toBe(false);
});

test("TT8 (AN5): een klik opent de module direct, ook als de animatie loopt", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-kaart="boxbuilder"]').hover();
  await page.locator('[data-kaart="boxbuilder"]').click();
  await expect(page.getByRole("button", { name: "Nieuw" })).toBeVisible();
});
