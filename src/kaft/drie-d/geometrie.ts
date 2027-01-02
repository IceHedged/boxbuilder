// KaftCraft: hulpstukken voor three.js: vlakken, materialen en texturen op ware grootte.
import * as THREE from "three";

export interface Vlakstuk {
  /** x, y, z, u, v per hoekpunt. */
  punten: [number, number, number, number, number][];
  normaal: [number, number, number];
}
/** Platte vlakken met één normaal per vlak; de draairichting volgt uit de normaal. */
export function vlakkenGeo(lijst: readonly Vlakstuk[]): THREE.BufferGeometry {
  const p: number[] = [];
  const n: number[] = [];
  const u: number[] = [];
  const i: number[] = [];
  for (const { punten: q, normaal: m } of lijst) {
    const o = p.length / 3;
    const [a, b, c] = [q[0]!, q[1]!, q[2]!];
    const k = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
    const om = k[0]! * m[0] + k[1]! * m[1] + k[2]! * m[2] < 0;
    for (const v of q) {
      p.push(v[0], v[1], v[2]);
      n.push(...m);
      u.push(v[3], v[4]);
    }
    for (let t = 1; t < q.length - 1; t++) i.push(o, ...(om ? [o + t + 1, o + t] : [o + t, o + t + 1]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(i);
  return g;
}

export const materiaal = (): THREE.MeshPhysicalMaterial => new THREE.MeshPhysicalMaterial({ roughness: 0.82, metalness: 0, specularIntensity: 0.3 });

/** Inhoud (IN1): de kleuren van het materiaal op het model. Zij volgen het thema niet. */
export const KLEUREN = {
  karton: "#b9b3a6",
  pen: "#efe6cf",
  garen: "#d8b04a",
  /** KC:GA2: een deel zonder scan heeft een effen kleur, zoals een vlak zonder scan in Boxbuilder. */
  effen: { voor: "#7d98a6", achter: "#7d98a6", strook: "#9c8f7a", hoek: "#9c8f7a", kado: "#a9574b", schut: "#e8dcc8" },
} as const;

/** Een papier als beeld op ware grootte (KC:KB10, KC:KR7). */
export interface Stofbeeld {
  beeld: ImageBitmap;
  /** mm die het beeld laat zien. */
  breedte: number;
  hoogte: number;
}
export interface Stofinfo {
  id: string;
  kleur: string;
  linnen: boolean;
}
/** Waar de papieren vandaan komen: de papierbibliotheek van Bound. */
export interface Stofbron {
  info(id: string): Stofinfo | null;
  beeld(id: string): Promise<Stofbeeld | null>;
}

/** Eén textuur per papier, gedeeld door het boek en de doos. */
export class Stoffen {
  private per = new Map<string, Promise<{ tex: THREE.Texture; b: Stofbeeld } | null>>();
  anisotropie = 1;
  constructor(readonly bron: Stofbron) {}
  haal(id: string): Promise<{ tex: THREE.Texture; b: Stofbeeld } | null> {
    let p = this.per.get(id);
    if (!p) {
      p = this.bron.beeld(id).then((b) => {
        if (!b) return null;
        const tex = new THREE.Texture(b.beeld);
        tex.flipY = false; // het beeld is bij het maken al gespiegeld (imageOrientation: "flipY")
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.anisotropy = this.anisotropie;
        tex.needsUpdate = true;
        return { tex, b };
      }, () => null);
      this.per.set(id, p);
    }
    return p;
  }
  /** De papierlade is veranderd: de beelden opnieuw laden. */
  wis(): void {
    for (const p of this.per.values()) void p.then((x) => (x?.tex.dispose(), x?.b.beeld.close()));
    this.per.clear();
  }
}
/** Het uiterlijk van een papier op een materiaal; zonder textuur de effen kleur. */
export function zetStof(m: THREE.MeshPhysicalMaterial, tex: THREE.Texture | null, kleur: string, linnen: boolean): void {
  if (m.map !== tex && m.map && m.userData.eigen) m.map.dispose();
  m.map = tex;
  m.bumpMap = linnen ? tex : null;
  m.bumpScale = linnen ? 0.9 : 1;
  m.roughness = linnen ? 0.9 : 0.7;
  m.color.set(tex ? "#ffffff" : kleur);
  m.needsUpdate = true;
}
