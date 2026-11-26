// Gedeelde typen en hulpfuncties van de bouwstenen (H11). Geen DOM, geen bijwerkingen.
import { rondKarton, type Afronding } from "../afronden";

export interface Rechthoek {
  lengte: number;
  breedte: number;
}

export interface Blok extends Rechthoek {
  hoogte: number;
}

/** Een kartondeel zonder code. Bij wanden en platen is "breedte" de hoogte. */
export interface Karton extends Rechthoek {
  aantal: number;
  /** Maat vóór afronden (H1.1). */
  exact: Rechthoek;
  afronding: Afronding;
  /** H5, A10: maat pas bekend na meten op het werkstuk. */
  meetNa: boolean;
}

/** Een kartondeel van een bouwsteen, met code (A, B, K1, P2 …). */
export interface Plaat extends Karton {
  code: string;
}

/** H1.1: intern exact, afronden op één plaats (hier) naar 0,5. */
export function karton(
  lengte: number,
  breedte: number,
  afronding: Afronding,
  aantal: number,
  meetNa = false,
): Karton {
  return {
    aantal,
    lengte: rondKarton(lengte, afronding),
    breedte: rondKarton(breedte, afronding),
    exact: { lengte, breedte },
    afronding,
    meetNa,
  };
}

export function plaat(code: string, lengte: number, breedte: number, afronding: Afronding, aantal = 1, meetNa = false): Plaat {
  return { code, ...karton(lengte, breedte, afronding, aantal, meetNa) };
}
