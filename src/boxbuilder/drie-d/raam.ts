// H27.31, SI3 (0.9.6, stap D; V581): het bord van een etiketvak in 3D: een plaat met een echt venster. Het bord is een
// blok met `venster` (kern/ruimte.ts): het gat ligt `rand` binnen de omtrek van zijn twee grote maten en gaat door de
// dunne maat heen. De geometrie houdt de zes groepen van een doos (materiaalindex 0 … 5: +x, −x, +y, −y, +z, −z), zodat
// de kleur per zijde (H16.4), het oplichten en het aanklikken werken zoals bij elk ander blok; de wanden van het venster
// krijgen de kleur van de zijde waar zij heen wijzen (het papier is in het venster omgeslagen). Geen renderer nodig.
import * as THREE from "three";

type Vec3 = [number, number, number];

/** De dunne as van een bord (de as loodrecht op het bord). */
export function dunneAs(maat: Vec3): 0 | 1 | 2 {
  return maat[0] <= maat[1] && maat[0] <= maat[2] ? 0 : maat[1] <= maat[2] ? 1 : 2;
}

/**
 * SI3: de vier latten van een bord van `maat` (rond zijn midden) met een venster `rand` binnen zijn omtrek: per lat het
 * midden en de maat. Past het venster niet (de rand is 0 of groter dan de helft van een grote maat): null (een dicht bord).
 */
export function raamLatten(maat: Vec3, rand: number): { midden: Vec3; maat: Vec3 }[] | null {
  const d = dunneAs(maat);
  const [u, v] = ([0, 1, 2] as const).filter((i) => i !== d) as [0 | 1 | 2, 0 | 1 | 2];
  if (!(rand > 0) || maat[u] - 2 * rand <= 0 || maat[v] - 2 * rand <= 0) return null;
  const lat = (mu: number, mv: number, lu: number, lv: number) => {
    const midden: Vec3 = [0, 0, 0];
    const m: Vec3 = [0, 0, 0];
    midden[u] = mu;
    midden[v] = mv;
    m[u] = lu;
    m[v] = lv;
    m[d] = maat[d];
    return { midden, maat: m };
  };
  const hu = maat[u] / 2;
  const hv = maat[v] / 2;
  return [
    // twee latten over de hele lengte van u (onder en boven in v), twee korte ertussen (links en rechts in u)
    lat(0, -hv + rand / 2, maat[u], rand),
    lat(0, hv - rand / 2, maat[u], rand),
    lat(-hu + rand / 2, 0, rand, maat[v] - 2 * rand),
    lat(hu - rand / 2, 0, rand, maat[v] - 2 * rand),
  ];
}

/**
 * SI3: de geometrie van een bord met een venster (rond het midden van het bord) en haar randlijnen: de omtrek van het
 * bord en de omtrek van het venster, zonder naad tussen de latten. null = geen venster (teken de doos).
 */
export function raamGeometrie(maat: Vec3, rand: number): { vlak: THREE.BufferGeometry; rand: THREE.BufferGeometry } | null {
  const latten = raamLatten(maat, rand);
  if (!latten) return null;
  const perZijde: { pos: number[]; nor: number[] }[] = Array.from({ length: 6 }, () => ({ pos: [], nor: [] }));
  for (const l of latten) {
    const g = new THREE.BoxGeometry(l.maat[0], l.maat[1], l.maat[2]).toNonIndexed();
    const pos = g.getAttribute("position");
    const nor = g.getAttribute("normal");
    // een doos zonder index: 6 hoekpunten per zijde, in de volgorde van de groepen (+x, −x, +y, −y, +z, −z)
    for (let i = 0; i < pos.count; i++) {
      const z = perZijde[Math.floor(i / 6)]!;
      z.pos.push(pos.getX(i) + l.midden[0], pos.getY(i) + l.midden[1], pos.getZ(i) + l.midden[2]);
      z.nor.push(nor.getX(i), nor.getY(i), nor.getZ(i));
    }
    g.dispose();
  }
  const vlak = new THREE.BufferGeometry();
  const pos: number[] = [];
  const nor: number[] = [];
  perZijde.forEach((z, i) => {
    vlak.addGroup(pos.length / 3, z.pos.length / 3, i);
    pos.push(...z.pos);
    nor.push(...z.nor);
  });
  vlak.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  vlak.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  // de randen: de doos van het bord en de doos van het venster
  const d = dunneAs(maat);
  const gat: Vec3 = [maat[0] - 2 * rand, maat[1] - 2 * rand, maat[2] - 2 * rand];
  gat[d] = maat[d];
  const lijnen: number[] = [];
  for (const m of [maat, gat]) {
    const doos = new THREE.BoxGeometry(m[0], m[1], m[2]);
    const e = new THREE.EdgesGeometry(doos);
    lijnen.push(...(e.getAttribute("position").array as Float32Array));
    doos.dispose();
    e.dispose();
  }
  const randen = new THREE.BufferGeometry();
  randen.setAttribute("position", new THREE.Float32BufferAttribute(lijnen, 3));
  return { vlak, rand: randen };
}
