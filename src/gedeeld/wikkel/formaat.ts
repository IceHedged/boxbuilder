// Plan 0.7.1, 3.2 en 3.3: het type van een wikkelformaat, het "boek" en de afbeeldingsbron.
// Deze map kent geen steekbinding: een binding levert een Boek en een AfbeeldingsBron (src/stab/wikkel/).

/** Een tekstvak op de voorkant; maten in mm vanaf de linkerbovenhoek van het paneel, grootte in pt. */
export interface TekstVak {
  top: number;
  /** Marge links en rechts in het paneel. */
  marge: number;
  pt: number;
  regelhoogte: number;
}

/** Plan 0.7.2, WV5: waar het stempelvak op de voorkant staat. */
export type StempelPlaats = "boven" | "onder" | "geen";

export interface WikkelFormaat {
  id: string;
  /** i18n-sleutel van de naam. */
  naamSleutel: string;
  bindingen: string[];
  /** WB7: wanneer past dit formaat bij dit boek. */
  past(boek: Boek): boolean;
  /** M1, M2 (mm). Het paneel en de vouwen volgen hieruit. */
  wikkel: { breedte: number; hoogte: number; rug: number };
  /** M3 */
  vel: { papier: "A4"; staand: boolean; kolommen: number; rijen: number; tussenruimte: number };
  /** M4 */
  snijlijnen: { kleur: string; dikte: number; alleenTussen: boolean };
  /** M7 */
  /** WV9: de toegestane plaatsen komen uit het formaat. */
  stempel: { breedte: number; hoogte: number; plaatsen: readonly StempelPlaats[] };
  teksten: {
    merk: TekstVak;
    streep: { breedte: number; dikte: number; top: number };
    binding: TekstVak & { hoogte: number; maxPt: number; minPt: number; stapPt: number };
    jp: TekstVak;
  };
  /** M12 */
  tekening: { schaal: number; rugrandAfstand: number; lijn: number; rugLijn: number; gatStraal: number; gatRand: number; omslag: number };
  /** M13 */
  eigenAfbeelding: { lengte: number; maxDiepte: number };
  /** WB6: familienamen in het SVG en de PDF. */
  lettertype: { regulier: string; cursief: string };
}

export interface Boek {
  binding: "steek";
  titel: string;
  jpNaam?: string;
  /** mm, kop tot staart */
  rugmaat: number;
}

export type AfbeeldingsBronId = "patroon" | "eigen" | "geen";

/** Een beeld dat de PDF zelf plaatst (jsPDF.addImage): midden en maat in mm in het paneel, draaiing in graden (kloksgewijs). */
export interface RasterPlaatsing {
  data: Uint8Array;
  soort: "PNG" | "JPEG";
  cx: number;
  cy: number;
  b: number;
  h: number;
  rot: number;
}

export interface AfbeeldingsBron {
  id: AfbeeldingsBronId;
  /** SVG-inhoud in mm voor één paneel (breedte = paneel, hoogte = wikkelhoogte), met de rug naar de vouw.
   * "pdf": zonder rasterbeeld (dat plaatst de PDF via `raster`). */
  teken(formaat: WikkelFormaat, rugRechts: boolean, modus?: "voorbeeld" | "pdf"): string;
  raster?(formaat: WikkelFormaat, rugRechts: boolean): RasterPlaatsing | null;
}

/** Breedte van een paneel (achter- of voorkant): (wikkel − rug) / 2. */
export const paneelBreedte = (f: WikkelFormaat): number => (f.wikkel.breedte - f.wikkel.rug) / 2;
