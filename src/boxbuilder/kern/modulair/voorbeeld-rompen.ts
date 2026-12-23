// H27, 27.31 TO1, TO3 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de voorbeelden van de basissen met meer
// rompen. Een EIGEN lijst, niet in VOORBEELDEN (voorbeeld-bomen.ts): die lijst voedt de kaarten en de matrix, en die
// veranderen in stap C niet (G22; de matrix is stap F). Zuivere gegevens en één functie, geen DOM.
import { vulBekleding } from "../bekleding/toewijzing";
import type { Ontwerp, Parameter } from "../ontwerp";
import { nieuwOntwerpVan } from "../templates";
import { BAKKENTOREN_NIEUW } from "../templates/bakkentoren";
import { BASIS } from "./basis";
import { legeRuimte, type Modulair, type Niveau, type Ruimte } from "./boom";

export interface VoorbeeldRomp {
  naam: { nl: string; en: string };
  /** TO1: de invoer van H17.2 (wat ontbreekt, is de standaard van de Bakkentoren). LO1: Li, Wi en Hi van één romp. */
  invoer: Record<string, number>;
  modulair: Modulair;
}

/**
 * LO3 (V546), 27.29: één vak met `n` lades voor boven elkaar: de onderste n − 1 op een niveau van `hoogte`, de bovenste
 * in de rest; een ladeplank tussen twee lades (het vaste dek), een bovenplaat boven de bovenste. Zo zet het gereedschap
 * Lade "boven elkaar" ze neer (de test in tests/h27-096-ladetoren.test.ts bouwt hetzelfde met het gereedschap).
 */
function ladeReeks(n: number, hoogte: number): Ruimte {
  const niveaus: Niveau[] = Array.from({ length: n }, (_, i) => ({
    ...(i > 0 ? { drager: "kort" as const } : {}),
    dek: { soort: "vast" as const },
    module: { soort: "lade" as const, kant: "voor" as const },
    ...(i < n - 1 ? { hoogte: { waarde: hoogte, bron: "gebruiker" as const, status: "vastgezet" as const } } : {}),
  }));
  return { ...legeRuimte(), inhoud: { "0.0": niveaus } };
}

export const VOORBEELDEN_ROMPEN = {
  /** TO1, TO3: het voorbeeld van TO1: BT-a als toren: Ab = Db = 117, n = 5, dak, H = 160; vijf lege bakken. */
  toren: { naam: { nl: "Toren", en: "Tower" }, invoer: { Ab: 117, Db: 117, n: 5, H: 160 }, modulair: { basis: "toren", ruimte: legeRuimte() } },
  /** TO1, TO2: BT-e als toren: Ab = Db = 124, n = 2, deksel, hb = 62 (bakhoogte vast). */
  torenDeksel: { naam: { nl: "Toren met deksel", en: "Tower with lid" }, invoer: { Ab: 124, Db: 124, n: 2, bovenkant: 1, vast: 1, hb: 62 }, modulair: { basis: "toren", ruimte: legeRuimte() } },
  /**
   * LO1–LO3: het voorbeeld Ladetoren, zoals de afbeelding van de gebruiker: twee rompen van binnen 100 × 80 × 132 met elk
   * 5 lades voor (niveaus 26, 26, 26, 26 en de rest), een middendeel van 60 diep, zonder lade onderin en zonder sluiting.
   */
  ladetoren: { naam: { nl: "Ladetoren", en: "Drawer tower" }, invoer: { Li: 100, Wi: 80, Hi: 132 }, modulair: { basis: "ladetoren", ruimte: ladeReeks(5, 26), rompen: { rompRechts: { ruimte: ladeReeks(5, 26) } } } },
  /**
   * ZN1–ZN4: het voorbeeld Zwenkdoos: een doos van binnen 240 × 150 × 60 met twee lege bakken van 40 hoog erop, op 8
   * armen met 16 splitpennen van 4.
   */
  zwenk: { naam: { nl: "Zwenkdoos", en: "Cantilever box" }, invoer: { Li: 240, Wi: 150, Hi: 60 }, modulair: { basis: "zwenk", ruimte: legeRuimte() } },
} as const satisfies Record<string, VoorbeeldRomp>;

export type VoorbeeldRompNaam = keyof typeof VOORBEELDEN_ROMPEN;

/** Een nieuw ontwerp van een voorbeeld met meer rompen (zoals `voorbeeld`, voorbeelden.ts). */
export function voorbeeldRomp(naam: VoorbeeldRompNaam, taal: "nl" | "en" = "nl"): Ontwerp {
  const v: VoorbeeldRomp = VOORBEELDEN_ROMPEN[naam];
  const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
  const o = nieuwOntwerpVan("modulair", taal, undefined, v.naam[taal]);
  // de toren heeft de invoer van H17.2, niet Li, Wi en Hi (TO1)
  // BA3 (plan 0.8.2): zoals een nieuwe Bakkentoren: de onderste en de bovenste bak blijven op hun plaats (vo = vb = 1)
  // LO1: de ladetoren heeft Li, Wi en Hi van één romp (de tabel BASIS: de invoer van de doos)
  const parameters = Object.fromEntries(Object.entries({ ...(BASIS[v.modulair.basis].invoer === "toren" ? BAKKENTOREN_NIEUW : {}), ...v.invoer }).map(([k, w]) => [k, par(w)]));
  return vulBekleding({ ...o, parameters, modulair: structuredClone(v.modulair), bekleding: [] });
}
