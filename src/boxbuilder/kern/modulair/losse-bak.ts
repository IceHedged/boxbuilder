// H27.4 (MR4, MR5, MR16, MR19), bouwplan 0.8.5 MK6, MK7: de module losse bak (ook als schuifbak): de bouwsteen bak
// (H11.1) in een cel. Geen DOM.
import { rondKarton } from "../afronden";
import { bouwBak, type Bak } from "../bouwstenen/bak";
import type { LosseBak } from "./boom";
import { STANDAARD_PASREGELS, type Pasregels } from "./pasregels";

export interface CelNetto {
  lengte: number;
  breedte: number;
  hoogte: number;
}

export interface LosseBakMaten {
  /** De invoer van de bouwsteen bak. */
  Li: number;
  Wi: number;
  Hi: number;
  bak: Bak;
  /** MS1, MS2: de echte speling per zijde na het afronden; `boven`: de bovenrand onder de bovenkant van de cel (MS3). */
  speling: { lengte: number; breedte: number; boven: number };
  /** MR19: de as waarlangs een schuifbak schuift, en zijn schuifweg. */
  schuifAs?: "lengte" | "breedte";
  schuifweg?: number;
}

/** H27, MS4, ME2: de speling per zijde van deze bak: zijn eigen vastgezette waarde, anders de pasregel. */
export function spelingVan(bak: LosseBak, pas: Pasregels = STANDAARD_PASREGELS): number {
  if (bak.speling?.status === "vastgezet") return bak.speling.waarde;
  return bak.schuif ? pas.schuifbak : pas.losseBak;
}

/**
 * H27, MR4, MR5, MR19: de maten van een losse bak in een cel met deze netto maat.
 * MR4: buitenmaat na bekleden = netto cel − 2 × MS1; Li = netto − 2 × MS1 − 2p − 2t, naar beneden op 0,5 (H1.1: de bak
 * past ín de cel). MR5: Hi = netto hoogte − MS3 − p − t, naar beneden op 0,5.
 * MR19: een schuifbak schuift langs de lange zijde van zijn cel; in die richting is hij na bekleden de halve netto
 * lengte van de cel (V6); dwars: netto − 2 × MS2.
 */
export function losseBakMaten(cel: CelNetto, bak: LosseBak, t: number, p: number, pas: Pasregels = STANDAARD_PASREGELS, as?: "lengte" | "breedte"): LosseBakMaten {
  const s = spelingVan(bak, pas);
  const wand = 2 * p + 2 * t;
  // MR19: de lange zijde van het vak (`as`, zoals de steunen van MR13); zonder `as`: van de cel; gelijke zijden: de lengte
  const schuifAs: LosseBakMaten["schuifAs"] = bak.schuif ? (as ?? (cel.lengte >= cel.breedte ? "lengte" : "breedte")) : undefined;
  const langs = (maat: number, as: "lengte" | "breedte") => rondKarton((schuifAs === as ? maat / 2 : maat - 2 * s) - wand, "in");
  const Li = langs(cel.lengte, "lengte");
  const Wi = langs(cel.breedte, "breedte");
  // MR5, MS3
  const Hi = rondKarton(cel.hoogte - pas.bovenrand - p - t, "in");
  const b = bouwBak(Li, Wi, Hi, t, p);
  const speling = {
    lengte: schuifAs === "lengte" ? 0 : (cel.lengte - b.bekleed.lengte) / 2,
    breedte: schuifAs === "breedte" ? 0 : (cel.breedte - b.bekleed.breedte) / 2,
    boven: cel.hoogte - b.bekleed.hoogte,
  };
  return {
    Li,
    Wi,
    Hi,
    bak: b,
    speling,
    ...(schuifAs ? { schuifAs, schuifweg: (schuifAs === "lengte" ? cel.lengte - b.bekleed.lengte : cel.breedte - b.bekleed.breedte) } : {}),
  };
}
