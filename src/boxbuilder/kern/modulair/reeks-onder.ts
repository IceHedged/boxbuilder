// H27, 27.33 met 27.34 V667 en V692 (ronde 0.9.6 "omzetten en herzien", versie 0.9.7, stap C1; O-096-4; LO3, V546, INV7):
// een reeks lades boven elkaar (twee of meer niveaus achter elkaar met een lade aan dezelfde kant) die tot het bovenste
// niveau van haar vak reikt, begint op het onderste niveau. Begint zij hoger, dan ligt de bovenplaat in de opening van de
// bovenste lade (INV7; gemeten op alle 108 stapelingen tot vijf niveaus binnen de kaders, in een doos van 160 × 123 × 260:
// 34 botsen, en dat zijn precies deze). Een reeks met een niveau erboven botst niet (14 gemeten) en mag. Het gereedschap
// weigert zo'n NIEUWE reeks (`ladeReeksOnder`); de bouw verandert niet: een bestand dat de reeks al heeft, wordt gebouwd
// zoals het was (MR22). Dit bestand zoekt die reeksen. Zuivere functies, geen DOM.
import { alleRuimtes, ladeIn, maakPad, niveausVan, type Modulair } from "./boom";

/**
 * V667, V692: elke reeks lades die op het bovenste niveau van haar vak eindigt en niet op het onderste begint: het pad
 * van haar onderste lade (binnen de romp) met de kant. Een losse lade op een hoger niveau is geen reeks; twee lades boven
 * elkaar aan verschillende kanten ook niet.
 */
export function reeksenBovenNiveau(m: Modulair): string[] {
  const uit: string[] = [];
  for (const x of alleRuimtes(m)) {
    x.ruimte.vakindeling.rijen.forEach((rij, ri) =>
      rij.vakken.forEach((_v, vi) => {
        const kanten = niveausVan(x.ruimte, ri, vi).map((n) => ladeIn(n)?.kant);
        const top = kanten.length - 1;
        const kant = kanten[top];
        if (kant === undefined) return;
        // de onderste lade van de reeks die op het bovenste niveau eindigt
        let onder = top;
        while (onder > 0 && kanten[onder - 1] === kant) onder--;
        if (onder > 0 && onder < top) uit.push(`${x.pad}/${maakPad([{ rij: ri, vak: vi, niveau: onder }])}:${kant}`);
      }),
    );
  }
  return uit;
}
