// H13: bouwsteen sluiting met pen en lus.
import type { Sluiting } from "../ontwerp";
import type { SluitingResultaat } from "../templates/type";

/** S1: standaardmaten van pen, lipje en lus. */
export const PEN = { lengte: 30, breedte: 7, dikte: 3 } as const;
export const LIPJE_BREEDTE = 8;
export const LUS_BREEDTE = 6;
/** S5, BV3 (O-096-44, V663): een snede voor een lus of een lusje is de breedte van het band + 1 (6 + 1 = 7). */
export const SNEDE_SPELING = 1;
/** S5, BV3 (O-096-44, V663): de lengte van de snede voor een band van deze breedte; het band zelf blijft zo breed als het is (S1, LT5). */
export const snedeLengte = (bandBreedte: number): number => bandBreedte + SNEDE_SPELING;
/** S4: lijmvlak van het lipje ≥ 25. */
export const LIJMVLAK = 25;

/** S3: posities van de sluitingen langs een rand (afstand vanaf het begin). */
export function sluitingen(rand: number, aantal: "auto" | number = "auto"): number[] {
  // SP1: 0 sluitingen = geen sluitpennen
  if (aantal === 0) return [];
  // S3: rand < 90: 1 sluiting, in het midden (besluit gebruiker, 3 dec 2026: twee pennen van 30 op 30 van elk eind
  // overlappen daar); rand ≤ 250: 2 sluitingen; > 250: 3
  const n = aantal === "auto" ? (rand < 90 ? 1 : rand <= 250 ? 2 : 3) : aantal;
  if (n === 1) return [rand / 2];
  // S3: afstand tot het eind 0,22 × lengte, minstens 30
  const eind = Math.max(0.22 * rand, 30);
  return Array.from({ length: n }, (_, i) => eind + ((rand - 2 * eind) * i) / (n - 1));
}

/** S4: vrije lengte lipje = afstand van de klepkant tot het midden van de lus + 12. */
export function vrijeLengte(afstandKlepkantLus: number): number {
  return afstandKlepkantLus + 12;
}

/**
 * H13: sluiting als geheel. `afstand` = afstand van de klepkant tot het midden van de lus (S4);
 * een nagemeten lusplaats (S7) gaat voor. SP1 (plan 0.8.2, C): `aantal` 0 = geen sluitpennen → undefined
 * (geen pen, geen lipje, geen lus).
 */
export function bouwSluiting(s: { penAan: string; lusOp: string; rand: number; afstand: number; ontwerp?: Sluiting }): SluitingResultaat | undefined {
  if (s.ontwerp?.aantal === 0) return undefined;
  const penLengte = s.ontwerp?.penLengte ?? PEN.lengte;
  // S3 automatisch; SG6: een versleepte plaats is vastgezet (zolang het aantal gelijk is)
  const auto = sluitingen(s.rand, s.ontwerp?.aantal ?? "auto");
  const vast = s.ontwerp?.posities && s.ontwerp.posities.length === auto.length ? s.ontwerp.posities : undefined;
  const afstand = s.ontwerp?.lusPositie?.waarde ?? s.afstand;
  const vrij = vrijeLengte(afstand);
  return {
    penAan: s.penAan,
    lusOp: s.lusOp,
    posities: vast ?? auto,
    vastgezet: vast !== undefined,
    rand: s.rand,
    vrijeLengte: vrij,
    pen: { lengte: penLengte, breedte: PEN.breedte, dikte: PEN.dikte },
    // S1, S4: lipje van linnen band 8 breed: vrije lengte + lijmvlak
    lipje: { breedte: LIPJE_BREEDTE, lengte: vrij + LIJMVLAK },
    lus: { ...lus(), breedte: LUS_BREEDTE },
  };
}

/** S5: lus: 2 sneden evenwijdig aan de rand. */
export function lus(pen: { breedte: number; dikte: number } = PEN, lusBreedte = LUS_BREEDTE) {
  return {
    afstandSneden: pen.breedte + 3,
    snedeLengte: snedeLengte(lusBreedte),
    hoogte: pen.dikte + 1,
  };
}

/**
 * S5, S5a, V618 (0.9.6): de lengte van het band voor één lus: over de pen (de afstand van de sneden), twee keer omhoog en door
 * de plaat, en aan elk eind 15 plat op de binnenkant; naar boven op 1. Voorbeeld: 10 + 2 × (4 + 2) + 2 × 15 = 52.
 */
export const lusBand = (l: { afstandSneden: number; hoogte: number }, t: number): number => Math.ceil(l.afstandSneden + 2 * (l.hoogte + t) + 2 * 15 - 1e-9);

/** SG5: grenzen: ≥ 30 van het eind (S3), ≥ 40 tussen twee sluitingen; lusje ≥ 10 van de rand van het front. */
export const GRENS = { eind: 30, tussen: 40, lusjeRand: 10 } as const;

const opStap = (x: number, fijn: boolean) => (fijn ? Math.round(x * 10) / 10 : Math.round(x));

function geldig(posities: number[], rand: number): boolean {
  const s = [...posities].sort((a, b) => a - b);
  if (s[0]! < GRENS.eind - 1e-9 || s[s.length - 1]! > rand - GRENS.eind + 1e-9) return false;
  return s.every((p, i) => i === 0 || p - s[i - 1]! >= GRENS.tussen - 1e-9);
}

/**
 * SG3–SG5: sluiting i naar `doel` slepen langs de rand. Stap 1 mm (fijn = Alt: 0,1). Met symmetrie (SG4) spiegelt
 * de sluiting aan de andere kant om het midden; Shift = alleen deze. Een plaats die de grenzen breekt, schuift terug
 * tot hij past.
 */
export function sleepSluiting(posities: number[], i: number, doel: number, rand: number, opties: { symmetrie: boolean; fijn: boolean }): number[] {
  const n = posities.length;
  const j = n - 1 - i;
  const stap = opties.fijn ? 0.1 : 1;
  const zet = (x: number): number[] => {
    const uit = [...posities];
    uit[i] = x;
    if (opties.symmetrie && j !== i) uit[j] = opStap(rand - x, opties.fijn);
    return uit;
  };
  let x = opStap(doel, opties.fijn);
  const terug = Math.sign(posities[i]! - x) || 1;
  for (let k = 0; k < 100000 && !geldig(zet(x), rand); k++) x = opStap(x + terug * stap, opties.fijn);
  return geldig(zet(x), rand) ? zet(x) : [...posities];
}

/** SG5: plaats van een lusje langs het front (midden van de band, vanaf de linkerrand); stap 1 of 0,1. */
export function sleepLusje(frontLengte: number, doel: number, fijn = false): number {
  const rand = GRENS.lusjeRand + 6 / 2;
  return Math.min(frontLengte - rand, Math.max(rand, opStap(doel, fijn)));
}
