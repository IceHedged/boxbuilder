// Plan 0.9.8 (TK1, LG3, LG6): wat het menu Beeld en het menu Help van heel Bound delen: de keuze van het thema,
// het logo in de achtergrond van het werkvlak en het venster "Over Bound". Eén staat voor alle schermen.
import { kiesThema, leesThema, type Themakeuze } from "../../thema";

/** LG3 (VK8 a, voorlopig): het logo in het werkvlak staat standaard aan; "uit" zet het uit. */
export const LOGOSLEUTEL = "bound.logoAchter";

function leesLogoAchter(): boolean {
  try {
    return globalThis.localStorage?.getItem(LOGOSLEUTEL) !== "uit";
  } catch {
    return true;
  }
}

export const beeld = $state<{ thema: Themakeuze; logoAchter: boolean; overOpen: boolean }>({
  thema: leesThema(),
  logoAchter: leesLogoAchter(),
  overOpen: false,
});

/** TK1: Beeld › Thema. De wissel zelf (bewaren, <html>, titelbalk, signaal) doet src/gedeeld/thema.ts (TH5). */
export function zetThema(k: Themakeuze): void {
  beeld.thema = k;
  kiesThema(k);
}

/** LG3: Beeld › Logo in de achtergrond. */
export function zetLogoAchter(aan: boolean): void {
  beeld.logoAchter = aan;
  try {
    globalThis.localStorage?.setItem(LOGOSLEUTEL, aan ? "aan" : "uit");
  } catch {
    // de opslag is geweigerd: de keuze geldt tot het venster sluit
  }
}
