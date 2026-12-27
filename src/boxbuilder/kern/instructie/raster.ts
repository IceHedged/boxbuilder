// H25.7, TV3; H25.3, KH3–KH5 (plan 0.8): de veelhoeken van een beeld en een z-buffer (raster). Het raster is het
// orakel van de tekenvolgorde (TV3) en meet de zichtbaarheid van het actiedeel en het doelvlak (BC2), met de geesten
// doorzichtig (KH5). Zuiver, geen DOM. Alle maten in mm.
import { matPunt, matRichting, type Blok3D, type Vec3 } from "../ruimte";
import { diepte, KIJK_MAT, projecteer, vlakkenVan, type Kijk, type Vlak3 } from "../zicht";
import { stukNaden } from "../stuk";
import type { Beeld } from "./handeling";

export interface Veelhoek {
  /** "blok#index" voor een zijvlak, "papier:<id>" voor een vel. */
  id: string;
  /** Blok-id of papier-id. */
  deel: string;
  punten: Vec3[];
  normaal: Vec3;
  /** Papier en linnen: van beide kanten zichtbaar. */
  tweezijdig?: boolean;
  geest?: boolean;
  actie?: boolean;
  /** TV2: papier ligt zo ver (mm) naar de kijker toe vóór zijn karton; een later vel iets hoger. */
  lift?: number;
  /** Per rand: true = een vouwlijn van het papier. */
  vouw?: boolean[];
  /** O7, WS5: een eerder geplakt paneel: het zijvlak ("blok#index") waar het op zit. */
  vastOp?: string;
  /** BB8a: per rand: true = geen lijn (de naad tussen de twee helften van één strook). */
  geenRand?: boolean[];
  /** BB8a: de band van een strook boven de spleet (het scharnier). */
  gleuf?: boolean;
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kruis = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Normaal van een vlakke veelhoek (Newell). */
export function normaalVan(p: Vec3[]): Vec3 {
  const s: Vec3 = [0, 0, 0];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]!;
    s[0] += (a[1] - b[1]) * (a[2] + b[2]);
    s[1] += (a[2] - b[2]) * (a[0] + b[0]);
    s[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return norm(s);
}

/**
 * VN3 (stap J): een vlakke veelhoek met bolle gaten als stukken zonder gat. Per gat en per rand e_i van dat gat: het
 * stuk buiten e_i en binnen e_1 … e_(i-1) (samen precies de veelhoek zonder het gat). Een rand van een stuk is een
 * rand van de veelhoek (met zijn vouwvlag), een stuk van een gatrand, of een hulplijn (geenRand).
 */
export function rondGat(punten: Vec3[], vouw: boolean[] | undefined, gaten: Vec3[][], n: Vec3): { punten: Vec3[]; vouw?: boolean[]; geenRand?: boolean[] }[] {
  // een rand: "o<i>" (rand i van de veelhoek) of "g<gat>.<i>" (de lijn door rand i van een gat)
  type R = { p: Vec3; l: string };
  let stukken: R[][] = [punten.map((p, i) => ({ p, l: `o${i}` }))];
  const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  gaten.forEach((g0, gi) => {
    // (de rondgang van het gat in dezelfde zin als de normaal: "binnen" ligt links van elke rand)
    const g = dot(normaalVan(g0), n) < 0 ? [...g0].reverse() : g0;
    const zijde = (j: number, q: Vec3) => dot(sub(q, g[j]!), kruis(n, sub(g[(j + 1) % g.length]!, g[j]!)));
    const knip = (poly: R[], j: number, buiten: boolean): R[] => {
      const uit: R[] = [];
      const f = (q: Vec3) => (buiten ? -zijde(j, q) : zijde(j, q));
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k]!;
        const b = poly[(k + 1) % poly.length]!;
        const fa = f(a.p);
        const fb = f(b.p);
        if (fa >= -1e-9) uit.push(a);
        if ((fa >= -1e-9) !== (fb >= -1e-9)) {
          const t = fa / (fa - fb);
          const s: Vec3 = [a.p[0] + t * (b.p[0] - a.p[0]), a.p[1] + t * (b.p[1] - a.p[1]), a.p[2] + t * (b.p[2] - a.p[2])];
          // (het nieuwe punt: de rand ervan loopt verder als de rand van a, of langs de kniplijn)
          uit.push({ p: s, l: fa >= -1e-9 ? `g${gi}.${j}` : a.l });
        }
      }
      return uit;
    };
    const nieuw: R[][] = [];
    for (const st of stukken) {
      for (let j = 0; j < g.length; j++) {
        let s = knip(st, j, true);
        for (let k = 0; k < j && s.length >= 3; k++) s = knip(s, k, false);
        if (s.length >= 3) nieuw.push(s);
      }
    }
    stukken = nieuw;
  });
  // de randen langs een gatlijn: alleen het stuk tussen de hoekpunten van het gat is een rand
  const uit: { punten: Vec3[]; vouw?: boolean[]; geenRand?: boolean[] }[] = [];
  for (const st of stukken) {
    const pts: Vec3[] = [];
    const vw: boolean[] = [];
    const geen: boolean[] = [];
    st.forEach((a, k) => {
      const b = st[(k + 1) % st.length]!;
      const m = /^g(\d+)\.(\d+)$/.exec(a.l);
      if (!m) {
        const i = Number(a.l.slice(1));
        pts.push(a.p);
        vw.push(!!vouw?.[i]);
        geen.push(false);
        return;
      }
      const g = gaten[Number(m[1])]!;
      const gg = dot(normaalVan(g), n) < 0 ? [...g].reverse() : g;
      const j = Number(m[2]);
      const h0 = gg[j]!;
      const h1 = gg[(j + 1) % gg.length]!;
      const d = sub(b.p, a.p);
      const L = dot(d, d) || 1;
      const ts = [0, dot(sub(h0, a.p), d) / L, dot(sub(h1, a.p), d) / L, 1].map((t) => Math.min(1, Math.max(0, t))).sort((x, y) => x - y);
      for (let q = 0; q < 3; q++) {
        if (ts[q + 1]! - ts[q]! < 1e-9) continue;
        pts.push([a.p[0] + ts[q]! * d[0], a.p[1] + ts[q]! * d[1], a.p[2] + ts[q]! * d[2]]);
        vw.push(false);
        // (het midden van dit stuk ligt op de gatrand: een rand; anders een hulplijn)
        const tm = (ts[q]! + ts[q + 1]!) / 2;
        const mid: Vec3 = [a.p[0] + tm * d[0], a.p[1] + tm * d[1], a.p[2] + tm * d[2]];
        const e = sub(h1, h0);
        const u = dot(sub(mid, h0), e) / (dot(e, e) || 1);
        geen.push(!(u > 1e-6 && u < 1 - 1e-6));
      }
    });
    uit.push({ punten: pts, ...(vw.some(Boolean) ? { vouw: vw } : {}), ...(geen.some(Boolean) ? { geenRand: geen } : {}) });
  }
  return uit;
}

/** Alle veelhoeken van een beeld (wereld): de zijvlakken van de delen en de vellen papier. */
export function veelhoekenVan(b: Pick<Beeld, "delen" | "papier">): Veelhoek[] {
  // SD13, G19: binnen `metZichtGeheugen` één keer per beeld (de aanroepers lezen alleen)
  const oud = geheugen?.vlakken.get(b);
  if (oud) return oud;
  const uit = veelhoekenRekenen(b);
  geheugen?.vlakken.set(b, uit);
  return uit;
}

/** SI3: het venster in een groot vlak van het bord van een etiketvak (`rand` binnen elke rand); een zijkant van het bord heeft er geen. */
function raamVan(b: Blok3D, v: Vlak3): Vec3[] | undefined {
  const rand = b.venster!.rand;
  const p = v.punten;
  const naar = (a: Vec3, z: Vec3): { l: number; e: Vec3 } => {
    const d: Vec3 = [z[0] - a[0], z[1] - a[1], z[2] - a[2]];
    const l = Math.hypot(...d) || 1;
    return { l, e: [d[0] / l, d[1] / l, d[2] / l] };
  };
  if (p.length !== 4 || Math.min(naar(p[0]!, p[1]!).l, naar(p[1]!, p[2]!).l) < 2 * rand + 0.01) return undefined;
  return p.map((q, i) => {
    const [a, z] = [naar(q, p[(i + 1) % 4]!).e, naar(q, p[(i + 3) % 4]!).e];
    return [q[0] + rand * (a[0] + z[0]), q[1] + rand * (a[1] + z[1]), q[2] + rand * (a[2] + z[2])] as Vec3;
  });
}

/** RS5, V617 (0.9.6, stap F; SD13): de vlakken van een blok, binnen `metZichtGeheugen` één keer (beelden delen hun blokken; alleen lezen). */
export function vlakkenEenKeer(b: Blok3D): Vlak3[] {
  if (!geheugen) return vlakkenVan(b);
  let v = geheugen.blok.get(b);
  if (!v) geheugen.blok.set(b, (v = vlakkenVan(b)));
  return v;
}

function veelhoekenRekenen(b: Pick<Beeld, "delen" | "papier">): Veelhoek[] {
  const uit: Veelhoek[] = [];
  const naden = strookNaden(b.delen);
  // H30, OP7: een plaat met een gat (blokken met hetzelfde stuk) is één plaat: geen vlakken binnenin, geen naad
  if (b.delen.some((d) => d.blok.stuk !== undefined)) for (const [k, v] of stukNaden(b.delen.map((d) => d.blok))) naden.set(k, v);
  for (const d of b.delen) {
    for (const v of vlakkenEenKeer(d.blok)) {
      const n = naden.get(`${d.blok.id}#${v.index}`);
      // BB8a: het zijvlak waarmee een helft tegen de andere helft ligt, is binnenin het ene vel: weg
      if (n === "binnen") continue;
      // H27.31, SI3, V606 (0.9.6, stap E): het bord van een etiketvak heeft een venster: de twee grote vlakken in stukken rond het gat
      const raam = d.blok.venster ? raamVan(d.blok, v) : undefined;
      for (const st of raam ? rondGat(v.punten, undefined, [raam], v.normaal) : []) uit.push({ id: `${d.blok.id}#${v.index}`, deel: d.blok.id, punten: st.punten, normaal: v.normaal, ...(st.geenRand ? { geenRand: st.geenRand } : {}), ...(d.geest ? { geest: true } : {}), ...(d.rol === "actie" ? { actie: true } : {}) });
      if (raam) continue;
      uit.push({ ...(n ? { geenRand: n } : {}), id: `${d.blok.id}#${v.index}`, deel: d.blok.id, punten: v.punten, normaal: v.normaal, ...(d.geest ? { geest: true } : {}), ...(d.rol === "actie" ? { actie: true } : {}) });
    }
  }
  uit.push(...gleufBanden(b.delen));
  // PH-095-17 (0.9.7, V742): de rest van een ouder vel op een actiedeel hoort bij dat deel (KH5, E-7)
  const actief = new Set(b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.id));
  // (V744: ook het vel van een eigen lade)
  const opDeel = (p: Beeld["papier"][number]) => (!!p.rand || !!p.eigenLade) && !!p.vastOp && actief.has(p.vastOp.split("#")[0]!);
  // (de rest ligt onder het nieuwe vel; de andere vellen houden hun hoogte)
  const hoeveel = b.papier.filter((p) => p.rand).length;
  let randen = 0;
  b.papier.forEach((p, i) => {
    if (p.rand) randen++;
    if (p.punten.length < 3) return;
    const normaal = normaalVan(p.punten);
    // VN3 (stap J): een vel met een gat (de spiegel van een venster) in stukken rond het gat; de hulplijnen tussen de
    // stukken zijn geen rand
    const stukken = p.gaten?.length ? rondGat(p.punten, p.vouw, p.gaten, normaal) : [{ punten: p.punten, ...(p.vouw ? { vouw: p.vouw } : {}) }];
    for (const st of stukken) uit.push({ id: `papier:${p.id}`, deel: p.id, punten: st.punten, normaal, tweezijdig: true, lift: p.rand ? 0.05 - Math.min(0.002, 0.04 / hoeveel) * (hoeveel - randen + 1) : 0.05 + 0.002 * (i - randen), ...(st.vouw ? { vouw: st.vouw } : {}), ...(st.geenRand ? { geenRand: st.geenRand } : {}), ...(p.geest ? { geest: true } : {}), ...(p.actie || (p.opActie && actief.size) || opDeel(p) ? { actie: true } : {}), ...(p.vastOp ? { vastOp: p.vastOp } : {}) });
  });
  return uit;
}

/**
 * Een veelhoek in de kijkruimte (na de draaiing van de camera). V-FK-2: binnen `metZichtGeheugen` één keer per veelhoek en camera
 * (BC2, BC8, BC38 en BC39 draaien dezelfde veelhoeken van `veelhoekenVan`; de aanroepers lezen alleen).
 */
export function inCamera(v: Veelhoek, k: Kijk): Veelhoek {
  if (!geheugen) return draai(v, k);
  const oud = geheugen.kijk.get(v);
  if (oud?.k === k) return oud.v;
  const uit = draai(v, k);
  geheugen.kijk.set(v, { k, v: uit });
  return uit;
}
function draai(v: Veelhoek, k: Kijk): Veelhoek {
  const m = KIJK_MAT[k];
  const n = matRichting(m, v.normaal);
  let punten = v.punten.map((p) => matPunt(m, p));
  // TV2: papier ligt `lift` mm naar de kijker toe (langs zijn normaal), dan staat het vóór zijn karton
  if (v.tweezijdig && v.lift) {
    const s = (n[0] + n[1] + n[2] >= 0 ? 1 : -1) * v.lift;
    punten = punten.map((p) => [p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s] as Vec3);
  }
  return { ...v, punten, normaal: n };
}

const NAAR_KIJKER = norm([1, 1, 1]);

/** Twee buurvlakken van één deel met bijna dezelfde richting (≤ 12°): een gebogen vlak van facetten (V166). */
const GLAD_COS = Math.cos((12 * Math.PI) / 180);

/**
 * V166 (blinde lezer, stap E): een rond voorwerp of een ronde rand bestaat uit smalle facetten; hun naden tekenen als
 * streepjes. De naad tussen twee zichtbare buurvlakken van hetzelfde deel met bijna dezelfde richting is geen rand.
 * Een naad naast een vlak dat van de kijker af staat, blijft: dat is de omtrek. Alleen voor de tekening.
 */
export function gladdeNaden(vh: Veelhoek[], k: Kijk): Veelhoek[] {
  const sleutel = (p: Vec3) => p.map((x) => Math.round(x * 1e4)).join(",");
  const randen = new Map<string, { v: number; i: number }[]>();
  const zicht = vh.map((v) => !v.tweezijdig && zichtbaarVanKijker(inCamera(v, k)));
  vh.forEach((v, n) => {
    if (!zicht[n]) return;
    v.punten.forEach((a, i) => {
      const b = v.punten[(i + 1) % v.punten.length]!;
      const [x, y] = [sleutel(a), sleutel(b)];
      const r = `${v.deel}|${x < y ? x : y}|${x < y ? y : x}`;
      const l = randen.get(r);
      if (l) l.push({ v: n, i });
      else randen.set(r, [{ v: n, i }]);
    });
  });
  const geen = new Map<number, boolean[]>();
  for (const l of randen.values()) {
    if (l.length !== 2) continue;
    const [p, q] = l as [{ v: number; i: number }, { v: number; i: number }];
    const c = dot(vh[p.v]!.normaal, vh[q.v]!.normaal);
    if (c < GLAD_COS || c > 1 - 1e-9) continue;
    for (const e of [p, q]) {
      const g = geen.get(e.v) ?? vh[e.v]!.punten.map((_, i) => vh[e.v]!.geenRand?.[i] ?? false);
      g[e.i] = true;
      geen.set(e.v, g);
    }
  }
  return geen.size ? vh.map((v, n) => (geen.has(n) ? { ...v, geenRand: geen.get(n)! } : v)) : vh;
}

/** Is de veelhoek zichtbaar van de kijker (na de draaiing)? Papier altijd (tweezijdig), behalve precies op de kant. */
export function zichtbaarVanKijker(v: Veelhoek): boolean {
  const d = dot(v.normaal, NAAR_KIJKER);
  return v.tweezijdig ? Math.abs(d) > 1e-6 : d > 1e-6;
}

export interface Raster {
  nx: number;
  ny: number;
  stap: number;
  minX: number;
  minY: number;
  /** Per cel de index in `lijst` van het voorste vlak, of −1. */
  winnaar: Int32Array;
  /** De veelhoeken in de kijkruimte die meedoen. */
  lijst: Veelhoek[];
  /**
   * SD14 e (0.9.5, stap F, RS2): de rechthoek van de vakjes met een winnaar (null: geen), bijgehouden bij het vullen. Een
   * vakje dat een winnaar kreeg, houdt er een; dus precies wat `gevuldeVakken` anders telt.
   */
  gevuld?: Vakken | null;
}

function binnen(p: { x: number; y: number }[], x: number, y: number): boolean {
  let in_ = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i]!;
    const b = p[j]!;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
}

/** De omhullende rechthoek van een veelhoek op papier (SD14 b). */
interface Doos2 {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}
function doos2(p: { x: number; y: number }[]): Doos2 {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const q of p) {
    if (q.x < minX) minX = q.x;
    if (q.x > maxX) maxX = q.x;
    if (q.y < minY) minY = q.y;
    if (q.y > maxY) maxY = q.y;
  }
  return { minX, maxX, minY, maxY };
}

/**
 * SD14 b (bouwplan 0.8.8): `binnen`, maar eerst de omhullende rechthoek: dezelfde uitkomst (G15). Onder de rechthoek
 * (y < minY) of erop of erboven (y ≥ maxY) kruist geen rand de rij: `binnen` is onwaar. Links van de rechthoek ligt
 * elke kruising rechts van x, en een gesloten veelhoek heeft een even aantal kruisingen per rij; rechts ervan ligt
 * geen kruising rechts van x. De marge van 1e-6 mm vangt de afronding van de kruising op.
 */
function binnenDoos(p: { x: number; y: number }[], d: Doos2, x: number, y: number): boolean {
  if (y < d.minY || y >= d.maxY || x < d.minX - 1e-6 || x > d.maxX + 1e-6) return false;
  return binnen(p, x, y);
}

/**
 * SD14 b (bouwplan 0.8.8): een grof rooster over het papier; per vak de veelhoeken (index, oplopend) waarvan de
 * rechthoek (met de marge van `binnenDoos`) het vak raakt. Een punt buiten die rechthoek geeft in `binnenDoos` altijd
 * onwaar: wie alleen de veelhoeken van het vak van het punt bekijkt, in dezelfde volgorde, krijgt dezelfde uitkomst.
 */
function maakRooster(dozen: Doos2[], om: { minX: number; minY: number; maxX: number; maxY: number }, n = 24): (x: number, y: number) => number[] {
  const bx = Math.max(om.maxX - om.minX, 1e-9) / n;
  const by = Math.max(om.maxY - om.minY, 1e-9) / n;
  const ix = (x: number) => Math.min(n - 1, Math.max(0, Math.floor((x - om.minX) / bx)));
  const iy = (y: number) => Math.min(n - 1, Math.max(0, Math.floor((y - om.minY) / by)));
  const vak: number[][] = Array.from({ length: n * n }, () => []);
  dozen.forEach((d, j) => {
    if (!(d.minX <= d.maxX && d.minY <= d.maxY)) return; // een lege veelhoek: nooit binnen
    for (let gy = iy(d.minY); gy <= iy(d.maxY); gy++) for (let gx = ix(d.minX - 1e-6); gx <= ix(d.maxX + 1e-6); gx++) vak[gy * n + gx]!.push(j);
  });
  return (x, y) => vak[iy(y) * n + ix(x)]!;
}

/**
 * De inverse van de projectie (zie `diepteFunctie`). SD14 d (0.9.5, stap F, RS2): één keer, niet per veelhoek; dezelfde
 * bewerkingen, dus dezelfde getallen.
 */
const INV = (() => {
  const C = Math.cos(Math.PI / 6);
  // p = A·(x, y, d): de inverse van [[C,0,−C],[0.5,−1,0.5],[1,1,1]]
  const M = [C, 0, -C, 0.5, -1, 0.5, 1, 1, 1];
  const det = M[0]! * (M[4]! * M[8]! - M[5]! * M[7]!) - M[1]! * (M[3]! * M[8]! - M[5]! * M[6]!) + M[2]! * (M[3]! * M[7]! - M[4]! * M[6]!);
  const inv = [
    (M[4]! * M[8]! - M[5]! * M[7]!) / det,
    (M[2]! * M[7]! - M[1]! * M[8]!) / det,
    (M[1]! * M[5]! - M[2]! * M[4]!) / det,
    (M[5]! * M[6]! - M[3]! * M[8]!) / det,
    (M[0]! * M[8]! - M[2]! * M[6]!) / det,
    (M[2]! * M[3]! - M[0]! * M[5]!) / det,
    (M[3]! * M[7]! - M[4]! * M[6]!) / det,
    (M[1]! * M[6]! - M[0]! * M[7]!) / det,
    (M[0]! * M[4]! - M[1]! * M[3]!) / det,
  ];
  return inv;
})();

/** De diepte van een vlakke veelhoek als functie van (x, y) op papier. */
export function diepteFunctie(v: Veelhoek): (x: number, y: number) => number {
  const f = diepteVlak(v);
  if ("vast" in f) {
    const d = f.vast;
    return () => d;
  }
  const { c, a, b, e } = f;
  return (x, y) => (c - a * x - b * y) / e;
}

/**
 * SD14 f (0.9.5, stap F, RS2): de getallen van `diepteFunctie`: de diepte is (c − a·x − b·y) / e, of vast (een vlak op
 * de kant). `maakRasterInKijk` rekent zo zonder een functie per vakje aan te roepen; dezelfde formule (G15).
 */
function diepteVlak(v: Veelhoek): { c: number; a: number; b: number; e: number } | { vast: number } {
  const n = v.normaal;
  const p0 = v.punten[0]!;
  // vlak: n·p = c. Projectie: x = (p0 − p2)·cos30, y = (p0 + p2)/2 − p1, diepte = p0 + p1 + p2.
  // Los p op uit (x, y, d): drie lineaire vergelijkingen in p; de diepte volgt uit het vlak.
  const c = dot(n, p0);
  const inv = INV;
  // n·(inv·(x, y, d)) = c → a·x + b·y + e·d = c
  const kol = (j: number): Vec3 => [inv[j]!, inv[3 + j]!, inv[6 + j]!];
  const a = dot(n, kol(0));
  const b = dot(n, kol(1));
  const e = dot(n, kol(2));
  if (Math.abs(e) < 1e-12) return { vast: diepte(p0) };
  return { c, a, b, e };
}

/**
 * Een z-buffer van de veelhoeken in camera k. `mee` bepaalt welke veelhoeken meedoen (standaard: alles behalve de
 * geesten, KH5). `kader` = het gebied op papier (vóór schalen); standaard de omhulling van alle veelhoeken.
 */
export function maakRaster(vh: Veelhoek[], k: Kijk, opties: RasterOpties = {}): Raster {
  return maakRasterInKijk(vh.map((v) => inCamera(v, k)), opties);
}

export interface RasterOpties {
  raster?: number;
  mee?: (v: Veelhoek) => boolean;
  kader?: { minX: number; minY: number; maxX: number; maxY: number };
  /** SD14 a: alleen deze vakjes (de rest blijft −1). */
  vakken?: Vakken;
  /** V-FK-2: alleen welke vakjes gevuld zijn (`winnaar` ≥ 0 en `gevuld`), niet welk vlak vooraan ligt: dan is geen diepte nodig. */
  alleenGevuld?: boolean;
  /** V-FK-2: `winnaar` in een buffer die blijft (0 of 1), voor een raster dat zijn functie niet verlaat; standaard een eigen lijst. */
  werk?: 0 | 1;
}
/** De twee buffers van `werk`. */
const WERK: [Int32Array, Int32Array] = [new Int32Array(0), new Int32Array(0)];
function werkLijst(i: 0 | 1, n: number): Int32Array {
  if (WERK[i].length < n) WERK[i] = new Int32Array(Math.max(n, 2 * WERK[i].length));
  return WERK[i].subarray(0, n).fill(-1);
}

/**
 * SD14 d (0.9.5, stap F, RS2): `maakRaster` op veelhoeken die al in de kijkruimte staan (`inCamera`). Wie het kader en
 * twee rasters van dezelfde veelhoeken maakt (`zichtDeel`, `maakGeesten`), draait ze zo één keer in plaats van drie
 * keer; `inCamera` rekent elke veelhoek steeds hetzelfde uit (G15).
 */
let DIEPTE = new Float64Array(0);
export function maakRasterInKijk(inKijk: Veelhoek[], opties: RasterOpties = {}): Raster {
  const mee = opties.mee ?? ((v: Veelhoek) => !v.geest);
  const lijst = inKijk.filter((v) => mee(v) && zichtbaarVanKijker(v));
  const kader = opties.kader ?? omhullingOpPapier(lijst);
  const raster = opties.raster ?? 160;
  const stap = Math.max(kader.maxX - kader.minX, kader.maxY - kader.minY, 1e-6) / raster;
  const nx = Math.ceil((kader.maxX - kader.minX) / stap) + 1;
  const ny = Math.ceil((kader.maxY - kader.minY) / stap) + 1;
  // SD14 h (0.9.5, stap F, RS2): de diepte per vakje in een buffer die blijft (de functie roept zichzelf niet aan);
  // alleen de vakjes die gelezen worden, krijgen −∞: met `vakken` de rijen en kolommen daarvan, anders alles
  if (DIEPTE.length < nx * ny) DIEPTE = new Float64Array(Math.max(nx * ny, 2 * DIEPTE.length));
  const best = DIEPTE;
  const vk = opties.vakken;
  if (opties.alleenGevuld) {
    // (de diepte wordt niet gelezen)
  } else if (vk) {
    for (let gy = Math.max(0, vk.y0); gy <= Math.min(ny - 1, vk.y1); gy++) best.fill(-Infinity, gy * nx + Math.max(0, vk.x0), gy * nx + Math.min(nx - 1, vk.x1) + 1);
  } else best.fill(-Infinity, 0, nx * ny);
  const winnaar = opties.werk === undefined ? new Int32Array(nx * ny).fill(-1) : werkLijst(opties.werk, nx * ny);
  // SD14 e (0.9.5, stap F): de rechthoek van de beschreven vakjes (zie `gevuldeVakken`)
  let fx0 = Infinity;
  let fx1 = -1;
  let fy0 = Infinity;
  let fy1 = -1;
  // (een gewone lus: de rechthoek van de winnaars blijft in lokale variabelen)
  for (let i = 0; i < lijst.length; i++) {
    const v = lijst[i]!;
    const p2 = v.punten.map(projecteer);
    const v_ = opties.vakken;
    // (de omhullende rechthoek met één lus: dezelfde waarden als Math.min/Math.max over de punten)
    const d2 = doos2(p2);
    const x0 = Math.max(v_ ? v_.x0 : 0, Math.floor((d2.minX - kader.minX) / stap));
    const x1 = Math.min(v_ ? v_.x1 : nx - 1, Math.ceil((d2.maxX - kader.minX) / stap));
    const y0 = Math.max(v_ ? v_.y0 : 0, Math.floor((d2.minY - kader.minY) / stap));
    const y1 = Math.min(v_ ? v_.y1 : ny - 1, Math.ceil((d2.maxY - kader.minY) / stap));
    // SD14 c: niets van deze veelhoek in de vakjes: overslaan
    if (x0 > x1 || y0 > y1) continue;
    // SD14 f: de diepte (c − a·x − b·y) / e in de lus zelf; een vlak op de kant: de vaste diepte (apart, zoals
    // `diepteFunctie`)
    const dv = diepteVlak(v);
    const vast = "vast" in dv ? dv.vast : undefined;
    const [dc, da, db, de] = "vast" in dv ? [0, 0, 0, 1] : [dv.c, dv.a, dv.b, dv.e];
    // SD14 a (bouwplan 0.8.8): vullen per rij. De kruisingen van de rij met de randen worden één keer berekend, met
    // dezelfde vergelijking en dezelfde formule als `binnen`; een vakje ligt binnen als het aantal kruisingen rechts
    // ervan (x < kruising) oneven is. Elk vakje krijgt zo precies dezelfde uitkomst als `binnen(p2, x, y)` (G15).
    const kruis: number[] = [];
    for (let gy = y0; gy <= y1; gy++) {
      const y = kader.minY + gy * stap;
      kruis.length = 0;
      for (let a_ = 0, b_ = p2.length - 1; a_ < p2.length; b_ = a_++) {
        const a = p2[a_]!;
        const b = p2[b_]!;
        if (a.y > y !== b.y > y) {
          const xk = ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x;
          // een kruising NaN telt in `binnen` nooit (x < NaN is onwaar)
          if (!Number.isNaN(xk)) kruis.push(xk);
        }
      }
      if (kruis.length === 0) continue;
      // (twee kruisingen, het gewone geval: zonder sort dezelfde volgorde)
      if (kruis.length === 2) {
        if (kruis[0]! > kruis[1]!) kruis.reverse();
      } else kruis.sort((p, q) => p - q);
      // SD14 c (0.9.5, stap F, RS2): niet elk vakje van x0 tot x1 langs, maar per stuk tussen twee kruisingen. Met j
      // kruisingen ≤ x (links = j: kruis[j − 1] ≤ x < kruis[j]) ligt een vakje binnen als kruis.length − j oneven is.
      // De grenzen van zo'n stuk volgen uit dezelfde x = minX + gx·stap en dezelfde vergelijking (≤) als hierboven: x
      // stijgt met gx, dus elk vakje krijgt precies dezelfde uitkomst als bij het langslopen (G15). Voorbij de laatste
      // kruising (links = kruis.length) ligt niets binnen.
      const m = kruis.length;
      for (let j = (m & 1) === 1 ? 0 : 1; j < m; j += 2) {
        // het eerste vakje met x ≥ kruis[j − 1] (j = 0: geen ondergrens)
        let g0 = x0;
        if (j > 0) {
          const lo = kruis[j - 1]!;
          g0 = Math.min(x1 + 1, Math.max(x0, Math.ceil((lo - kader.minX) / stap)));
          while (g0 > x0 && kader.minX + (g0 - 1) * stap >= lo) g0--;
          while (g0 <= x1 && kader.minX + g0 * stap < lo) g0++;
        }
        // het laatste vakje met x < kruis[j]
        const hi = kruis[j]!;
        let g1 = Math.min(x1, Math.max(x0 - 1, Math.ceil((hi - kader.minX) / stap) - 1));
        while (g1 < x1 && kader.minX + (g1 + 1) * stap < hi) g1++;
        while (g1 >= x0 && kader.minX + g1 * stap >= hi) g1--;
        if (opties.alleenGevuld) {
          if (g0 > g1) continue;
          winnaar.fill(i, gy * nx + g0, gy * nx + g1 + 1);
          if (g0 < fx0) fx0 = g0;
          if (g1 > fx1) fx1 = g1;
          if (gy < fy0) fy0 = gy;
          if (gy > fy1) fy1 = gy;
          continue;
        }
        for (let gx = g0; gx <= g1; gx++) {
          const x = kader.minX + gx * stap;
          const d = vast ?? (dc - da * x - db * y) / de;
          const c = gy * nx + gx;
          if (d > best[c]! + 1e-6) {
            best[c] = d;
            winnaar[c] = i;
            if (gx < fx0) fx0 = gx;
            if (gx > fx1) fx1 = gx;
            if (gy < fy0) fy0 = gy;
            if (gy > fy1) fy1 = gy;
          }
        }
      }
    }
  }
  return { nx, ny, stap, minX: kader.minX, minY: kader.minY, winnaar, lijst, gevuld: fx1 < 0 ? null : { x0: fx0, x1: fx1, y0: fy0, y1: fy1 } };
}

/** SD14 a: een rechthoek van vakjes van een raster (gx van x0 tot en met x1, gy van y0 tot en met y1). */
export interface Vakken {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** HS25: een code staat op een stuk van ten minste zoveel mm² op papier (zoals `teken/beeld.ts`). */
export const CODE_OPP = 30;
/** HS25 (blinde lezer F-5, J-6): een klein deel dat (bijna) vrij ligt, is ook te zien: ten minste zoveel mm² … */
export const CODE_MIN = 5;
/** … en ten minste dit deel van zijn eigen oppervlak op papier. */
export const CODE_HEEL = 0.8;
/** HS25 (BT12a): van een groot deel ligt ten minste dit deel vooraan; de rand van een wand achter een andere niet. */
export const CODE_DEEL = 0.05;

/**
 * HS25, BC38: een deel is te zien als er ten minste CODE_OPP van vooraan ligt en dat ten minste CODE_DEEL van het deel
 * is, of als het klein is en (bijna) vrij ligt.
 */
export function teZien(zicht: number, eigen: number): boolean {
  return (zicht >= CODE_OPP && zicht >= CODE_DEEL * eigen) || (zicht >= CODE_MIN && zicht >= CODE_HEEL * eigen);
}

/**
 * HS25: per kartondeel zijn eigen oppervlak op papier (mm²), alsof niets ervoor ligt: de som van de vlakken naar de
 * kijker toe (bij een blok overlappen die niet).
 */
export function eigenKarton(b: Pick<Beeld, "delen" | "papier" | "camera" | "schaal">): Map<string, number> {
  const oud = geheugen?.eigen.get(b);
  if (oud) return oud;
  const uit = eigenKartonRekenen(b);
  geheugen?.eigen.set(b, uit);
  return uit;
}

/**
 * SD13 (bouwplan 0.8.8, stap H, G19): tijdens één proef verandert het beeldmodel niet meer; BC38 en BC39 (de tekening)
 * rekenen het zicht van een beeld dan één keer. Buiten `metZichtGeheugen` wordt niets onthouden. Dezelfde uitkomst.
 */
let geheugen: { zicht: WeakMap<object, Map<string, number>>; eigen: WeakMap<object, Map<string, number>>; vlakken: WeakMap<object, Veelhoek[]>; doel: WeakMap<object, [number?, number?]>; blok: WeakMap<object, Vlak3[]>; kijk: WeakMap<Veelhoek, { k: Kijk; v: Veelhoek }> } | undefined;
export function metZichtGeheugen<T>(f: () => T): T {
  const oud = geheugen;
  geheugen = { zicht: new WeakMap(), eigen: new WeakMap(), vlakken: new WeakMap(), doel: new WeakMap(), blok: new WeakMap(), kijk: new WeakMap() };
  try {
    return f();
  } finally {
    geheugen = oud;
  }
}

/**
 * RS5, V617 (0.9.6, stap F; SD13): BC2, BC2b en BC2c meten hetzelfde doel van hetzelfde beeld. Binnen `metZichtGeheugen`
 * één keer per beeld: het zicht met geest en het zicht als de geest afdekt. Een beeld zonder geest heeft voor beide
 * dezelfde veelhoeken en dus dezelfde uitkomst. Buiten het geheugen rekent elke vraag opnieuw.
 */
export function doelZicht(b: Pick<Beeld, "delen" | "papier" | "camera">, doel: (v: Veelhoek) => boolean, geestDekt: boolean): number {
  const oud = geheugen?.doel.get(b) ?? [];
  const i = geestDekt ? 1 : 0;
  if (oud[i] !== undefined) return oud[i];
  const vh = veelhoekenVan(b);
  const zelfde = !vh.some((v) => v.geest && !doel(v));
  const z = (zelfde ? oud[1 - i] : undefined) ?? zichtDeel(geestDekt && !zelfde ? vh.map((v) => (doel(v) ? v : { ...v, geest: false })) : vh, doel, b.camera);
  oud[i] = z;
  geheugen?.doel.set(b, oud);
  return z;
}

function eigenKartonRekenen(b: Pick<Beeld, "delen" | "papier" | "camera" | "schaal">): Map<string, number> {
  const schaal = b.schaal ?? 1;
  const opp = new Map<string, number>();
  for (const v0 of veelhoekenVan(b)) {
    if (v0.id.startsWith("papier:") || v0.geest || v0.id.startsWith("gleuf:")) continue;
    const v = inCamera(v0, b.camera);
    if (!zichtbaarVanKijker(v)) continue;
    const p = v.punten.map(projecteer);
    let a = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j]!.x - p[i]!.x) * (p[j]!.y + p[i]!.y);
    opp.set(v.deel, (opp.get(v.deel) ?? 0) + (Math.abs(a) / 2) * schaal * schaal);
  }
  return opp;
}


/**
 * HS25, BC38 (bouwplan 0.8.8): per deel het oppervlak (mm² op papier) waar karton van dat deel vooraan ligt. Papier telt
 * niet mee (een code staat ook op het karton onder vast papier, BT12a), geesten en de banden van een gleuf ook niet.
 */
export function zichtbaarKarton(b: Pick<Beeld, "delen" | "papier" | "camera" | "schaal">, raster = 160): Map<string, number> {
  const oud = raster === 160 ? geheugen?.zicht.get(b) : undefined;
  if (oud) return oud;
  const uit = zichtbaarKartonRekenen(b, raster);
  if (raster === 160) geheugen?.zicht.set(b, uit);
  return uit;
}

function zichtbaarKartonRekenen(b: Pick<Beeld, "delen" | "papier" | "camera" | "schaal">, raster: number): Map<string, number> {
  const vh = veelhoekenVan(b).filter((v) => !v.id.startsWith("papier:") && !v.geest && !v.id.startsWith("gleuf:"));
  const r = maakRaster(vh, b.camera, { raster });
  const schaal = b.schaal ?? 1;
  const cel = r.stap * r.stap * schaal * schaal;
  const opp = new Map<string, number>();
  // SD14 e (0.9.5, stap F): alleen de rechthoek met winnaars; dezelfde vakjes, in dezelfde volgorde
  const g = r.gevuld;
  if (!g) return opp;
  // SD14 h: eerst tellen per deel (in de volgorde waarin een deel voor het eerst wint), dan per deel n keer `cel` erbij,
  // één voor één: dezelfde som als vakje voor vakje (elke stap telt hetzelfde getal op) en dezelfde volgorde in de Map
  const tel = new Map<string, number>();
  const telW = new Int32Array(r.lijst.length);
  for (let gy = g.y0; gy <= g.y1; gy++) for (let c = gy * r.nx + g.x0, eind = gy * r.nx + g.x1; c <= eind; c++) {
    const w = r.winnaar[c]!;
    if (w < 0) continue;
    const t = telW[w]!;
    telW[w] = t + 1;
    if (t === 0 && !tel.has(r.lijst[w]!.deel)) tel.set(r.lijst[w]!.deel, 0);
  }
  r.lijst.forEach((v, w) => {
    if (telW[w]) tel.set(v.deel, tel.get(v.deel)! + telW[w]!);
  });
  for (const [deel, n] of tel) {
    let som = 0;
    for (let k = 0; k < n; k++) som += cel;
    opp.set(deel, som);
  }
  return opp;
}

/**
 * SD14 a (bouwplan 0.8.8): de vakjes van een raster waar iets ligt (winnaar ≥ 0), als rechthoek; geen: undefined.
 * Wie alleen deze vakjes telt (`zichtDeel`, `maakGeesten`), vult het volle raster alleen daar: per vakje dezelfde
 * winnaar, want het kader, de stap en de volgorde van de veelhoeken zijn gelijk (G15).
 */
export function gevuldeVakken(r: Raster): Vakken | undefined {
  // SD14 e: al bijgehouden bij het vullen
  if (r.gevuld !== undefined) return r.gevuld ?? undefined;
  let x0 = Infinity;
  let x1 = -1;
  let y0 = Infinity;
  let y1 = -1;
  for (let c = 0; c < r.winnaar.length; c++) {
    if (r.winnaar[c]! < 0) continue;
    const gx = c % r.nx;
    const gy = (c - gx) / r.nx;
    if (gx < x0) x0 = gx;
    if (gx > x1) x1 = gx;
    if (gy < y0) y0 = gy;
    if (gy > y1) y1 = gy;
  }
  return x1 < 0 ? undefined : { x0, x1, y0, y1 };
}

export function omhullingOpPapier(lijst: Pick<Veelhoek, "punten">[]): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const v of lijst) {
    for (const p of v.punten) {
      const q = projecteer(p);
      minX = Math.min(minX, q.x);
      minY = Math.min(minY, q.y);
      maxX = Math.max(maxX, q.x);
      maxY = Math.max(maxY, q.y);
    }
  }
  if (!Number.isFinite(minX)) return { minX: 0, minY: 0, maxX: 1, maxY: 1 };
  return { minX, minY, maxX, maxY };
}

/**
 * KH3, KH4, BC2: welk deel van het doel zichtbaar is (0 … 1): de cellen waar het doel vooraan ligt, gedeeld door de
 * cellen die het doel alleen zou vullen. Geesten dekken niets af (KH5). Een doel zonder oppervlak op papier: 1.
 */
export function zichtDeel(vh: Veelhoek[], doel: (v: Veelhoek) => boolean, k: Kijk, raster = 120): number {
  const doelen = vh.filter(doel);
  if (doelen.length === 0) return 1;
  // SD14 d: de veelhoeken één keer in de kijkruimte (zie `maakRasterInKijk`)
  const inKijk = vh.map((v) => inCamera(v, k));
  const kader = omhullingOpPapier(inKijk);
  const alleen = maakRasterInKijk(inKijk.filter(doel), { raster, kader, mee: () => true, alleenGevuld: true, werk: 0 });
  // SD14 a: alleen de vakjes waar het doel ligt tellen; daar is het volle raster gelijk aan dat van v0.8.7
  const vakken = gevuldeVakken(alleen);
  if (!vakken) return 1;
  const alles = maakRasterInKijk(inKijk, { raster, kader, mee: (v) => !v.geest || doel(v), vakken, werk: 1 });
  // (per vlak één keer vragen of het bij het doel hoort, niet per vakje)
  const isDoel = alles.lijst.map(doel);
  let totaal = 0;
  let zicht = 0;
  // SD14 e: buiten `vakken` ligt in `alleen` niets; dezelfde vakjes, in dezelfde volgorde
  for (let gy = vakken.y0; gy <= vakken.y1; gy++) for (let c = gy * alleen.nx + vakken.x0, eind = gy * alleen.nx + vakken.x1; c <= eind; c++) {
    if (alleen.winnaar[c]! < 0) continue;
    totaal++;
    const w = alles.winnaar[c]!;
    if (w >= 0 && isDoel[w]) zicht++;
  }
  return totaal === 0 ? 1 : zicht / totaal;
}

/** De afstand (op papier, vóór schalen) van een punt tot de dichtstbijzijnde rand van een veelhoek op papier. */
/**
 * G19 (bouwplan 0.8.8): ligt (x, y) dichter dan `rand` bij een rand van de veelhoek? Zoals `randAfstand(…) < rand`,
 * met het kwadraat van de afstand (zonder wortel) en klaar bij de eerste rand.
 */
function opDeRand(p2: { x: number; y: number }[], x: number, y: number, rand: number): boolean {
  const r2 = rand * rand;
  for (let i = 0; i < p2.length; i++) {
    const a = p2[i]!;
    const b = p2[(i + 1) % p2.length]!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
    const ex = a.x + dx * t - x;
    const ey = a.y + dy * t - y;
    if (ex * ex + ey * ey < r2) return true;
  }
  return false;
}

export function randAfstand(p2: { x: number; y: number }[], x: number, y: number): number {
  let best = Infinity;
  for (let i = 0; i < p2.length; i++) {
    const a = p2[i]!;
    const b = p2[(i + 1) % p2.length]!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
    best = Math.min(best, Math.hypot(a.x + dx * t - x, a.y + dy * t - y));
  }
  return best;
}

/**
 * TV3: vergelijk een tekenvolgorde (veelhoek-ids van achter naar voor) met het orakel (z-buffer) op n punten. Een
 * punt binnen `rand` (papier-mm, met de schaal) van een rand telt niet. Geeft het deel van de punten dat klopt.
 */
export function orakel(vh: Veelhoek[], volgorde: string[], k: Kijk, opties: { punten?: number; schaal?: number; rand?: number; zaad?: number } = {}): { goed: number; getest: number; deel: number } {
  const n = opties.punten ?? 2000;
  const schaal = opties.schaal ?? 1;
  const rand = (opties.rand ?? 0.3) / schaal;
  const lijst = vh.map((v) => inCamera(v, k)).filter((v) => !v.geest && zichtbaarVanKijker(v));
  const plaats = new Map(volgorde.map((id, i) => [id, i]));
  const p2 = lijst.map((v) => v.punten.map(projecteer));
  const d2 = p2.map(doos2);
  const dz = lijst.map(diepteFunctie);
  const om = omhullingOpPapier(lijst);
  const rooster = maakRooster(d2, om);
  let zaad = opties.zaad ?? 12345;
  const willekeurig = () => {
    zaad = (zaad * 1103515245 + 12345) % 2147483648;
    return zaad / 2147483648;
  };
  let goed = 0;
  let getest = 0;
  for (let i = 0; i < n * 4 && getest < n; i++) {
    const x = om.minX + (om.maxX - om.minX) * willekeurig();
    const y = om.minY + (om.maxY - om.minY) * willekeurig();
    let wz = -1;
    let bz = -Infinity;
    let wp = -1;
    let bp = -Infinity;
    let opRand = false;
    for (const j of rooster(x, y)) {
      if (!binnenDoos(p2[j]!, d2[j]!, x, y)) continue;
      // G19 (bouwplan 0.8.8): een punt op een rand telt niet mee; is er één rand dichtbij, dan is de rest niet nodig
      if (opDeRand(p2[j]!, x, y, rand)) {
        opRand = true;
        break;
      }
      const d = dz[j]!(x, y);
      if (d > bz) {
        bz = d;
        wz = j;
      }
      const pl = plaats.get(lijst[j]!.id) ?? plaats.get(lijst[j]!.deel) ?? -1;
      if (pl > bp) {
        bp = pl;
        wp = j;
      }
    }
    if (wz < 0 || opRand) continue;
    getest++;
    // gelijke winnaar, of twee vlakken van hetzelfde blok in hetzelfde vlak (geen zichtbaar verschil)
    if (wz === wp || (wp >= 0 && lijst[wp]!.deel === lijst[wz]!.deel && dot(lijst[wp]!.normaal, lijst[wz]!.normaal) > 0.999)) goed++;
  }
  return { goed, getest, deel: getest === 0 ? 1 : goed / getest };
}

export { kruis, dot, norm };

/** TV3: een stuk van een veelhoek in de kijkruimte (na de draaiing), zoals een BSP-boom het tekent. */
export interface Stuk {
  id: string;
  deel: string;
  /** Een geest dekt niets af (KH5): het orakel slaat hem over. */
  geest?: boolean;
  normaal: Vec3;
  punten: Vec3[];
}

/**
 * TV3: vergelijk een lijst stukken (van achter naar voor, in de kijkruimte) met het orakel (z-buffer op de hele
 * veelhoeken) op n punten. Een punt binnen `rand` (papier-mm) van een rand telt niet.
 */
export function orakelStukken(vh: Veelhoek[], stukken: Stuk[], k: Kijk, opties: { punten?: number; schaal?: number; rand?: number; zaad?: number } = {}): { goed: number; getest: number; deel: number } {
  const n = opties.punten ?? 2000;
  const rand = (opties.rand ?? 0.3) / (opties.schaal ?? 1);
  const lijst = vh.map((v) => inCamera(v, k)).filter((v) => !v.geest && zichtbaarVanKijker(v));
  const p2 = lijst.map((v) => v.punten.map(projecteer));
  const dz = lijst.map(diepteFunctie);
  const d2 = p2.map(doos2);
  const s2 = stukken.map((s) => s.punten.map(projecteer));
  const sd2 = s2.map(doos2);
  const om = omhullingOpPapier(lijst);
  const rooster = maakRooster(d2, om);
  const roosterS = maakRooster(sd2, om);
  let zaad = opties.zaad ?? 12345;
  const willekeurig = () => {
    zaad = (zaad * 1103515245 + 12345) % 2147483648;
    return zaad / 2147483648;
  };
  let goed = 0;
  let getest = 0;
  for (let i = 0; i < n * 4 && getest < n; i++) {
    const x = om.minX + (om.maxX - om.minX) * willekeurig();
    const y = om.minY + (om.maxY - om.minY) * willekeurig();
    let wz = -1;
    let bz = -Infinity;
    let opRand = false;
    for (const j of rooster(x, y)) {
      if (!binnenDoos(p2[j]!, d2[j]!, x, y)) continue;
      // G19 (bouwplan 0.8.8): een punt op een rand telt niet mee; is er één rand dichtbij, dan is de rest niet nodig
      if (opDeRand(p2[j]!, x, y, rand)) {
        opRand = true;
        break;
      }
      const d = dz[j]!(x, y);
      if (d > bz) {
        bz = d;
        wz = j;
      }
    }
    if (wz < 0 || opRand) continue;
    let wp = -1;
    const vs = roosterS(x, y);
    for (let t = vs.length - 1; t >= 0; t--) {
      const j = vs[t]!;
      if (!stukken[j]!.geest && binnenDoos(s2[j]!, sd2[j]!, x, y)) {
        wp = j;
        break;
      }
    }
    getest++;
    const z = lijst[wz]!;
    const s = wp >= 0 ? stukken[wp]! : undefined;
    if (s && (s.id === z.id || (s.deel === z.deel && dot(s.normaal, z.normaal) > 0.999))) goed++;
  }
  return { goed, getest, deel: getest === 0 ? 1 : goed / getest };
}

const isStrookBlok = (b: { groep: string }) => b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen";

/** BB8a: de twee helften van één strook (zelfde scharnier, "<id>:<plaat>"). */
function strookParen(delen: Beeld["delen"]): [Beeld["delen"][number], Beeld["delen"][number]][] {
  const per = new Map<string, Beeld["delen"]>();
  for (const d of delen) {
    if (!isStrookBlok(d.blok) || !d.blok.id.includes(":")) continue;
    const k = d.blok.id.slice(0, d.blok.id.lastIndexOf(":"));
    per.set(k, [...(per.get(k) ?? []), d]);
  }
  return [...per.values()].filter((x) => x.length === 2).map((x) => [x[0]!, x[1]!]);
}

/**
 * BB8a (STOP 1): de twee helften van een strook zijn één vel. Per zijvlak: "binnen" (het vlak waarmee de ene helft
 * tegen de andere ligt: niet tekenen) of per rand true = geen lijn (de naad op het boven- en ondervlak).
 */
/** BB12: helften van verschillende scharnieren die één vel zijn (een doorlopende strook) en op dezelfde plaat liggen. */
function velParen(delen: Beeld["delen"]): [Beeld["delen"][number], Beeld["delen"][number]][] {
  const v = delen.filter((d) => isStrookBlok(d.blok) && d.blok.vel);
  const uit: [Beeld["delen"][number], Beeld["delen"][number]][] = [];
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
    const [a, b] = [v[i]!, v[j]!];
    if (a.blok.vel === b.blok.vel && a.blok.volgt === b.blok.volgt) uit.push([a, b]);
  }
  return uit;
}

function strookNaden(delen: Beeld["delen"]): Map<string, "binnen" | boolean[]> {
  const uit = new Map<string, "binnen" | boolean[]>();
  for (const [a, b] of [...strookParen(delen), ...velParen(delen)]) {
    const va = vlakkenEenKeer(a.blok);
    const vb = vlakkenEenKeer(b.blok);
    // de raakvlakken: tegengestelde normaal, in hetzelfde vlak
    for (const x of va) for (const y of vb) {
      if (dot(x.normaal, y.normaal) > -0.999) continue;
      if (Math.abs(dot(y.normaal, x.punten[0]!) - dot(y.normaal, y.punten[0]!)) > 0.02) continue;
      uit.set(`${a.blok.id}#${x.index}`, "binnen");
      uit.set(`${b.blok.id}#${y.index}`, "binnen");
    }
    // de naad: randen van het ene blok die op een rand van het andere liggen (in hetzelfde vlak, gelijke normaal)
    for (const [p, q, vp, vq] of [[a, b, va, vb], [b, a, vb, va]] as const) {
      for (const x of vp) {
        if (uit.get(`${p.blok.id}#${x.index}`) === "binnen") continue;
        const zelfde = vq.find((y) => dot(x.normaal, y.normaal) > 0.999 && Math.abs(dot(x.normaal, x.punten[0]!) - dot(x.normaal, y.punten[0]!)) < 0.02);
        if (!zelfde) continue;
        const geen = x.punten.map((s, i) => {
          const e = x.punten[(i + 1) % x.punten.length]!;
          const m: Vec3 = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2, (s[2] + e[2]) / 2];
          return zelfde.punten.some((t, j) => opLijnstuk(t, zelfde.punten[(j + 1) % zelfde.punten.length]!, m));
        });
        if (geen.some(Boolean)) uit.set(`${p.blok.id}#${x.index}`, geen);
        void q;
      }
    }
  }
  return uit;
}

function opLijnstuk(a: Vec3, b: Vec3, p: Vec3): boolean {
  const d: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l2 = dot(d, d);
  if (l2 < 1e-12) return false;
  const t = dot([p[0] - a[0], p[1] - a[1], p[2] - a[2]], d) / l2;
  if (t < -1e-6 || t > 1 + 1e-6) return false;
  const q: Vec3 = [a[0] + d[0] * t - p[0], a[1] + d[1] * t - p[1], a[2] + d[2] * t - p[2]];
  return dot(q, q) < 1e-4;
}

/**
 * BB8a: de band van de strook boven de spleet (tussen de randen van de twee platen), op het zichtbare vlak van de
 * strook: het linnen dat in de gleuf zakt en het scharnier vormt. Alleen als beide platen in het beeld staan.
 */
function gleufBanden(delen: Beeld["delen"]): Veelhoek[] {
  const uit: Veelhoek[] = [];
  const perId = new Map(delen.map((d) => [d.blok.id, d]));
  // V-FK-2: de punten en het midden van een blok één keer per aanroep (een plaat hoort bij verscheidene stroken)
  const al = new Map<Blok3D, { punten: Vec3[]; midden: Vec3 }>();
  const van = (blok: Blok3D) => {
    let x = al.get(blok);
    if (!x) {
      const punten = vlakkenEenKeer(blok).flatMap((v) => v.punten);
      al.set(blok, (x = { punten, midden: midden3(punten) }));
    }
    return x;
  };
  const langsLijn = (punten: Vec3[], n: Vec3): [number, number] => {
    let [min, max] = [Infinity, -Infinity];
    for (const p of punten) {
      const w = dot(p, n);
      min = Math.min(min, w);
      max = Math.max(max, w);
    }
    return [min, max];
  };
  for (const [a, b] of strookParen(delen)) {
    const pa = a.blok.volgt ? perId.get(a.blok.volgt) : undefined;
    const pb = b.blok.volgt ? perId.get(b.blok.volgt) : undefined;
    if (!pa || !pb) continue;
    // de bovenvlakken van de helften (van de plaat af) in één vlak?
    const top = (x: typeof a, plaat: typeof a) => {
      const c = van(plaat.blok).midden;
      // het vlak langs de dunne richting van de strook (dikte < 1 mm), aan de kant van de plaat af
      const hoeken = van(x.blok).punten;
      const dik = (v: { normaal: Vec3 }) => {
        const [min, max] = langsLijn(hoeken, v.normaal);
        return max - min;
      };
      return vlakkenEenKeer(x.blok)
        .filter((v) => dik(v) < 1)
        .map((v) => {
          const m = midden3(v.punten);
          return { v, s: dot(v.normaal, [m[0] - c[0], m[1] - c[1], m[2] - c[2]]) };
        })
        .sort((p, q) => q.s - p.s)[0]?.v;
    };
    const ta = top(a, pa);
    const tb = top(b, pb);
    if (!ta || !tb) continue;
    if (dot(ta.normaal, tb.normaal) < 0.999 || Math.abs(dot(ta.normaal, ta.punten[0]!) - dot(ta.normaal, tb.punten[0]!)) > 0.02) continue;
    // de richting over de spleet en de randen van de platen
    const ca = van(pa.blok).midden;
    const cb = van(pb.blok).midden;
    const n = ta.normaal;
    let over: Vec3 = [cb[0] - ca[0], cb[1] - ca[1], cb[2] - ca[2]];
    const k = dot(over, n);
    over = norm([over[0] - n[0] * k, over[1] - n[1] * k, over[2] - n[2] * k]);
    const ra = langsLijn(van(pa.blok).punten, over)[1];
    const rb = langsLijn(van(pb.blok).punten, over)[0];
    if (rb - ra < 0.05) continue;
    // de band: de punten van beide bovenvlakken, beperkt tot ra … rb langs `over`
    const pts = [...ta.punten, ...tb.punten];
    const langs = norm(kruis(n, over));
    const l0 = Math.min(...pts.map((p) => dot(p, langs)));
    const l1 = Math.max(...pts.map((p) => dot(p, langs)));
    const h = dot(ta.punten[0]!, n);
    const punt = (w: number, l: number): Vec3 => [over[0] * w + langs[0] * l + n[0] * h, over[1] * w + langs[1] * l + n[1] * h, over[2] * w + langs[2] * l + n[2] * h];
    uit.push({
      id: `gleuf:${a.blok.id}`,
      deel: `gleuf:${a.blok.id}`,
      punten: [punt(ra, l0), punt(rb, l0), punt(rb, l1), punt(ra, l1)],
      normaal: n,
      tweezijdig: true,
      lift: 0.03,
      gleuf: true,
      // de randen langs de plaatranden: streeplijn (de scharnierlijnen); de korte kanten: geen lijn
      vouw: [false, true, false, true],
      geenRand: [true, false, true, false],
      ...(a.geest ? { geest: true } : {}),
    });
  }
  return uit;
}

function midden3(p: Vec3[]): Vec3 {
  return p.reduce<Vec3>((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length, s[2] + q[2] / p.length], [0, 0, 0]);
}
