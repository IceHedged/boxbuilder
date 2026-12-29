// H27, 27.31, MT55 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap F): de vier voorbeeldkaarten van deze
// ronde als gegevens: Toren met lade en klep, Ladetoren, Zwenkdoos en de doos met de sierkeuzes. Een EIGEN lijst naast
// VOORBEELDEN (voorbeeld-bomen.ts): die lijst voedt ook de metingen en de tests van vóór 0.9.6, en die blijven gelijk (G22).
// Alleen gegevens: geen import van de templates (bouw.ts leest dit bestand voor zijn presets).
import { LADETOREN_KAART, ladeReeks } from "../../vormen/ladetoren/voorbeelden";
import { ZWENK_KAART } from "../../vormen/zwenk/voorbeelden";
import { legeRuimte, type Modulair } from "./boom";

export { ladeReeks };

export interface VoorbeeldVorm {
  /**
   * De invoer. Bij de toren (TO1) de HELE invoer van H17.2: een toren heeft geen Li, Wi en Hi; BA3: vo = vb = 1, zoals
   * een nieuwe Bakkentoren (de test vergelijkt met `voorbeeldRomp`).
   */
  invoer: Record<string, number>;
  modulair: Modulair;
}

export const VOORBEELDEN_VORMEN = {
  /**
   * TO1–TO3: de toren BT-e (Ab = Db = 124, twee bakken van 62, deksel) met inhoud: een lade voor in bak 1 (TO2: de
   * vaste helft) en een klep op bak 2 (de bovenste, onder het deksel).
   */
  toren: {
    invoer: { Ab: 124, Db: 124, n: 2, bovenkant: 1, vast: 1, hb: 62, meeOnder: 0, meeBoven: 0, vo: 1, vb: 1 },
    modulair: {
      basis: "toren",
      ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] } },
      rompen: { laag2: { ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } } },
    },
  },
  ladetoren: LADETOREN_KAART,
  zwenkdoos: ZWENK_KAART,
  /**
   * SI1–SI3: de Lege basisdoos, 125 hoog, met alle drie de sierkeuzes: een los deksel met een vulling van 3, blokjes als
   * voetjes en een etiketvak op de voorwand (venster 60 × 20, rand 5: het past onder de rand van het deksel, V558).
   */
  sierdoos: {
    invoer: { Li: 200, Wi: 130, Hi: 125 },
    modulair: {
      basis: "bak",
      ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ etiketvak: { kant: "voor", venster: { b: 60, h: 20 }, rand: 5 } }] } },
      deksel: true,
      vulling: 3,
      voetjes: { soort: "blokjes" },
    },
  },
} satisfies Record<string, VoorbeeldVorm>;

export type VoorbeeldVormNaam = keyof typeof VOORBEELDEN_VORMEN;
