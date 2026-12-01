// Plan 0.7.2, deel I (MM1–MM8, MMT-1 t/m MMT-5): millimeters weergeven, linialen langs het canvas. Rooktest in de gebouwde app.
import { expect, test, type Page } from "@playwright/test";
import { metingen, openInStudio, plaats } from "./helpers/studio";

test.use({ storageState: { cookies: [], origins: [{ origin: "http://localhost:4173", localStorage: [{ name: "bound.module", value: "stab" }] }] } });

// plan UI-vernieuwing: de schakelaar is een knop met een icoon (aria-pressed)
const mmSchakelaar = (page: Page) => page.getByRole("button", { name: /^Millimeters weergeven/ });
const aan = (page: Page) => expect(mmSchakelaar(page)).toHaveAttribute("aria-pressed", "true");
const uit = (page: Page) => expect(mmSchakelaar(page)).toHaveAttribute("aria-pressed", "false");
const streep = (naam: string, mm: number) => `[data-streep="${naam}-${mm}"]`;

/** Ctrl + wiel op het midden van het canvas. */
async function zoom(page: Page, delta: number, n = 1) {
  const b = (await page.locator("svg.doek").boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.keyboard.down("Control");
  for (let i = 0; i < n; i++) await page.mouse.wheel(0, delta);
  await page.keyboard.up("Control");
}

test("MM1: schakelaar en toets U; standaard uit; de laatste stand wordt onthouden", async ({ page }) => {
  await openInStudio(page);
  await uit(page);
  await expect(page.locator("[data-linialen]")).toHaveCount(0);
  await page.keyboard.press("u");
  await aan(page);
  await expect(page.locator("[data-linialen]")).toHaveCount(1);
  // MM2: twee linialen, langs de rug en in de diepte
  await expect(page.locator("[data-liniaal='rug']")).toHaveCount(1);
  await expect(page.locator("[data-liniaal='diepte']")).toHaveCount(1);
  // onthouden: de pagina opnieuw laden en de Studio weer openen
  const sleutel = await page.evaluate(() => localStorage.getItem("bound.stab.mm"));
  expect(sleutel).toBe("1");
  // opnieuw beginnen (de pagina laadt opnieuw): de schakelaar staat nog aan
  await openInStudio(page);
  await aan(page);
  await expect(page.locator("[data-linialen]")).toHaveCount(1);
  await page.keyboard.press("u");
  expect(await page.evaluate(() => localStorage.getItem("bound.stab.mm"))).toBe("0");
});

test("MMT-1: Ware grootte, streepje 100 staat 100 mm (volgens de kalibratie) van 0", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("bound.stab.pxPerMm", "3");
    localStorage.setItem("bound.stab.mm", "1");
  });
  await openInStudio(page);
  await page.keyboard.press("Control+1");
  const nul = (await plaats(page, streep("rug", 0)))!;
  const honderd = (await plaats(page, streep("rug", 100)))!;
  expect(Math.abs(honderd.x - nul.x - 300)).toBeLessThanOrEqual(0.5);
  // MM3: in de diepte staat 0 op de rugrand en 10 mm erboven (omhoog)
  const d0 = (await plaats(page, streep("diepte", 0)))!;
  const d10 = (await plaats(page, streep("diepte", 10)))!;
  expect(Math.abs(d0.y - d10.y - 30)).toBeLessThanOrEqual(0.5);
});

test("MMT-2: na zoom en slepen valt streepje 50 op rasterlijn 50 (± 0,5 px), in de rug en in de diepte", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bound.stab.mm", "1"));
  await openInStudio(page);
  await zoom(page, -100, 3); // inzoomen
  // slepen met de middelste knop
  const b = (await page.locator("svg.doek").boundingBox())!;
  await page.mouse.move(b.x + 300, b.y + 300);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(b.x + 250, b.y + 280, { steps: 5 });
  await page.mouse.up({ button: "middle" });
  const vergelijk = await page.evaluate(() => {
    const uit: { as: string; mm: number; streep: number; raster: number }[] = [];
    for (const as of ["x", "y"]) {
      const naam = as === "x" ? "rug" : "diepte";
      for (const el of document.querySelectorAll(`[data-streep^="${naam}-"][data-soort="lang"]`)) {
        const mm = Number(el.getAttribute("data-streep")!.split("-")[1]);
        const lijn = document.querySelector(`[data-raster-${as}="${mm}"]`);
        if (!lijn) continue;
        const a = el.getBoundingClientRect();
        const r = lijn.getBoundingClientRect();
        uit.push({ as, mm, streep: as === "x" ? a.x : a.y, raster: as === "x" ? r.x : r.y });
      }
    }
    return uit;
  });
  expect(vergelijk.filter((v) => v.as === "x").length).toBeGreaterThan(2);
  expect(vergelijk.filter((v) => v.as === "y").length).toBeGreaterThan(0);
  for (const v of vergelijk) expect(Math.abs(v.streep - v.raster), `${v.as} ${v.mm}`).toBeLessThanOrEqual(0.5);
});

test("MMT-3: bij een kleine zoom verdwijnen de 1 mm- en 5 mm-streepjes; de 10 mm-getallen blijven", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bound.stab.mm", "1"));
  await openInStudio(page);
  // Passend: ± 4 px/mm; alle drie de soorten streepjes
  expect(await page.locator("[data-liniaal='rug'] [data-soort='kort']").count()).toBeGreaterThan(50);
  expect(await page.locator("[data-liniaal='rug'] [data-soort='middel']").count()).toBeGreaterThan(10);
  await zoom(page, 100, 20); // uitzoomen tot het kleinste niveau (0,3 px/mm)
  await expect(page.locator("[data-liniaal='rug'] [data-soort='kort']")).toHaveCount(0);
  await expect(page.locator("[data-liniaal='rug'] [data-soort='middel']")).toHaveCount(0);
  expect(await page.locator("[data-liniaal='rug'] [data-getal]").count()).toBe(22);
  expect(await page.locator("[data-getal='rug-100']").textContent()).toBe("100");
});

test("MMT-4: Rechtop: de liniaal langs de rug staat verticaal, 0 bij de kop (boven)", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bound.stab.mm", "1"));
  await openInStudio(page);
  await page.keyboard.press("r");
  await page.waitForTimeout(200);
  const nul = (await plaats(page, streep("rug", 0)))!;
  const honderd = (await plaats(page, streep("rug", 100)))!;
  expect(honderd.y).toBeGreaterThan(nul.y + 50); // 0 boven, 100 lager
  expect(Math.abs(honderd.x - nul.x)).toBeLessThanOrEqual(0.5); // dezelfde verticale liniaal
  expect(nul.x).toBeLessThan(20); // aan de linkerrand van het canvas
  const doek = (await plaats(page, "svg.doek"))!;
  const dNul = (await plaats(page, streep("diepte", 0)))!;
  expect(dNul.y - doek.y).toBeLessThan(20); // de diepteliniaal ligt nu boven, horizontaal
});

test("MM5: Achterkant spiegelt de liniaal mee: 0 blijft de kop, de streepjes volgen het ontwerp", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bound.stab.mm", "1"));
  await openInStudio(page);
  await page.keyboard.press("b");
  await page.waitForTimeout(200);
  const nul = (await plaats(page, streep("rug", 0)))!;
  const honderd = (await plaats(page, streep("rug", 100)))!;
  expect(nul.x).toBeGreaterThan(honderd.x + 100); // gespiegeld: de kop staat rechts
});

test("MMT-5: aan en uit verandert de plaats van een gat en het canvas niet", async ({ page }) => {
  await openInStudio(page);
  const basis = await metingen(page);
  await page.keyboard.press("u");
  await expect(page.locator("[data-linialen]")).toHaveCount(1);
  expect(await metingen(page)).toEqual(basis);
  await page.keyboard.press("u");
  await expect(page.locator("[data-linialen]")).toHaveCount(0);
  expect(await metingen(page)).toEqual(basis);
  // ook met de schakelaar in de werkbalk
  await mmSchakelaar(page).click();
  await aan(page);
  expect(await metingen(page)).toEqual(basis);
});

test("MM6: een markering op elke liniaal toont de cursor; een selectie kleurt een vlak", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bound.stab.mm", "1"));
  await openInStudio(page);
  const b = (await page.locator("svg.doek").boundingBox())!;
  await page.mouse.move(b.x + 400, b.y + 300);
  const cx = (await plaats(page, "[data-cursor='rug']"))!;
  const cy = (await plaats(page, "[data-cursor='diepte']"))!;
  expect(Math.abs(cx.x - (b.x + 400))).toBeLessThanOrEqual(1);
  expect(Math.abs(cy.y - (b.y + 300))).toBeLessThanOrEqual(1);
  await expect(page.locator("[data-band]")).toHaveCount(0);
  await page.keyboard.press("Control+a");
  await expect(page.locator("[data-band='rug']")).toHaveCount(1);
  await expect(page.locator("[data-band='diepte']")).toHaveCount(1);
  const band = (await plaats(page, "[data-band='rug']"))!;
  expect(band.b).toBeGreaterThan(50);
});

test("MM7 en VF1: de linialen verschuiven het canvas niet, ook niet met een melding", async ({ page }) => {
  await openInStudio(page);
  const basis = await metingen(page);
  await page.keyboard.press("u");
  await page.keyboard.press("Control+r"); // melding
  await page.keyboard.press("n");
  await page.keyboard.press("s");
  await page.keyboard.press("Escape");
  expect(await metingen(page)).toEqual(basis);
});
