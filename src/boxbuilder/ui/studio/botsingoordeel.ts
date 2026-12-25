// KB5, RP4 (27.31; 0.9.6, stap D; V576): de botsingscontrole tijdens het ontwerpen, voor de web worker van de controle
// (handleiding.worker.ts). Een doos met meer rompen (toren, zwenkniveaus, ladetoren) beweegt in fasen: `kb5Van` loopt de
// hele baan af en geeft de paren die botsen. Dat kost 60 tot 150 ms (de voorbeelden) en loopt daarom in de worker, na
// de rust van 400 ms: het typen wacht er niet op. Elk ander ontwerp: undefined (daar loopt KB5 niet). Geen DOM.
import { kb5Van, type BaanBotsing } from "../../kern/botsing-baan";
import { meerRompen } from "../../kern/modulair/rompen";
import type { Ontwerp } from "../../kern/ontwerp";
import { berekenTemplate } from "../../kern/templates";

export interface BotsingOordeel {
  botsingen: BaanBotsing[];
  /** De rekentijd van de botsingscontrole (ms, afgerond). */
  kbMs: number;
}

/** De botsingen van het ontwerp en de rekentijd; mislukt de controle of loopt KB5 hier niet: undefined. */
export function werkerBotsing(ontwerp: Ontwerp, nu: () => number = () => performance.now()): BotsingOordeel | undefined {
  if (ontwerp.template !== "modulair" || !meerRompen(ontwerp)) return undefined;
  try {
    const t0 = nu();
    const uit = kb5Van(berekenTemplate(ontwerp));
    return uit ? { botsingen: uit, kbMs: Math.round(nu() - t0) } : undefined;
  } catch {
    return undefined;
  }
}
