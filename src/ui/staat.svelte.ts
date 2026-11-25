// Huidig ontwerp in de app. De maten volgen altijd uit de rekenkern (H9: niet opgeslagen).
import { nieuwOntwerp, type Ontwerp } from "../kern/ontwerp";
import { taal } from "../i18n/taal.svelte";

export interface Foutmelding {
  kop: string;
  regels: string[];
}

export const staat = $state<{
  ontwerp: Ontwerp;
  dekselOpen: boolean;
  weergave: "3d" | "uitslagen" | "papier";
  fout: Foutmelding | null;
}>({
  ontwerp: nieuwOntwerp(taal.huidig),
  dekselOpen: false,
  weergave: "3d",
  fout: null,
});
