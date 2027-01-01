// H27, 27.31 EG1, MD21 (0.9.12: verplaatst uit eigen-module.ts): het vouwkarton van een eigen module in het ontwerp waar zij komt.
// Zonder import van de gereedschappen: ook een vorm mag dit gebruiken. Zuivere functies, geen DOM.
import type { Ontwerp, Papiersoort } from "../ontwerp";
import { STANDAARD_VOUWKARTON, STANDAARD_VOUWKARTON_EN } from "../vouwkarton";
import type { EigenModule } from "./eigen-module";

/** Een kopie zonder gedeelde objecten (ook van een reactief ontwerp van de UI: geen structuredClone). */
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/**
 * EG1, MD21: de kopie van het vouwkarton van de module komt in het ontwerp als het daar nog niet staat (op naam). Een
 * ontwerp zonder eigen vouwkarton krijgt eerst de standaard op de eerste plaats: een inzet zonder eigen materiaal houdt
 * zo het vouwkarton dat zij had (`vouwkartonVan`: zonder naam het eerste van het ontwerp, anders de standaard).
 */
export function metVouwkarton(o: Ontwerp, module: EigenModule): Ontwerp {
  const soorten = o.papiersoorten ?? [];
  const eigen = soorten.filter((p) => p.soort === "vouwkarton");
  const nieuw = (module.vouwkarton ?? []).filter((v) => !eigen.some((p) => p.naam === v.naam));
  if (!nieuw.length) return o;
  const erbij: Papiersoort[] = eigen.length ? [] : [kopie(o.taal === "en" ? STANDAARD_VOUWKARTON_EN : STANDAARD_VOUWKARTON)];
  for (const v of nieuw) if (!erbij.some((p) => p.naam === v.naam)) erbij.push(kopie(v));
  // elk id is uniek in het ontwerp (de bekleding verwijst met het id naar een papiersoort)
  const ids = new Set(soorten.map((p) => p.id));
  const uit = erbij.map((p) => {
    let id = p.id;
    for (let i = 2; ids.has(id); i++) id = `${p.id}-${i}`;
    ids.add(id);
    return { ...p, id };
  });
  return { ...o, papiersoorten: [...soorten, ...uit] };
}
