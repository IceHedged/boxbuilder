// H5.1 (plan 0.8.3, E2): samen plaatsen voor de indeling van papier, linnen en grijsbord. Een samengesteld deel is voor
// de indeling een gewoon PapierDeel (SM6: een rechthoek krijgt de rechte randen van R6); na de indeling wordt het weer
// zijn leden (SM11). Zuiver.
import { rechteRanden } from "./indeling";
import type { PapierDeel } from "./papier";
import { isSamengesteld, maakParen, pakUit, type Draai, type OpVel, type PaarDeel, type PaarOpties, type SamengesteldDeel } from "./paren";
import type { Punt, Uitslagdeel } from "./uitslag";

interface Omhulsel extends PaarDeel {
  deel: PapierDeel;
}

/** Ligt punt z op het stuk p → q (eindpunten meegerekend)? */
function opStuk(z: Punt, p: Punt, q: Punt): boolean {
  const l = Math.hypot(q.x - p.x, q.y - p.y);
  if (l < 1e-9) return false;
  const afstand = Math.abs((q.x - p.x) * (z.y - p.y) - (q.y - p.y) * (z.x - p.x)) / l;
  const t = ((z.x - p.x) * (q.x - p.x) + (z.y - p.y) * (q.y - p.y)) / (l * l);
  return afstand < 1e-6 && t > -1e-9 && t < 1 + 1e-9;
}

/**
 * SM10: papier en linnen: een zijde waar een vouwlijn (of een lijn "na drogen snijden") op uitkomt, is de rand van een
 * omslag of flap en doet niet mee. Grijsbord heeft geen vouwlijnen: elke zijde doet mee.
 */
function snijzijden(u: Uitslagdeel): boolean[] | undefined {
  const punten = [...u.vouwlijnen, ...u.naDrogenSnijden].flatMap((l) => [l.van, l.naar]);
  if (punten.length === 0) return undefined;
  return u.contour.map((p, i) => {
    const q = u.contour[(i + 1) % u.contour.length]!;
    return !punten.some((z) => opStuk(z, p, q));
  });
}

/** SM6: een samengesteld deel als PapierDeel voor de indeling. */
function alsPapierDeel(s: SamengesteldDeel<Omhulsel>): PapierDeel {
  const leden = s.leden.map((l) => ({ ...l, deel: l.deel.deel }));
  const eerste = leden[0]!.deel;
  const u = eerste.uitslag!;
  // SM6: een volle rechthoek krijgt zijn vier hoekpunten als contour (punten op een rechte zijde vallen weg)
  const contour =
    s.vulling > 1 - 1e-6
      ? [
          { x: 0, y: 0 },
          { x: s.b, y: 0 },
          { x: s.b, y: s.h },
          { x: 0, y: s.h },
        ]
      : s.contour;
  const uitslag: Uitslagdeel = {
    naam: u.naam,
    laag: u.laag,
    methode: u.methode,
    breedte: s.b,
    hoogte: s.h,
    contour,
    vouwlijnen: [],
    hulpvouwen: [],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: s.looprichting,
  };
  return {
    id: s.id,
    laag: eerste.laag,
    naam: leden.map((l) => l.deel.naam).join("+"),
    label: leden.map((l) => l.deel.label ?? l.deel.naam).join("+"),
    b: s.b,
    h: s.h,
    looprichting: s.looprichting,
    uitslag,
    // SM6, R6: een rechthoek deelt zijn rechte randen met buren
    randen: rechteRanden(contour, s.b, s.h),
    paar: { ...s, leden },
  };
}

/**
 * SM2–SM12: de delen met paren: een deel dat met een ander deel een goed paar vormt, wordt één samengesteld deel.
 * `aantal` = het aantal samengestelde delen (0: dezelfde lijst, de indeling hoeft niet nog eens).
 */
export function metParen(delen: PapierDeel[], opties: PaarOpties): { delen: PapierDeel[]; aantal: number } {
  const mee = delen.filter((d) => d.uitslag && !d.vrij?.length);
  if (mee.length < 2) return { delen, aantal: 0 };
  const omhulsels: Omhulsel[] = mee.map((d) => {
    const zijden = snijzijden(d.uitslag!);
    return { id: d.id, b: d.b, h: d.h, contour: d.uitslag!.contour, looprichting: d.looprichting, ...(zijden ? { snijzijden: zijden } : {}), deel: d };
  });
  const uit = maakParen(omhulsels, opties);
  const paren = uit.filter((x): x is SamengesteldDeel<Omhulsel> => isSamengesteld(x));
  if (paren.length === 0) return { delen, aantal: 0 };
  const inPaar = new Set(paren.flatMap((p) => p.leden.map((l) => l.deel.id)));
  return { delen: [...delen.filter((d) => !inPaar.has(d.id)), ...paren.map(alsPapierDeel)], aantal: paren.length };
}

/** SM11: plaatsingen met samengestelde delen uitpakken; elk lid krijgt zijn eigen plaats, id en draai. */
export function pakPapierUit<P extends { deel: PapierDeel; x: number; y: number; b: number; h: number; gedraaid: boolean; draai?: Draai; id?: string }>(
  lijst: P[],
): (P & { draai: Draai; paar?: string })[] {
  return lijst.flatMap((p) => {
    const paar = p.deel.paar;
    if (!paar) return [{ ...p, draai: p.draai ?? (p.gedraaid ? 90 : 0) }];
    return pakUit<PapierDeel, OpVel<PapierDeel | SamengesteldDeel<PapierDeel>>>([{ deel: paar, x: p.x, y: p.y, gedraaid: p.gedraaid, ...(p.draai !== undefined ? { draai: p.draai } : {}) }]).map((u) => ({
      ...p,
      deel: u.deel,
      x: u.x,
      y: u.y,
      b: u.b,
      h: u.h,
      gedraaid: u.gedraaid,
      draai: u.draai,
      paar: paar.id,
      ...(p.id !== undefined ? { id: u.deel.id } : {}),
    }));
  });
}

/** SM14: lengte van de gedeelde schuine sneden binnen de samengestelde delen. */
export function gedeeldBinnen(delen: PapierDeel[]): number {
  return delen.reduce((som, d) => som + (d.paar?.gedeeld ?? []).reduce((s, g) => s + Math.hypot(g.naar.x - g.van.x, g.naar.y - g.van.y), 0), 0);
}
