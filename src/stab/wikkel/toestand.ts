// Plan 0.7.1: de toestand van het deel Wikkel in Export (de instellingen en de gelezen eigen afbeelding).
import type { EigenAfbeelding } from "../../gedeeld/wikkel/afbeelding";
import type { WikkelBestand } from "../../gedeeld/wikkel/instellingen";

export interface WikkelToestand {
  i: WikkelBestand;
  eigen: EigenAfbeelding | null;
  fout: string | null;
}
