// Plan 0.9.8 (HM2, DM6, LG3, LG6): de regels van Beeld en Help die in elke menubalk van Bound gelijk zijn
// (hoofdmenu, StabApp Studio, Boxbuilder 3D Suite). Het zijn functies die t() en `beeld` lezen: een $derived in
// een scherm houdt ze zo bij als de taal, het thema of het vinkje wisselt.
import { talen } from "../../../i18n";
import { t, taal, zetTaal } from "../../../i18n/taal.svelte";
import { themakeuzes } from "../../thema";
import { beeld, zetLogoAchter, zetThema } from "./beeld.svelte";
import type { MenuRegel } from "./menu";

/** TK1, TK6: Beeld › Thema › Systeem, Licht, Donker. Het vinkje staat bij de keuze, niet bij het zichtbare thema. */
export function themaRegel(): MenuRegel {
  return {
    naam: t("thema.titel"),
    sub: themakeuzes.map((k) => ({ naam: t(`thema.${k}`), vink: beeld.thema === k, doe: () => zetThema(k) })),
  };
}

/** HM8: de taalkeuze staat in Beeld › Taal. */
export function taalRegel(): MenuRegel {
  return {
    icoon: "taal",
    naam: t("taal.kies"),
    sub: talen.map((c) => ({ naam: t(`taal.${c}`), vink: taal.huidig === c, doe: () => zetTaal(c) })),
  };
}

/** LG3: Beeld › Logo in de achtergrond (een schakelaar met een vinkje). */
export function logoRegel(): MenuRegel {
  return { naam: t("beeld.logoAchter"), vink: beeld.logoAchter, doe: () => zetLogoAchter(!beeld.logoAchter) };
}

/** De gedeelde regels van het menu Beeld: Thema ›, Taal ›, en in een scherm met een werkvlak ook het logo (LG3). */
export function beeldRegels(opties: { logo?: boolean } = {}): MenuRegel[] {
  return opties.logo ? [themaRegel(), taalRegel(), logoRegel()] : [themaRegel(), taalRegel()];
}

/** LG6: Help › Over Bound opent het venster (OverBound.svelte toont het). */
export function overRegel(): MenuRegel {
  return { icoon: "meer", naam: t("over.titel"), doe: () => (beeld.overOpen = true) };
}

/** Het menu Help: de eigen regels van het scherm, een streep, Over Bound. */
export function helpRegels(eigen: MenuRegel[] = []): MenuRegel[] {
  return eigen.length ? [...eigen, "-", overRegel()] : [overRegel()];
}
