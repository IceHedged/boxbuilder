// H25.14 (plan 0.9.10, 11.4, 11.6): de regel Kobo in het exportscherm: standaard uit, onthouden, het voorbeeld, en het bestand:
// een cbz met opeenvolgende pagina's van 758 × 1024, grijs, niet leeg en in Libron.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { unzipSync } from "fflate";
import { inStudio } from "./helpers/box";

const MATEN = JSON.parse(readFileSync("src/gedeeld/lettertype/libron-maten.json", "utf8")) as Record<string, { standaard: number; breedtes: Record<string, number> }>;
/** De breedte van een tekst in Libron vet (1/1000 em per teken). */
const breedteVet = (tekst: string, grootte: number) => [...tekst].reduce((n, c) => n + (MATEN["Libron-Bold"]!.breedtes[c.codePointAt(0)!] ?? MATEN["Libron-Bold"]!.standaard), 0) * 0.001 * grootte;

const regel = (page: Page, id: string) => page.locator(`[data-regel="${id}"]`);
const exportScherm = (page: Page) => page.locator("[data-export]");
const nummer = (page: Page) => page.locator("[data-paginanummer]");

async function opent(page: Page) {
  await page.goto("/");
  await page.locator('button[data-template="o1"][data-preset=""]').dblclick();
  await inStudio(page);
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).click();
  await expect(exportScherm(page)).toBeVisible();
  await expect(nummer(page)).toContainText("/");
}

/** Een png lezen: de maat, of hij grijs is, het aandeel inkt en de zwarte breedte van een rechthoek (rechtop gezien). */
const lees = (page: Page, data: Uint8Array, liggend: boolean, vak: [number, number, number, number]) =>
  page.evaluate(
    async ([b64, lig, [x0, y0, x1, y1]]) => {
      const im = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const maat = [im.width, im.height];
      const c = new OffscreenCanvas(lig ? im.height : im.width, lig ? im.width : im.height).getContext("2d")!;
      if (lig) {
        c.translate(im.height, 0);
        c.rotate(Math.PI / 2);
      }
      c.drawImage(im, 0, 0);
      const { data: d, width: w } = c.getImageData(0, 0, c.canvas.width, c.canvas.height);
      let grijs = true;
      let inkt = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] !== d[i + 1] || d[i] !== d[i + 2]) grijs = false;
        if (d[i]! < 128) inkt++;
      }
      let [l, r] = [Infinity, -Infinity];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (d[(y * w + x) * 4]! < 128) [l, r] = [Math.min(l, x), Math.max(r, x)];
      return { maat, grijs, inkt: inkt / (d.length / 4), breedte: r - l + 1 };
    },
    [Buffer.from(data).toString("base64"), liggend, vak] as const,
  );

test("KO1, 11.4: alleen Kobo aan: Exporteren geeft twee cbz-bestanden, grijs, 758 × 1024, in Libron", async ({ page }) => {
  test.setTimeout(120_000);
  await opent(page);
  // standaard uit, met het aantal pagina's erachter
  await expect(regel(page, "kobo").getByRole("switch")).toHaveAttribute("aria-checked", "false");
  await expect(regel(page, "kobo").locator(".tel")).toHaveText(/^\d\d p\.$/);
  const aantal = Number((await regel(page, "kobo").locator(".tel").textContent())!.split(" ")[0]);
  for (const id of ["handleiding", "grijsbord", "papier"]) await regel(page, id).getByRole("switch").click();
  const knop = exportScherm(page).getByRole("button", { name: "Exporteren", exact: true });
  await expect(knop).toBeDisabled();
  await regel(page, "kobo").getByRole("switch").click();
  await expect(nummer(page)).toContainText(`1 / ${aantal}`);
  await expect(exportScherm(page).getByRole("button", { name: "liggend" })).toHaveAttribute("aria-pressed", "false");
  await exportScherm(page).getByRole("button", { name: "liggend" }).click();
  await expect(nummer(page)).toContainText(/1 \/ (\d+)/);
  // het voorbeeld: staand, en een liggende pagina rechtop
  const beeld = page.locator("[data-voorbeeld] img");
  const verhouding = () => beeld.evaluate((e) => (e as HTMLImageElement).naturalWidth / (e as HTMLImageElement).naturalHeight);
  await expect.poll(verhouding).toBeCloseTo(758 / 1024, 2);
  await page.screenshot({ path: "test-results/kobo-export.png" });
  await page.keyboard.press("ArrowLeft");
  for (let i = 0; i < aantal; i++) await page.keyboard.press("ArrowRight");
  await expect.poll(verhouding).toBeCloseTo(1024 / 758, 2);
  // de voortgang staat in beeld en het scherm blijft bruikbaar
  const downloads: { naam: string; pad: string }[] = [];
  page.on("download", async (d) => downloads.push({ naam: d.suggestedFilename(), pad: await d.path() }));
  await knop.click();
  await expect(exportScherm(page).locator(".statusbalk")).toContainText(/Kobo \d+ van \d+/);
  await page.keyboard.press("ArrowLeft");
  await expect.poll(verhouding).toBeCloseTo(758 / 1024, 2);
  await expect.poll(() => downloads.length, { timeout: 60_000 }).toBe(2);
  expect(downloads.map((d) => d.naam).sort()).toEqual(["Vakkenbak – Kobo liggend.cbz", "Vakkenbak – Kobo staand.cbz"]);
  for (const d of downloads) {
    const liggend = d.naam.includes("liggend");
    const zip = unzipSync(readFileSync(d.pad));
    const namen = Object.keys(zip);
    expect(namen).toEqual(namen.map((_, i) => `${String(i + 1).padStart(3, "0")}.png`));
    if (!liggend) expect(namen.length).toBe(aantal);
    for (const [i, n] of namen.entries()) {
      // "Leg klaar" op de tweede pagina: 42 beeldpunten vet, vanaf x = 20
      const p = await lees(page, zip[n]!, liggend, [10, 16, 400, 68]);
      expect(p.maat, n).toEqual([758, 1024]);
      expect(p.grijs, n).toBe(true);
      expect(p.inkt, n).toBeGreaterThan(0.004);
      expect(p.inkt, n).toBeLessThan(0.5);
      if (i === 1) expect(Math.abs(p.breedte - breedteVet("Leg klaar", 42)), "de letter is Libron").toBeLessThan(5);
    }
  }
});

test("11.4: de keuze wordt onthouden; Afdrukken slaat de Kobo over; de PDF blijft gelijk", async ({ page }) => {
  await opent(page);
  const eerst = await nummer(page).textContent();
  await regel(page, "kobo").getByRole("switch").click();
  await expect(nummer(page)).not.toHaveText(eerst!);
  // de pagina's van de PDF staan vooraan, in dezelfde volgorde
  await expect(nummer(page)).toContainText(eerst!.split(" / ")[1]!.replace(/^\d+/, "").trim());
  await page.reload();
  await page.locator('button[data-template="o1"][data-preset=""]').dblclick();
  await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).click();
  await expect(regel(page, "kobo").getByRole("switch")).toHaveAttribute("aria-checked", "true");
  // alleen Kobo: niets af te drukken
  for (const id of ["handleiding", "grijsbord", "papier"]) await regel(page, id).getByRole("switch").click();
  await exportScherm(page).getByRole("button", { name: "Meer manieren" }).click();
  await expect(page.getByRole("menuitem", { name: /^Afdrukken/ })).toBeDisabled();
});

test("11.4 (0.9.14): mislukt een pagina, dan staat de melding leesbaar in beeld, zonder \"PDF\"", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLImageElement.prototype.decode = () => Promise.reject(new Error("proef"));
  });
  await opent(page);
  for (const id of ["handleiding", "grijsbord", "papier"]) await regel(page, id).getByRole("switch").click();
  await regel(page, "kobo").getByRole("switch").click();
  await exportScherm(page).getByRole("button", { name: "Exporteren", exact: true }).click();
  const melding = exportScherm(page).locator("[data-toast]");
  await expect(melding.getByRole("status")).toHaveText("De bestanden voor de Kobo zijn niet gemaakt: proef");
  const vak = (await melding.boundingBox())!;
  expect(vak.width).toBeGreaterThan(250);
  expect(vak.height).toBeLessThan(80);
  expect(vak.x + vak.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  // de melding maakt het venster niet breder
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
