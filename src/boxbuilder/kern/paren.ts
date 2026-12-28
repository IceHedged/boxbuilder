// H5.1 (plan 0.8.3, E1): samen plaatsen van schuine delen. Vóór de indeling: twee veelhoeken die met één zijde tegen
// elkaar passen, worden één samengesteld deel (SM2–SM12). Na de indeling: elk samengesteld deel wordt weer zijn leden,
// elk met zijn eigen draaiing (SM11). Zuiver: geen DOM, geen three; alle maten in mm.
import { isConvex, isPolygoon, knip, omvat, oppervlak, zonderDubbel, type P2 } from "./polygoon";

type Punt = { x: number; y: number };

/** SM13: draaiing in stappen van 90°, met de klok mee (zoals op het vel). */
export type Draai = 0 | 90 | 180 | 270;
export const DRAAIINGEN: readonly Draai[] = [0, 90, 180, 270];
/** SM13: liggen breedte en hoogte gewisseld? */
export const isKwart = (d: Draai | undefined): boolean => d === 90 || d === 270;
const plus = (a: Draai, b: Draai): Draai => ((a + b) % 360) as Draai;

/**
 * SM13: een punt van een deel met omvattende rechthoek b × h, gedraaid in de rechthoek die het dan inneemt:
 * 0 = (x, y); 90 = (h − y, x); 180 = (b − x, h − y); 270 = (y, b − x).
 */
export function draaiPunt(p: Punt, b: number, h: number, draai: Draai): Punt {
  if (draai === 90) return { x: h - p.y, y: p.x };
  if (draai === 180) return { x: b - p.x, y: h - p.y };
  if (draai === 270) return { x: p.y, y: b - p.x };
  return { x: p.x, y: p.y };
}

/** SM2: een deel voor het maken van paren. */
export interface PaarDeel {
  id: string;
  /** Omvattende rechthoek (niet gedraaid). */
  b: number;
  h: number;
  /** Contour in het eigen assenstelsel (mm). */
  contour: Punt[];
  looprichting: "x" | "y" | null;
  /** SM10: per zijde (contour[i] → contour[i + 1]) of die mee mag doen; ontbreekt = elke zijde. */
  snijzijden?: boolean[];
}

/** SM6: een lid van een samengesteld deel: de plaats van zijn omvattende rechthoek en zijn draaiing. */
export interface Lid<T> {
  deel: T;
  x: number;
  y: number;
  draai: Draai;
}

/** SM6: twee (of meer) delen die samen één deel vormen. */
export interface SamengesteldDeel<T> {
  samengesteld: true;
  id: string;
  b: number;
  h: number;
  /** De omtrek van de vereniging (zonder de gedeelde zijde), linksboven 0, 0. */
  contour: Punt[];
  looprichting: "x" | "y" | null;
  leden: Lid<T>[];
  /** De gedeelde sneden binnen het samengestelde deel. */
  gedeeld: { van: Punt; naar: Punt }[];
  /** SM6, SM7: de omtrek is een rechthoek (vulling ≥ 0,98). */
  rechthoek: boolean;
  /** SM5: oppervlak van de leden / omvattende rechthoek. */
  vulling: number;
}

export function isSamengesteld<T>(d: T | SamengesteldDeel<T>): d is SamengesteldDeel<T> {
  return typeof d === "object" && d !== null && (d as SamengesteldDeel<T>).samengesteld === true;
}

export interface PaarOpties {
  /** B5: heeft het vel een looprichting? Zonder: elke draaiing mag. */
  velLooprichting: boolean;
  /** SM5: past een deel b × h (met deze looprichting) op het grootste vel? */
  past: (b: number, h: number, looprichting: "x" | "y" | null) => boolean;
  /**
   * SM12, GB11 (0.9.7, V905): boven `hoogstens` stappen worden geen nieuwe kandidaten meer gezocht. Een vast aantal,
   * geen klok; `werk` telt mee met de rest van de zoektocht. Eén stap = één zijde naast een andere bekijken.
   */
  werk?: { stappen: number };
  hoogstens?: number;
}

// SM4, SM5: grenzen
const LENGTE_MARGE = 0.05;
const OVERLAP_MAX = 0.01;
const RECHTHOEK = 0.98;
const WINST = 0.15;
const LEEG_MIN = 0.03;
const RONDES = 3;
/** GB11 (V905): zo zwaar telt één kandidaat van een paar in de zoekstappen (gemeten: even lang als zoveel vrije rechthoeken). */
const PAARSTAP = 20;

/** Een deelnemer: een deel of een samengesteld deel, met de contour linksom en de zijden die mee mogen doen. */
interface Stuk<T> {
  id: string;
  b: number;
  h: number;
  poly: P2[];
  /** SM10: zijden (van, naar) die mee mogen doen, in het eigen assenstelsel. */
  goed: [P2, P2][];
  lr: "x" | "y" | null;
  leden: Lid<T>[];
  gedeeld: [P2, P2][];
  vulling: number;
  /** SM9: gelijke vorm. */
  vorm: string;
  bron: T | SamengesteldDeel<T>;
}

const rnd = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
const lengte = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const draaiP = (p: P2, b: number, h: number, d: Draai): P2 => {
  const q = draaiPunt({ x: p[0], y: p[1] }, b, h, d);
  return [q.x, q.y];
};
const linksom = (poly: P2[]) => (oppervlak(poly) < 0 ? [...poly].reverse() : poly);

function vullingVan(poly: P2[]): number {
  const o = omvat(poly);
  const opp = (o.x1 - o.x0) * (o.y1 - o.y0);
  return opp > 0 ? Math.abs(oppervlak(poly)) / opp : 0;
}

/** SM9: een sleutel die gelijk is voor dezelfde vorm (ook gedraaid). */
function vormSleutel(poly: P2[], b: number, h: number): string {
  const zijden = poly.map((p, i) => lengte(p, poly[(i + 1) % poly.length]!).toFixed(2)).sort();
  return `${[b, h].map((x) => x.toFixed(2)).sort().join("x")}|${Math.abs(oppervlak(poly)).toFixed(1)}|${zijden.join(",")}`;
}

/** Ligt het stuk a → b op (binnen) een van de zijden? */
function opZijde(a: P2, b: P2, zijden: [P2, P2][]): boolean {
  return zijden.some(([p, q]) => {
    const l = lengte(p, q);
    if (l < 1e-9) return false;
    const afstand = (r: P2) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / l;
    const t = (r: P2) => ((r[0] - p[0]) * (q[0] - p[0]) + (r[1] - p[1]) * (q[1] - p[1])) / (l * l);
    return afstand(a) < 1e-4 && afstand(b) < 1e-4 && [t(a), t(b)].every((x) => x > -1e-6 && x < 1 + 1e-6);
  });
}

function stukVan<T extends PaarDeel>(d: T): Stuk<T> {
  const ruw: P2[] = d.contour.map((p) => [p.x, p.y]);
  const zijden: [P2, P2][] = ruw.flatMap((p, i) => (d.snijzijden && d.snijzijden[i] === false ? [] : [[p, ruw[(i + 1) % ruw.length]!] as [P2, P2]]));
  const poly = linksom(zonderDubbel(ruw));
  // na zonderDubbel kan een zijde uit meer stukken bestaan: een zijde doet mee als ze op goede zijden ligt
  const goed = poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length]!;
    return opZijde(p, q, zijden) ? [[p, q] as [P2, P2]] : [];
  });
  return { id: d.id, b: d.b, h: d.h, poly, goed, lr: d.looprichting, leden: [{ deel: d, x: 0, y: 0, draai: 0 }], gedeeld: [], vulling: vullingVan(poly), vorm: vormSleutel(poly, d.b, d.h), bron: d };
}

/** SM3: doet dit stuk mee? Een convexe veelhoek met meer dan 3 % lege ruimte. */
function doetMee<T>(s: Stuk<T>): boolean {
  const contour = s.poly.map(([x, y]) => ({ x, y }));
  return isPolygoon(contour, s.b, s.h) && isConvex(s.poly) && s.vulling < 1 - LEEG_MIN;
}

/** B5: de toegestane draaiing van B ten opzichte van A. */
function draaiingen<T>(a: Stuk<T>, b: Stuk<T>, velLr: boolean): Draai[] {
  if (!velLr || !a.lr || !b.lr) return [...DRAAIINGEN];
  return DRAAIINGEN.filter((d) => asNa(b.lr, d) === a.lr);
}
const asNa = (lr: "x" | "y" | null, d: Draai) => (lr && isKwart(d) ? (lr === "x" ? "y" : "x") : lr);

/** SM4: oppervlak van de doorsnede van twee convexe veelhoeken (linksom). */
function doorsnede(a: P2[], b: P2[]): number {
  let rest = b;
  for (let i = 0; i < a.length && rest.length >= 3; i++) rest = knip(rest, a[i]!, a[(i + 1) % a.length]!, 1);
  return rest.length >= 3 ? Math.abs(oppervlak(rest)) : 0;
}

interface Kandidaat<T> {
  a: Stuk<T>;
  b: Stuk<T>;
  draai: Draai;
  /** Verschuiving van B (na draaien) in het assenstelsel van A. */
  tx: number;
  ty: number;
  unie: P2[];
  vulling: number;
  zijde: [P2, P2];
  gelijk: boolean;
}

/** SM3–SM5: alle goede kandidaten tussen de deelnemers. */
function kandidaten<T>(stukken: Stuk<T>[], o: PaarOpties): Kandidaat<T>[] {
  const uit: Kandidaat<T>[] = [];
  // SM12: de zijden van elk stuk in elke draaiing, geïndexeerd op lengte (0,1 mm)
  const index = new Map<number, { s: number; d: Draai; i: number; p: P2; q: P2; poly: P2[] }[]>();
  stukken.forEach((st, s) => {
    for (const d of DRAAIINGEN) {
      const poly = st.poly.map((p) => draaiP(p, st.b, st.h, d));
      const goed = st.goed.map(([p, q]) => [draaiP(p, st.b, st.h, d), draaiP(q, st.b, st.h, d)] as [P2, P2]);
      poly.forEach((p, i) => {
        const q = poly[(i + 1) % poly.length]!;
        if (!opZijde(p, q, goed)) return;
        const k = Math.round(lengte(p, q) * 10);
        index.set(k, [...(index.get(k) ?? []), { s, d, i, p, q, poly }]);
      });
    }
  });
  for (let ai = 0; ai < stukken.length; ai++) {
    const a = stukken[ai]!;
    for (let i = 0; i < a.poly.length; i++) {
      if (o.werk && o.werk.stappen > (o.hoogstens ?? Infinity)) return uit;
      const p = a.poly[i]!;
      const q = a.poly[(i + 1) % a.poly.length]!;
      if (!opZijde(p, q, a.goed)) continue;
      const la = lengte(p, q);
      const k = Math.round(la * 10);
      for (const z of [...(index.get(k - 1) ?? []), ...(index.get(k) ?? []), ...(index.get(k + 1) ?? [])]) {
        if (z.s <= ai) continue;
        if (o.werk) o.werk.stappen += PAARSTAP;
        const b = stukken[z.s]!;
        if (!draaiingen(a, b, o.velLooprichting).includes(z.d)) continue;
        if (Math.abs(lengte(z.p, z.q) - la) > LENGTE_MARGE) continue;
        // SM4: tegengestelde richting (B ligt buiten A)
        const ea: P2 = [(q[0] - p[0]) / la, (q[1] - p[1]) / la];
        const lb = lengte(z.p, z.q);
        const eb: P2 = [(z.q[0] - z.p[0]) / lb, (z.q[1] - z.p[1]) / lb];
        if (ea[0] * eb[0] + ea[1] * eb[1] > -1 + 1e-9) continue;
        // s = b.van op q = a.naar
        const tx = q[0] - z.p[0];
        const ty = q[1] - z.p[1];
        const bp = z.poly.map(([x, y]) => [x + tx, y + ty] as P2);
        if (doorsnede(a.poly, bp) > OVERLAP_MAX) continue;
        // de omtrek van A ∪ B: A vanaf q rond tot p, dan B na t tot vóór s
        const n = a.poly.length;
        const m = bp.length;
        const unie = zonderDubbel([
          ...Array.from({ length: n }, (_, k2) => a.poly[(i + 1 + k2) % n]!),
          ...Array.from({ length: m - 2 }, (_, k2) => bp[(z.i + 2 + k2) % m]!),
        ]);
        const opp = Math.abs(oppervlak(a.poly)) + Math.abs(oppervlak(bp));
        const ov = omvat(unie);
        const vulling = opp / ((ov.x1 - ov.x0) * (ov.y1 - ov.y0));
        // SM5: een rechthoek, of een duidelijke winst
        if (!(vulling >= RECHTHOEK || vulling >= Math.max(a.vulling, b.vulling) + WINST)) continue;
        const lr = a.lr ?? asNa(b.lr, z.d);
        if (!o.past(ov.x1 - ov.x0, ov.y1 - ov.y0, lr)) continue;
        uit.push({ a, b, draai: z.d, tx, ty, unie, vulling: Math.min(1, vulling), zijde: [q, p], gelijk: a.vorm === b.vorm });
      }
    }
  }
  return uit;
}

/** Een lid van een (gedraaid en verschoven) stuk in het assenstelsel van het nieuwe samengestelde deel. */
function lidIn<T>(lid: Lid<T>, ouder: { b: number; h: number }, d: Draai, dx: number, dy: number): Lid<T> {
  const deel = lid.deel as unknown as { b: number; h: number };
  const w = isKwart(lid.draai) ? deel.h : deel.b;
  const hh = isKwart(lid.draai) ? deel.b : deel.h;
  const hoeken = [draaiPunt({ x: lid.x, y: lid.y }, ouder.b, ouder.h, d), draaiPunt({ x: lid.x + w, y: lid.y + hh }, ouder.b, ouder.h, d)];
  return { deel: lid.deel, x: rnd(Math.min(...hoeken.map((p) => p.x)) + dx), y: rnd(Math.min(...hoeken.map((p) => p.y)) + dy), draai: plus(lid.draai, d) };
}

/** SM6: het samengestelde deel van een kandidaat. */
function samen<T>(k: Kandidaat<T>): Stuk<T> {
  const ov = omvat(k.unie);
  const mx = ov.x0;
  const my = ov.y0;
  const sch = ([x, y]: P2): P2 => [rnd(x - mx), rnd(y - my)];
  const poly = k.unie.map(sch);
  const b = rnd(ov.x1 - ov.x0);
  const h = rnd(ov.y1 - ov.y0);
  const bDraai = (p: P2): P2 => sch([draaiP(p, k.b.b, k.b.h, k.draai)[0] + k.tx, draaiP(p, k.b.b, k.b.h, k.draai)[1] + k.ty]);
  const leden = [...k.a.leden.map((l) => lidIn(l, k.a, 0, -mx, -my)), ...k.b.leden.map((l) => lidIn(l, k.b, k.draai, k.tx - mx, k.ty - my))];
  const gedeeld: [P2, P2][] = [...k.a.gedeeld.map(([p, q]) => [sch(p), sch(q)] as [P2, P2]), ...k.b.gedeeld.map(([p, q]) => [bDraai(p), bDraai(q)] as [P2, P2]), [sch(k.zijde[0]), sch(k.zijde[1])]];
  // SM10: de zijden van de omtrek die op een goede zijde van A of B liggen
  const goedA = k.a.goed.map(([p, q]) => [sch(p), sch(q)] as [P2, P2]);
  const goedB = k.b.goed.map(([p, q]) => [bDraai(p), bDraai(q)] as [P2, P2]);
  const goed = poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length]!;
    return opZijde(p, q, [...goedA, ...goedB]) ? [[p, q] as [P2, P2]] : [];
  });
  const lr = k.a.lr ?? asNa(k.b.lr, k.draai);
  const id = `paar:${k.a.id}+${k.b.id}`;
  const bron: SamengesteldDeel<T> = {
    samengesteld: true,
    id,
    b,
    h,
    contour: poly.map(([x, y]) => ({ x, y })),
    looprichting: lr,
    leden,
    gedeeld: gedeeld.map(([p, q]) => ({ van: { x: p[0], y: p[1] }, naar: { x: q[0], y: q[1] } })),
    rechthoek: k.vulling >= RECHTHOEK,
    vulling: k.vulling,
  };
  return { id, b, h, poly, goed, lr, leden, gedeeld, vulling: vullingVan(poly), vorm: vormSleutel(poly, b, h), bron };
}

/**
 * SM2–SM12: maak paren van veelhoeken die met één zijde tegen elkaar passen. De uitvoer heeft dezelfde delen, waarvan
 * sommige samen één samengesteld deel vormen; een deel dat niet meedoet of geen partner vindt, blijft zoals het was.
 */
export function maakParen<T extends PaarDeel>(delen: T[], opties: PaarOpties): (T | SamengesteldDeel<T>)[] {
  let stukken = delen.map((d) => stukVan(d));
  for (let ronde = 0; ronde < RONDES; ronde++) {
    if (opties.werk && opties.werk.stappen > (opties.hoogstens ?? Infinity)) break;
    const mee = stukken.filter((s) => doetMee(s));
    if (mee.length < 2) break;
    // SM7, SM9: eerst een rechthoek, dan gelijke delen, dan de hoogste vulling, dan de langste gedeelde zijde
    const lijst = kandidaten(mee, opties).sort(
      (p, q) =>
        Number(q.vulling >= RECHTHOEK) - Number(p.vulling >= RECHTHOEK) ||
        Number(q.gelijk) - Number(p.gelijk) ||
        q.vulling - p.vulling ||
        lengte(...q.zijde) - lengte(...p.zijde),
    );
    const bezet = new Set<string>();
    const nieuw: Stuk<T>[] = [];
    for (const k of lijst) {
      if (bezet.has(k.a.id) || bezet.has(k.b.id)) continue;
      bezet.add(k.a.id);
      bezet.add(k.b.id);
      nieuw.push(samen(k));
    }
    if (nieuw.length === 0) break;
    stukken = [...stukken.filter((s) => !bezet.has(s.id)), ...nieuw];
  }
  // de volgorde van de invoer zoveel mogelijk houden (een samengesteld deel op de plaats van zijn eerste lid)
  const plaats = new Map(delen.map((d, i) => [d.id, i]));
  const eerste = (s: Stuk<T>) => Math.min(...s.leden.map((l) => plaats.get((l.deel as PaarDeel).id) ?? 0));
  return [...stukken].sort((p, q) => eerste(p) - eerste(q)).map((s) => s.bron);
}

/** SM11: een plaatsing op het vel (x, y = linksboven van de omvattende rechthoek, na draaien). */
export interface OpVel<D> {
  deel: D;
  x: number;
  y: number;
  draai?: Draai;
  gedraaid?: boolean;
}

/**
 * SM11: pak samengestelde delen uit: elk lid krijgt zijn eigen plaats en `draai` = draai van het samengestelde deel +
 * draai van het lid (mod 360). Een gewoon deel blijft gelijk (met `draai` uit `gedraaid`).
 */
export function pakUit<T extends { b: number; h: number }, P extends OpVel<T | SamengesteldDeel<T>>>(
  plaatsingen: P[],
): (Omit<P, "deel"> & { deel: T; x: number; y: number; b: number; h: number; draai: Draai; gedraaid: boolean; paar?: string })[] {
  return plaatsingen.flatMap((p) => {
    const d: Draai = p.draai ?? (p.gedraaid ? 90 : 0);
    if (!isSamengesteld(p.deel)) {
      const deel = p.deel as T;
      return [{ ...p, deel, b: isKwart(d) ? deel.h : deel.b, h: isKwart(d) ? deel.b : deel.h, draai: d, gedraaid: isKwart(d) }];
    }
    const s = p.deel;
    return s.leden.map((l) => {
      const op = lidIn(l, s, d, p.x, p.y);
      return { ...p, deel: l.deel, x: op.x, y: op.y, b: isKwart(op.draai) ? l.deel.h : l.deel.b, h: isKwart(op.draai) ? l.deel.b : l.deel.h, draai: op.draai, gedraaid: isKwart(op.draai), paar: s.id };
    });
  });
}
