// Huidig ontwerp in de app. De maten volgen altijd uit de rekenkern (H9: niet opgeslagen).
import { nieuwOntwerp, type Ontwerp } from "../kern/ontwerp";
import { taal } from "../i18n/taal.svelte";

export interface Foutmelding {
  kop: string;
  regels: string[];
}

export const staat = $state<{ ontwerp: Ontwerp; dekselOpen: boolean; fout: Foutmelding | null }>({
  ontwerp: nieuwOntwerp(taal.huidig),
  dekselOpen: false,
  fout: null,
});
