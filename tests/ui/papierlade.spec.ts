// H26.9 (plan 0.9.10): de papierlade in de app: tegels in het palet, op de kaart en in het papierpaneel (PL5), het papier op
// de doos in de stand van de lade (PL4, PL14), bijwerken zonder focus (PL9), de voorraad (PL10) en alleen lezen (PL8).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { inStudio, naarStudio, zorgVoorVenster } from "./helpers/box";
import { kiesUit } from "./helpers/keuzelijst";
import { LADE, ladeInBrowser, Proeflade } from "./helpers/papierlade";

type Punt3 = [number, number, number];
type Houder = HTMLElement & { blokMidden: (id: string) => Punt3; blokMaat: (id: string) => Punt3; puntOpScherm: (p: Punt3) => { x: number; y: number } | null };

async function begin(page: Page, lade: Proeflade | null, bibliotheek?: string) {
  await page.goto("/");
  if (lade) await lade.bewaar(page);
  if (bibliotheek) await page.evaluate((b) => localStorage.setItem("bound.boxbuilder.papierbibliotheek", b), bibliotheek);
  await page.reload();
  await page.locator('button[data-template="o2"][data-preset=""]').dblclick();
  await inStudio(page);
}
async function kies(page: Page, naam: string) {
  await page.getByTestId("palet").getByRole("button", { name: "Papier toevoegen" }).click();
  await page.getByRole("menuitem", { name: "Uit de bibliotheek…" }).click();
  await page.getByTestId("papierbibliotheek").getByRole("option", { name: new RegExp(`^${naam} `) }).click();
  await expect(page.getByTestId("palet").getByRole("button", { name: naam, exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
}
const vellen = (page: Page) => page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^Vellen/ }).click();
async function soortVan(page: Page, naam: string): Promise<Locator> {
  const ids = await page.locator(".soort").evaluateAll((l) => l.map((e) => [(e as HTMLElement).dataset.soort!, (e.querySelector("input.naam") as HTMLInputElement).value]));
  return page.locator(`.soort[data-soort="${ids.find(([, n]) => n === naam)![0]}"]`);
}
/** De bytes van het beeld dat een element toont (img of achtergrond), als base64. */
const bytes = (el: Locator) =>
  el.evaluate(async (e) => {
    const url = e instanceof HTMLImageElement ? e.src : /url\("(.+)"\)/.exec(getComputedStyle(e).backgroundImage)![1]!;
    let s = "";
    for (const b of new Uint8Array(await (await fetch(url)).arrayBuffer())) s += String.fromCharCode(b);
    return btoa(s);
  });

type Kleur = "rood" | "groen" | "blauw" | "geel" | "anders";
const kleurVan = ([r, g, b]: number[]): Kleur => {
  const max = Math.max(r!, g!, b!);
  const hoog = [r!, g!, b!].map((v) => v > max * 0.7);
  if (hoog[0] && hoog[1] && !hoog[2]) return "geel";
  if (hoog[0] && !hoog[1]) return "rood";
  if (hoog[1] && !hoog[0]) return "groen";
  if (hoog[2] && !hoog[0]) return "blauw";
  return "anders";
};
/** De vier kleuren op een beeld: linksboven, rechtsboven, linksonder, rechtsonder. */
async function kleuren(page: Page, png: Buffer, punten: { x: number; y: number }[]): Promise<Kleur[]> {
  const rgb = await page.evaluate(async ([b64, p]) => {
    const im = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64 as string}`)).blob());
    const c = new OffscreenCanvas(im.width, im.height).getContext("2d")!;
    c.drawImage(im, 0, 0);
    return (p as { x: number; y: number }[]).map((q) => [...c.getImageData(Math.round(q.x), Math.round(q.y), 1, 1).data.slice(0, 3)]);
  }, [png.toString("base64"), punten] as const);
  return rgb.map(kleurVan);
}
/** Vier punten op de bovenkant van het deksel (K3), 15 mm van het midden: linksboven, rechtsboven, linksonder, rechtsonder. */
async function opDeksel(page: Page): Promise<Kleur[]> {
  const w = page.getByTestId("weergave3d");
  const punten = await w.evaluate((el) => {
    const h = el as Houder;
    const [m, maat] = [h.blokMidden("K3"), h.blokMaat("K3")];
    return ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([x, z]) => h.puntOpScherm([m[0] + x * 15, m[1] + maat[1] / 2, m[2] + z * 15])!);
  });
  // puntOpScherm geeft een punt op de pagina
  return kleuren(page, await page.screenshot({ scale: "css" }), punten);
}
async function opDoos(page: Page, naam: string, vlak = "kast.buiten") {
  await zorgVoorVenster(page, "Bekleding");
  await kiesUit(page.getByTestId("toewijzing").locator(`li[data-vlak="${vlak}"] [role=combobox]`).first(), naam);
}

test("PL5: het staal, de kaart en de miniatuur tonen precies de tegel, in een vierkant vak", async ({ page }) => {
  const lade = new Proeflade();
  await begin(page, lade);
  await kies(page, "olifantjes_blauwwit");
  const tegel = lade.tegel("P047").toString("base64");
  const staal = page.getByTestId("palet").getByRole("button", { name: "olifantjes_blauwwit", exact: true }).getByTestId("palet-mini");
  await expect(staal).toHaveCSS("background-size", "100% 100%");
  expect(await bytes(staal)).toBe(tegel);
  // de vier hoeken van het staal: draai 90 met de klok mee: linksboven blauw, rechtsboven rood, linksonder geel, rechtsonder groen
  const png = await staal.screenshot({ scale: "css" });
  const { width: b, height: h } = (await staal.boundingBox())!;
  expect(Math.abs(b - h)).toBeLessThan(0.5);
  expect(await kleuren(page, png, [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]].map(([x, y]) => ({ x: b * x!, y: h * y! })))).toEqual(["blauw", "rood", "geel", "groen"]);
  await vellen(page);
  const mini = (await soortVan(page, "olifantjes_blauwwit")).locator("img.mini");
  expect(await bytes(mini)).toBe(tegel);
  await page.getByTestId("bib-openen").click();
  const kaart = page.getByTestId("papierbibliotheek").locator('.kaart[data-papier="P047"]');
  await expect(kaart.locator("img")).toBeVisible();
  expect(await bytes(kaart.locator("img"))).toBe(tegel);
  const vak = (await kaart.locator("img").boundingBox())!;
  expect(vak.width).toBe(vak.height);
});

test("PL5: een kaart laadt haar tegel pas als zij in beeld komt", async ({ page }) => {
  const lade = new Proeflade();
  const [kop, json] = lade.tekst().split("window.PAPIERLADE = ");
  const d = JSON.parse(json!);
  for (let i = 0; i < 120; i++) {
    const id = `P${200 + i}`;
    d.materialen.push({ id, naam: `veel_${id}`, soort: "papier", groep: "Veel" });
    lade.zet(`${LADE}/tegels/${id}.jpg`, lade.tegel("P021"));
  }
  lade.zet(`${LADE}/papierlade.js`, `${kop}window.PAPIERLADE = ${JSON.stringify(d)}`);
  await begin(page, lade);
  await vellen(page);
  await page.getByTestId("bib-openen").click();
  const bib = page.getByTestId("papierbibliotheek");
  await expect(bib.locator(".kaart")).toHaveCount(129);
  await expect(bib.locator(".kaart img").first()).toBeVisible();
  await page.waitForTimeout(300);
  expect(await bib.locator(".kaart img").count()).toBeLessThan(80);
  await bib.locator(".kaart").last().scrollIntoViewIfNeeded();
  await expect(bib.locator(".kaart").last().locator("img")).toBeVisible();
});

// de proefbeelden: linksboven rood, rechtsboven groen, linksonder blauw, rechtsonder geel (vóór het draaien)
const STAND: Record<number, Kleur[]> = { 0: ["rood", "groen", "blauw", "geel"], 90: ["blauw", "rood", "geel", "groen"], 180: ["geel", "blauw", "groen", "rood"], 270: ["groen", "geel", "rood", "blauw"] };

test("PL4, PL9, PL13: 3D volgt de draai van de lade, zonder focus; vellen en snijplan blijven gelijk", async ({ page }) => {
  const lade = new Proeflade();
  await begin(page, lade);
  await kies(page, "olifantjes_blauwwit");
  await opDoos(page, "olifantjes_blauwwit");
  await expect(page.getByTestId("weergave3d")).toHaveAttribute("data-kleuren", /\bP047\b/);
  await expect.poll(() => opDeksel(page)).toEqual(STAND[90]);
  await vellen(page);
  const paneel = page.locator(".papier").first();
  const voor = await paneel.innerText();
  const staal = page.getByTestId("palet").getByRole("button", { name: "olifantjes_blauwwit", exact: true }).getByTestId("palet-mini");
  for (const [draai, tegel, versie] of [[180, "P014", 3], [270, "P031", 4], [0, "P021", 5]] as const) {
    // zoals de papierlade: eerst de tegel, dan papierlade.js
    lade.zet(`${LADE}/tegels/P047.jpg`, lade.tegel(tegel));
    lade.wijzig("P047", (m) => Object.assign(m, { draai, tegel_versie: versie }));
    await lade.bewaar(page);
    await expect.poll(() => bytes(staal), { timeout: 8000 }).toBe(lade.tegel(tegel).toString("base64"));
    expect(await paneel.innerText()).toBe(voor);
    await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: /^3D/ }).click();
    await expect.poll(() => opDeksel(page), { timeout: 8000 }).toEqual(STAND[draai]);
    await vellen(page);
  }
  // PL8: Bound heeft de lade niet veranderd
  expect(await ladeInBrowser(page)).toBe(lade.json());
});

test("PL14: de draai van een vlak komt boven op de stand van de lade; een ander vlak blijft", async ({ page }) => {
  const lade = new Proeflade();
  lade.wijzig("P047", (m) => Object.assign(m, { draai: 180 }));
  await begin(page, lade);
  await kies(page, "olifantjes_blauwwit");
  await opDoos(page, "olifantjes_blauwwit");
  await opDoos(page, "olifantjes_blauwwit", "kast.binnen");
  await expect.poll(() => opDeksel(page)).toEqual(STAND[180]);
  const rij = (v: string) => page.getByTestId("toewijzing").locator(`li[data-vlak="${v}"]`);
  await rij("kast.buiten").getByRole("button", { name: "Draai rechts" }).click();
  await expect(rij("kast.buiten").locator(".hoek")).toHaveText("90°");
  await expect(rij("kast.binnen").locator(".hoek")).toHaveText("0°");
  await expect.poll(() => opDeksel(page)).toEqual(STAND[270]);
});

test("PL6, PL8, PL10: het papierpaneel: voorraad, op, onbekende velmaat, alleen lezen", async ({ page }) => {
  const lade = new Proeflade();
  await begin(page, lade);
  for (const n of ["groen_marmer", "linnen_donkerblauw", "rood_op"]) await kies(page, n);
  await vellen(page);
  const groen = await soortVan(page, "groen_marmer");
  await expect(groen.getByTestId("voorraad")).toContainText("In de lade: 1 × 290 × 410, 1 × 260 × 120, 1 × 120 × 140");
  await expect(groen.locator("input.naam")).not.toBeEditable();
  await expect(groen.getByTestId("bewerk-in-bib")).toHaveCount(0);
  await expect(groen.getByTestId("toon-lade")).toHaveText("Papierlade openen");
  await expect(groen.locator(".aantal")).toHaveCount(1);
  await groen.getByTestId("reken-voorraad").click();
  await expect(groen.locator(".aantal")).toHaveCount(3);
  // een stuk afboeken in de lade: de regel verandert, de vellen van het ontwerp niet
  lade.wijzig("P021", (m) => (m.voorraad = [{ breedte: 260, hoogte: 120, aantal: 1 }, { breedte: 290, hoogte: 200, aantal: 1 }]));
  await lade.bewaar(page);
  await expect(groen.getByTestId("voorraad")).toContainText("In de lade: 1 × 260 × 120, 1 × 290 × 200", { timeout: 8000 });
  await expect(groen.locator(".aantal")).toHaveCount(3);
  await groen.getByTestId("reken-voorraad").click();
  await expect(groen.locator(".aantal")).toHaveCount(2);
  await groen.getByTestId("reken-heel").click();
  await expect(groen.locator(".aantal")).toHaveCount(1);
  const linnen = await soortVan(page, "linnen_donkerblauw");
  await expect(linnen.locator(".aantal")).toHaveCount(0);
  await expect(linnen.getByTestId("voorraad")).toHaveText("In de lade: niet geteld");
  const op = await soortVan(page, "rood_op");
  await expect(op.getByTestId("voorraad")).toHaveText("Dit papier is op: er ligt niets meer in de lade.");
  // de kaart: geen bewerken, verwijderen of categorie
  await page.getByTestId("bib-openen").click();
  const bib = page.getByTestId("papierbibliotheek");
  const kaart = bib.locator('.kaart[data-papier="pbmxalfyt5"]');
  await expect(kaart).toContainText("Velmaat onbekend");
  await kaart.hover();
  await expect(kaart.getByTestId("kaart-tonen")).toBeVisible();
  await expect(kaart.getByTestId("kaart-verwijderen")).toHaveCount(0);
  await kaart.click({ button: "right" });
  await expect(page.getByTestId("kaart-menu").getByRole("menuitem")).toHaveText(["Papierlade openen", "Ware grootte"]);
  await page.keyboard.press("Escape");
  await kaart.click();
  await page.keyboard.press("Delete");
  await expect(bib.getByTestId("bib-bevestig")).toHaveCount(0);
});

test("PL14, PW: Ware grootte in de stand van de lade", async ({ page }) => {
  await begin(page, new Proeflade());
  await vellen(page);
  await page.getByTestId("bib-openen").click();
  const kaart = page.getByTestId("papierbibliotheek").locator('.kaart[data-papier="P047"]');
  await kaart.hover();
  await kaart.getByTestId("kaart-ware").click();
  const beeld = page.getByTestId("ware-beeld");
  await expect(beeld).toHaveAttribute("data-bron", "origineel");
  // de scan is 600 × 400 px (300 × 200 mm); een kwartslag gedraaid 400 × 600
  await expect(page.getByTestId("ware-balk")).toContainText("200 × 300 mm");
  await expect(page.getByTestId("ware-px")).toHaveText("Scan 400 × 600 px");
  const v = (await beeld.boundingBox())!;
  expect(v.width / v.height).toBeCloseTo(2 / 3, 2);
  const png = await page.screenshot({ scale: "css" });
  expect(await kleuren(page, png, [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]].map(([x, y]) => ({ x: v.x + v.width * x!, y: v.y + v.height * y! })))).toEqual(STAND[90]);
});

test("PL11, PL12: een fout bestand geeft een melding, een ontbrekende lade niet; de oude bibliotheek werkt", async ({ page }) => {
  const lade = new Proeflade();
  lade.zet(`${LADE}/papierlade.js`, "window.PAPIERLADE = {kapot");
  await begin(page, lade);
  await vellen(page);
  await page.getByTestId("bib-openen").click();
  const bib = page.getByTestId("papierbibliotheek");
  await expect(bib.getByTestId("lade-fout")).toContainText("Bound kan de papierlade niet lezen");
  await expect(bib.locator(".kaart")).toHaveCount(0);
  // de lade is hersteld: de melding gaat weg en de papieren zijn er
  lade.zet(`${LADE}/papierlade.js`, new Proeflade().tekst());
  await lade.bewaar(page);
  await expect(bib.locator(".kaart")).toHaveCount(9, { timeout: 8000 });
  await expect(bib.getByTestId("lade-fout")).toHaveCount(0);
  // de map is weg: geen papier uit de lade, geen melding
  await page.evaluate(() => localStorage.removeItem("bound.papierlade"));
  await expect(bib.locator(".kaart")).toHaveCount(0, { timeout: 10000 });
  await expect(bib.getByTestId("lade-fout")).toHaveCount(0);
});

test("PL16, PL8: één keer koppelen; onthouden na herstart; Papierlade openen gaat naar die map; alleen lezen", async ({ page }) => {
  // een nagebootste pc: de lade staat op D:, niet in Documenten
  const MAP = "D:/Mijn spullen/Papierlade";
  const bestanden = Object.fromEntries([...new Proeflade().bestanden].map(([k, v]) => [k.replace(LADE, MAP), v.data.toString("base64")]));
  await page.addInitScript(
    ([map, b]) => {
      const w = window as unknown as Record<string, unknown>;
      const log: { cmd: string; args: Record<string, unknown> }[] = [];
      w.__log = log;
      w.__kies = `${map}/papierlade.js`.replaceAll("/", "\\");
      const zoek = (a: Record<string, unknown>) => {
        const d = (b as Record<string, string>)[String(a.pad)];
        if (!d || !b[`${a.map}/papierlade.js`]) throw new Error("niet uit de papierlade");
        return Uint8Array.from(atob(d), (c) => c.charCodeAt(0));
      };
      let id = 0;
      w.__TAURI_INTERNALS__ = {
        metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
        transformCallback: () => ++id,
        convertFileSrc: (s: string) => s,
        invoke: async (cmd: string, args: Record<string, unknown>) => {
          log.push({ cmd, args });
          if (cmd === "plugin:path|resolve_directory") return "C:/Users/test/Documents";
          if (cmd === "plugin:path|join") return ((args.paths as string[]) ?? []).join("/");
          if (cmd === "plugin:dialog|open") return w.__kies;
          if (cmd === "plugin:fs|exists") return false;
          if (cmd === "lade_bestaat") return !!b[`${args.map}/papierlade.js`];
          if (cmd === "lade_staat") return [1, zoek(args).length];
          if (cmd === "lade_lees") return zoek(args).buffer;
          return null;
        },
      };
    },
    [MAP, bestanden] as const,
  );
  const log = () => page.evaluate(() => (window as unknown as { __log: { cmd: string; args: Record<string, unknown> }[] }).__log);
  await page.goto("/");
  const papier = async () => {
    await page.locator(".menubalk:visible").getByRole("tab", { name: "Hoofdmenu" }).click();
    await page.getByRole("tab", { name: "Papier", exact: true }).click();
  };
  await papier();
  const tab = page.getByTestId("papiertab");
  // zonder koppeling: de standaardmap; die is er hier niet, dus geen papier en geen melding
  await expect(tab.locator(".kaart")).toHaveCount(0);
  await expect(tab.getByTestId("lade-weg")).toHaveCount(0);
  // een ander bestand: een melding, en er wordt niets onthouden
  await page.evaluate(() => ((window as unknown as Record<string, unknown>).__kies = "D:\\elders\\iets.js"));
  await tab.getByTestId("lade-koppelen").click();
  await expect(tab.getByTestId("bib-melding")).toContainText("geen papierlade die Bound kan lezen");
  expect(await page.evaluate(() => localStorage.getItem("bound.papierlade.pad"))).toBeNull();
  // het goede bestand
  await page.evaluate((m) => ((window as unknown as Record<string, unknown>).__kies = `${m}/papierlade.js`.replaceAll("/", "\\")), MAP);
  await tab.getByTestId("lade-koppelen").click();
  await expect(tab.locator(".kaart")).toHaveCount(9);
  await expect(tab.getByTestId("bib-melding")).toHaveCount(0);
  await expect(tab.locator('.kaart[data-papier="P047"] img')).toBeVisible();
  // na een herstart is de koppeling er nog
  await page.reload();
  await papier();
  await expect(tab.locator(".kaart")).toHaveCount(9);
  await tab.locator(".kaart").first().hover();
  await tab.locator(".kaart").first().getByTestId("kaart-tonen").click();
  const l = await log();
  expect(l.filter((x) => x.cmd === "lade_open")).toEqual([{ cmd: "lade_open", args: { map: MAP } }]);
  expect(l.some((x) => x.cmd === "toon_in_verkenner")).toBe(false);
  // PL8: niets geschreven buiten de map van Bound
  for (const x of l.filter((y) => /write|mkdir|rename|prullenbak/.test(y.cmd))) expect(JSON.stringify(x.args)).not.toContain("Mijn spullen");
  // de map is later weg: een melding met het pad
  await page.evaluate(() => localStorage.setItem("bound.papierlade.pad", "E:/weg/Papierlade"));
  await page.reload();
  await papier();
  await expect(tab.getByTestId("lade-weg")).toContainText("E:/weg/Papierlade");
});
