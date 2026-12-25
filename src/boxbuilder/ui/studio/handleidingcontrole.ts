// H27, bouwplan 0.8.5 MU11 (AR9): de controle van de handleiding tijdens het ontwerpen: na elke wijziging 400 ms rust,
// dan één vraag aan de web worker (handleiding.worker.ts). Eén vraag tegelijk; alleen het antwoord op het laatste
// ontwerp telt. Zolang het oordeel niet bij het ontwerp op het scherm hoort, is de staat "bezig". Geen DOM, geen worker
// hier: `stuur` en `meld` komen van de Studio (tests/h27-controle.test.ts).
import type { BaanBotsing } from "../../kern/botsing-baan";
import type { ProefFout } from "../../kern/instructie/proef";

/** MU11: de rust na een wijziging, in ms. */
export const RUST_MS = 400;

export interface ControleAntwoord {
  fouten: ProefFout[];
  bekend: number;
  /** De rekentijd in de worker. */
  ms: number;
  /**
   * KB5, RP4 (0.9.6, stap D; V576): de botsingscontrole van een doos met fasen (toren, zwenkniveaus, ladetoren): de paren
   * die botsen en de rekentijd. Ontbreekt bij elk ander ontwerp (daar loopt KB5 niet).
   */
  botsingen?: BaanBotsing[];
  kbMs?: number;
}

export interface ControleStaat extends ControleAntwoord {
  /** "onbekend": de worker zelf faalde; dat is geen "goed". */
  soort: "bezig" | "goed" | "fout" | "onbekend";
}

const LEEG: ControleAntwoord = { fouten: [], bekend: 0, ms: 0 };

/**
 * SD19, SD8 (bouwplan 0.8.8): met `breekAf` breekt een wijziging de vraag af waaraan de worker nog rekent (de Studio
 * stopt de worker en start een nieuwe, tijdens de rust). Dan duurt het van de laatste wijziging tot het oordeel ten
 * hoogste de rust plus één rekentijd. Zonder `breekAf`: de vraag gaat uit zodra het lopende antwoord er is (0.8.7).
 */
export function maakControle<O>(opties: { stuur: (nr: number, ontwerp: O) => void; meld: (s: ControleStaat) => void; breekAf?: () => void }) {
  let nr = 0;
  let lopend: number | null = null;
  let laatste: O | undefined;
  /** Het ontwerp is gewijzigd na de laatste vraag. */
  let vuil = false;
  /** De rust is om, maar de worker rekent nog: de vraag gaat uit zodra het antwoord er is. */
  let rijp = false;
  let klok: ReturnType<typeof setTimeout> | undefined;
  let gestopt = false;

  function vraag(): void {
    nr++;
    lopend = nr;
    vuil = false;
    rijp = false;
    opties.stuur(nr, laatste as O);
  }
  function klaar(n: number, s: ControleStaat): void {
    if (gestopt || n !== lopend) return;
    lopend = null;
    if (rijp) return vraag();
    // de rust loopt nog: het oordeel hoort niet meer bij het ontwerp op het scherm
    if (vuil) return;
    opties.meld(s);
  }
  return {
    wijzig(ontwerp: O): void {
      if (gestopt) return;
      laatste = ontwerp;
      vuil = true;
      // SD19: de vraag waaraan de worker rekent, hoort niet meer bij het ontwerp: afbreken (het antwoord telt niet)
      if (lopend !== null && opties.breekAf) {
        opties.breekAf();
        lopend = null;
        rijp = false;
      }
      opties.meld({ soort: "bezig", ...LEEG });
      clearTimeout(klok);
      klok = setTimeout(() => (lopend === null ? vraag() : (rijp = true)), RUST_MS);
    },
    antwoord(n: number, a: ControleAntwoord): void {
      klaar(n, { soort: a.fouten.length ? "fout" : "goed", ...a });
    },
    mislukt(n: number): void {
      klaar(n, { soort: "onbekend", ...LEEG });
    },
    stop(): void {
      gestopt = true;
      clearTimeout(klok);
    },
  };
}
