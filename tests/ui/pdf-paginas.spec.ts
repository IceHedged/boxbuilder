// Plan 0.5, Y13; plan 0.6, Z10: elke pagina van elke PDF als PNG in docs/0.6.1/pdf/png/.
// Eerst EXPORT=1 npx vitest run tests/h20-export.test.ts (schrijft de SVG's), dan EXPORT=1 npx playwright test pdf-paginas.
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { test } from "@playwright/test";

test.skip(!process.env.EXPORT, "alleen met EXPORT=1");
test.use({ viewport: { width: 1188, height: 840 } });

test("Y13: pagina's als PNG", async ({ page }) => {
  test.setTimeout(600_000);
  const map = "docs/0.6.1/pdf/svg";
  if (!existsSync(map)) return;
  mkdirSync("test-results/docs/0.6.1/pdf/png", { recursive: true });
  for (const naam of readdirSync(map).filter((f) => f.endsWith(".svg"))) {
    const svg = readFileSync(`${map}/${naam}`, "utf8").replace(/width="297mm" height="210mm"/, 'width="1188" height="840"');
    await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await page.screenshot({ path: `test-results/docs/0.6.1/pdf/png/${naam.replace(/\.svg$/, ".png")}` });
  }
});
