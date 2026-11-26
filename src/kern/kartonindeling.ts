// Plan 0.2, hoofdstuk 9 (T10): aftekentekening van de kartondelen. Kartondelen zijn rechthoeken of (H19.1) polygonen;
// R1–R8 blijven gelden. Rechte randen geven een gedeelde snee (R6): P-platen van O5, K1 = K3.
import { maakAftekening, type Aftekening } from "./aftekenen";
import type { Plaat } from "./bouwstenen/karton";
import { deelIn, rechteRanden, TUSSENRUIMTE, type VelMaat } from "./indeling";
import type { PapierDeel } from "./papier";
import { teSnijden, type Stukregel, type Stuklijst } from "./stuklijst";
import type { Uitslagdeel } from "./uitslag";

/** E3 (voorstel): standaard vel grijsbord 1000 × 700 (70 × 100 cm). */
export const GRIJSBORD: VelMaat = { breedte: 1000, hoogte: 700 };

function rechthoek(p: Plaat, label: string): PapierDeel {
  // H19.1, M11: een polygoon ligt met zijn omvattende rechthoek op het vel; de snijlijn is de polygoon
  const contour = p.vorm
    ? p.vorm.map(([x, y]) => ({ x, y }))
    : [
        { x: 0, y: 0 },
        { x: p.lengte, y: 0 },
        { x: p.lengte, y: p.breedte },
        { x: 0, y: p.breedte },
      ];
  const uitslag: Uitslagdeel = {
    naam: "plaat",
    laag: "karton",
    methode: "rechthoek",
    breedte: p.lengte,
    hoogte: p.breedte,
    contour,
    vouwlijnen: [],
    hulpvouwen: [],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: null,
  };
  return {
    id: `karton:${label}`,
    laag: "karton",
    naam: p.code,
    label,
    b: p.lengte,
    h: p.breedte,
    looprichting: null,
    uitslag,
    randen: rechteRanden(contour, p.lengte, p.breedte),
  };
}

/** Label per exemplaar: blok-id als de regel gesplitst is (H14, G1), anders code + volgnummer. */
function labels(p: Plaat | Stukregel): string[] {
  const s = p as Partial<Stukregel>;
  if (s.blokken && s.blokken.length === p.aantal) return s.blokken;
  const naam = s.label ?? p.code;
  return Array.from({ length: p.aantal }, (_, i) => (p.aantal > 1 ? `${naam}${i + 1}` : naam));
}

/** Alle kartondelen (aantal uitgeschreven) op zo weinig mogelijk vellen grijsbord; één aftekening per vel. */
export function kartonAftekeningen(platen: (Plaat | Stukregel)[], vel: VelMaat = GRIJSBORD): Aftekening[] {
  const delen = platen.flatMap((p) => labels(p).map((label) => rechthoek(p, label)));
  if (delen.length === 0) return [];
  for (let n = 1; n <= 12; n++) {
    const vellen = Array.from({ length: n }, () => vel);
    const indeling = deelIn(delen, vellen, TUSSENRUIMTE);
    if (!indeling.gelukt) continue;
    const perId = new Map(delen.map((d) => [d.id, d]));
    return vellen
      .map((v, i) =>
        maakAftekening(
          v,
          indeling.plaatsingen.filter((p) => p.vel === i).map((p) => ({ deel: perId.get(p.id)!, x: p.x, y: p.y, b: p.b, h: p.h, gedraaid: p.gedraaid })),
        ),
      )
      .filter((a) => a.delen.length > 0);
  }
  return [];
}

/** H14, E6, E7: grijsbordindeling uit de effectieve stuklijst, één reeks vellen per dikte (dunste eerst). */
export function grijsbordPerDikte(s: Stuklijst, vel: VelMaat = GRIJSBORD): { dikte: number; aftekeningen: Aftekening[] }[] {
  const delen = teSnijden(s);
  const dikten = [...new Set(delen.map((d) => d.dikte))].sort((a, b) => a - b);
  return dikten.map((dikte) => ({ dikte, aftekeningen: kartonAftekeningen(delen.filter((d) => d.dikte === dikte), vel) }));
}
