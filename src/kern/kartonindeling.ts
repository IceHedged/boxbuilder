// Plan 0.2, hoofdstuk 9 (T10): aftekentekening van de kartondelen. Kartondelen zijn rechthoeken;
// R1–R8 blijven gelden. Rechte randen geven een gedeelde snee (R6): P-platen van O5, K1 = K3.
import { maakAftekening, type Aftekening } from "./aftekenen";
import type { Plaat } from "./bouwstenen/karton";
import { deelIn, rechteRanden, TUSSENRUIMTE, type VelMaat } from "./indeling";
import type { PapierDeel } from "./papier";
import type { Uitslagdeel } from "./uitslag";

/** E3 (voorstel): standaard vel grijsbord 1000 × 700 (70 × 100 cm). */
export const GRIJSBORD: VelMaat = { breedte: 1000, hoogte: 700 };

function rechthoek(p: Plaat, label: string): PapierDeel {
  const contour = [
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

/** Alle kartondelen (aantal uitgeschreven) op zo weinig mogelijk vellen grijsbord; één aftekening per vel. */
export function kartonAftekeningen(platen: Plaat[], vel: VelMaat = GRIJSBORD): Aftekening[] {
  const delen = platen.flatMap((p) =>
    Array.from({ length: p.aantal }, (_, i) => rechthoek(p, p.aantal > 1 ? `${p.code}${i + 1}` : p.code)),
  );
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
