// Onderhoud 0.9.9, H9: het register van de vormen, de laag van het paneel: per basisinvoer het paneel van de vorm in
// Eigenschappen › Basisdoos, en de id's van zijn velden (een weigering staat direct onder haar veld, V574 (2)).
import type { Component, Snippet } from "svelte";
import type { Gereedschap } from "../../kern/modulair/gereedschap";
import type { BasisInvoer } from "../../kern/modulair/romp-bediening";
import Zwenk from "../../vormen/zwenk/paneel.svelte";

export interface VormpaneelProps<I> {
  invoer: I;
  /** Een gereedschap proberen: de reden van een weigering komt onder het veld `bij` te staan. */
  probeer: (g: Gereedschap, pad: string, tekst: string, bij?: string | null) => void;
  foutVan: (id: string) => string | undefined;
  foutOnder: Snippet<[string]>;
}

export const VORMPANELEN: Partial<Record<BasisInvoer["soort"], Component<VormpaneelProps<never>>>> = { zwenk: Zwenk };
export const VORMVELDEN: readonly string[] = ["zwenk-hb", "zwenk-splitpen"];
