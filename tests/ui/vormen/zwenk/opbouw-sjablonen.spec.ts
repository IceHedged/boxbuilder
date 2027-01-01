// H27, 27.35 FA10, FA37 (0.9.12, besluit van de gebruiker): het scherm Sjablonen van het venster Opbouw: een rooster met zes beelden in 3D,
// zonder namen, met het gedrag van het hoofdmenu: muis erop speelt open en dicht, klik en Openen, dubbelklik, Enter, Esc; openen
// is één stap Ongedaan maken. Met FOTO_MAP=<map>: sjablonen-1280-licht, sjablonen-1920-licht en sjablonen-1280-donker.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { nieuwOntwerp, zorgVoorVenster } from "../../helpers/box";
import { openSjablonen, sjabloonKaart, sjabloonKnop, sjabloonScherm } from "../../helpers/sjabloon";

const ZES = ["doos6", "doos2", "uitneembaar", "doos4", "doos5", "doos1"] as const;
const rompen = (page: Page) => page.locator("[data-opbouw-venster] [data-ob-romp]");
const ongedaan = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Ongedaan maken/ });
const openKnop = (page: Page) => sjabloonScherm(page).getByRole("button", { name: "Openen", exact: true });

test.use({ viewport: { width: 1280, height: 720 }, actionTimeout: 15_000 });

const fouten: string[] = [];
test.beforeEach(async ({ page }) => {
  fouten.length = 0;
  page.on("pageerror", (e) => fouten.push(e.message));
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await zorgVoorVenster(page, "Opbouw");
});
test.afterEach(() => expect(fouten).toEqual([]));

/** Het deel van het canvas dat getekend is, en hoe ver het beeld van de randen blijft (in px van het canvas). */
const beeld = (canvas: Locator) =>
  canvas.evaluate((el) => {
    const c = el as HTMLCanvasElement;
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let [n, x0, x1, y0, y1] = [0, c.width, -1, c.height, -1];
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        if (!d[(y * c.width + x) * 4 + 3]) continue;
        n++;
        [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
      }
    return { deel: n / (c.width * c.height), rand: Math.min(x0, y0, c.width - 1 - x1, c.height - 1 - y1) };
  });
async function zesBeelden(page: Page) {
  const doeken = sjabloonScherm(page).locator("canvas");
  await expect(doeken).toHaveCount(6);
  for (let i = 0; i < 6; i++) await expect(doeken.nth(i)).toHaveAttribute("data-getekend", "ja");
}

for (const [breed, hoog, thema] of [[1280, 720, "licht"], [1920, 1080, "licht"], [1280, 720, "donker"]] as const)
  test(`FA37 op ${breed} × ${hoog}, ${thema}: zes beelden in drie kolommen, zonder namen, boven alles en helemaal in beeld`, async ({ page }) => {
    await page.setViewportSize({ width: breed, height: hoog });
    if (thema === "donker") await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-thema", thema);
    await openSjablonen(page);
    await zesBeelden(page);
    const scherm = sjabloonScherm(page);
    const kaarten = scherm.locator("[data-kaart]");
    expect(await kaarten.evaluateAll((l) => l.map((e) => e.getAttribute("data-kaart")))).toEqual([...ZES]);
    for (let i = 0; i < 6; i++) {
      const b = await beeld(kaarten.nth(i).locator("canvas"));
      expect(b.deel, ZES[i]).toBeGreaterThan(0.1);
      expect(b.rand, ZES[i]).toBeGreaterThan(0);
      // geen naam in beeld en geen tooltip; wel een naam voor een schermlezer
      await expect(kaarten.nth(i)).toHaveText("");
      expect(await kaarten.nth(i).evaluate((e) => [e.hasAttribute("title"), e.closest("[data-tip]") !== null])).toEqual([false, false]);
      await expect(kaarten.nth(i)).toHaveAttribute("aria-label", /\S/);
    }
    // de enige tekst in het scherm: de titel en de twee knoppen
    expect((await scherm.innerText()).split(/\n+/).filter(Boolean)).toEqual(["Sjablonen", "Annuleren", "Openen"]);
    // drie kolommen en twee rijen; het scherm ligt in beeld, boven elk venster (ook in de hoeken)
    const vakken = await Promise.all(ZES.map(async (id) => (await sjabloonKaart(page, id).boundingBox())!));
    expect([new Set(vakken.map((v) => Math.round(v.x))).size, new Set(vakken.map((v) => Math.round(v.y))).size]).toEqual([3, 2]);
    expect(
      await scherm.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const punten = [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]];
        return r.top >= 0 && r.bottom <= innerHeight && el.scrollHeight <= el.clientHeight + 1 && punten.every(([x, y]) => el.contains(document.elementFromPoint(x!, y!)));
      }),
    ).toBe(true);
    if (process.env.FOTO_MAP) {
      await sjabloonKaart(page, "uitneembaar").click();
      await page.mouse.move(5, hoog - 5);
      await expect(sjabloonKaart(page, "uitneembaar").locator("canvas")).toHaveAttribute("data-speelt", "nee");
      await page.screenshot({ path: `${process.env.FOTO_MAP}/sjablonen-${breed}-${thema}.png` });
    }
  });

test("FA37: muis erop speelt open en dicht; klik kiest, Openen vervangt het ontwerp; één stap Ongedaan maken", async ({ page }) => {
  await openSjablonen(page);
  await zesBeelden(page);
  await expect(openKnop(page)).toBeDisabled();
  const doek = sjabloonKaart(page, "doos4").locator("canvas");
  const dicht = await doek.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  await sjabloonKaart(page, "doos4").hover();
  await expect(doek).toHaveAttribute("data-speelt", "ja");
  await expect.poll(() => doek.evaluate((c) => Number((c as HTMLElement).dataset.t))).toBeGreaterThan(0.5);
  expect(await doek.evaluate((c) => (c as HTMLCanvasElement).toDataURL())).not.toBe(dicht);
  await expect(doek).toHaveAttribute("data-speelt", "nee");
  await sjabloonKaart(page, "uitneembaar").click();
  await sjabloonKaart(page, "doos2").click();
  await expect(sjabloonScherm(page).locator('[aria-pressed="true"]')).toHaveCount(1);
  await expect(sjabloonKaart(page, "doos2")).toHaveAttribute("aria-pressed", "true");
  await expect(rompen(page)).toHaveCount(2); // kiezen alleen verandert het ontwerp niet
  await openKnop(page).click();
  await expect(sjabloonScherm(page)).toHaveCount(0);
  await expect(page.locator("[data-titel]:visible")).toHaveText("Doos met brede middenbak (doos 2) •");
  await expect(rompen(page)).toHaveCount(3);
  await ongedaan(page).click();
  await expect(rompen(page)).toHaveCount(2);
  await expect(page.locator("#Li")).toHaveValue("200");
});

/** De tijd (ms) vanaf de klik op de knop tot het scherm er staat, tot elk beeld getekend is, en de langste taak. */
const meet = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ scherm: number; beelden: number[]; langste: number }>((klaar) => {
        const start = performance.now();
        const beelden: number[] = [];
        let [scherm, langste, vorige] = [0, 0, start];
        const kijk = () => {
          const nu = performance.now();
          langste = Math.max(langste, nu - vorige);
          vorige = nu;
          if (!scherm && document.querySelector("[data-sjablonen] canvas")) scherm = nu - start;
          const n = document.querySelectorAll('[data-sjablonen] canvas[data-getekend="ja"]').length;
          while (beelden.length < n) beelden.push(Math.round(nu - start));
          if (n === 6) klaar({ scherm: Math.round(scherm), beelden, langste: Math.round(langste) });
          else requestAnimationFrame(kijk);
        };
        document.querySelector<HTMLElement>("[data-ob-sjablonen]")!.click();
        requestAnimationFrame(kijk);
      }),
  );

test("FA37: dubbelklik en Enter openen meteen; de tweede keer zijn de beelden er al", async ({ page }) => {
  const eerste = await meet(page);
  await zesBeelden(page);
  await sjabloonKaart(page, "doos1").dblclick();
  await expect(sjabloonScherm(page)).toHaveCount(0);
  await expect(page.locator("[data-titel]:visible")).toHaveText("Kap en trap (doos 1 en 3) •");
  const tweede = await meet(page);
  test.info().annotations.push({ type: "tijd (ms)", description: JSON.stringify({ eerste, tweede }) });
  // (een nieuw scherm: er is nog niets gekozen)
  await expect(openKnop(page)).toBeDisabled();
  await zesBeelden(page);
  await sjabloonKaart(page, "doos5").focus();
  await page.keyboard.press("Enter");
  await expect(sjabloonScherm(page)).toHaveCount(0);
  await expect(page.locator("[data-titel]:visible")).toHaveText("Ladekast en drie lagen (doos 5) •");
  await expect(rompen(page)).toHaveCount(8);
});

test("FA37: Esc, Annuleren en het kruisje veranderen niets; een toets gaat niet naar de Studio eronder", async ({ page }) => {
  await page.locator("#Li").fill("210");
  await page.locator("#Li").press("Tab");
  const stap = (await ongedaan(page).getAttribute("aria-label"))!;
  for (const weg of ["Esc", "Annuleren", "kruisje"]) {
    await openSjablonen(page);
    await expect(sjabloonScherm(page)).toBeFocused();
    await page.keyboard.press("Control+z");
    await sjabloonKaart(page, "doos6").click();
    await page.keyboard.press("Control+z");
    if (weg === "Esc") await page.keyboard.press("Escape");
    else await sjabloonScherm(page).getByRole("button", { name: weg === "Annuleren" ? "Annuleren" : /^Sluiten/ }).click();
    await expect(sjabloonScherm(page)).toHaveCount(0);
    await expect(sjabloonKnop(page)).toBeFocused();
    await expect(page.locator("#Li")).toHaveValue("210");
    await expect(rompen(page)).toHaveCount(2);
    await expect(ongedaan(page)).toHaveAttribute("aria-label", stap);
  }
});

test("FA37: een klik naast het scherm laat de focus in het scherm; Ctrl+Z en S gaan ook dan niet naar de Studio", async ({ page }) => {
  await page.locator("#Li").fill("210");
  await page.locator("#Li").press("Tab");
  const stap = (await ongedaan(page).getAttribute("aria-label"))!;
  await openSjablonen(page);
  const focusInScherm = () => sjabloonScherm(page).evaluate((el) => el.contains(document.activeElement));
  for (const start of ["scherm", "kaart"]) {
    if (start === "kaart") await sjabloonKaart(page, "doos6").click();
    const vak = (await sjabloonScherm(page).boundingBox())!;
    await page.mouse.click(vak.x - 40, vak.y + vak.height / 2);
    expect(await focusInScherm(), start).toBe(true);
    await page.keyboard.press("Control+z");
    await page.keyboard.press("s");
    await expect(sjabloonScherm(page)).toHaveCount(1);
    await expect(page.locator("#Li")).toHaveValue("210");
    await expect(ongedaan(page)).toHaveAttribute("aria-label", stap);
  }
  await page.keyboard.press("Escape");
  await expect(sjabloonScherm(page)).toHaveCount(0);
});

test("FA37: wie Enter vasthoudt, opent het sjabloon en niet opnieuw het scherm", async ({ page }) => {
  for (const [id, knop] of [["doos6", false], ["doos1", true]] as const) {
    await openSjablonen(page);
    if (knop) {
      await sjabloonKaart(page, id).click();
      await openKnop(page).focus();
    } else await sjabloonKaart(page, id).focus();
    // een tweede `down` zonder `up` is een herhaalde toets (e.repeat)
    for (let i = 0; i < 4; i++) {
      await page.keyboard.down("Enter");
      await expect(sjabloonScherm(page)).toHaveCount(0);
      await expect(sjabloonKnop(page)).toBeFocused();
    }
    await page.keyboard.up("Enter");
  }
  await expect(page.locator("[data-titel]:visible")).toHaveText("Kap en trap (doos 1 en 3) •");
  // een nieuwe druk op Enter werkt gewoon
  await page.keyboard.press("Enter");
  await expect(sjabloonScherm(page)).toHaveCount(1);
});

test("FA37: in het Engels heet het kopje Templates, en het scherm ook", async ({ page }) => {
  await page.locator(".menubalk:visible .menus > .menu > button", { hasText: "Beeld" }).click();
  await page.getByRole("menuitem", { name: /Taal/ }).hover();
  await page.getByRole("menuitem", { name: "English" }).click();
  await expect(page.locator("[data-opbouw-venster] .kop", { hasText: /^Templates$/ })).toBeVisible();
  await expect(sjabloonKnop(page)).toHaveText("Choose a template…");
  await openSjablonen(page);
  expect((await sjabloonScherm(page).innerText()).split(/\n+/).filter(Boolean)).toEqual(["Templates", "Cancel", "Open"]);
  await expect(sjabloonKaart(page, "doos6")).toHaveAttribute("aria-label", "Centre tray with handle (box 6)");
});
