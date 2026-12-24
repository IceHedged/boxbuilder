// H27, bouwplan 0.8.5 MU11 (AR9): de web worker van de controle tijdens het ontwerpen. Hij rekent het ontwerp uit
// (`berekenTemplate`), maakt het beeldmodel en draait de beeldcontrole: dezelfde proef als de matrix
// (kern/instructie/proef.ts, G6: geen tweede weg naar een oordeel). Het rekenen staat in handleidingoordeel.ts
// (bouwplan 0.8.8, SD24: de meetopdracht `npm run meet` gebruikt dezelfde functie).
import type { Taal } from "../../../i18n";
import type { ProefFout } from "../../kern/instructie/proef";
import type { Ontwerp } from "../../kern/ontwerp";
import { werkerOordeel } from "./handleidingoordeel";
import type { BaanBotsing } from "../../kern/botsing-baan";
import { werkerBotsing } from "./botsingoordeel";

export interface ControleVraag {
  nr: number;
  ontwerp: Ontwerp;
  taal: Taal;
}
export type ControleUitkomst = { nr: number; mislukt: true } | { nr: number; mislukt?: false; fouten: ProefFout[]; bekend: number; ms: number; botsingen?: BaanBotsing[]; kbMs?: number };

const werker = self as unknown as { onmessage: ((e: MessageEvent<ControleVraag>) => void) | null; postMessage: (u: ControleUitkomst) => void };

werker.onmessage = (e) => {
  const { nr, ontwerp, taal } = e.data;
  try {
    const t0 = performance.now();
    const u = werkerOordeel(ontwerp, taal);
    const ms = Math.round(performance.now() - t0);
    // KB5, RP4 (0.9.6, stap D; V576): de botsingscontrole van een doos met meer rompen, na het oordeel (botsingoordeel.ts)
    werker.postMessage({ nr, ...u, ms, ...(werkerBotsing(ontwerp) ?? {}) });
  } catch {
    werker.postMessage({ nr, mislukt: true });
  }
};
