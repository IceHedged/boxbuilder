// H11.1: bouwsteen bak. Wanden staan óm de bodem; lange wanden lopen over de kopse kanten (H1).
import { karton, type Blok, type Karton, type Rechthoek } from "./karton";

export interface Bak {
  A: Karton;
  B: Karton;
  C: Karton;
  /** H11.1: kartonbuitenmaat Li + 2t × Wi + 2t × Hi + t (na afronden). */
  karton: Blok;
  /** H11.1: bekleed buiten Lo = Li + 2t + 2p, Wo = Wi + 2t + 2p, Ho = Hi + t + p (exact). */
  bekleed: Blok;
  /** H11.1: netto binnenmaat na binnenbekleding: Li − 2p × Wi − 2p (exact). */
  netto: Rechthoek;
}

export function bouwBak(Li: number, Wi: number, Hi: number, t: number, p: number): Bak {
  // H11.1: A = Li × Wi; B = (Li + 2t) × (Hi + t), 2×; C = Wi × (Hi + t), 2×.
  const A = karton(Li, Wi, "overig", 1);
  const B = karton(Li + 2 * t, Hi + t, "overig", 2);
  // H1: elk volgend deel rekent met de werkelijke maat van het vorige.
  const C = karton(A.breedte, Hi + t, "overig", 2);
  const kartonBlok: Blok = { lengte: B.lengte, breedte: C.lengte + 2 * t, hoogte: B.breedte };
  return {
    A,
    B,
    C,
    karton: kartonBlok,
    bekleed: { lengte: kartonBlok.lengte + 2 * p, breedte: kartonBlok.breedte + 2 * p, hoogte: kartonBlok.hoogte + p },
    netto: { lengte: A.lengte - 2 * p, breedte: A.breedte - 2 * p },
  };
}
