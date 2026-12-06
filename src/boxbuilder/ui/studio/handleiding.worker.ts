// H27, bouwplan 0.8.5 MU11 (AR9): de web worker van de controle tijdens het ontwerpen. Hij rekent het ontwerp uit
// (`berekenTemplate`), maakt het beeldmodel en draait de beeldcontrole: dezelfde proef als de matrix
// (kern/instructie/proef.ts, G6: geen tweede weg naar een oordeel). De kern heeft geen DOM; de tekenlaag geeft alleen
// de zin als tekst, de volgorde van de vlakken en het aantal regels.
import { getal, vertaal, vul, type Sleutel, type Taal } from "../../../i18n";
import { oordeel, type ProefFout } from "../../kern/instructie/proef";
import { veelhoekenVan } from "../../kern/instructie/raster";
import type { Ontwerp } from "../../kern/ontwerp";
import { berekenTemplate } from "../../kern/templates";
import { bspStukken } from "../../teken/bsp";
import { breek, type HandleidingTeksten } from "../../teken/handleiding";
import { BLAD, zinTekst } from "../../teken/stapblad";

export interface ControleVraag {
  nr: number;
  ontwerp: Ontwerp;
  taal: Taal;
}
export type ControleUitkomst = { nr: number; mislukt: true } | { nr: number; mislukt?: false; fouten: ProefFout[]; bekend: number; ms: number };

const werker = self as unknown as { onmessage: ((e: MessageEvent<ControleVraag>) => void) | null; postMessage: (u: ControleUitkomst) => void };

werker.onmessage = (e) => {
  const { nr, ontwerp, taal } = e.data;
  try {
    const t0 = performance.now();
    const tk: HandleidingTeksten = { t: (sleutel, waarden) => vul(vertaal(taal, sleutel as Sleutel), waarden ?? {}), g: (n) => getal(taal, n) };
    const u = oordeel(ontwerp, berekenTemplate(ontwerp), {
      tekst: (t) => zinTekst(tk, t as Parameters<typeof zinTekst>[1]),
      volgorde: (b) => bspStukken(veelhoekenVan(b), b.camera),
      // BC22: het smalste kader van de pagina (3 kolommen met "Nodig") is 73 mm breed
      regels: (z) => breek(z, 73 - 1, BLAD.zin).length,
    });
    werker.postMessage({ nr, ...u, ms: Math.round(performance.now() - t0) });
  } catch {
    werker.postMessage({ nr, mislukt: true });
  }
};
