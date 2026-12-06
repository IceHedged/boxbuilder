// Plan 0.8, H25.10: de 19 kaarten met de standaardmaten en de twee app-exports uit de analyse (fixtures 0.8).
import { readFileSync } from "node:fs";
import { leesOntwerp } from "../../src/boxbuilder/kern/bestand";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { KAARTEN, nieuwOntwerpVan } from "../../src/boxbuilder/kern/templates";
import { vertaal, type Sleutel } from "../../src/i18n";

export const FIXTURES_08 = ["scharnierdoos-li150", "bakkentoren-3-lagen-bak1-sier2"];

export function fixture08(naam: string): Ontwerp {
  const x = leesOntwerp(readFileSync(`tests/fixtures/0.8/${naam}.boxbuilder`, "utf8"));
  if (!x.ok) throw new Error(naam);
  return x.ontwerp;
}

/**
 * Bouwplan 0.8.5 (3.5, MM12): de kaarten van 0.8.5 (Magneetdoos en de groep Modulair) horen niet bij "de 19 kaarten"
 * van 0.8. Hun referenties komen na het akkoord bij STOP 2 (stap L), in een eigen lijst.
 */
export const TEMPLATES_085: readonly string[] = ["magneetdoos", "modulair"];

export function kaarten08(): { naam: string; o: Ontwerp }[] {
  const uit = KAARTEN.filter((k) => !TEMPLATES_085.includes(k.template)).map((k) => ({ naam: k.preset ? `${k.template}-${k.preset}` : k.template, o: nieuwOntwerpVan(k.template, "nl", k.preset, vertaal("nl", k.naam as Sleutel)) }));
  return [...uit, ...FIXTURES_08.map((n) => ({ naam: n, o: fixture08(n) }))];
}
