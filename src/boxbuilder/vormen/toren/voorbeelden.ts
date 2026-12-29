// De voorbeelden van de vorm toren (H10): de gegevens van de kaart en van de twee kale voorbeelden. Alleen gegevens.
import { legeRuimte } from "../../kern/modulair/boom";
import type { VoorbeeldRomp } from "../../kern/modulair/voorbeeld-rompen";
import type { VoorbeeldVorm } from "../../kern/modulair/voorbeeld-vormen";

/**
 * TO1–TO3: de toren BT-e (Ab = Db = 124, twee bakken van 62, deksel) met inhoud: een lade voor in bak 1 (TO2: de
 * vaste helft) en een klep op bak 2 (de bovenste, onder het deksel).
 */
export const TOREN_KAART = {
  invoer: { Ab: 124, Db: 124, n: 2, bovenkant: 1, vast: 1, hb: 62, meeOnder: 0, meeBoven: 0, vo: 1, vb: 1 },
  modulair: {
    basis: "toren",
    ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] } },
    rompen: { laag2: { ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } } },
  },
} satisfies VoorbeeldVorm;

/** TO1, TO3: het voorbeeld van TO1: BT-a als toren: Ab = Db = 117, n = 5, dak, H = 160; vijf lege bakken. */
export const TOREN_VOORBEELD = { naam: { nl: "Toren", en: "Tower" }, invoer: { Ab: 117, Db: 117, n: 5, H: 160 }, modulair: { basis: "toren", ruimte: legeRuimte() } } as const satisfies VoorbeeldRomp;
/** TO1, TO2: BT-e als toren: Ab = Db = 124, n = 2, deksel, hb = 62 (bakhoogte vast). */
export const TOREN_DEKSEL_VOORBEELD = { naam: { nl: "Toren met deksel", en: "Tower with lid" }, invoer: { Ab: 124, Db: 124, n: 2, bovenkant: 1, vast: 1, hb: 62 }, modulair: { basis: "toren", ruimte: legeRuimte() } } as const satisfies VoorbeeldRomp;
