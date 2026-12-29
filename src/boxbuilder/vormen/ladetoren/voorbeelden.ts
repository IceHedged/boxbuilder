// De voorbeelden van de vorm ladetoren (H10): de gegevens van de kaart en van het kale voorbeeld. Alleen gegevens.
import { legeRuimte, type Lade, type Niveau, type Ruimte } from "../../kern/modulair/boom";
import type { VoorbeeldRomp } from "../../kern/modulair/voorbeeld-rompen";
import type { VoorbeeldVorm } from "../../kern/modulair/voorbeeld-vormen";
import type { Parameter } from "../../kern/ontwerp";

const vast = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });

/**
 * LO3 (V546), 27.29: één vak met `n` lades voor boven elkaar: de onderste n − 1 op een niveau van `hoogte`, de bovenste
 * in de rest; een ladeplank tussen twee lades (het vaste dek), een bovenplaat boven de bovenste. Zo zet het gereedschap
 * Lade "boven elkaar" ze neer (de test in tests/vormen/ladetoren/h27-096-ladetoren.test.ts bouwt hetzelfde met het gereedschap).
 */
export function ladeReeks(n: number, hoogte: number, greep?: Lade["greep"]): Ruimte {
  const niveaus: Niveau[] = Array.from({ length: n }, (_, i) => ({
    ...(i > 0 ? { drager: "kort" as const } : {}),
    dek: { soort: "vast" as const },
    module: { soort: "lade" as const, kant: "voor" as const, ...(greep ? { greep } : {}) },
    ...(i < n - 1 ? { hoogte: vast(hoogte) } : {}),
  }));
  return { ...legeRuimte(), inhoud: { "0.0": niveaus } };
}

/**
 * LO1–LO3: de doos van de foto van de gebruiker (docs/0.9.6/bron/ladetoren.jpg): twee rompen van binnen 100 × 80 × 132
 * met elk 5 lades met een knop, onderin het middendeel een lade met een knop, en een sluiting (O-096-3: pen en lus in
 * plaats van de gekochte metalen haakjes).
 */
export const LADETOREN_KAART = {
  invoer: { Li: 100, Wi: 80, Hi: 132 },
  modulair: {
    basis: "ladetoren",
    ruimte: ladeReeks(5, 26, "knop"),
    rompen: { rompRechts: { ruimte: ladeReeks(5, 26, "knop") } },
    ladetoren: { lade: { greep: "knop" }, sluiting: "penLus" },
  },
} satisfies VoorbeeldVorm;

/**
 * LO1–LO3: het voorbeeld Ladetoren, zoals de afbeelding van de gebruiker: twee rompen van binnen 100 × 80 × 132 met elk
 * 5 lades voor (niveaus 26, 26, 26, 26 en de rest), een middendeel van 60 diep, zonder lade onderin en zonder sluiting.
 */
export const LADETOREN_VOORBEELD = { naam: { nl: "Ladetoren", en: "Drawer tower" }, invoer: { Li: 100, Wi: 80, Hi: 132 }, modulair: { basis: "ladetoren", ruimte: ladeReeks(5, 26), rompen: { rompRechts: { ruimte: ladeReeks(5, 26) } } } } as const satisfies VoorbeeldRomp;
