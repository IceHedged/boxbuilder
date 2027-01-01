// Onderhoud 0.9.9, H9: het register van de vormen, de laag van het paneel: per basisinvoer het paneel van de vorm in
// Eigenschappen › Basisdoos, en de id's van zijn velden (een weigering staat direct onder haar veld, V574 (2)).
import type { Component, Snippet } from "svelte";
import type { Gereedschap } from "../../kern/modulair/gereedschap";
import type { BasisInvoer } from "../../kern/modulair/romp-bediening";
import type { Blok3D } from "../../kern/ruimte";
import type { Ontwerp } from "../../kern/ontwerp";
import Ladetoren from "../../vormen/ladetoren/paneel.svelte";
import ZwenkOpbouw from "../../vormen/zwenk/OpbouwBediening.svelte";
import Zwenk from "../../vormen/zwenk/paneel.svelte";

export interface VormpaneelProps<I> {
  invoer: I;
  /** Een gereedschap proberen: de reden van een weigering komt onder het veld `bij` te staan. */
  probeer: (g: Gereedschap, pad: string, tekst: string, bij?: string | null) => void;
  foutVan: (id: string) => string | undefined;
  foutOnder: Snippet<[string]>;
}

export const VORMPANELEN: Partial<Record<BasisInvoer["soort"], Component<VormpaneelProps<never>>>> = { ladetoren: Ladetoren, zwenk: Zwenk };
export const VORMVELDEN: readonly string[] = ["zwenk-hb", "zwenk-splitpen", "ladetoren-dm", "ladetoren-lade", "ladetoren-ladevak", "ladetoren-greep"];

/** 27.35, BD1 (0.9.12): wat het venster Opbouw aan de bediening van een vorm geeft. */
export interface OpbouwpaneelProps {
  ontwerp: Ontwerp;
  /** Het venster kiest een cel, of (een pad dat op de tilde eindigt) de romp waarin gewerkt wordt. */
  kies: (pad: string | null) => void;
  /** Eén gereedschap door `pasToe` (één stap Ongedaan maken); een weigering staat bij de muis en geeft false. */
  doe: (g: Gereedschap, pad: string, naam: string) => boolean;
  /** BD2, BD4 (0.9.12): het pad van de romp waarin gewerkt wordt (zoals `kies` het krijgt); de bediening toont haar eigenschappen. */
  romp?: string | null;
  /** BD1 (0.9.12): de vrije plaatsen in 3D laten oplichten (de geest van MU4); null: niets meer. */
  wijs?: (geest: { nieuw: Blok3D[]; weg: Blok3D[] } | null) => void;
  /** BD2 (0.9.12): de laatste klik met Kiezen in 3D: het blok, en het nummer van de klik; een deel zonder ruimte kiest de bediening zelf. */
  geklikt?: { blok?: string; n: number } | null;
}
/** 27.35, BD1 (0.9.12): per basisinvoer de bediening van de vorm boven de boom van het venster Opbouw; ontbreekt: alleen de boom. */
export const OPBOUWPANELEN: Partial<Record<BasisInvoer["soort"], Component<OpbouwpaneelProps>>> = { zwenk: ZwenkOpbouw };
