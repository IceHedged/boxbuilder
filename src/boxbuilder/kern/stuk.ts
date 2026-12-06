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
    const vlakken = groep.flatMap((b) => vlakkenVan(b));
    const binnen = new Set<Vlak3>();
    // de raakvlakken: tegengestelde normaal, in hetzelfde vlak, dezelfde hoeken (de delen liggen in een raster)
    for (const x of vlakken) for (const y of vlakken) {
      if (x.blok === y.blok || dot(x.normaal, y.normaal) > -0.999 || !inVlak(x, y)) continue;
      if (x.punten.length === y.punten.length && x.punten.every((p) => y.punten.some((q) => zelfde(p, q)))) binnen.add(x);
    }
    for (const v of binnen) uit.set(`${v.blok}#${v.index}`, "binnen");
    // de naad: een rand die ook een rand is van een vlak van een ander deel, met dezelfde normaal, in hetzelfde vlak
    const buiten = vlakken.filter((v) => !binnen.has(v));
    for (const x of buiten) {
      const buren = buiten.filter((y) => y.blok !== x.blok && dot(x.normaal, y.normaal) > 0.999 && inVlak(x, y));
      const geen = randen(x).map((r) => buren.some((y) => randen(y).some((s) => zelfdeRand(r, s))));
      if (geen.some(Boolean)) uit.set(`${x.blok}#${x.index}`, geen);
    }
  }
  return uit;
}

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
