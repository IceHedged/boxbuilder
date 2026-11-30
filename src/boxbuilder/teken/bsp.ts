// H25.7 (plan 0.8, TV1–TV3): de tekenvolgorde met een BSP-boom. Alle zijvlakken (blokken, papier, linnen, geesten)
// gaan in één boom; vlakken die elkaar snijden worden gesplitst; de boom tekent van achter naar voor. Papier op een
// zijvlak ligt 0,05 mm naar buiten (TV2). Vervangt tekenvolgorde() en de "drager"-regels (R15). Zuiver, geen DOM.
import type { Vec3 } from "../kern/ruimte";
import { inCamera, zichtbaarVanKijker, type Veelhoek } from "../kern/instructie/raster";
import type { Kijk } from "../kern/zicht";

/** Een stuk van een veelhoek na het splitsen; `rand[i]` = de rand van punt i naar i + 1 is een echte rand (geen snede); `vouw[i]` = een vouwlijn. */
export interface Fragment {
  bron: Veelhoek;
  punten: Vec3[];
  rand: boolean[];
  vouw: boolean[];
}

const EPS = 1e-6;
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** De kijker staat (na de draaiing van de camera) op (+1, +1, +1). */
const NAAR_KIJKER: Vec3 = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)];

interface Knoop {
  n: Vec3;
  c: number;
  hier: Fragment[];
  voor?: Knoop;
  achter?: Knoop;
}

/** Splits een fragment met het vlak n·p = c in een stuk ervoor (> c) en een stuk erachter (Sutherland–Hodgman). */
function splits(f: Fragment, n: Vec3, c: number): { voor?: Fragment; achter?: Fragment } {
  const d = f.punten.map((p) => dot(n, p) - c);
  const kant = (teken: 1 | -1): Fragment | undefined => {
    const binnen = (x: number) => x * teken >= -EPS;
    const strikt = (x: number) => x * teken > EPS;
    const p: Vec3[] = [];
    const r: boolean[] = [];
    const vw: boolean[] = [];
    const k = f.punten.length;
    for (let i = 0; i < k; i++) {
      const a = f.punten[i]!;
      const b = f.punten[(i + 1) % k]!;
      const da = d[i]!;
      const db = d[(i + 1) % k]!;
      const echt = f.rand[i]!;
      const vouw = f.vouw[i]!;
      if (binnen(da)) {
        p.push(a);
        // van a verder: een echte rand, behalve als a op het vlak ligt en b erbuiten (dan volgt de snede)
        const ja = binnen(db) ? echt : strikt(da) ? echt : false;
        r.push(ja);
        vw.push(ja && vouw);
      }
      if ((strikt(da) && strikt(-db)) || (strikt(-da) && strikt(db))) {
        const t = da / (da - db);
        p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
        // naar buiten: de snede volgt (geen echte rand); naar binnen: het rest van a–b is echt
        r.push(strikt(da) ? false : echt);
        vw.push(strikt(da) ? false : vouw);
      }
    }
    return p.length >= 3 && oppervlak(p) > 1e-8 ? { bron: f.bron, punten: p, rand: r, vouw: vw } : undefined;
  };
  const voor = kant(1);
  const achter = kant(-1);
  return { ...(voor ? { voor } : {}), ...(achter ? { achter } : {}) };
}

function oppervlak(p: Vec3[]): number {
  const s: Vec3 = [0, 0, 0];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]!;
    s[0] += a[1] * b[2] - a[2] * b[1];
    s[1] += a[2] * b[0] - a[0] * b[2];
    s[2] += a[0] * b[1] - a[1] * b[0];
  });
  return Math.hypot(...s) / 2;
}

function plaatsVan(f: Fragment, n: Vec3, c: number): "voor" | "achter" | "op" | "beide" {
  let v = false;
  let a = false;
  for (const p of f.punten) {
    const d = dot(n, p) - c;
    if (d > EPS) v = true;
    else if (d < -EPS) a = true;
  }
  return v && a ? "beide" : v ? "voor" : a ? "achter" : "op";
}

function bouw(lijst: Fragment[]): Knoop | undefined {
  if (lijst.length === 0) return undefined;
  // de splitser: van een paar kandidaten die met de minste snedes (grote vlakken eerst)
  let beste = 0;
  let minst = Infinity;
  const proef = Math.min(lijst.length, 8);
  for (let i = 0; i < proef; i++) {
    const j = Math.floor((i * lijst.length) / proef);
    const f = lijst[j]!;
    const n = f.bron.normaal;
    const c = dot(n, f.punten[0]!);
    let sneden = 0;
    for (const g of lijst) if (plaatsVan(g, n, c) === "beide") sneden++;
    if (sneden < minst) {
      minst = sneden;
      beste = j;
      if (sneden === 0) break;
    }
  }
  const s = lijst[beste]!;
  const n = s.bron.normaal;
  const c = dot(n, s.punten[0]!);
  const knoop: Knoop = { n, c, hier: [] };
  const voor: Fragment[] = [];
  const achter: Fragment[] = [];
  for (const f of lijst) {
    const p = plaatsVan(f, n, c);
    if (p === "op") knoop.hier.push(f);
    else if (p === "voor") voor.push(f);
    else if (p === "achter") achter.push(f);
    else {
      const x = splits(f, n, c);
      if (x.voor) voor.push(x.voor);
      if (x.achter) achter.push(x.achter);
    }
  }
  const v = bouw(voor);
  const a = bouw(achter);
  if (v) knoop.voor = v;
  if (a) knoop.achter = a;
  return knoop;
}

function teken(k: Knoop | undefined, uit: Fragment[]): void {
  if (!k) return;
  // een orthografische kijker: welke kant van het vlak is naar de kijker?
  const naar = dot(k.n, NAAR_KIJKER) > 0;
  if (naar) {
    teken(k.achter, uit);
    uit.push(...k.hier);
    teken(k.voor, uit);
  } else {
    teken(k.voor, uit);
    uit.push(...k.hier);
    teken(k.achter, uit);
  }
}

/**
 * TV1, TV2: de veelhoeken van een beeld in camera k, van achter naar voor, als fragmenten (in de kijkruimte).
 * Vlakken die van de kijker af wijzen vallen weg (papier is van twee kanten zichtbaar).
 */
export function bspVolgorde(vh: Veelhoek[], k: Kijk): Fragment[] {
  const lijst: Fragment[] = [];
  for (const v0 of vh) {
    const v = inCamera(v0, k);
    if (!zichtbaarVanKijker(v)) continue;
    const punten = v.punten;
    lijst.push({ bron: { ...v, punten }, punten, rand: punten.map((_, i) => !(v.geenRand?.[i] ?? false)), vouw: punten.map((_, i) => v.vouw?.[i] ?? false) });
  }
  const uit: Fragment[] = [];
  teken(bouw(lijst), uit);
  return uit;
}

/** TV3: de BSP-volgorde als stukken voor het orakel (kern/instructie/raster.ts). */
export function bspStukken(vh: Veelhoek[], k: Kijk): { id: string; deel: string; normaal: Vec3; punten: Vec3[]; geest?: boolean }[] {
  return bspVolgorde(vh, k).map((f) => ({ id: f.bron.id, deel: f.bron.deel, normaal: f.bron.normaal, punten: f.punten, ...(f.bron.geest ? { geest: true } : {}) }));
}
