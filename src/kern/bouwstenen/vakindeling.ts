// H12: vakindeling van een segment → maten van rijen en vakken (V3). Geen DOM.
import type { Vakindeling } from "../ontwerp";
import type { Rechthoek } from "./karton";
import type { Schotindeling } from "./schotten";

export type VakMaten = Schotindeling & { ts: number };

/**
 * H12, V3: verdeelt een totaal over delen met tussenruimte ts.
 * Vastgezette maten (vastMm) eerst; de rest verdeelt naar aandeel.
 */
export function verdeel(totaal: number, delen: { aandeel: number; vastMm?: number }[], ts: number): number[] {
  const vast = delen.reduce((s, d) => s + (d.vastMm ?? 0), 0);
  const vrij = delen.filter((d) => d.vastMm === undefined);
  const som = vrij.reduce((s, d) => s + d.aandeel, 0);
  const rest = totaal - (delen.length - 1) * ts - vast;
  return delen.map((d) => d.vastMm ?? (som > 0 ? (rest * d.aandeel) / som : 0));
}

/** H12, V3: A = lengte van de doorlopende schotten, B = de andere richting. */
export function assen(richting: Vakindeling["richting"], netto: Rechthoek): { A: number; B: number } {
  return richting === "lengte" ? { A: netto.lengte, B: netto.breedte } : { A: netto.breedte, B: netto.lengte };
}

/** H12, V3: maten van alle rijen en vakken van een vakindeling binnen de netto maat. */
export function vakMaten(vi: Vakindeling, netto: Rechthoek, ts: number): VakMaten {
  const { A, B } = assen(vi.richting, netto);
  const rijmaten = verdeel(B, vi.rijen, ts);
  return {
    richting: vi.richting,
    methode: vi.methode,
    A,
    B,
    ts,
    rijen: vi.rijen.map((rij, i) => ({ maat: rijmaten[i]!, vakken: verdeel(A, rij.vakken, ts) })),
  };
}

/** Een gelijke vakindeling: per rij een aantal vakken. */
export function gelijkeIndeling(richting: Vakindeling["richting"], vakkenPerRij: number[]): Vakindeling {
  return {
    richting,
    methode: "doorlopend",
    rijen: vakkenPerRij.map((k) => ({ aandeel: 1, vakken: Array.from({ length: k }, () => ({ aandeel: 1 })) })),
  };
}
