// H27, GP3 (vanaf 0.8.6, bouwplan 0.8.6 6.6, stap K): halve maan en duimuitsparing. Een uitsparing (H30, OP1) in de
// bovenrand van een plaat: een halve cirkel, als veelhoek met een boog in stappen van 10°, zoals D7 (H19.4). Lade: in
// het front; losse bak: in de twee korte wanden. De bekleding volgt BK4 (polygoonUitslag). Alleen de bouwsteen; de
// module kiest waar (GP1). Zuiver, geen DOM. Alle maten in mm.
import type { PolyDeel } from "../bekleding/schuin";
import { BOOGSTAP } from "../templates/d7-middenklep";
import type { Plaat, Punt2 } from "./karton";
import { OPENING } from "./opening";
import { boogVan, type Boogregel } from "./vorm";

/** GP3 (voorstel V25): de straal van de halve maan en de duimuitsparing; vrij te geven. */
export const HALVE_MAAN = 10;

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/** GP3, VV1, V364: de boog van de halve maan: stappen van 10° (19 punten van 0° tot 180°), ook als een zijde langer is dan 3. */
const MAAN_BOOG: Boogregel = { soort: "graden", stap: BOOGSTAP };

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
  // VV1, V364: de boog met `boogVan` (vorm.ts): langs x, de plaat in = omlaag
  const boog: Punt2[] = boogVan([midden, H], straal, 0, Math.PI, MAAN_BOOG, [[1, 0], [0, -1]]).map(([x, y]) => [r6(x), r6(y)]);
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

/** SF3, V360: de rand van een liggende plaat (x vanaf links, y vanaf de voorrand): achter = de bovenrand (y = H). */
export type PlaatRand = "achter" | "voor" | "links" | "rechts";

/**
 * GP3, SF3, V360 (O-093-4): een halve maan (de duimuitsparing van een schuifdeksel) in een rand van een liggende plaat,
 * met het midden op `midden` langs die rand (vanaf links of vanaf de voorrand; standaard het midden). `achter` is
 * precies `halveMaan`. De vorm houdt de volgorde van `halveMaan`: drie hoeken, de boog (19 punten, 0° … 180°, linksom),
 * de vierde hoek. OP3 (V17): ten minste 8 tussen de uitsparing en een zijrand; de straal kleiner dan de plaat haaks op
 * de rand; anders een fout.
 */
export function randMaan(p: Plaat, straal = HALVE_MAAN, rand: PlaatRand = "achter", midden?: number): Plaat {
  const L = p.lengte;
  const H = p.breedte;
  if (rand === "achter") return halveMaan(p, straal, midden ?? L / 2);
  const langs = rand === "voor" ? L : H;
  const haaks = rand === "voor" ? H : L;
  const m = midden ?? langs / 2;
  if (m - straal < OPENING.rand - 1e-9 || m + straal > langs - OPENING.rand + 1e-9 || straal >= haaks) {
    throw new Error(`H30, OP3: de uitsparing van ${2 * straal} × ${straal} past niet in ${p.code} (${L} × ${H}) met ${OPENING.rand} tot de zijrand`);
  }
  // het begin van de boog (0°), de richting langs de rand (u) en de richting de plaat in (n)
  const [c, u, n]: [Punt2, Punt2, Punt2] =
    rand === "voor" ? [[m, 0], [-1, 0], [0, 1]] : rand === "rechts" ? [[L, m], [0, -1], [-1, 0]] : [[0, m], [0, 1], [1, 0]];
  // VV1, V364: dezelfde boog als halveMaan (boogVan, stappen van 10°)
  const boog: Punt2[] = boogVan(c, straal, 0, Math.PI, MAAN_BOOG, [u, n]).map(([x, y]) => [r6(x), r6(y)]);
  const hoeken: Record<Exclude<PlaatRand, "achter">, [Punt2[], Punt2]> = {
    voor: [[[L, H], [0, H], [0, 0]], [L, 0]],
    rechts: [[[0, H], [0, 0], [L, 0]], [L, H]],
    links: [[[L, 0], [L, H], [0, H]], [0, 0]],
  };
  const [drie, vierde] = hoeken[rand];
  const xs = boog.map((q) => q[0]);
  const ys = boog.map((q) => q[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { ...p, vorm: [...drie, ...boog, vierde], uitsparingen: [{ x: r6(x), y: r6(y), l: r6(Math.max(...xs) - x), b: r6(Math.max(...ys) - y) }] };
}
