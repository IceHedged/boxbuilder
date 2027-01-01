// H27, 27.35 BO9, BO11, BO12, BO13 (0.9.12, aanvulling 1): de kruisjes van de boorgaten op de aftekentekening van het
// grijsbord en op de print 1:1. De plaatsen komen van de vorm (de aansluiting `boorgaten`, BO8): per code van een
// kartondeel de punten op de plaat. Dit bestand kent geen vorm. Zuivere functies, geen DOM. Alle maten in mm.
import { opVel, type Aftekening } from "../kern/aftekenen";
import { inVeelhoek } from "../kern/cricut/meetkunde";
import { plaatLabels } from "../kern/kartonindeling";
import type { Stuklijst } from "../kern/stuklijst";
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
 * BO11 (0.9.12, nakijkronde E, bevinding 1): kettingmaten. Waar begint de maat van het gat op plaats `eigen` (langs een
 * zijde van het deel, lengte `zijde`)? Bij de rand van het deel (`begin`: de kant van 0, of de andere), of bij het
 * dichtstbijzijnde kruisje dat daartussen op dezelfde lijn ligt. Zo loopt geen maatlijn door een ander kruisje en staat
 * elk getal tussen zijn eigen twee punten. `buren`: de plaatsen van alle kruisjes op die lijn (ook `eigen`). Een rij van
 * drie of meer gaten op gelijke afstanden (een strip) is één ketting vanaf de kant van 0; `nul`: daar is een rand.
 */
export function ketting(eigen: number, zijde: number, begin: boolean, buren: readonly number[], nul = true): number {
  const rij = [...buren].sort((p, q) => p - q);
  const gelijk = nul && rij.length > 2 && rij.slice(1).every((p, i) => Math.abs(p - rij[i]! - (rij[1]! - rij[0]!)) < 0.01);
  const vanNul = gelijk || begin;
  const tussen = rij.filter((p) => (vanNul ? p < eigen - 1e-6 : p > eigen + 1e-6));
  return vanNul ? Math.max(0, ...tussen) : Math.min(zijde, ...tussen);
}

/**
 * BO11: de kruisjes van de boorgaten van de delen op dit vel (velcoördinaten), elk met twee maten: van de dichtstbijzijnde
 * staande rand en van de dichtstbijzijnde liggende rand van het deel tot het midden van het kruisje. Ligt er op die lijn
 * al een ander kruisje, dan begint de maat daar (een kettingmaat, `ketting`). Het deel ligt op het vel met zijn draaiing (SM13), zoals een gat (OP5). Een plaat met een `vorm` (een wand met een uitsparing, een
 * handvatschot) ligt zoals haar vorm: daar ligt y = 0 boven op het vel (zoals `gatenOpVel` en het snijbestand).
 * BO12: zonder boorgaten: leeg.
 */
export function kruisjesOpVel(a: Aftekening, boorgaten: BoorgatenPerCode | undefined, stuklijst: Pick<Stuklijst, "karton" | "vrij">, stukLetter = false): GatOpVel[] {
  if (!boorgaten) return [];
  const uit: GatOpVel[] = [];
  const metVorm = new Set([...stuklijst.karton, ...stuklijst.vrij].filter((p) => p.vorm).flatMap((p) => plaatLabels(p, stukLetter)));
  for (const d of a.delen) {
    const lijst = boorgaten[d.deel.naam];
    const u = d.deel.uitslag;
    if (!lijst?.length || !u) continue;
    const L = u.breedte;
    const B = u.hoogte;
    // het boorgat telt y vanaf de onderrand; een rechthoek telt y omlaag, een plaat met een vorm ligt zoals haar vorm (BO11)
    const V = (y: number) => (metVorm.has(d.label) ? y : B - y);
    const T = (x: number, y: number): Punt => opVel({ x, y: V(y) }, u, d.x, d.y, d.draai);
    const opPlaat = (x: number, y: number) => inVeelhoek({ x, y: V(y) }, u.contour);
    // BO11: vanaf de dichtstbijzijnde rand: een korte maatlijn; is die rand daar weg (een uitsparing), dan vanaf de andere
    const rand = (dichtst: boolean, hier: boolean, daar: boolean) => (dichtst ? hier || !daar : hier && !daar);
    // een deel met een eigen maat (vrij boetseren) waar het gat niet meer op ligt: geen kruisje (zoals het snijbestand)
    const er = lijst.filter((g) => opPlaat(g.x, g.y));
    for (const g of er) {
      const midden = T(g.x, g.y);
      const h = BOORKRUIS / 2;
      const links = rand(g.x <= L - g.x, opPlaat(0, g.y), opPlaat(L, g.y));
      const onder = rand(g.y <= B - g.y, opPlaat(g.x, 0), opPlaat(g.x, B));
      // op één lijn: de middens liggen hoogstens een halve arm uit elkaar, zodat de maatlijn het andere kruisje raakt
      const x0 = ketting(g.x, L, links, er.filter((q) => Math.abs(q.y - g.y) <= h).map((q) => q.x), opPlaat(0, g.y));
      const y0 = ketting(g.y, B, onder, er.filter((q) => Math.abs(q.x - g.x) <= h).map((q) => q.y), opPlaat(g.x, 0));
      uit.push({
        label: d.label,
        soort: "kruis",
        vanLinks: r1(Math.abs(g.x - x0)),
        vanOnder: r1(Math.abs(g.y - y0)),
        l: 0,
        b: 0,
        // BO9: het vierkant van 5 × 5 om het kruisje: daar ligt geen naam en geen maat
        omtrek: [
          { x: midden.x - h, y: midden.y - h },
          { x: midden.x + h, y: midden.y - h },
          { x: midden.x + h, y: midden.y + h },
          { x: midden.x - h, y: midden.y + h },
        ],
        maatLinks: { van: T(x0, g.y), naar: midden },
        maatOnder: { van: T(g.x, y0), naar: midden },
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
