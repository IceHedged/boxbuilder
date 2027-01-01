// 27.35 BD2, BD8, MO6, AK7, AT7, KA4, FA22–FA25, FA32 (0.9.12, fase F, de nakijkronde vóór STOP 3): wat de gebruiker in de app ziet, op 1280 × 720 en
// 1920 × 1080: de vier klachten (het schot over de lange zijde, de kant van het handvat, de stopnok, een klein proefstuk) en
// de punten van de nakijkronde. Met FOTO_MAP=<map>: de beelden beeld-stop3-doos1-dicht, -doos1-open en -doos6.
import { expect, test, type Page } from "@playwright/test";
import { nieuwOntwerp, openDicht, zorgVoorVenster } from "../../helpers/box";
import { kiesUit } from "../../helpers/keuzelijst";

const bediening = (page: Page) => page.locator("[data-opbouw-venster] [data-ob-bediening]");
const snel = (page: Page, id: string) => bediening(page).locator(`[data-ob-snel="${id}"]`);
const regel = (page: Page, naam: string) => bediening(page).locator(`[data-ob-romp="${naam}"] [data-ob-kies]`);
const kapPaneel = (page: Page) => bediening(page).locator("[data-ob-kap]");
const fout = (page: Page, id: string) => bediening(page).locator(`[data-ob-fout="${id}"]`);
const vakken = (page: Page) => page.getByTestId("vakkenpaneel");
async function typ(page: Page, id: string, waarde: string) {
  await page.locator(`#${id}`).fill(waarde);
  await page.locator(`#${id}`).press("Tab");
}
/** Zoals een gebruiker: het veld leeg, dan cijfer voor cijfer. */
async function cijfers(page: Page, id: string, waarde: string) {
  const veld = page.locator(`#${id}`);
  await veld.click();
  await veld.press("Control+a");
  await veld.pressSequentially(waarde, { delay: 40 });
  await veld.press("Tab");
}
/** Het aantal vakken typen; de kaarten komen na 150 ms (H12.3). */
async function aantalVakken(page: Page, n: string) {
  await page.locator("#aantal-vakken").fill(n);
  await page.waitForTimeout(300);
}
const voorbeeld = (page: Page, naam: RegExp) => kiesUit(bediening(page).getByTestId("ob-voorbeeld"), naam);
const foto = async (page: Page, naam: string) => {
  if (!process.env.FOTO_MAP) return;
  await page.mouse.move(700, 60);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${process.env.FOTO_MAP}/${naam}.png` });
};

test.use({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2, actionTimeout: 15_000 });
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".menubalk:visible").getByRole("tab", { name: "Studio" }).click();
  await nieuwOntwerp(page, "modulair", "leeg");
  await page.locator('[data-basis="zwenk"]').click();
  await zorgVoorVenster(page, "Opbouw");
});

for (const [breed, hoog] of [[1280, 720], [1920, 1080]] as const)
  test(`de vier klachten op ${breed} × ${hoog}`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: breed, height: hoog });
    // (a) doos 6 met een lege middenbak, 2 vakken: ook het schot over de lange zijde
    await voorbeeld(page, /doos 6/);
    await expect(page.locator("[data-titel]:visible")).toHaveText(/^Middenbak met handvat \(doos 6\)/);
    // punt 51: de naam past in de titelbalk
    expect(await page.locator("[data-titel]:visible").evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); return el.parentElement!.getBoundingClientRect().left <= r.getBoundingClientRect().left + 0.5; })).toBe(true);
    if (hoog === 1080) await foto(page, "beeld-stop3-doos6");
    await regel(page, "r1").click();
    await bediening(page).locator("[data-ob-handvat]").click();
    await expect(bediening(page).locator("[data-ob-handvat]")).toHaveAttribute("aria-checked", "false");
    await aantalVakken(page, "1");
    const een = vakken(page).locator("[data-variant]").filter({ hasText: /1/ }).last();
    await een.click();
    await expect(vakken(page).locator("text[data-vak]")).toHaveCount(1);
    await aantalVakken(page, "2");
    await expect.poll(() => vakken(page).locator("[data-variant]").count()).toBeGreaterThan(2);
    const maten = async () => {
      const t = await vakken(page).locator("text[data-vak]").allTextContents();
      return t.map((x) => x.match(/[\d,]+/g)!.map((n) => Number(n.replace(",", "."))));
    };
    const lang: boolean[] = [];
    const namen = await vakken(page).locator("[data-variant]").evaluateAll((els) => els.map((e) => e.getAttribute("data-variant")!).filter((n) => n !== "huidig" && !n.includes("verdeeld")));
    for (const naam of namen) {
      await vakken(page).locator(`[data-variant="${naam}"]`).click();
      const m = await maten();
      expect(m.length).toBe(2);
      // (de bak is langer over de breedte van de doos: een vak dat die hele lengte houdt, ligt naast een schot over de lange zijde)
      lang.push(Math.max(...m[0]!) > 100);
      await aantalVakken(page, "2");
    }
    expect(lang).toContain(true);
    // (b) het handvat op de lange en op de korte zijde, ook na andere vakken
    const kant = (k: string) => bediening(page).locator(`[data-ob-handvat-kant="${k}"]`);
    for (const k of ["lang", "kort", "lang"]) {
      if ((await kant(k).getAttribute("aria-disabled")) === "true") {
        await expect(kant(k)).toHaveAttribute("data-tip", /./);
        continue;
      }
      await kant(k).click();
      const ja = bediening(page).locator("[data-ob-handvat-ja]");
      if (await ja.count()) await ja.click();
      await expect(kant(k)).toHaveAttribute("aria-pressed", "true");
    }
    // punt 50: met het handvat geen kaart die meteen een te smal vak geeft
    for (const n of ["2", "3"]) {
      await aantalVakken(page, n);
      const kaarten = await vakken(page).locator("[data-variant]").evaluateAll((els) => els.map((e) => e.getAttribute("data-variant")!).filter((x) => x !== "huidig"));
      for (const naam of kaarten) {
        const kaart = vakken(page).locator(`[data-variant="${naam}"]`);
        if (!(await kaart.count())) continue;
        await kaart.click();
        for (const m of await maten()) expect(Math.min(...m)).toBeGreaterThanOrEqual(19.9);
        await aantalVakken(page, n);
      }
    }
    await expect(bediening(page).locator("[data-ob-handvat]")).toHaveAttribute("aria-checked", "true");
    // (c) de stopnok uit
    await voorbeeld(page, /proefstuk/);
    await regel(page, "r1").click();
    const nok = bediening(page).locator("[data-ob-nok]");
    await expect(nok).toHaveAttribute("aria-checked", "true");
    await nok.click();
    await expect(nok).toHaveAttribute("aria-checked", "false");
    // (d) het proefstuk klein, cijfer voor cijfer: tijdens het typen blijft de trap gekozen; de kleinste maat staat in het venster
    await cijfers(page, "zwenk-hb", "24");
    await cijfers(page, "ob-arm-breedte", "10");
    await expect(bediening(page).locator('[data-ob-eigenschappen="r1"]')).toBeVisible();
    await cijfers(page, "Wi", "60");
    await cijfers(page, "Li", "80");
    await expect(page.locator("#Li")).toHaveValue("80");
    await expect(bediening(page).locator('[data-ob-eigenschappen="r1"]')).toBeVisible();
    const niet = bediening(page).locator("[data-ob-trap-niet]");
    if (await niet.count()) {
      const min = (await niet.innerText()).match(/ten minste ([\d,]+) mm lang/)![1]!;
      await cijfers(page, "Li", min);
    }
    await expect(niet).toHaveCount(0);
  });

test("FA32, BD8: een bak onder een kap is grijs met haar reden, en de kap met een bak ook; + Laag erbij en + Middenbak vooraf", async ({ page }) => {
  test.setTimeout(120_000);
  const grijs = async (id: string, tip: RegExp) => {
    await expect(snel(page, id)).toHaveAttribute("aria-disabled", "true");
    await expect(snel(page, id)).toHaveAttribute("data-tip", tip);
  };
  await typ(page, "Li", "200");
  await grijs("middenbak", /ten minste [\d,]+ mm lang/);
  await voorbeeld(page, /doos 2/);
  await grijs("laagErbij", /zoals een klep\. Haal dat eerst weg/);
  await voorbeeld(page, /doos 1 en 3/);
  await grijs("middenbak", /Zet de bak in de doos, kies een trap, of haal de kap weg/);
  await bediening(page).locator('[data-ob-romp="r1"] [data-ob-weg]').click();
  await bediening(page).locator("[data-ob-weg-ja]").click();
  await bediening(page).locator("[data-ob-nieuw]").click();
  for (const k of ["vast", "los"]) await expect(bediening(page).locator(`[data-ob-koppeling-keuze="${k}"]`)).toHaveAttribute("data-tip", /Zet de bak in de doos, kies een trap, of haal de kap weg/);
  await expect(bediening(page).locator("[data-ob-voeg-toe]")).toBeDisabled();
  await bediening(page).locator("[data-ob-nieuw-nee]").click();
  // andersom: de kap eraf, een vaste bak erop
  await snel(page, "kap").click();
  await bediening(page).locator("[data-ob-weg-ja]").click();
  await snel(page, "middenbak").click();
  await grijs("kap", /Op de doos staat een bak/);
});

test("punt 22, 23, 45, 46, 48: de kap: een klik in 3D kiest haar; zij is geen module; de reden als zij niet gebouwd wordt; een hoek buiten de grens", async ({ page }) => {
  test.setTimeout(150_000);
  await voorbeeld(page, /doos 1 en 3/);
  const bewaar = page.locator("[data-module-bewaar]");
  await regel(page, "r2").click();
  await expect(bewaar).not.toHaveAttribute("aria-disabled", "true");
  await regel(page, "r4").click();
  await expect(kapPaneel(page)).toBeVisible();
  await expect(bewaar).toHaveAttribute("aria-disabled", "true");
  await expect(bewaar).toHaveAttribute("data-tip", /Een kap is geen module/);
  await bediening(page).locator('[data-ob-romp="r2"] [data-ob-kies]').click();
  await expect(kapPaneel(page)).toHaveCount(0);
  await expect(bewaar).not.toHaveAttribute("aria-disabled", "true");
  // BD2: een klik op het dak van de kap in 3D (het midden van de doos), en nog een keer: de kap blijft gekozen
  await page.locator('[data-gereedschap="kiezen"]').click();
  const punt = await page.getByTestId("weergave3d").evaluate((h) => (h as HTMLElement & { sleepinfo(id: string): { x: number; y: number } }).sleepinfo("pen1"));
  for (let i = 0; i < 2; i++) {
    await page.mouse.click(punt.x + 25, punt.y + 8);
    await expect(kapPaneel(page)).toBeVisible();
    await expect(regel(page, "r4")).toHaveAttribute("aria-pressed", "true");
  }
  // AK7, FA9: de grens staat onder het veld, ook na Tab
  await typ(page, "ob-kap-hoek", "60");
  await expect(fout(page, "hoek")).toContainText("90° tot en met 165°");
  await typ(page, "ob-been", "3");
  await expect(fout(page, "been")).toContainText("8 tot en met 25 mm");
  // ET5, AT7: de doos te kort voor de trap: het paneel Kap zegt waarom er geen kap is
  await typ(page, "Li", "220");
  await expect(kapPaneel(page).locator("[data-ob-kap-niet]")).toContainText("De kap wordt nu niet gebouwd, want de trap eronder past niet.");
  await expect(page.locator("#ob-kap-hoogte")).toHaveCount(0);
  await typ(page, "Li", "260");
  await expect(kapPaneel(page).locator("[data-ob-kap-niet]")).toHaveCount(0);
  await expect(page.locator("#ob-kap-hoogte")).toHaveValue("93");
  // (AK7: de velden van de strips, met dezelfde regel)
  await regel(page, "r1").click();
  for (const [id, w, tekst] of [["arm-breedte", "5", "10 tot en met 25"], ["arm-splitpen", "9", "2 tot en met 8"], ["arm-openHoek", "45", "90 tot en met 120"]] as const) {
    await typ(page, `ob-${id}`, w);
    await expect(fout(page, id)).toContainText(tekst);
  }
});

test("KA4: de instellingen van het kantelen staan ingeklapt, en tellen mee", async ({ page }) => {
  test.setTimeout(90_000);
  await expect(bediening(page).locator("[data-ob-kantel]")).toHaveCount(0);
  await voorbeeld(page, /doos 5/);
  const blok = bediening(page).locator("[data-ob-kantel]");
  await expect(page.locator("#ob-kantel-marge")).toBeHidden();
  await blok.locator("summary").click();
  await expect(page.locator("#ob-kantel-marge")).toHaveValue("10");
  await expect(page.locator("#ob-kantel-karton")).toHaveValue("1250");
  await expect(page.locator("#ob-kantel-lading")).toHaveValue("0,5");
  await typ(page, "ob-kantel-karton", "20");
  await expect(blok.locator('[data-ob-fout="kantel-karton"]')).toContainText("300 tot en met");
  await typ(page, "ob-kantel-marge", "20");
  await zorgVoorVenster(page, "Meldingen");
  await expect(page.getByRole("dialog", { name: "Meldingen", exact: true })).toContainText("de marge is 20 mm");
});

test("de beelden van doos 1 op 1920 × 1080", async ({ page }) => {
  test.setTimeout(120_000);
  test.skip(!process.env.FOTO_MAP, "alleen voor de beelden");
  await page.setViewportSize({ width: 1920, height: 1080 });
  await voorbeeld(page, /doos 1 en 3/);
  await bediening(page).locator('[data-ob-romp="r4"] [data-ob-kies]').click();
  await foto(page, "beeld-stop3-doos1-dicht");
  await openDicht(page);
  await page.locator("[data-open-dicht]").getByRole("slider", { name: "Alles", exact: true }).fill("1");
  await foto(page, "beeld-stop3-doos1-open");
});
