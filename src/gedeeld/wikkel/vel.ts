// Plan 0.7.1, M3–M6: het vel opbouwen (plaatsen van de wikkels, snijlijnen, panelen). Geen DOM.
import { paneelBreedte, type WikkelFormaat } from "./formaat";

export interface Lijn {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface VelPlan {
  breedte: number;
  hoogte: number;
  /** Linkerbovenhoek van elke wikkel, rij na rij. */
  wikkels: [number, number][];
  snijlijnen: Lijn[];
  /** In de wikkel: x van het achter- en het voorpaneel (M6) en de breedte van een paneel. */
  achterX: number;
  voorX: number;
  paneel: number;
  /** M5: de vouwen vanaf de linkerrand van de wikkel (niet gedrukt). */
  vouwen: [number, number];
}

export function velPlan(f: WikkelFormaat, voorkantRechts: boolean, snijlijnen = true): VelPlan {
  const { breedte: wb, hoogte: wh, rug } = f.wikkel;
  const { kolommen, rijen, tussenruimte: t } = f.vel;
  const paneel = paneelBreedte(f);
  const breedte = kolommen * wb + (kolommen - 1) * t;
  const hoogte = rijen * wh + (rijen - 1) * t;
  const kol = Array.from({ length: kolommen }, (_, i) => i * (wb + t));
  const rij = Array.from({ length: rijen }, (_, i) => i * (wh + t));
  const wikkels: [number, number][] = rij.flatMap((y) => kol.map((x) => [x, y] as [number, number]));
  // M4: alleen tussen de wikkels; de buitenranden zijn de papierrand
  const lijnen: Lijn[] = snijlijnen
    ? [...kol.slice(1).map((x) => ({ x1: x, y1: 0, x2: x, y2: hoogte })), ...rij.slice(1).map((y) => ({ x1: 0, y1: y, x2: breedte, y2: y }))]
    : [];
  return {
    breedte,
    hoogte,
    wikkels,
    snijlijnen: lijnen,
    achterX: voorkantRechts ? 0 : paneel + rug,
    voorX: voorkantRechts ? paneel + rug : 0,
    paneel,
    vouwen: [paneel, paneel + rug],
  };
}

/** WV9: het aantal vakken (wikkels) op een vel komt uit het formaat. */
export const aantalVakken = (f: WikkelFormaat): number => f.vel.kolommen * f.vel.rijen;
