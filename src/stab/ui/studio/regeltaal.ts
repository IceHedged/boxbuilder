// Plan 0.7, S4 (G2): een regel van de controlemotor in de taal van de interface (zie controletekst.ts).
import { vul, type Sleutel } from "../../../i18n";
import { t, taal } from "../../../i18n/taal.svelte";
import { controleTekst } from "./controletekst";

export const regel = (r: string): string => controleTekst(r, taal.huidig, (k) => t(k as Sleutel), vul);
