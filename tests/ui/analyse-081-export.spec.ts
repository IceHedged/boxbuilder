// Analyse 0.8.1, stap 2 (gelijkheid met de app): de PDF via de knoppen van de app (Nieuw → kaart → PDF → Exporteren;
// sinds 0.8.4 het scherm Export met zijn standaardkeuzes),
// in de gebouwde app (zoals in de .msi). De PDF komt in docs/0.8.1/analyse/app/<id>.pdf; scripts/analyse-vergelijk.cjs
// vergelijkt hem met de PDF van scripts/analyse-renders.ts. Alleen met ANALYSE081=1.
import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";
import { naarStudio, naarHoofdmenu } from "./helpers/box";

test.skip(!process.env.ANALYSE081, "alleen met ANALYSE081=1");

const GEVALLEN = [
  { id: "o2-std", template: "o2", preset: "" },
  { id: "d7-std", template: "d7", preset: "" },
  { id: "kraagdoos-std", template: "kraagdoos", preset: "" },
  { id: "bakkentoren-std", template: "bakkentoren", preset: "" },
];

for (const g of GEVALLEN) {
  test(`export uit de app: ${g.id}`, async ({ page }) => {
    test.setTimeout(180_000);
    mkdirSync("test-results/docs/0.8.1/analyse/app", { recursive: true });
    await page.goto("/");
    await naarStudio(page);
    await naarHoofdmenu(page);
    await page.locator(`button[data-template="${g.template}"][data-preset="${g.preset}"]`).dblclick();
    await page.getByRole("toolbar", { name: "Werkbalk" }).getByRole("button", { name: "PDF", exact: true }).click();
    const download = page.waitForEvent("download", { timeout: 150_000 });
    await page.locator("[data-export]").getByRole("button", { name: "Exporteren", exact: true }).click();
    await (await download).saveAs(`test-results/docs/0.8.1/analyse/app/${g.id}.pdf`);
  });
}
