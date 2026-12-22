// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5): herstel na de controle van stap F, het zware deel (MT50: eerst rood
// in de matrixgroep `lade-*` met de nieuwe reeks, zie tests/h27-matrix-095.test.ts). Per ontwerp de beeldcontrole die
// rood was; alleen de nieuwe keuzes van 0.9.5 krijgen het herstel (G22, V455):
// - BC2b (overig.ts, `lusjeStap`): het lusje door de gleuf van een lade met een frontplaat, een ruimte of in een losse
//   bak kiest de camera met zicht (`kiesZicht`, zoals V474 bij een LK-groep); bij het vastlijmen binnen wordt een schot
//   van de lade dat de uiteinden bedekt laag afgesneden (`snijTotZicht`, V428; B8: het lusje ná de schotten van LR1);
// - BC37 (greep.ts, `knopBeelden`): de knop op een frontplaat: haar buitenkant is het doel (geen geest; de maten
//   beginnen op haar rand), en de camera kiest het zicht;
// - BC2c (bekleden/index.ts): het buitenvel van de bak van een doos met zo'n lade: elk vouwbeeld kiest de camera met
//   zicht als de geest afdekt (O5-1, V406; de oude ontwerpen houden hun beelden en BEKEND_094);
// - BC3 (stand.ts, `dekselMaten`): het losse deksel buiten de baan van een lade rechts (zie h27-095-herstel-f2.test.ts).
import { describe, expect, it } from "vitest";
import { matrix095Lades, proefNieuw, telling } from "./helpers/composities";

const reeks = matrix095Lades();

describe("herstel na de controle van stap F: de beeldcontroles van de nieuwe ontwerpen", () => {
  it.each([
    ["modulair-lade-001@standaard", "BC2b"], // lade achter in een losse bak, met een bakje: het lusje
    ["modulair-lade-011@groot", "BC2b"], // twee lades links naast elkaar, frontplaat met lusje
    ["modulair-lade-025@groot", "BC2b"], // LK-groep van 3 achter, vakken in de onderste lade: het lusje vastlijmen
    ["modulair-lade-033@groot", "BC2b"], // twee lades links naast elkaar, frontplaat van 1,5
    ["modulair-lade-019@groot", "BC37"], // LK-groep van 3 links met een knop op een frontplaat van 4
    ["modulair-lade-018@groot", "BC2c"], // Magneetdoos, lade links met een frontplaat van 4: het buitenvel van de bak
    ["modulair-lade-026@groot", "BC2c"], // scharnier, LK-groep van 2 rechts
    ["modulair-lade-035@groot", "BC2c"], // Magneetdoos, twee lades voor naast elkaar met een niveau
    ["modulair-lade-012@klein", "BC3"], // bak met deksel, lade rechts met een frontplaat: het deksel in "klaar, open"
  ])("%s: geen %s, en geen andere tellende fout", (id, code) => {
    const c = reeks.find((x) => x.id === id)!;
    const uit = proefNieuw(c);
    const t = telling(uit.fouten);
    expect(t[code] ?? 0, code).toBe(0);
    expect(uit.bc2c).toEqual([]);
    expect(Object.entries(t).filter(([k, n]) => n > 0 && !k.startsWith("bekend")).map(([k]) => k)).toEqual([]);
  }, 60000);
});
