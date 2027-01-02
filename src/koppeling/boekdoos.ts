// Plan 0.7, S7, N6 (4.4): van de steekbinding naar een doos van Boxbuilder. Vanaf 0.9.17 loopt dat via KaftCraft.
// BD3: binnenmaat = boek + speling volgens het regeldocument van Boxbuilder:
// - chitsu (H11.7): invoer W × H × T = het boek; de template rekent de ruimte (W + 2, H + 2, T + 1);
// - clamshell O3a (H11.6): invoer L × W × T = het boek; de template rekent de ruimte (L + 2, W + 1, T + 1);
// KC:KS11 (0.9.17): de doos met kraag is hier vervallen; de template zelf blijft in Boxbuilder, en een oud bestand opent nog.
import { vertaal } from "../i18n";
import type { Boekbron, Ontwerp, Parameter } from "../boxbuilder/kern/ontwerp";
import { nieuwOntwerpVan } from "../boxbuilder/kern/templates";
import { proevenVan } from "../stab/kern/naaiproef";
import { sizesOf, type Patroon } from "../stab/kern/patroon";

export type Doossoort = "chitsu" | "clamshell";
export const DOOSSOORTEN: Doossoort[] = ["clamshell", "chitsu"];

/** Het boek: de rugmaat is de hoogte van kop tot staart; de breedte staat niet in het patroon (BD2). */
export type Boek = Omit<Boekbron, "soort">;

const gebruiker = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });

/** BD3: een nieuw Boxbuilder-ontwerp voor het boek, met de titel "Doos voor <titel>" en de verwijzing (BD4). */
export function doosVoorBoek(b: Boek, soort: Doossoort, taal: "nl" | "en"): Ontwerp {
  const naam = `${vertaal(taal, "koppeling.doosVoor")} ${b.titel}`;
  const bron: Boekbron = { soort: "steekbinding", ...b };
  if (soort === "chitsu") {
    const o = nieuwOntwerpVan("chitsu", taal, "A", naam);
    return { ...o, bron, parameters: { ...o.parameters, W: gebruiker(b.breedte), H: gebruiker(b.maat), T: gebruiker(b.dikte) } };
  }
  const o = nieuwOntwerpVan("o3a", taal, undefined, naam);
  return { ...o, bron, parameters: { ...o.parameters, L: gebruiker(b.maat), W: gebruiker(b.breedte), T: gebruiker(b.dikte) } };
}

const FORMAAT: Record<number, number> = { 148: 105, 210: 148, 297: 210 };
/** KC:KR11: de breedte van een boek bij een rugmaat: A6, A5 en A4; een andere rug is de korte zijde van een gulden snede, op hele mm. */
export const standaardBreedte = (rug: number): number => FORMAAT[rug] ?? Math.round((rug * (1 + Math.sqrt(5))) / 2);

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

// ── KC:KS5: de breedte die de gebruiker voor een boek koos ──

const BREEDTE = "bound.kaft.breedte";
/** De breedte van het venster van vóór 0.9.17; zij kent de rugmaat niet. */
const OUDE_BREEDTE = "bound.doos.breedte";
type Opslag = Pick<Storage, "getItem" | "setItem">;
const sleutel = (patroon: string, maat: number) => `${BREEDTE}.${patroon}.${maat}`;

/** Eerst de breedte voor dit patroon en deze rugmaat; de oude breedte telt alleen als het patroon één rugmaat heeft. */
export function leesBreedte(p: Patroon, maat: number, opslag: Opslag | undefined = globalThis.localStorage): number | null {
  for (const k of [sleutel(p.name, maat), ...(sizesOf(p).length === 1 ? [`${OUDE_BREEDTE}.${p.name}`] : [])]) {
    const w = Number(opslag?.getItem(k));
    if (w > 0) return w;
  }
  return null;
}
export function bewaarBreedte(patroon: string, maat: number, breedte: number, opslag: Opslag | undefined = globalThis.localStorage): void {
  try {
    opslag?.setItem(sleutel(patroon, maat), String(breedte));
  } catch {
    /* vol: dan geldt de keuze alleen nu */
  }
}
