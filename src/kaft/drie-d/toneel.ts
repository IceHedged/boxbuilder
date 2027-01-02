// KaftCraft: het toneel met three.js: licht, schaduw, raster, vrije camera (KC:KB12) en kiezen met de muis.
// Assen van het model: x = vanaf de rug, y = naar de kop, z = omhoog. Alle maten in mm.
import * as THREE from "three";
import { themaKleur } from "../../gedeeld/thema";
import { klem } from "../kern/omslag";

export type P3 = [number, number, number];
/** Azimut en hoogte in graden; flip 1 = het model ligt op zijn voorkant. */
export interface Camerastand {
  az: number;
  el: number;
  flip: number;
  zoom: number;
}
/** Vrije ruimte in px: boven, onder en opzij. */
export type Marge = [number, number, number];
export interface Raak {
  deel: string;
  /** Het vlak van de doos, als het er een is waar reliëf op kan. */
  vlak: string | null;
  /** De maat op de kaft (u negatief = achterkant). */
  uv: THREE.Vector2 | null;
  /** De plaats in de assen van het blok. */
  punt: THREE.Vector3;
}
export const ZOOM: readonly [number, number] = [0.4, 14];

export class Toneel {
  readonly gl: THREE.WebGLRenderer;
  readonly cam = new THREE.PerspectiveCamera(24, 1, 5, 9000);
  readonly groep = new THREE.Group();
  private scene = new THREE.Scene();
  private zon = new THREE.DirectionalLight(0xfffaf0, 2.1);
  private onder = new THREE.AmbientLight(0xfffaf0, 0);
  private grond: THREE.Mesh<THREE.PlaneGeometry, THREE.ShadowMaterial>;
  private raster = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }));
  private draai = new THREE.Group();
  private straal = new THREE.Raycaster();
  private rasterId = "";
  private maat = { w: 0, h: 0, dpr: 0 };
  stand: Camerastand = { az: -104, el: 50, flip: 0, zoom: 1 };
  pan: [number, number] = [0, 0];
  metRaster = true;
  /** De punten van het model die in beeld moeten; tijdens het slepen staat de camera vast. */
  randen: P3[] = [];
  vast: P3[] | null = null;
  /** Beeldpunten per mm. */
  schaal = 1;

  constructor(readonly doek: HTMLCanvasElement) {
    const gl = (this.gl = new THREE.WebGLRenderer({ canvas: doek, antialias: true, alpha: true, preserveDrawingBuffer: true }));
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
    gl.setClearColor(0, 0);
    gl.toneMapping = THREE.NoToneMapping;
    this.cam.up.set(0, 0, 1);
    // een zachte kamer als omgeving: licht van links en van boven
    const kamer = new THREE.Scene();
    const vlak = (w: number, h: number, x: number, y: number, z: number, c: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(c), side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      kamer.add(m);
    };
    kamer.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ color: 0x8a867e, side: THREE.BackSide })));
    vlak(40, 30, -22, 16, 26, 3.4);
    vlak(24, 30, 30, -10, 14, 1.3);
    vlak(60, 60, 0, 0, -30, 0.4);
    const pm = new THREE.PMREMGenerator(gl);
    this.scene.environment = pm.fromScene(kamer, 0.03).texture;
    this.scene.environmentIntensity = 0.6; // VP4: sinds three r163 telt dit, niet envMapIntensity van het materiaal
    pm.dispose();
    kamer.traverse((o) => {
      if (o instanceof THREE.Mesh) (o.geometry.dispose(), (o.material as THREE.Material).dispose());
    });
    this.zon.castShadow = true;
    this.zon.shadow.mapSize.set(4096, 4096);
    this.zon.shadow.radius = 2.2;
    this.zon.shadow.bias = -0.00035;
    this.zon.shadow.normalBias = 0.2;
    this.grond = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.2, depthWrite: false }));
    this.grond.receiveShadow = true;
    this.grond.position.z = -0.3;
    this.draai.add(this.groep);
    this.scene.add(this.onder, this.zon, this.zon.target, this.grond, this.raster, this.draai);
    this.pasThemaToe();
  }
  /** IN4: de kleur van het raster komt uit het thema. */
  pasThemaToe(): void {
    this.raster.material.color.set(themaKleur("--raster"));
    // op een donker vlak (TH7) heeft de schaduw meer dekking nodig
    this.grond.material.opacity = new THREE.Color(themaKleur("--papier")).getHSL({ h: 0, s: 0, l: 0 }).l < 0.5 ? 0.42 : 0.2;
  }
  vernietig(): void {
    this.raster.geometry.dispose();
    this.raster.material.dispose();
    this.grond.geometry.dispose();
    this.grond.material.dispose();
    this.scene.environment?.dispose();
    this.gl.dispose();
  }

  /** Zet het model op de tafel en in het midden van het beeld. */
  private kader(w: number, h: number, marge: Marge): void {
    const { az: azg, el: elg, flip, zoom } = this.stand;
    // van onderen gezien komt het licht ook van onderen
    const onder = klem(0.5 - elg / 24, 0, 1);
    const top = 1 - 2 * onder;
    this.onder.intensity = onder * 0.7;
    this.draai.rotation.set(0, flip * Math.PI, 0);
    this.draai.position.set(0, 0, 0);
    this.draai.updateMatrixWorld(true);
    const p = (this.vast ?? this.randen).map((q) => new THREE.Vector3(...q).applyMatrix4(this.groep.matrixWorld));
    if (!p.length) return;
    const laag = Math.min(...p.map((q) => q.z));
    this.draai.position.z = -laag;
    for (const q of p) q.z -= laag;
    const az = (azg * Math.PI) / 180;
    const el = (elg * Math.PI) / 180;
    const n = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el));
    const r = new THREE.Vector3(-Math.sin(az), Math.cos(az), 0);
    const u = new THREE.Vector3().crossVectors(n, r);
    const [mb, mo, mz] = marge;
    const ty = Math.tan((this.cam.fov * Math.PI) / 360);
    const tx = (ty * w) / h;
    const fx = 1 - (2 * mz) / w;
    const fy = 1 - (mb + mo) / h;
    const P = p.map((q) => [q.dot(r), q.dot(u), q.dot(n)] as const);
    const mid = (l: number[]) => (Math.min(...l) + Math.max(...l)) / 2;
    let rc = mid(P.map((q) => q[0]));
    let uc = mid(P.map((q) => q[1]));
    let D = 0;
    for (let k = 0; k < 6; k++) {
      D = Math.max(...P.map((q) => Math.max(Math.abs(q[0] - rc) / tx / fx, Math.abs(q[1] - uc) / ty / fy) + q[2]));
      const dr = mid(P.map((q) => (q[0] - rc) / (D - q[2])));
      const du = mid(P.map((q) => (q[1] - uc) / (D - q[2])));
      rc += dr * D * 0.8;
      uc += du * D * 0.8;
    }
    D /= zoom;
    const doel = r.clone().multiplyScalar(rc + this.pan[0]).add(u.clone().multiplyScalar(uc + this.pan[1] + ((mb - mo) / h) * ty * D));
    this.schaal = h / (2 * ty * D);
    const c = this.cam;
    c.position.copy(doel).addScaledVector(n, D);
    c.lookAt(doel);
    c.near = Math.max(2, D / 60);
    c.far = D * 8;
    c.aspect = w / h;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.grond.visible = elg > 0;
    this.raster.visible = this.metRaster && elg > 0;
    const grens = (k: "x" | "y") => [Math.min(...p.map((q) => q[k])), Math.max(...p.map((q) => q[k]))] as const;
    const [x0, x1] = grens("x");
    const [y0, y1] = grens("y");
    const R = Math.max(x1 - x0, y1 - y0, 60) * 0.62 + Math.max(...p.map((q) => q.z)) * 0.7;
    const s = this.zon.shadow.camera;
    if (Math.abs(s.right - R) > 1) {
      s.left = s.bottom = -R;
      s.right = s.top = R;
      s.near = 1;
      s.far = R * 6;
      s.updateProjectionMatrix();
    }
    this.zon.target.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    this.zon.position.set((x0 + x1) / 2 - R * 1.25, (y0 + y1) / 2 - R * 0.5, R * 2.2 * top);
    if (this.metRaster) this.zetRaster(Math.floor(x0 / 10) * 10 - 30, Math.ceil(x1 / 10) * 10 + 30, Math.floor(y0 / 10) * 10 - 30, Math.ceil(y1 / 10) * 10 + 30);
  }
  /** Het raster van 10 mm op de tafel. */
  private zetRaster(a: number, b: number, c: number, d: number): void {
    const id = [a, b, c, d].join();
    if (id === this.rasterId) return;
    this.rasterId = id;
    const l: number[] = [];
    for (let x = a; x <= b; x += 10) l.push(x, c, -0.35, x, d, -0.35);
    for (let y = c; y <= d; y += 10) l.push(a, y, -0.35, b, y, -0.35);
    this.raster.geometry.dispose();
    this.raster.geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(l, 3));
  }
  teken(marge: Marge): boolean {
    const w = this.doek.clientWidth;
    const h = this.doek.clientHeight;
    if (!w || !h) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (this.maat.w !== w || this.maat.h !== h || this.maat.dpr !== dpr) {
      this.gl.setPixelRatio(dpr);
      this.gl.setSize(w, h, false);
      this.maat = { w, h, dpr };
    }
    this.kader(w, h, marge);
    this.gl.render(this.scene, this.cam);
    return true;
  }
  /** De plaats van een punt van het model op het scherm, in px. */
  punt(q: P3): [number, number] {
    const p = new THREE.Vector3(...q).applyMatrix4(this.groep.matrixWorld).project(this.cam);
    return [((p.x + 1) / 2) * this.maat.w, ((1 - p.y) / 2) * this.maat.h];
  }
  /** Wijst deze normaal op dit punt naar de camera? */
  kijktNaar(plek: P3, normaal: P3): boolean {
    const w = new THREE.Vector3(...plek).applyMatrix4(this.groep.matrixWorld);
    const n = new THREE.Vector3(...normaal).transformDirection(this.groep.matrixWorld);
    return n.dot(this.cam.position.clone().sub(w)) > 0;
  }
  /** Het deel onder de muis (px in het doek); `zonder` = deze delen tellen niet mee. */
  raak(x: number, y: number, zonder: readonly string[] = []): Raak | null {
    this.straal.setFromCamera(new THREE.Vector2((x / this.maat.w) * 2 - 1, 1 - (y / this.maat.h) * 2), this.cam);
    for (const h of this.straal.intersectObjects(this.groep.children.filter((g) => g.visible), true)) {
      const { deel, vlak } = h.object.userData as { deel?: string | null; vlak?: string };
      if (!deel || zonder.includes(deel)) continue;
      return { deel, vlak: vlak ?? null, uv: h.uv ?? null, punt: h.object.worldToLocal(h.point.clone()) };
    }
    return null;
  }
}
