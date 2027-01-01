// H27.31, ZN3, V530, V624: de doorsnede van een splitpen in de loep van een beeld. Verplaatst uit handeling.ts (0.9.12, fase E).
// Alleen typen. Alle maten in mm.

/** H27.31, ZN3, V530, V624: de doorsnede van arm, wand en splitpen: de lagen van buiten naar binnen (mm). */
export interface SplitpenSnede {
  lagen: { soort: "kop" | "papier" | "karton" | "benen"; van?: "arm" | "wand"; dik: number }[];
  /** 27.35, BO14 (0.9.12): het deel buiten op de wand heet anders dan "arm" (de strip van een trap): `rolkort.snede.<naam>`. */
  naam?: string;
  /** De doorsnee van de kop, de splitpen en het gat. */
  kop: number;
  pen: number;
  gat: number;
  /** Van het hart van de splitpen tot het eind van een been, en tot het (beklede) eind van de arm. */
  been: number;
  eind: number;
}
