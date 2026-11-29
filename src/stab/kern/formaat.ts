// Plan 0.7.2, deel G (FW1–FW10): rugmaat en bindingsdiepte van een bestaand patroon wijzigen. Geen DOM, geen bijwerkingen:
// de invoer verandert niet; het resultaat is een nieuw patroonbestand in dezelfde vorm (B4, FW10).
import { kloonJson, sleutels, zetVolgorde } from "./json";
import { EDGE_TOL, Ontwerp, OntwerpFout, STUDIO_DEFAULTS, type P } from "./ontwerp";
import { expand, isInstance, sizesOf, type Patroon } from "./patroon";
import { pyRound } from "./py";

type Obj = Record<string, unknown>;

/** FW2: de grenzen van een eigen maat. */
export const RUG_MIN = 50;
export const RUG_MAX = 1000;
export const DIEPTE_MIN = 5;
export const DIEPTE_MAX = 200;

/** FW3: de methode langs de rug. "verdelen" kan alleen bij een patroon met motieven en een layout. */
export type MethodeRug = "verdelen" | "schalen" | "kop" | "midden" | "staart";
/** FW4: de methode in de diepte. */
export type MethodeDiepte = "vast" | "schalen";

export interface FormaatOpties {
  rug: number;
  diepte: number;
  langsRug: MethodeRug;
  inDiepte: MethodeDiepte;
  /** FW2: bij een patroon met meer maten: de maat die verandert (standaard de eerste). */
  maat?: number;
  /** FW2: "Maat toevoegen": de oude maat blijft. */
  toevoegen?: boolean;
}

export interface FormaatResultaat {
  patroon: Patroon;
  /** De nieuwe rugmaat (ook bij een patroon met motieven, dat geen eigen `spine` heeft). */
  rug: number;
  diepte: number;
  /** FW6: de gaten buiten de rug of buiten de bindingsdiepte (nummers). */
  rood: Set<number>;
  /** FW5: de grootste afwijking in mm na het springen naar het raster (0 als er niets sprong). */
  afwijking: number;
}

const fout = (code: string, waarden: Record<string, string | number> = {}) => new OntwerpFout(code, waarden);
const rond = (v: number) => pyRound(v, 6);

/** FW3: heeft het patroon motieven en een layout? Dan kan de kern het opnieuw uitbreiden. */
export const kanVerdelen = (p: Patroon): boolean => !isInstance(p) && typeof p.layout === "object" && p.layout !== null;
/** FW3: de standaardmethode: opnieuw verdelen met een layout, anders vast in het midden. */
export const standaardMethode = (p: Patroon): MethodeRug => (kanVerdelen(p) ? "verdelen" : "midden");
/** FW2: de rugmaten van het patroon, in de volgorde van het bestand. */
export const maten = (p: Patroon): number[] => sizesOf(p);
/** FW2: de bindingsdiepte die de Studio nu gebruikt. */
export const huidigeDiepte = (p: Patroon): number => Ontwerp.vanPatroon(p).depth;
/** FW8: de titel van een kopie. */
export const kopieTitel = (p: Patroon, rug: number): string => `${(p.title as string | undefined) || p.name} ${rug}`;

function controleer(p: Patroon, o: FormaatOpties) {
  if (!(o.rug >= RUG_MIN && o.rug <= RUG_MAX)) throw fout("formaatRug", { min: RUG_MIN, max: RUG_MAX });
  if (!(o.diepte >= DIEPTE_MIN && o.diepte <= DIEPTE_MAX)) throw fout("formaatDiepte", { min: DIEPTE_MIN, max: DIEPTE_MAX });
  if (o.langsRug === "verdelen" && !kanVerdelen(p)) throw fout("formaatVerdelen");
  if (o.toevoegen && !kanVerdelen(p)) throw fout("formaatToevoegen");
  // een patroon met motieven heeft geen eigen gaten om te schuiven of te schalen: alleen opnieuw verdelen
  if (!isInstance(p) && (o.langsRug !== "verdelen" || o.inDiepte !== "vast")) throw fout("formaatMethode");
}

// ------------------------------------------------------------------------------------------ layout (opnieuw verdelen)
/** De bron van de dichtheid: de gekozen maat, anders de dichtstbijzijnde maat. */
function bronMaat(namen: string[], nieuw: number, maat: number | undefined, toevoegen: boolean): string {
  if (!toevoegen && maat !== undefined && namen.includes(String(maat))) return String(maat);
  return [...namen].sort((a, b) => Math.abs(Number(a) - nieuw) - Math.abs(Number(b) - nieuw))[0]!;
}

/** Een map per maat ("210" → waarde) opnieuw samenstellen: de maat die verandert op zijn plaats, een nieuwe maat achteraan. */
function zetMaat<T>(map: Record<string, T>, bron: string, nieuw: string, waarde: T, toevoegen: boolean): Record<string, T> {
  const volgorde = sleutels(map);
  let uit: [string, T][] = volgorde.map((k) => [k, map[k]!]);
  if (toevoegen) uit.push([nieuw, waarde]);
  else if (nieuw === bron) uit = uit.map(([k, v]) => (k === bron ? [k, waarde] : [k, v]));
  else if (nieuw in map) uit = uit.filter(([k]) => k !== bron); // de nieuwe maat staat al in het bestand: die blijft zoals hij is
  else uit = uit.map(([k, v]) => (k === bron ? [nieuw, waarde] : [k, v]));
  const res = Object.fromEntries(uit) as Record<string, T>;
  zetVolgorde(res, uit.map(([k]) => k));
  return res;
}

function verdeel(p: Patroon, o: FormaatOpties): Patroon {
  const lay = p.layout as Obj;
  const nieuw = String(o.rug);
  const toevoegen = !!o.toevoegen;
  const namen = sizesOf(p).map(String);
  if (toevoegen && namen.includes(nieuw)) throw fout("formaatBestaat", { maat: o.rug });
  const bron = bronMaat(namen, o.rug, o.maat, toevoegen);
  const bestaatAl = !toevoegen && nieuw !== bron && namen.includes(nieuw);

  const uit = kloonJson(p) as Obj;
  const l = uit.layout as Obj;
  const dichtheid = (n: number) => Math.max(1, Math.round((n * o.rug) / Number(bron)));
  if (lay.count && !bestaatAl) {
    const count = lay.count as Record<string, number>;
    const n = nieuw in count ? count[nieuw]! : dichtheid(count[bron] ?? Object.values(count)[0]!);
    l.count = zetMaat(count, bron, nieuw, n, toevoegen);
  } else if (lay.count && bestaatAl) l.count = zetMaat(lay.count as Record<string, number>, bron, nieuw, 0, false);
  if (lay.placements) {
    const pls = lay.placements as Record<string, { motif: string; x: number }[]>;
    if (bestaatAl) l.placements = zetMaat(pls, bron, nieuw, [], false);
    else if (nieuw in pls) l.placements = kloonJson(pls);
    else {
      const van = pls[bron] ?? Object.values(pls)[0]!;
      const n = dichtheid(van.length);
      const pitch = o.rug / n;
      const nieuwe = Array.from({ length: n }, (_, k) => ({ motif: van[k % van.length]!.motif, x: rond(pitch * (k + 0.5)) }));
      l.placements = zetMaat(pls, bron, nieuw, nieuwe, toevoegen);
    }
  }
  if (p.unit) {
    const unit = p.unit as Record<string, number>;
    const u = unit[bron];
    if (u !== undefined && !(nieuw in unit) && !bestaatAl) uit.unit = zetMaat(unit, bron, nieuw, u, toevoegen);
    else if (bestaatAl) uit.unit = zetMaat(unit, bron, nieuw, u ?? 1, false);
  }
  return uit as Patroon;
}

// ------------------------------------------------------------------------------------------ getekend patroon
interface Afbeelding {
  x: (x: number) => number;
  y: (y: number) => number;
  /** Springt het resultaat naar het raster? */
  rasterX: boolean;
  rasterY: boolean;
}

function afbeelding(oud: number, nieuw: number, oudD: number, nieuwD: number, o: FormaatOpties): Afbeelding {
  const delta = o.langsRug === "kop" ? 0 : o.langsRug === "staart" ? nieuw - oud : (nieuw - oud) / 2;
  const fx = o.langsRug === "schalen" ? (x: number) => (x * nieuw) / oud : (x: number) => x + delta;
  const fy = o.inDiepte === "schalen" ? (y: number) => (y * nieuwD) / oudD : (y: number) => y;
  return { x: fx, y: fy, rasterX: o.langsRug === "schalen", rasterY: o.inDiepte === "schalen" };
}

function schuif(p: Patroon, o: FormaatOpties, raster: number): { uit: Obj; afwijking: number } {
  const uit = kloonJson(p) as Obj;
  const oud = Number(p.spine);
  const oudD = huidigeDiepte(p);
  const f = afbeelding(oud, o.rug, oudD, o.diepte, o);
  const naRaster = (v: number) => rond(Math.round(v / raster) * raster);
  let afwijking = 0;
  const gaten = uit.holes as Record<string, number[]>;
  for (const [k, [x, y]] of Object.entries(gaten) as [string, number[]][]) {
    // FW7: een gat op de kop, de staart of de rugrand blijft daar
    const opKop = x! <= EDGE_TOL;
    const opStaart = x! >= oud - EDGE_TOL;
    const opRug = y! <= EDGE_TOL;
    const ex = opKop ? 0 : opStaart ? o.rug : f.x(x!);
    const ey = opRug ? 0 : f.y(y!);
    const sx = f.rasterX && !opKop && !opStaart ? naRaster(ex) : rond(ex);
    const sy = f.rasterY && !opRug ? naRaster(ey) : rond(ey);
    afwijking = Math.max(afwijking, Math.hypot(sx - ex, sy - ey));
    gaten[k] = [sx, sy];
  }
  // schuine omslagen: het punt op de rug gaat mee met de gaten
  const punt = (x: number) => (f.rasterX ? naRaster(f.x(x)) : rond(f.x(x)));
  for (const w of (uit.wraps as { kind: string; point?: number }[] | undefined) ?? []) if (w.kind === "angled" && w.point !== undefined) w.point = punt(w.point);
  const ref = (r: unknown) => {
    const wr = (r as { wrap?: [number, number] } | null)?.wrap;
    if (Array.isArray(wr) && wr.length === 2) wr[1] = punt(wr[1]);
  };
  for (const wv of (uit.weave as { over: unknown; under: unknown }[] | undefined) ?? []) (ref(wv.over), ref(wv.under));
  uit.spine = o.rug;
  return { uit, afwijking };
}

// ------------------------------------------------------------------------------------------ openbaar
/** FW3–FW8: het patroon met de nieuwe maat, de rode gaten (FW6) en de afwijking (FW5). Verandert de invoer niet. */
export function wijzigFormaat(p: Patroon, o: FormaatOpties): FormaatResultaat {
  controleer(p, o);
  let uit: Obj;
  let afwijking = 0;
  if (isInstance(p)) {
    const raster = Number(((p.studio as Obj | undefined)?.grid ?? p.grid) || STUDIO_DEFAULTS.grid);
    ({ uit, afwijking } = schuif(p, o, raster));
  } else uit = verdeel(p, o);
  // FW8, FW10: het studio-blok krijgt de nieuwe bindingsdiepte; de rest van het blok blijft
  const studio = { ...STUDIO_DEFAULTS, grid: Number(p.grid ?? STUDIO_DEFAULTS.grid), ...((p.studio as Obj | undefined) ?? {}), depth: o.diepte };
  delete uit.studio;
  uit.studio = studio;
  const patroon = uit as Patroon;
  // FW6: rood = buiten de rug of buiten de bindingsdiepte; de controles melden de rest na Toepassen (FW9)
  const rood = new Set<number>();
  const inst = expand(patroon, isInstance(patroon) ? undefined : o.rug);
  for (const [k, [x, y]] of Object.entries(inst.holes) as [string, P][]) if (x < -EDGE_TOL || x > o.rug + EDGE_TOL || y < -EDGE_TOL || y > o.diepte + EDGE_TOL) rood.add(Number(k));
  return { patroon, rug: o.rug, diepte: o.diepte, rood, afwijking };
}

/** FW6: hetzelfde als `wijzigFormaat`; het voorbeeld verandert niets aan het ontwerp. */
export const formaatVoorbeeld = wijzigFormaat;

/** FW8: past het resultaat toe op het open ontwerp. De aanroeper maakt één stap in Ongedaan maken (momentopname vooraf). */
export function pasFormaatToe(d: Ontwerp, r: FormaatResultaat): void {
  if (!d.editable) throw fout("formaatAlleenLezen");
  const nieuw = Ontwerp.vanPatroon(r.patroon);
  d.holes = nieuw.holes;
  d.wraps = nieuw.wraps;
  d.studio = nieuw.studio;
  d.pattern.spine = r.patroon.spine;
  if ("weave" in r.patroon) d.pattern.weave = kloonJson(r.patroon.weave);
}
