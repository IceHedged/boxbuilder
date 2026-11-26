// H11.4: bouwsteen romp met ladevak (O3, O4).
import { karton, type Blok, type Karton } from "./karton";

export interface Romp {
  /** H11.4: Hr = t + Hk + t + Hb */
  Hr: number;
  A: Karton;
  /** Tussenbodem */
  T: Karton;
  achter: Karton;
  voorBoven: Karton;
  zij: Karton;
  /** Kartonbuitenmaat (Li + 2t) × (Wi + 2t) × Hr */
  karton: Blok;
  /** Beklede buitenmaat (+2p in lengte en breedte) */
  bekleed: Blok;
  /** H11.4: ladevak Li × Hk × D, D = Wi + t */
  ladevak: { lengte: number; hoogte: number; diepte: number };
}

export function bouwRomp(Li: number, Wi: number, Hk: number, Hb: number, t: number, p: number): Romp {
  // H11.4: Hr = t + Hk + t + Hb
  const Hr = t + Hk + t + Hb;
  // H11.4: A en T = Li × Wi; achterwand (Li + 2t) × Hr; voorwand boven (Li + 2t) × (Hb + t); zijwanden Wi × Hr
  const A = karton(Li, Wi, "overig", 1);
  const T = karton(Li, Wi, "overig", 1);
  const achter = karton(Li + 2 * t, Hr, "overig", 1);
  const voorBoven = karton(Li + 2 * t, Hb + t, "overig", 1);
  const zij = karton(Wi, Hr, "overig", 2);
  const kartonBlok = { lengte: achter.lengte, breedte: zij.lengte + 2 * t, hoogte: achter.breedte };
  return {
    Hr,
    A,
    T,
    achter,
    voorBoven,
    zij,
    karton: kartonBlok,
    bekleed: { lengte: kartonBlok.lengte + 2 * p, breedte: kartonBlok.breedte + 2 * p, hoogte: kartonBlok.hoogte },
    ladevak: { lengte: Li, hoogte: Hk, diepte: Wi + t },
  };
}
