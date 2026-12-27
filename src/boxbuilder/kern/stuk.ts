// H30, OP7 (vanaf 0.8.6, stap H1): een plaat met een gat is in 3D en in de beelden één plaat, zonder naad. De plaat
// bestaat uit blokken met hetzelfde `stuk` (bouwstenen/opening.ts, `gatBlokken`). Hier: welke zijvlakken binnen de
// plaat liggen (niet tekenen), welke randen een naad zijn (geen lijn) en de randen die 3D tekent. Zuiver, geen DOM.
import type { Blok3D, Vec3 } from "./ruimte";
import { vlakkenVan, type Vlak3 } from "./zicht";

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const zelfde = (a: Vec3, b: Vec3) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(a[2] - b[2]) < 1e-6;
const inVlak = (x: Vlak3, y: Vlak3) => Math.abs(dot(x.normaal, x.punten[0]!) - dot(x.normaal, y.punten[0]!)) < 1e-6;
const zelfdeRand = (a: [Vec3, Vec3], b: [Vec3, Vec3]) => (zelfde(a[0], b[0]) && zelfde(a[1], b[1])) || (zelfde(a[0], b[1]) && zelfde(a[1], b[0]));
const randen = (v: Vlak3): [Vec3, Vec3][] => v.punten.map((p, i) => [p, v.punten[(i + 1) % v.punten.length]!]);

/** De blokken per stuk (alleen stukken met meer dan één blok; zonder `stuk` doet een blok niet mee). */
function perStuk(blokken: readonly Blok3D[]): Blok3D[][] {
  const m = new Map<string, Blok3D[]>();
  for (const b of blokken) if (b.stuk !== undefined) m.set(b.stuk, [...(m.get(b.stuk) ?? []), b]);
  return [...m.values()].filter((x) => x.length > 1);
}

/**
 * H30, OP7: per zijvlak ("blok#index", zoals raster.ts) "binnen" (het vlak waarmee een deel tegen een ander deel van
 * dezelfde plaat ligt: niet tekenen) of per rand true = geen lijn (de naad tussen twee delen in hetzelfde vlak).
 */
export function stukNaden(blokken: readonly Blok3D[]): Map<string, "binnen" | boolean[]> {
  const uit = new Map<string, "binnen" | boolean[]>();
  for (const groep of perStuk(blokken)) {
    // V422: dezelfde blokken (dezelfde objecten) geven dezelfde naden; de beelden van een stap delen hun blokken
    const oud = NADEN.get(groep[0]!);
    if (oud && oud.groep.length === groep.length && oud.groep.every((b, i) => b === groep[i])) {
      for (const [k, v] of oud.naden) uit.set(k, v);
      continue;
    }
    const eigen = new Map<string, "binnen" | boolean[]>();
    nadenVan(groep, eigen);
    NADEN.set(groep[0]!, { groep, naden: [...eigen] });
    for (const [k, v] of eigen) uit.set(k, v);
  }
  return uit;
}

/** V422: de naden per groep, onthouden bij het eerste blok (een blok verandert niet; een nieuw blok is een nieuw object). */
const NADEN = new WeakMap<Blok3D, { groep: readonly Blok3D[]; naden: [string, "binnen" | boolean[]][] }>();

function nadenVan(groep: readonly Blok3D[], uit: Map<string, "binnen" | boolean[]>): void {
  {
    const vlakken = groep.flatMap((b) => vlakkenVan(b));
    // de hoeken van elk vlak als getallen op een rij (zelfde uitkomst als `zelfde` op de punten; alleen sneller: de
    // vergelijking blijft snel, ook als de punten elders in het programma andere soorten rijen zijn)
    const hoeken = new Map<Vlak3, Float64Array>(vlakken.map((v) => [v, plat(v)]));
    const binnen = new Set<Vlak3>();
    const kandidaten = hoekBuren(vlakken, hoeken);
    // de raakvlakken: tegengestelde normaal, in hetzelfde vlak, dezelfde hoeken (de delen liggen in een raster)
    for (const x of vlakken) for (const y of kandidaten.get(x)!) {
      if (x.blok === y.blok || dot(x.normaal, y.normaal) > -0.999 || !inVlak(x, y)) continue;
      if (x.punten.length !== y.punten.length) continue;
      const [hx, hy] = [hoeken.get(x)!, hoeken.get(y)!];
      let alle = true;
      for (let i = 0; i < x.punten.length && alle; i++) {
        let een = false;
        for (let j = 0; j < y.punten.length && !een; j++) een = gelijk(hx, i, hy, j);
        alle = een;
      }
      if (alle) binnen.add(x);
    }
    for (const v of binnen) uit.set(`${v.blok}#${v.index}`, "binnen");
    // de naad: een rand die ook een rand is van een vlak van een ander deel, met dezelfde normaal, in hetzelfde vlak
    const buiten = vlakken.filter((v) => !binnen.has(v));
    for (const x of buiten) {
      const buren = [...kandidaten.get(x)!].filter((y) => !binnen.has(y) && y.blok !== x.blok && dot(x.normaal, y.normaal) > 0.999 && inVlak(x, y));
      const hx = hoeken.get(x)!;
      const n = x.punten.length;
      const geen = x.punten.map((_, i) => buren.some((y) => {
        const hy = hoeken.get(y)!;
        const m = y.punten.length;
        for (let j = 0; j < m; j++) if (zelfdeRandOp(hx, i, (i + 1) % n, hy, j, (j + 1) % m)) return true;
        return false;
      }));
      if (geen.some(Boolean)) uit.set(`${x.blok}#${x.index}`, geen);
    }
  }
}

/**
 * V422 (ronde 0.9.4, stap F; RS2): de vlakken met ten minste één hoek op (bijna, 1e-6) dezelfde plaats als een hoek van
 * het vlak. Een raakvlak en een naad vragen allebei zo'n hoek; de vergelijking daarna blijft dezelfde. De hoeken
 * gesorteerd op één getal, x + 1,618·y + 2,718·z (V-FK-2; eerst alleen op x: bij een raster van stukken liggen honderden hoeken
 * op dezelfde x); alleen hoeken waarvan dat getal dicht genoeg bij elkaar ligt, worden vergeleken. (Een plaat met een vrij gat heeft tientallen
 * stukken: elk vlak met elk ander vlak vergelijken kostte seconden per ontwerp.)
 */
function hoekBuren(vlakken: readonly Vlak3[], hoeken: ReadonlyMap<Vlak3, Float64Array>): Map<Vlak3, Set<Vlak3>> {
  const uit = new Map<Vlak3, Set<Vlak3>>(vlakken.map((v) => [v, new Set([v])]));
  let n = 0;
  for (const v of vlakken) n += v.punten.length;
  const xyz = new Float64Array(3 * n);
  const vanVlak = new Int32Array(n);
  let k = 0;
  vlakken.forEach((v, i) => {
    const h = hoeken.get(v)!;
    for (let j = 0; j < v.punten.length; j++, k++) {
      xyz[3 * k] = h[3 * j]!;
      xyz[3 * k + 1] = h[3 * j + 1]!;
      xyz[3 * k + 2] = h[3 * j + 2]!;
      vanVlak[k] = i;
    }
  });
  const lijn = new Float64Array(n);
  let groot = 1;
  for (let i = 0; i < n; i++) {
    lijn[i] = xyz[3 * i]! + 1.618 * xyz[3 * i + 1]! + 2.718 * xyz[3 * i + 2]!;
    groot = Math.max(groot, Math.abs(xyz[3 * i]!), Math.abs(xyz[3 * i + 1]!), Math.abs(xyz[3 * i + 2]!));
  }
  // (drie verschillen van 1e-6 geven ten hoogste 5,336e-6, met wat ruimte voor de afronding)
  const ruim = 5.4e-6 + groot * 1e-14;
  const volgorde = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => lijn[a]! - lijn[b]!);
  for (let i = 0; i < n; i++) {
    const a = volgorde[i]!;
    for (let j = i + 1; j < n; j++) {
      const b = volgorde[j]!;
      if (lijn[b]! - lijn[a]! >= ruim) break;
      const va = vanVlak[a]!;
      const vb = vanVlak[b]!;
      if (va !== vb && Math.abs(xyz[3 * a]! - xyz[3 * b]!) < 1e-6 && Math.abs(xyz[3 * a + 1]! - xyz[3 * b + 1]!) < 1e-6 && Math.abs(xyz[3 * a + 2]! - xyz[3 * b + 2]!) < 1e-6) {
        // (alleen een ander deel met een gelijke of tegengestelde richting kan een raakvlak of een naad zijn)
        const [x, y] = [vlakken[va]!, vlakken[vb]!];
        if (x.blok === y.blok || Math.abs(dot(x.normaal, y.normaal)) < 0.999) continue;
        uit.get(x)!.add(y);
        uit.get(y)!.add(x);
      }
    }
  }
  return uit;
}

/** De hoeken van een vlak als getallen op een rij: x, y, z van elke hoek. */
function plat(v: Vlak3): Float64Array {
  const uit = new Float64Array(v.punten.length * 3);
  v.punten.forEach((p, i) => {
    uit[3 * i] = p[0];
    uit[3 * i + 1] = p[1];
    uit[3 * i + 2] = p[2];
  });
  return uit;
}

/** `zelfde` voor hoek i van a en hoek j van b (in de rijen van `plat`). */
const gelijk = (a: Float64Array, i: number, b: Float64Array, j: number): boolean =>
  Math.abs(a[3 * i]! - b[3 * j]!) < 1e-6 && Math.abs(a[3 * i + 1]! - b[3 * j + 1]!) < 1e-6 && Math.abs(a[3 * i + 2]! - b[3 * j + 2]!) < 1e-6;

/** `zelfdeRand` voor de rand van hoek i naar i2 van a en de rand van hoek j naar j2 van b. */
const zelfdeRandOp = (a: Float64Array, i: number, i2: number, b: Float64Array, j: number, j2: number): boolean =>
  (gelijk(a, i, b, j) && gelijk(a, i2, b, j2)) || (gelijk(a, i, b, j2) && gelijk(a, i2, b, j));

/**
 * H30, OP7: de randen die 3D tekent voor de blokken van een stuk (wereld): de randen van elk zijvlak dat niet binnen
 * ligt, zonder de naden; dubbele randen één keer en randen in elkaars verlengde samengevoegd. Elke rand hoort bij het
 * eerste blok van zijn stuk (de andere blokken van het stuk krijgen een lege lijst). Blokken zonder stuk: niet in de map.
 */
export function stukRanden(blokken: readonly Blok3D[]): Map<string, [Vec3, Vec3][]> {
  const uit = new Map<string, [Vec3, Vec3][]>();
  const naden = stukNaden(blokken);
  for (const groep of perStuk(blokken)) {
    const lijst: [Vec3, Vec3][] = [];
    for (const b of groep) {
      for (const v of vlakkenVan(b)) {
        const n = naden.get(`${b.id}#${v.index}`);
        if (n === "binnen") continue;
        randen(v).forEach((r, i) => {
          if (Array.isArray(n) && n[i]) return;
          if (!lijst.some((s) => zelfdeRand(r, s))) lijst.push(r);
        });
      }
    }
    uit.set(groep[0]!.id, voegSamen(lijst));
    for (const b of groep.slice(1)) uit.set(b.id, []);
  }
  return uit;
}

/** Randen langs een as op dezelfde lijn die elkaar raken of overlappen: één rand. Schuine randen blijven los. */
function voegSamen(lijst: [Vec3, Vec3][]): [Vec3, Vec3][] {
  const uit: [Vec3, Vec3][] = [];
  const lijnen = new Map<string, { as: number; vast: Vec3; stukken: [number, number][] }>();
  for (const [a, b] of lijst) {
    const as = [0, 1, 2].filter((i) => Math.abs(a[i]! - b[i]!) > 1e-9);
    if (as.length !== 1) {
      uit.push([a, b]);
      continue;
    }
    const i = as[0]!;
    const sleutel = `${i}|${[0, 1, 2].filter((k) => k !== i).map((k) => a[k]!.toFixed(6)).join(",")}`;
    const l = lijnen.get(sleutel) ?? { as: i, vast: a, stukken: [] };
    l.stukken.push([Math.min(a[i]!, b[i]!), Math.max(a[i]!, b[i]!)]);
    lijnen.set(sleutel, l);
  }
  for (const l of lijnen.values()) {
    const s = [...l.stukken].sort((p, q) => p[0] - q[0]);
    let [van, tot] = s[0]!;
    const punt = (w: number): Vec3 => {
      const p: Vec3 = [l.vast[0], l.vast[1], l.vast[2]];
      p[l.as] = w;
      return p;
    };
    for (const [a, b] of s.slice(1)) {
      if (a <= tot + 1e-6) tot = Math.max(tot, b);
      else {
        uit.push([punt(van), punt(tot)]);
        [van, tot] = [a, b];
      }
    }
    uit.push([punt(van), punt(tot)]);
  }
  return uit;
}
