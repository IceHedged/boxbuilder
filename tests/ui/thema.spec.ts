// Plan 0.9.8, TT4 (TK1–TK3): Beeld › Thema wisselt; de keuze blijft na herladen; "Systeem" volgt het systeem;
// geen lichte flits bij de start in donker; het menu staat in de drie menubalken (hoofdmenu, StabApp, Boxbuilder).
import { expect, test, type Page, type Route } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

const DONKER = "rgb(42, 38, 32)"; // TH2: --papier in donker (#2a2620)
const LICHT = "rgb(250, 245, 234)"; // TH2: --papier in licht (#faf5ea)

const thema = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-thema"));
const achtergrond = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const menu = (page: Page, naam: string) => page.locator(".menubalk:visible .menus > .menu > button", { hasText: naam }).click();
/** De kleur van beeldpunten van een schermafdruk (PNG), als [r, g, b]. De pagina zelf leest het beeld: geen bibliotheek. */
async function kleuren(page: Page, png: Buffer, punten: readonly (readonly [number, number])[]): Promise<number[][]> {
  return page.evaluate(
    async ([beeld, lijst]) => {
      const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${beeld}`)).blob());
      const doek = new OffscreenCanvas(bm.width, bm.height);
      const c = doek.getContext("2d")!;
      c.drawImage(bm, 0, 0);
      return lijst.map(([x, y]) => [...c.getImageData(Math.min(x, bm.width - 1), Math.min(y, bm.height - 1), 1, 1).data].slice(0, 3));
    },
    [png.toString("base64"), punten.map(([x, y]) => [x, y] as [number, number])] as const,
  );
}
/** Als `kleuren`, maar als tekst zoals getComputedStyle die geeft: "rgb(r, g, b)". */
const beeldpunten = async (page: Page, png: Buffer, punten: readonly (readonly [number, number])[]) => (await kleuren(page, png, punten)).map(([r, g, b]) => `rgb(${r}, ${g}, ${b})`);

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

// TK3: het startblok van index.html. De meting is vóór de bundel: de stylesheet is geladen, maar src/main.ts
// (startThema) heeft nog niet gelopen. De test houdt daarvoor het verzoek om de bundel vast. Gemeten wordt het beeld
// zelf (een schermafdruk), niet alleen een berekende stijl: zo telt ook een vlak van body dat over <html> ligt.
for (const [keuze, systeem, vlak, tekst] of [
  ["donker", "light", DONKER, LICHT],
  ["licht", "dark", LICHT, DONKER],
] as const) {
  test(`TK3: geen flits: vóór de bundel heeft het venster al de kleuren van de keuze "${keuze}" (systeem: ${systeem})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: systeem });
    await page.addInitScript((k) => localStorage.setItem("bound.thema", k), keuze);
    const vast: Route[] = [];
    let los = false;
    await page.route("**/assets/index-*.js", (route) => {
      if (los) void route.continue();
      else vast.push(route);
    });
    // "commit": een gewone goto wacht op load, en dat komt niet zolang de bundel vastzit
    await page.goto("/", { waitUntil: "commit" });
    await page.waitForFunction(() => !!document.getElementById("laad") && [...document.styleSheets].some((s) => s.href?.includes("/assets/index-")));
    // de bundel heeft niet gelopen: geen thema op <html>, geen app
    expect(vast.length).toBeGreaterThan(0);
    expect(await thema(page)).toBeNull();
    expect(await page.evaluate(() => document.getElementById("app")?.childElementCount)).toBe(0);
    // het beeld: de vier hoeken van het venster (het laadscherm staat in het midden)
    const maat = page.viewportSize()!;
    const hoeken = await beeldpunten(page, await page.screenshot(), [
      [4, 4],
      [maat.width - 5, 4],
      [4, maat.height - 5],
      [maat.width - 5, maat.height - 5],
    ]);
    expect(hoeken).toEqual([vlak, vlak, vlak, vlak]);
    // LG5: het laadscherm heeft de kleur van de tekst van dit thema
    expect(await page.evaluate(() => getComputedStyle(document.getElementById("laad")!).color)).toBe(tekst);

    // de bundel mag door: de app staat er, de inline kleuren van het startblok zijn weg en het vlak is gelijk gebleven
    los = true;
    for (const route of vast) await route.continue();
    await expect(page.getByRole("heading", { level: 1, name: "Bound" })).toBeVisible();
    expect(await thema(page)).toBe(keuze);
    expect(await page.evaluate(() => [document.documentElement.style.background, document.documentElement.style.color, !!document.getElementById("laad")])).toEqual(["", "", false]);
    expect(await achtergrond(page)).toBe(vlak);
    expect(await beeldpunten(page, await page.screenshot(), [[4, maat.height - 5]])).toEqual([vlak]);
  });
}

test("IN4, IN7: de illustratie van het hoofdmenu volgt het thema: in donker is het boek licht en het vlak donker", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" }); // AN3: geen animatie tijdens de meting
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Bound" })).toBeVisible();
  // het canvas, of zonder WebGL het stilstaande SVG-beeld (IL5): beide moeten het thema volgen
  const beeld = page.locator('[data-kaart="stab"] .illustratie');
  await expect(beeld.locator(":is(canvas, svg)")).toBeVisible();
  const helder = ([r, g, b]: number[]) => 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  /** een schermafdruk van de illustratie (geen pixels uit het canvas: WebGL bewaart het beeld niet), en de helderheid van het vlak (een hoek) en van het boek (het donkerste of lichtste punt op de middellijn) */
  const meet = async () => {
    await page.mouse.move(8, 300); // naast de kaarten: geen hover
    const png = await beeld.screenshot();
    const vak = (await beeld.boundingBox())!;
    const punten: [number, number][] = [[12, 12]]; // binnen de ronde hoek van de kaart
    for (let i = 1; i < 20; i++) punten.push([Math.round((vak.width * i) / 20), Math.round(vak.height / 2)]);
    const [hoek, ...lijn] = (await kleuren(page, png, punten)).map(helder);
    return { png: png.toString("base64"), vlak: hoek!, donkerste: Math.min(...lijn), lichtste: Math.max(...lijn) };
  };
  const licht = await meet();
  expect(licht.vlak).toBeGreaterThan(200); // --balk in licht
  expect(licht.donkerste).toBeLessThan(licht.vlak - 80); // het boek is donker op het lichte vlak
  await kiesThema(page, "Donker");
  expect(await thema(page)).toBe("donker");
  const donker = await meet();
  expect(donker.png).not.toBe(licht.png);
  expect(donker.vlak).toBeLessThan(80); // --balk in donker
  expect(donker.lichtste).toBeGreaterThan(donker.vlak + 80); // IN7: het boek is licht op het donkere vlak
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
