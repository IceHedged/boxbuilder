// Plan 0.9.8, TT5 en TT6: alle schermen van Bound, per module.
import type { Page } from "@playwright/test";
import { SCHERMEN_BOX } from "./box";
import { SCHERMEN_STAB } from "./stab";
import type { Scherm } from "./soort";

export type { Scherm } from "./soort";
export const SCHERMEN: Scherm[] = [...SCHERMEN_STAB, ...SCHERMEN_BOX];

export type Themakeuze = "licht" | "donker";

/** Zet vóór het laden: de module (of het startvenster), het thema (TK1) en het logo in het werkvlak (LG3). */
export async function bereidVoor(page: Page, scherm: Scherm, thema: Themakeuze, logoAchter: boolean): Promise<void> {
  await page.addInitScript(
    ([module, thema, logo]) => {
      if (module === "start") localStorage.removeItem("bound.module");
      else localStorage.setItem("bound.module", module!);
      localStorage.setItem("bound.thema", thema!);
      localStorage.setItem("bound.logoAchter", logo!);
    },
    [scherm.module, thema, logoAchter ? "aan" : "uit"],
  );
}
