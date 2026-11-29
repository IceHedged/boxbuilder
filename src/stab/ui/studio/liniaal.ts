// Plan 0.7.2, deel I (MM1–MM8): rekenregels van de linialen langs het canvas. Geen DOM; de tekening staat in Linialen.svelte.

export type StreepSoort = "kort" | "middel" | "lang";
export interface Streep {
  /** mm vanaf nul (MM3: langs de rug 0 = kop; in de diepte 0 = rugrand). */
  mm: number;
  /** Plaats op het scherm in px (langs de as van deze liniaal). */
  pos: number;
  soort: StreepSoort;
  /** MM4: alleen de lange streep heeft een getal. */
  label: string | null;
}

/** MM4: een streepje dat minder dan 3 px van het vorige staat, verdwijnt. */
export const MIN_AFSTAND_PX = 3;

/**
 * MM4: de streepjes van één liniaal.
 * @param lengte lengte van de as in mm (rug of bindingsdiepte)
 * @param k px per mm
 * @param pos mm → px langs de as (lineair; mag aflopen bij Rechtop of Achterkant)
 * @param zicht optioneel: alleen streepjes met een plaats in dit bereik (px)
 */
export function strepen(lengte: number, k: number, pos: (mm: number) => number, zicht?: [number, number]): Streep[] {
  // MM4: eerst verdwijnen de 1 mm-streepjes (afstand k < 3 px), dan de 5 mm-streepjes (5 k < 3 px)
  const toonKort = k * 1 >= MIN_AFSTAND_PX;
  const toonMiddel = k * 5 >= MIN_AFSTAND_PX;
  const uit: Streep[] = [];
  const eind = Math.floor(lengte + 1e-9);
  for (let mm = 0; mm <= eind; mm++) {
    const soort: StreepSoort = mm % 10 === 0 ? "lang" : mm % 5 === 0 ? "middel" : "kort";
    if (soort === "kort" && !toonKort) continue;
    if (soort === "middel" && !toonMiddel) continue;
    const p = pos(mm);
    if (zicht && (p < zicht[0] - 1e-9 || p > zicht[1] + 1e-9)) continue;
    uit.push({ mm, pos: p, soort, label: soort === "lang" ? String(mm) : null });
  }
  return uit;
}

/** MM6: het bereik van een selectie langs de rug (x) en in de diepte (y), in mm. */
export function bereik(punten: [number, number][]): { x: [number, number]; y: [number, number] } | null {
  if (!punten.length) return null;
  const xs = punten.map((p) => p[0]);
  const ys = punten.map((p) => p[1]);
  return { x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)] };
}

// ---------------------------------------------------------------------- MM1: de laatste stand onthouden
export const MM_SLEUTEL = "bound.stab.mm";
type Opslag = Pick<Storage, "getItem" | "setItem">;
const standaardOpslag = (): Opslag | null => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // privévenster of geblokkeerde opslag: de weergave werkt zonder
  }
};
export function leesMm(opslag: Opslag | null = standaardOpslag()): boolean {
  try {
    return opslag?.getItem(MM_SLEUTEL) === "1";
  } catch {
    return false;
  }
}
export function bewaarMm(aan: boolean, opslag: Opslag | null = standaardOpslag()): void {
  try {
    opslag?.setItem(MM_SLEUTEL, aan ? "1" : "0");
  } catch {
    /* geen opslag: de stand geldt alleen in deze sessie */
  }
}
