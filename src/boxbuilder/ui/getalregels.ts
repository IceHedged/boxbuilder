// Bouwplan 0.8.4, EV6 en MO4: de regels voor een getal in een veld, gedeeld door het Getalveld (Eigenschappen) en het
// veld op het model (typen op het model). Een som mag (120+2*3); een stap is 1, Shift 10, Alt 0,1 (een aantal: 1);
// een fout geeft een reden (de sleutel `veld.fout.*` en de grens). Zonder taal en zonder DOM.
import { rekenSom, stapVan } from "./som";
import type { VeldSoort } from "../kern/velden";

export interface Getalregels {
  soort: VeldSoort;
  /** kleinste toegestane waarde; met `groter` moet de waarde er echt boven liggen */
  min: number;
  groter: boolean;
  max?: number;
  leegMag?: boolean;
}

export type GetalFout =
  | { fout: "geheel" }
  | { fout: "teKlein" | "teKleinOf" | "teGroot"; grens: number }
  | { fout: "geenGetal" }
  | { fout: "leeg" };

/** De reden dat een waarde niet mag, of null. */
export function controleGetal(n: number, r: Getalregels): GetalFout | null {
  if (r.soort === "aantal" && !Number.isInteger(n)) return { fout: "geheel" };
  if (r.groter ? n <= r.min : n < r.min) return { fout: r.groter ? "teKlein" : "teKleinOf", grens: r.min };
  if (r.max !== undefined && n > r.max) return { fout: "teGroot", grens: r.max };
  return null;
}

/** EV6: de tekst van een veld als getal (een som mag), of de reden dat het niet mag. Leeg: undefined als dat mag. */
export function leesGetal(tekst: string, r: Getalregels): { waarde: number | undefined } | GetalFout {
  if (tekst.trim() === "") return r.leegMag ? { waarde: undefined } : { fout: "leeg" };
  const n = rekenSom(tekst);
  if (n === null) return { fout: "geenGetal" };
  return controleGetal(n, r) ?? { waarde: n };
}

/** EV6: een stap omhoog of omlaag, afgerond op 0,1; null als de nieuwe waarde niet mag. */
export function stapGetal(basis: number, richting: 1 | -1, e: { shiftKey: boolean; altKey: boolean }, r: Getalregels): number | null {
  const n = Math.round((basis + richting * stapVan(e, r.soort)) * 10) / 10;
  return controleGetal(n, r) ? null : n;
}

/** MO4: een veld van Eigenschappen zoals het veld op het model het nodig heeft. */
export interface VeldOpModel extends Getalregels {
  waarde: number | undefined;
  onwijzig: (w: number | undefined) => void;
}
