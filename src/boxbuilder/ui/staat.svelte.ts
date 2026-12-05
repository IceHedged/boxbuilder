// Huidig ontwerp in de app. De maten volgen altijd uit de rekenkern (H9: niet opgeslagen).
import { nieuwOntwerp, type Ontwerp } from "../kern/ontwerp";
import { taal } from "../../i18n/taal.svelte";
import type { BibliotheekVerschil } from "../kern/papierbibliotheek";

export interface Foutmelding {
  kop: string;
  regels: string[];
}

export const staat = $state<{
  ontwerp: Ontwerp;
  /** 0 = dicht, 1 = open (bouwplan 0.8.4: schuif in het venster Open en dicht) */
  dekselOpen: number;
  weergave: "3d" | "uitslagen" | "papier";
  fout: Foutmelding | null;
  /** H12.3: gekozen segment voor het paneel "Vakken". */
  segment: string | null;
  /** SL9: bovenaanzicht voor slepen in 3D. */
  bovenaanzicht: boolean;
  /** H16.4, punt 4: penseel in 3D met deze papiersoort (null = uit). */
  penseel: string | null;
  /** Plan 0.3, hoofdstuk 5: klik op een uitslag = dit vlak licht op in 3D. */
  oplichten: string | null;
  /** PB25: verschillen met de papierbibliotheek bij het openen (melding in het papierpaneel); null = geen melding. */
  bibVerschillen: BibliotheekVerschil[] | null;
  /** PB25b: het laatst losgekoppelde papier (Ctrl+Z koppelt het weer). */
  losgekoppeld: { papier: string; bibliotheek: string } | null;
}>({
  ontwerp: nieuwOntwerp(taal.huidig),
  dekselOpen: 0,
  weergave: "3d",
  fout: null,
  segment: null,
  bovenaanzicht: false,
  penseel: null,
  oplichten: null,
  bibVerschillen: null,
  losgekoppeld: null,
});
