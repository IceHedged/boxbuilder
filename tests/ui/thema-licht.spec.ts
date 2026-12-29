// Plan 0.9.8, TT6 (TH9): het lichte thema verandert niet. Elk scherm van de lijst is in licht gelijk aan het beeld
// van vóór 0.9.8 (de referenties zijn gemaakt op de code van main, 288c767d), behalve de menubalk (het logo),
// de vlakken van IN2 (een vel is nu `--vel`) en het hoofdmenu van Bound (nieuw). Het logo in het werkvlak (LG3)
// staat voor deze vergelijking uit.
// De referenties zijn beelden van Chrome op Linux (de cloudsessie); op Windows (de CI) is de tekst anders gerasterd.
// Daarom draait deze test alleen met THEMA_LICHT=1 op Linux:  THEMA_LICHT=1 npx playwright test thema-licht --project=ui
import { expect, test } from "@playwright/test";
import { SCHERMEN, bereidVoor } from "./helpers/schermen";

test.skip(!process.env.THEMA_LICHT || process.platform !== "linux", "alleen met THEMA_LICHT=1 op Linux");
test.use({ viewport: { width: 1280, height: 800 } });

/** TH9: de linkerhoek van de menubalk (logo in plaats van pijl) mag veranderen */
const ALTIJD = [".menubalk .terug"];

for (const s of SCHERMEN) {
  if (s.module === "start" || s.geenReferentie) continue;
  test(`licht: ${s.id}`, async ({ page }) => {
    await bereidVoor(page, s, "licht", false);
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await s.open(page);
    const masker = [...ALTIJD, ...(s.vel ?? []), ...(s.masker ?? [])].map((sel) => page.locator(sel));
    await expect(page).toHaveScreenshot(`${s.id}.png`, { mask: masker, maxDiffPixels: s.speling ?? 0, threshold: 0, animations: "disabled", caret: "hide" });
  });
}
