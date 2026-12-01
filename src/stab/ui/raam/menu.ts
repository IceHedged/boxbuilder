// Plan UI-vernieuwing, 4.1 (DM1–DM7): de regels van een dropdown-menu.
import type { Snippet } from "svelte";

export interface MenuOpdracht {
  icoon?: string;
  naam: string;
  /** sneltoets, rechts in inkt 55 % (DM1) */
  toets?: string;
  doe?: () => void;
  /** grijs, met de reden in de tooltip (DM6) */
  grijs?: string | null;
  /** een schakelaar die aan staat: vinkje in de icoonkolom (DM2) */
  vink?: boolean;
  /** submenu (DM3) */
  sub?: MenuRegel[];
  tip?: string;
  /** alleen lezen (bijv. de draadlengte) */
  lezen?: boolean;
}
export interface MenuBlok {
  inhoud: Snippet;
}
export type MenuRegel = "-" | MenuOpdracht | MenuBlok;
export interface Menu {
  naam: string;
  regels: MenuRegel[];
}
export type Scherm = "bibliotheek" | "studio" | "export";
