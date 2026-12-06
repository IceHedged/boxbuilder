// Bouwplan H1 en regeldocument H7: app en handleiding in Nederlands en Engels.
import nl from "./nl.json";
import en from "./en.json";

export const talen = ["nl", "en"] as const;
export type Taal = (typeof talen)[number];
export type Sleutel = keyof typeof nl;

const teksten: Record<Taal, Record<Sleutel, string>> = { nl, en };

export function isTaal(waarde: unknown): waarde is Taal {
  return typeof waarde === "string" && (talen as readonly string[]).includes(waarde);
}

/**
 * Geeft de tekst voor een sleutel; valt terug op Nederlands, dan op de sleutel zelf.
 * H27, MH4 (vanaf 0.8.5): een sleutel met een nummer die niet bestaat ("onderdeel.losseBak2", "deel.modulair.MA1"),
 * leest de sleutel met "#" op de plaats van elk getal ("onderdeel.losseBak#") en vult {n1}, {n2} … in.
 */
export function vertaal(taal: Taal, sleutel: Sleutel): string {
  const direct = teksten[taal][sleutel] ?? teksten.nl[sleutel];
  if (direct !== undefined) return direct;
  const nummers: string[] = [];
  const patroon = (sleutel as string).replace(/\d+/g, (n) => (nummers.push(n), "#")) as Sleutel;
  const tekst = nummers.length ? (teksten[taal][patroon] ?? teksten.nl[patroon]) : undefined;
  return tekst === undefined ? sleutel : tekst.replace(/\{n(\d+)\}/g, (heel, i: string) => nummers[Number(i) - 1] ?? heel);
}

/** Kiest een starttaal uit een taalcode van het systeem, bijv. "en-GB" → "en". */
export function starttaal(systeemtaal: string | undefined): Taal {
  const code = systeemtaal?.slice(0, 2).toLowerCase();
  return isTaal(code) ? code : "nl";
}

/** Vult {naam}-velden in een tekst, bijv. vul("min. {m}", { m: "18" }). */
export function vul(tekst: string, waarden: Record<string, string>): string {
  return tekst.replace(/\{(\w+)\}/g, (heel, naam: string) => waarden[naam] ?? heel);
}

/** Getal in de schrijfwijze van de taal (nl: 112,5; en: 112.5), max. 2 decimalen. */
export function getal(taal: Taal, waarde: number): string {
  return new Intl.NumberFormat(taal === "nl" ? "nl-NL" : "en-GB", {
    maximumFractionDigits: 2,
    useGrouping: false,
  }).format(waarde);
}
