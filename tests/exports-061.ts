// Plan 0.6.1, W9: de exports van 27 nov (boxbuilder.dev/exports_0.6) opnieuw, met dezelfde instellingen. De instellingen
// zijn afgeleid uit de PDF's (buitenmaat en stuklijst); het vrij-bestand is het bestand zelf (exportkeuze: Doorvoeren).
import { readFileSync } from "node:fs";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { vertaal, type Sleutel } from "../src/i18n";
import { pasToe, vertaalOntwerp } from "../src/boxbuilder/kern/vrij/vertaal";

const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
const ind = (r: number, v: number) => ({ vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: Array.from({ length: r }, () => ({ aandeel: 1, vakken: Array.from({ length: v }, () => ({ aandeel: 1 })) })) } });

function met(o: Ontwerp, parameters: Record<string, number>, segmenten: Record<string, ReturnType<typeof ind>> = {}): Ontwerp {
  for (const [k, w] of Object.entries(parameters)) o.parameters[k] = par(w);
  return vulBekleding({ ...o, segmenten: { ...(o.segmenten ?? {}), ...segmenten } });
}

export function exports061(): { naam: string; o: Ontwerp }[] {
  const vrij = leesOntwerp(readFileSync("tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder", "utf8"));
  if (!vrij.ok) throw new Error("vrij-bestand");
  return [
    { naam: "Bakkentoren – diagonaal open N", o: met(nieuwOntwerpVan("bakkentoren", "nl", undefined, "Bakkentoren – diagonaal open"), { n: 4, H: 100 }, { laag1: ind(2, 2) }) },
    { naam: "Bakkentoren – vierkant open N", o: met(nieuwOntwerpVan("bakkentoren", "nl", "d5", "Bakkentoren – vierkant open"), { n: 8, hb: 30, hd: 42 }) },
    { naam: "Clamshell met lade N", o: met(nieuwOntwerpVan("o3", "nl", undefined, "Clamshell met lade"), {}, { bakBoven: ind(2, 1), lade1: ind(2, 2) }) },
    { naam: "Clamshell met lade_vrij", o: pasToe(vrij.ontwerp, vertaalOntwerp(vrij.ontwerp)) },
    { naam: "KabinetN", o: met(nieuwOntwerpVan("o4", "nl", undefined, "Kabinet"), {}) },
    { naam: "Kubus – diagonale klep N", o: met(nieuwOntwerpVan("d3", "nl", undefined, "Kubus – diagonale klep"), { L: 200, W: 114, H: 80 }) },
    { naam: "Ladekast N", o: met(nieuwOntwerpVan("o5", "nl", undefined, "Ladekast"), {}, { lade1: ind(2, 2), lade2: ind(2, 2), lade3: ind(2, 2) }) },
    { naam: "Ladekast met diagonale deuren N", o: met(nieuwOntwerpVan("d2", "nl", undefined, "Ladekast met diagonale deuren"), { n: 5 }) },
    { naam: "Middenklep met kopkappen N", o: met(nieuwOntwerpVan("d7", "nl", undefined, "Middenklep met kopkappen"), {}) },
    { naam: "Veelhoekbak N", o: met(nieuwOntwerpVan("veelhoek", "nl", undefined, "Veelhoekbak"), { W: 100, Hi: 100, bovenkant: 2 }) },
  ];
}

/**
 * Plan 0.6, Z10: elke kaart van de templatekeuze (8.1: ook Pennenbak, Chitsu A/B/C, beide bakkentorens), plus het
 * kabinet met 2 sierpapieren, chitsu A met sierpapier buiten, O1 met deksel en de veelhoekbak met opgezet deksel en
 * met kraag + deksel.
 */
export function gevallen(): { naam: string; o: Ontwerp }[] {
  const uit: { naam: string; o: Ontwerp }[] = [];
  for (const k of KAARTEN) {
    const naam = k.preset ? `${k.template}-${k.preset}` : k.template;
    uit.push({ naam, o: nieuwOntwerpVan(k.template, "nl", k.preset, vertaal("nl", k.naam as Sleutel)) });
  }
  const sier = (o: Ontwerp, vlak: string, rol: string) => {
    const p = o.papiersoorten!.find((x) => x.naam === rol)!;
    o.bekleding = (o.bekleding ?? []).map((b) => (b.vlakken === vlak ? { ...b, papier: p.id } : b));
    return o;
  };
  uit.push({ naam: "o4-twee-sierpapieren", o: sier(nieuwOntwerpVan("o4", "nl", undefined, "Kabinet – twee sierpapieren"), "romp.buiten", "Sierpapier 2") });
  uit.push({ naam: "chitsu-A-sierpapier-buiten", o: sier(nieuwOntwerpVan("chitsu", "nl", "A", "Chitsu A – sierpapier buiten"), "kast.buiten", "Sierpapier 1") });
  const o1 = nieuwOntwerpVan("o1", "nl", undefined, "Vakkenbak met deksel");
  o1.parameters.deksel = par(1);
  uit.push({ naam: "o1-deksel", o: vulBekleding(o1) });
  for (const [naam, bovenkant] of [["veelhoek-opgezet", 1], ["veelhoek-kraag", 2]] as const) {
    const o = nieuwOntwerpVan("veelhoek", "nl", undefined, naam);
    o.parameters.bovenkant = par(bovenkant);
    uit.push({ naam, o: vulBekleding(o) });
  }
  // Plan 0.6.1, W9: ook de exports van 27 nov opnieuw, met dezelfde instellingen (tests/exports-061.ts)
  for (const x of exports061()) uit.push({ naam: `export-${x.naam}`, o: x.o });
  return uit;
}
