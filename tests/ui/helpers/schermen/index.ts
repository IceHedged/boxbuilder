// Plan 0.9.8, TT5 en TT6: alle schermen van Bound, per module.
import type { Page } from "@playwright/test";
import { SCHERMEN_BOX } from "./box";
import { SCHERMEN_KAFT } from "./kaft";
import { SCHERMEN_STAB, VEL_ACHTER } from "./stab";
import { SCHERMEN_START } from "./start";
import type { Scherm } from "./soort";

export type { Scherm } from "./soort";
export const SCHERMEN: Scherm[] = [...SCHERMEN_START, ...SCHERMEN_STAB, ...SCHERMEN_BOX, ...SCHERMEN_KAFT];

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

/**
 * IN2, TT5: de selectors van alle vellen van een scherm (een vel is altijd licht en telt niet mee in donker):
 * het veld `vel` en de vellen die achter een dialoog, menu of paneel liggen (VEL_ACHTER in stab.ts).
 * De gevallen OVER_HET_VEL van Boxbuilder (box.ts) hebben geen selector nodig: dat vel is één <img> zonder tekst.
 */
export function velSelectors(scherm: Scherm): string[] {
  return [...(scherm.vel ?? []), ...(VEL_ACHTER[scherm.id] ?? [])];
}
