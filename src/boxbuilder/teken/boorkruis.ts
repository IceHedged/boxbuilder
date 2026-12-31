// H27, 27.35 BO9, BO11, BO12, BO13 (0.9.12, aanvulling 1): de kruisjes van de boorgaten op de aftekentekening van het
// grijsbord en op de print 1:1. De plaatsen komen van de vorm (de aansluiting `boorgaten`, BO8): per code van een
// kartondeel de punten op de plaat. Dit bestand kent geen vorm. Zuivere functies, geen DOM. Alle maten in mm.
import { opVel, type Aftekening } from "../kern/aftekenen";
import type { Punt } from "../kern/uitslag";
import type { GatOpVel } from "./aftekentekening";

/** BO9: het kruisje: twee lijnen van 5 mm, haaks, met het midden op het midden van het gat. */
export const BOORKRUIS = 5;

/** BO8: per code van een kartondeel de boorgaten van één exemplaar: x vanaf de linkerrand, y vanaf de onderrand, d = de doorsnee. */
export type BoorgatenPerCode = Readonly<Record<string, readonly { x: number; y: number; d: number }[]>>;

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);
/** H1.1: het getoonde getal op 0,1; de plaats van het kruisje blijft exact. */
const r1 = (n: number) => Math.round(n * 10) / 10 + 0;

/**
 * BO11: de kruisjes van de boorgaten van de delen op dit vel (velcoördinaten), elk met twee maten: van de dichtstbijzijnde
 * staande rand en van de dichtstbijzijnde liggende rand van het deel tot het midden van het kruisje. Het deel ligt op het
 * vel met zijn draaiing (SM13), zoals een gat (OP5). BO12: zonder boorgaten: leeg.
 */
export function kruisjesOpVel(a: Aftekening, boorgaten?: BoorgatenPerCode): GatOpVel[] {
  if (!boorgaten) return [];
  const uit: GatOpVel[] = [];
  for (const d of a.delen) {
    const lijst = boorgaten[d.deel.naam];
    const u = d.deel.uitslag;
    if (!lijst?.length || !u) continue;
    const L = u.breedte;
    const B = u.hoogte;
    // de plaat telt y vanaf de onderrand; de uitslag en het vel tellen y omlaag
    const T = (x: number, y: number): Punt => opVel({ x, y: B - y }, u, d.x, d.y, d.draai);
    for (const g of lijst) {
      // een deel met een eigen maat (vrij boetseren) waar het gat niet meer op ligt: geen kruisje
      if (g.x < 0 || g.x > L || g.y < 0 || g.y > B) continue;
      const midden = T(g.x, g.y);
      const h = BOORKRUIS / 2;
      // BO11: vanaf de dichtstbijzijnde rand: een korte maatlijn
      const links = g.x <= L - g.x;
      const onder = g.y <= B - g.y;
      uit.push({
        label: d.label,
        soort: "kruis",
        vanLinks: r1(links ? g.x : L - g.x),
        vanOnder: r1(onder ? g.y : B - g.y),
        l: 0,
        b: 0,
        // BO9: het vierkant van 5 × 5 om het kruisje: daar ligt geen naam en geen maat
        omtrek: [
          { x: midden.x - h, y: midden.y - h },
          { x: midden.x + h, y: midden.y - h },
          { x: midden.x + h, y: midden.y + h },
          { x: midden.x - h, y: midden.y + h },
        ],
        maatLinks: { van: T(links ? 0 : L, g.y), naar: midden },
        maatOnder: { van: T(g.x, onder ? 0 : B), naar: midden },
        midden,
      });
    }
  }
  return uit;
}

/** BO11: de doorsneden van de boorgaten van de delen op dit vel, oplopend (voor de zin "Boor op elk kruisje …"); zonder boorgaten: leeg. */
export function boorDoorsneden(a: Aftekening, boorgaten?: BoorgatenPerCode): number[] {
  if (!boorgaten) return [];
  return [...new Set(a.delen.flatMap((d) => (boorgaten[d.deel.naam] ?? []).map((g) => g.d)))].sort((x, y) => x - y);
}

/** BO9: het kruisje als SVG: twee lijnen van 5 mm × de schaal, evenwijdig aan de randen van het deel, om `midden` (paginacoördinaten). */
export function boorkruisSvg(midden: Punt, schaal: number): string {
  const h = (BOORKRUIS / 2) * schaal;
  const { x, y } = midden;
  return `<path d="M${n3(x - h)} ${n3(y)} L${n3(x + h)} ${n3(y)} M${n3(x)} ${n3(y - h)} L${n3(x)} ${n3(y + h)}" fill="none" stroke="#111" stroke-width="0.25" data-boorgat="kruis"/>`;
}
