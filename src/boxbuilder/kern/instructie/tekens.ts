// LY2, H25.2.3, V702 (0.9.7, stap C1; PH-095-2, O-096-78): wat de beelden van een stap aan gereedschap vragen, afgelezen aan
// hun tekens. De kolom "Nodig" en de test gebruiken dezelfde lijst. Geen DOM.
import type { Beeld } from "./handeling";

/** De zinnen met "Knip …": dun papier, met de schaar (BK2: de hoeken; HS15: de inkepingen bij een boog). Elk ander snijden is met het mes. */
export const KNIP_ZINNEN: readonly string[] = ["beeld.hoeken", "beeld.hoekenKruis", "beeld.omslagOnder", "beeld.schotFlappen", "beeld.schotFlappenPlat" /* V960: de flappen los langs de bovenrand */];

export interface StapTekens {
  /** Het teken "lijm", of lijm op een vlak in het beeld. */
  lijm: boolean;
  /** Snijden met het mes (het teken "snijden"). */
  snijden: boolean;
  /** Knippen met de schaar (het teken "snijden" bij een zin met "Knip"). */
  knippen: boolean;
  /** Het teken "haaks": de winkelhaak. */
  haaks: boolean;
  /** Aftekenen met een potlood ("merk"), of een snede waarvan de plaats eerst gemeten wordt ("snijden" met "meet na", S7). */
  aftekenen: boolean;
}

export function stapTekens(beelden: readonly Beeld[]): StapTekens {
  const goed = beelden.filter((b) => !b.fout); // BT9: het fout-beeld is geen handeling
  const heeft = (b: Beeld, soort: Beeld["symbolen"][number]["soort"]) => b.symbolen.some((x) => x.soort === soort);
  const knip = (b: Beeld) => KNIP_ZINNEN.includes(b.zin.sleutel);
  return {
    lijm: goed.some((b) => heeft(b, "lijm") || b.lijm.length > 0),
    snijden: goed.some((b) => heeft(b, "snijden") && !knip(b)),
    knippen: goed.some(knip),
    haaks: goed.some((b) => heeft(b, "haaks")),
    aftekenen: goed.some((b) => heeft(b, "merk") || (heeft(b, "snijden") && heeft(b, "meetNa"))),
  };
}
