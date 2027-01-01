// H2.2, TW1–TW6 (hotfix 0.9.13): de strook rondom in twee stukken, voor een strook die langer is dan elk vel. Zuiver, geen DOM.
// Alle maten in mm.
import { NADEN, normaliseer, STROOK_OVERLAP, STROOK_OVERMAAT, type Lijn, type Maat, type Punt, type Uitslagdeel } from "../uitslag";
import { knipX, type Wandmaten } from "./vormen";
import type { Opening } from "./vlakken";

const EPS = 1e-9;
const RONDOM = ["achter", "rechts", "voor", "links"] as const;

/** TW3: bij deze hoek (tussen wand `a` en de wand erna) ligt geen opening binnen de omslag o. Van buiten gezien ligt x0 rechts op de strook (MD15). */
function hoekVrij(a: Opening["wand"], b: Opening["wand"], openingen: readonly Opening[], wand: (w: Opening["wand"]) => number, o: number, t: number): boolean {
  return openingen.every((op) => {
    const [x0, x1] = [op.x0 ?? t, op.x1 ?? wand(op.wand) - t];
    if (op.wand === a && x0 < o + STROOK_OVERLAP) return false;
    return !(op.wand === b && wand(b) - x1 < o + STROOK_OVERLAP);
  });
}

/** Het stuk van een lijn tussen `van` en `tot`. */
function knipLijn(l: Lijn, van: number, tot: number): Lijn[] {
  const [a, b] = l.van.x <= l.naar.x ? [l.van, l.naar] : [l.naar, l.van];
  if (Math.abs(a.x - b.x) < EPS) return a.x > van + EPS && a.x < tot - EPS ? [{ van: { ...l.van }, naar: { ...l.naar } }] : [];
  if (b.x <= van + EPS || a.x >= tot - EPS) return [];
  const op = (x: number): Punt => ({ x, y: a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x) });
  return [{ van: a.x < van ? op(van) : { ...a }, naar: b.x > tot ? op(tot) : { ...b } }];
}

/**
 * TW1, TW2: de strook rondom (`strookRondom`, `bouwStrook`), geknipt op één hoek van de doos. Het eerste stuk heeft aan beide
 * einden de overlap en gaat eerst op de doos; het tweede stuk heeft aan beide einden 2 overmaat en eindigt na het drogen op de
 * hoekribben. Van de toegestane hoeken (TW3) kiest de app die met het kortste langste stuk. Null: de strook kan niet in tweeën
 * (een wand ontbreekt, of bij elke hoek ligt een opening).
 */
export function strookInTweeen(delen: Uitslagdeel[], m: Maat, maat: Wandmaten, openingen: readonly Opening[] = []): Uitslagdeel[] | null {
  const u = delen.find((d) => d.naam === "strook");
  const flap = u?.flappen[0];
  if (!u || !flap || u.drieWanden) return null;
  const { t, o } = m;
  const begin = NADEN.indexOf(flap.naad);
  const kanten = RONDOM.map((_, k) => RONDOM[(k + begin) % 4]!);
  const lengte = (w: Opening["wand"]) => maat[RONDOM.indexOf(w)]!;
  const overlap = Math.max(...flap.vorm.map((q) => q.x));
  const ribben = [1, 2, 3].map((k) => ({ k, x: overlap + kanten.slice(0, k).reduce((s, w) => s + lengte(w), 0) }));
  const langste = (x: number) => Math.max(x + STROOK_OVERLAP, u.breedte - x + STROOK_OVERMAAT);
  const knip = ribben.filter(({ k }) => hoekVrij(kanten[k - 1]!, kanten[k]!, openingen, lengte, o, t)).sort((p, q) => langste(p.x) - langste(q.x))[0];
  if (!knip) return null;
  const { k, x: rib } = knip;

  const stuk = (van: number, tot: number, contour: Punt[], wanden: Opening["wand"][], flappen: Uitslagdeel["flappen"], extra: Lijn[]): Uitslagdeel => {
    const lijnen = (ls: Lijn[] | undefined) => (ls ?? []).flatMap((l) => knipLijn(l, van, tot));
    const { gatRanden, sneden, volleOpening, wandVolgorde: _, ...rest } = u;
    const vol = volleOpening?.filter((w) => wanden.includes(w));
    return normaliseer({
      ...rest,
      contour,
      // (de ribbe waar het tweede stuk eindigt, is daar geen vouw maar de snijlijn na het drogen)
      vouwlijnen: lijnen(u.vouwlijnen).filter((l) => !extra.some((e) => Math.abs(l.van.x - e.van.x) < EPS && Math.abs(l.naar.x - e.van.x) < EPS)),
      hulpvouwen: lijnen(u.hulpvouwen),
      naDrogenSnijden: [...extra, ...lijnen(u.naDrogenSnijden)],
      flappen,
      ...(gatRanden && lijnen(gatRanden).length ? { gatRanden: lijnen(gatRanden) } : {}),
      ...(sneden && lijnen(sneden).length ? { sneden: lijnen(sneden) } : {}),
      ...(vol?.length ? { volleOpening: vol } : {}),
      scharnierWanden: wanden,
    });
  };

  // TW2: het eerste stuk: de inkeping en het verstek bij de hoek blijven, zoals aan het begin van de strook
  const tot = rib + STROOK_OVERLAP;
  const ys = flap.vorm.map((q) => q.y);
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const flap2 = { naad: NADEN[(begin + k) % 4]!, vorm: [{ x: rib, y: y0 }, { x: tot, y: y0 }, { x: tot, y: y1 }, { x: rib, y: y1 }] };
  const eerste = stuk(0, tot, knipX(u.contour, 0, tot), kanten.slice(0, k), [flap, flap2], []);

  // TW2: het tweede stuk: aan het begin recht, met 2 overmaat, zoals aan het eind van de strook
  const van = rib - STROOK_OVERMAAT;
  const vrij = rib + Math.max(t, o - t);
  const contour = [{ x: van, y: 0 }, ...knipX(u.contour, rib, u.breedte).filter((q) => q.x > vrij + EPS), { x: van, y: u.hoogte }];
  const tweede = stuk(van, u.breedte, contour, kanten.slice(k), [], [{ van: { x: rib, y: 0 }, naar: { x: rib, y: u.hoogte } }]);
  return [eerste, tweede, ...delen.filter((d) => d !== u)];
}
