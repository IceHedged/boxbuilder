// Plan 0.7, S7, N6 (4.4): "Maak een doos voor dit boek": van de steekbinding naar Boxbuilder.
// BD3: binnenmaat = boek + speling volgens het regeldocument van Boxbuilder:
// - chitsu (H11.7): invoer W × H × T = het boek; de template rekent de ruimte (W + 2, H + 2, T + 1);
// - clamshell O3a (H11.6): invoer L × W × T = het boek; de template rekent de ruimte (L + 2, W + 1, T + 1);
// - doos met kraag: invoer is de binnenmaat van de bak (A1); de inhoudsregel van het regeldocument is
//   Li = inhoud + 2k + 1 met k = t + 2p (de kraag binnen in de bak); de hoogte = dikte + 1.
import { vertaal } from "../i18n";
import type { Boekbron, Ontwerp, Parameter } from "../boxbuilder/kern/ontwerp";
import { nieuwOntwerpVan } from "../boxbuilder/kern/templates";
import { dikten } from "../boxbuilder/kern/templates/gemeen";
import { proevenVan } from "../stab/kern/naaiproef";
import type { Patroon } from "../stab/kern/patroon";

export type Doossoort = "chitsu" | "kraagdoos" | "clamshell";
export const DOOSSOORTEN: Doossoort[] = ["chitsu", "kraagdoos", "clamshell"];

/** Het boek: de rugmaat is de hoogte van kop tot staart; de breedte staat niet in het patroon (BD2). */
export type Boek = Omit<Boekbron, "soort">;

const gebruiker = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;

/** BD3: een nieuw Boxbuilder-ontwerp voor het boek, met de titel "Doos voor <titel>" en de verwijzing (BD4). */
export function doosVoorBoek(b: Boek, soort: Doossoort, taal: "nl" | "en"): Ontwerp {
  const naam = `${vertaal(taal, "koppeling.doosVoor")} ${b.titel}`;
  const bron: Boekbron = { soort: "steekbinding", ...b };
  if (soort === "chitsu") {
    const o = nieuwOntwerpVan("chitsu", taal, "A", naam);
    return { ...o, bron, parameters: { ...o.parameters, W: gebruiker(b.breedte), H: gebruiker(b.maat), T: gebruiker(b.dikte) } };
  }
  if (soort === "clamshell") {
    const o = nieuwOntwerpVan("o3a", taal, undefined, naam);
    return { ...o, bron, parameters: { ...o.parameters, L: gebruiker(b.maat), W: gebruiker(b.breedte), T: gebruiker(b.dikte) } };
  }
  const o = nieuwOntwerpVan("kraagdoos", taal, undefined, naam);
  const { t, p } = dikten(o);
  const k = t + 2 * p;
  return {
    ...o,
    bron,
    parameters: { ...o.parameters, Li: gebruiker(r6(b.maat + 2 * k + 1)), Wi: gebruiker(r6(b.breedte + 2 * k + 1)), Hi: gebruiker(r6(b.dikte + 1)) },
  };
}

/** De genaaide dikte van een patroon voor een maat: de laatst gemeten (naaiproef, N4), anders die van het patroon. */
export function dikteVanPatroon(p: Patroon, maat: number): number {
  const proef = proevenVan(p).filter((x) => x.size === maat).at(-1);
  return proef?.thickness ?? Number((p as Record<string, unknown>).block ?? 5);
}

/** BD4: is de dikte van het boek veranderd sinds de doos gemaakt is? */
export function dikteVeranderd(bron: Boekbron, p: Patroon): { was: number; nu: number } | null {
  const nu = dikteVanPatroon(p, bron.maat);
  return Math.abs(nu - bron.dikte) > 1e-9 ? { was: bron.dikte, nu } : null;
}
