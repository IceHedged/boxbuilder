// H27, 27.31 RP1 met DR6 en LC2 (V634; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G; O-096-65): de eigen ruimte van een
// cel op het bovenste niveau die zelf een dek draagt (DR6: de schotten dragen dat dek), reikt tot aan dat dek. Wat het
// bovenste niveau van een vak daarin vult (een dek, een lade met haar vaste dek van LC2, een losse bak), ligt in het dek
// van de cel (INV1). In een doos met meer rompen weigert het gereedschap zo'n NIEUWE combinatie (`vakOnderDek`; `dekOnderDek` is de oudere weigering van V120); een doos
// met één romp loopt door de code van vóór 0.9.6 (G22; O-096-71). Dit bestand zoekt die vakken. Zuivere functies, geen DOM.
import { alleRuimtes, bakIn, celOp, ladeIn, maakPad, niveausVan, type Modulair } from "./boom";

/**
 * V634: de cellen (hun pad binnen de romp) op het bovenste niveau van een vak in een eigen ruimte, onder het dek van de
 * cel van die ruimte, met een dek, een lade of een losse bak. Een niveau lager in het vak ligt onder een tussenbodem en
 * telt niet; een cel met een niveau erboven (een tussenbodem op de schotten) ook niet: daar ligt het dek van het vak eronder.
 */
export function volOnderDek(m: Modulair): string[] {
  const uit: string[] = [];
  for (const x of alleRuimtes(m)) {
    if (!x.cel) continue;
    const cel = celOp(m, x.pad);
    if (!cel || !cel.niveau.dek || cel.stap.niveau !== cel.niveaus.length - 1) continue;
    x.ruimte.vakindeling.rijen.forEach((rij, ri) =>
      rij.vakken.forEach((_v, vi) => {
        const niveaus = niveausVan(x.ruimte, ri, vi);
        const top = niveaus[niveaus.length - 1]!;
        if (top.dek || ladeIn(top) || bakIn(top)) uit.push(`${x.pad}/${maakPad([{ rij: ri, vak: vi, niveau: niveaus.length - 1 }])}`);
      }),
    );
  }
  return uit;
}
