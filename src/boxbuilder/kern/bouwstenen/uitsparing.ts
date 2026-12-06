// H27, GP3 (vanaf 0.8.6, bouwplan 0.8.6 6.6, stap K): halve maan en duimuitsparing. Een uitsparing (H30, OP1) in de
// bovenrand van een plaat: een halve cirkel, als veelhoek met een boog in stappen van 10°, zoals D7 (H19.4). Lade: in
// het front; losse bak: in de twee korte wanden. De bekleding volgt BK4 (polygoonUitslag). Alleen de bouwsteen; de
// module kiest waar (GP1). Zuiver, geen DOM. Alle maten in mm.
import type { PolyDeel } from "../bekleding/schuin";
import { BOOGSTAP } from "../templates/d7-middenklep";
import type { Plaat, Punt2 } from "./karton";
import { OPENING } from "./opening";

/** GP3 (voorstel V25): de straal van de halve maan en de duimuitsparing; vrij te geven. */
export const HALVE_MAAN = 10;

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/**
 * GP3: een halve maan in de bovenrand van de plaat, met het midden op `midden` (standaard het midden van de plaat).
 * De boog loopt van 0° tot 180° in stappen van 10° (BOOGSTAP van D7): 19 punten. De plaat houdt haar omvattende
 * rechthoek (lengte × breedte, OP4); `uitsparingen` noemt de omvattende rechthoek van de uitsparing (OP5).
 * H30, OP3 (V17): ten minste 8 tussen de uitsparing en een zijrand; anders een fout.
 */
export function halveMaan(p: Plaat, straal = HALVE_MAAN, midden = p.lengte / 2): Plaat {
  const L = p.lengte;
  const H = p.breedte;
  if (midden - straal < OPENING.rand - 1e-9 || midden + straal > L - OPENING.rand + 1e-9 || straal >= H) {
    throw new Error(`H30, OP3: de uitsparing van ${2 * straal} × ${straal} past niet in ${p.code} (${L} × ${H}) met ${OPENING.rand} tot de zijrand`);
  }
  const boog: Punt2[] = [];
  for (let g = 0; g <= 180; g += BOOGSTAP) {
    const h = (g * Math.PI) / 180;
    boog.push([r6(midden + straal * Math.cos(h)), r6(H - straal * Math.sin(h))]);
  }
  const vorm: Punt2[] = [[0, 0], [L, 0], [L, H], ...boog, [0, H]];
  return { ...p, vorm, uitsparingen: [{ x: r6(midden - straal), y: r6(H - straal), l: r6(2 * straal), b: r6(straal) }] };
}

/** GP3: de duimuitsparing in een korte wand van een losse bak: dezelfde vorm als de halve maan. */
export const duimuitsparing = halveMaan;

/**
 * GP3, BK4: het polygoondeel van een plaat met een halve maan voor de uitslag: omslag `o` aan elke rand, ook langs de
 * boog (BK4: inkepingen om de 10°, tot t van de boog). `boog` geeft de boog een eigen omslag (K8: 10 bij een open rand).
 */
export function halveMaanDeel(naam: string, p: Plaat, o: number, boog = o): PolyDeel {
  const punten = p.vorm ?? [[0, 0], [p.lengte, 0], [p.lengte, p.breedte], [0, p.breedte]];
  const H = p.breedte;
  // rand i = punt i → i + 1; een rand op de boog heeft een punt onder de bovenrand
  const omslag = punten.map((a, i) => {
    const b = punten[(i + 1) % punten.length]!;
    const opBoog = (a[1] < H - 1e-9 && a[1] > 1e-9) || (b[1] < H - 1e-9 && b[1] > 1e-9);
    return opBoog ? boog : o;
  });
  return { naam, punten, omslag, aantal: p.aantal };
}
