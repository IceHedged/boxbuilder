// H25.15, stap 3: groeperen. Elke materiaalgroep krijgt een profiel: de stukken (CM1, CM2), de mat (CM6), de rand
// (CR1), de tussenruimte (CR2) en het gereedschap (CR11, CI16). Geen DOM, geen bijwerkingen.
import { materiaalKeuze, type CricutKeuzes, type Materiaalgroep, type Profiel } from "./soorten";

export function profielVan(g: Materiaalgroep, k: CricutKeuzes): Profiel {
  // CM6, CR1, CR2: de keuze van dit materiaal, met de standaard en binnen de grenzen
  const m = materiaalKeuze(k, g.sleutel);
  return {
    sleutel: g.sleutel,
    soort: g.soort,
    // CM1, CM2: de vellen van het ontwerp; een rol staat er al als stuk van 304,8 × 609,6
    stukken: g.stukken,
    mat: m.mat,
    rand: m.rand,
    tussen: m.tussen,
    // CR11, CI16: grijsbord: het diepe mes, geen rillijn, de code met de pen (CR7a); de rest: het fijne mes en de rilpen
    gereedschap: g.soort === "grijsbord" ? { mes: "diep", rilpen: false, pen: k.pen } : { mes: "fijn", rilpen: true, pen: false },
  };
}
