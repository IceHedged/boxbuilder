// KaftCraft: de draad en de gaten als three.js-geometrie. De loop staat in kern/draadloop.ts.
import * as THREE from "three";
import type { Buis, Draadpaden } from "../kern/draadloop";
import { vlakkenGeo } from "./geometrie";

export function draadGeo(b: Buis): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(b.pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(b.nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(b.uv, 2));
  g.setIndex(new THREE.BufferAttribute(b.idx, 1));
  return g;
}
/** Een donker rondje op elk gat, voor en achter. */
export function gatenGeo(D: Draadpaden, d: number, zv: number, za: number): THREE.BufferGeometry {
  const r = d * 0.62 + 0.55;
  return vlakkenGeo(
    D.gaten.flatMap(([x, y]) =>
      ([[zv + 0.03, 1], [za - 0.03, -1]] as const).map(([z, n]) => ({ punten: [[x - r, y - r, z, 0, 0], [x + r, y - r, z, 1, 0], [x + r, y + r, z, 1, 1], [x - r, y + r, z, 0, 1]] as [number, number, number, number, number][], normaal: [0, 0, n] as [number, number, number] })),
    ),
  );
}
