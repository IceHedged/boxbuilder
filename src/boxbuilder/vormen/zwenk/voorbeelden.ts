// De voorbeelden van de vorm zwenkdoos (H10): de gegevens van de kaart en van het kale voorbeeld. Alleen gegevens.
import { legeRuimte } from "../../kern/modulair/boom";
import type { VoorbeeldRomp } from "../../kern/modulair/voorbeeld-rompen";
import type { VoorbeeldVorm } from "../../kern/modulair/voorbeeld-vormen";

/** ZN1–ZN4: de Zwenkdoos van ZN1: een doos van 240 × 150 × 60 met twee zwenkbakken van 40 hoog op 8 armen. */
export const ZWENK_KAART = { invoer: { Li: 240, Wi: 150, Hi: 60 }, modulair: { basis: "zwenk", ruimte: legeRuimte() } } satisfies VoorbeeldVorm;

/**
 * ZN1–ZN4: het voorbeeld Zwenkdoos: een doos van binnen 240 × 150 × 60 met twee lege bakken van 40 hoog erop, op 8
 * armen met 16 splitpennen van 4.
 */
export const ZWENK_VOORBEELD = { naam: { nl: "Zwenkdoos", en: "Cantilever box" }, invoer: { Li: 240, Wi: 150, Hi: 60 }, modulair: { basis: "zwenk", ruimte: legeRuimte() } } as const satisfies VoorbeeldRomp;
