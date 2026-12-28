// Bouwplan 0.8.4, hoofdstuk 9 (TK1–TK4, TK7, TK13, TK14): de templatekaart in WebGL. Eén gedeelde renderer voor
// alle kaarten (geen 19 contexten); elk beeld gaat naar het 2D-canvas van de kaart. De rekenkant staat in kaartmodel.ts.
import * as THREE from "three";
import { kleurVanGroep } from "../teken/templatekaart";
import { themaGewijzigd, themaKleur } from "../../gedeeld/thema";
import { duurVan, faseBij, kader, middenVan, puntenBij, RICHTING, tussenKader, type Kader, type KaartModel } from "./kaartmodel";

let gedeeld: THREE.WebGLRenderer | null = null;
function renderer(): THREE.WebGLRenderer {
  if (!gedeeld) {
    gedeeld = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    gedeeld.setClearAlpha(0); // geen kleur: doorzichtig; het vlak eronder komt uit de CSS van de kaart
    gedeeld.outputColorSpace = THREE.SRGBColorSpace;
    gedeeld.setPixelRatio(1);
  }
  return gedeeld;
}

/** De kleur van de randen: --inkt uit het thema (plan 0.9.8, IN4, U3: alleen via themaKleur). */
function inkt(): THREE.Color {
  return new THREE.Color(themaKleur("--inkt"));
}

/** TK4: zelfde licht als de 3D-weergave (weergave.ts). */
function licht(sc: THREE.Scene, mid: THREE.Vector3) {
  sc.add(new THREE.HemisphereLight(0xffffff, 0xb0a890, 2.2));
  const zon = new THREE.DirectionalLight(0xffffff, 1.6);
  zon.position.set(mid.x + 300, mid.y + 600, mid.z + 400);
  zon.target.position.copy(mid);
  sc.add(zon, zon.target);
}

interface Tafereel {
  sc: THREE.Scene;
  mesh: THREE.Mesh;
  /** het materiaal van de randlijnen: zijn kleur volgt het thema (IN4) */
  rand: THREE.LineBasicMaterial;
  zet(t: number): void;
}

/** De vaste opbouw (driehoeken, randen, blok per driehoek) uit stand 0; daarna alleen de punten bijwerken. */
function maakTafereel(m: KaartModel, kleurVan: (blok: number) => string): Tafereel {
  const p0 = m.standen[0]!;
  const tri: number[] = [];
  const triBlok: number[] = [];
  const rand: number[] = [];
  let v = 0;
  m.vlakken.forEach((n, f) => {
    const idx = Array.from({ length: n }, (_, i) => v + i);
    // Newell-normaal, dan 2D in het vlak, dan driehoeken (ook hol, zoals de uitsparing van D7)
    let nx = 0;
    let ny = 0;
    let nz = 0;
    for (let i = 0; i < n; i++) {
      const a = idx[i]! * 3;
      const c = idx[(i + 1) % n]! * 3;
      nx += (p0[a + 1]! - p0[c + 1]!) * (p0[a + 2]! + p0[c + 2]!);
      ny += (p0[a + 2]! - p0[c + 2]!) * (p0[a]! + p0[c]!);
      nz += (p0[a]! - p0[c]!) * (p0[a + 1]! + p0[c + 1]!);
    }
    const [ax, ay, az] = [Math.abs(nx), Math.abs(ny), Math.abs(nz)];
    const [u, w] = ax >= ay && ax >= az ? [1, 2] : ay >= az ? [2, 0] : [0, 1];
    const pts = idx.map((i) => new THREE.Vector2(p0[i * 3 + u]!, p0[i * 3 + w]!));
    let drie: number[][] = [];
    try {
      drie = THREE.ShapeUtils.triangulateShape(pts, []);
    } catch {
      drie = [];
    }
    if (!drie.length) for (let i = 1; i < n - 1; i++) drie.push([0, i, i + 1]);
    for (const d of drie) {
      tri.push(idx[d[0]!]!, idx[d[1]!]!, idx[d[2]!]!);
      triBlok.push(m.blokVanVlak[f]!);
    }
    for (let i = 0; i < n; i++) rand.push(idx[i]!, idx[(i + 1) % n]!);
    v += n;
  });
  const sc = new THREE.Scene();
  const n = tri.length;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    c.set(kleurVan(triBlok[Math.floor(i / 3)]!));
    col.set([c.r, c.g, c.b], i * 3);
  }
  const mesh = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
  );
  mesh.userData.triBlok = triBlok;
  sc.add(mesh);
  const rp = new Float32Array(rand.length * 3);
  const rg = new THREE.BufferGeometry();
  rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  const randMateriaal = new THREE.LineBasicMaterial({ color: inkt(), transparent: true, opacity: 0.55 });
  sc.add(new THREE.LineSegments(rg, randMateriaal));
  const mid = new THREE.Vector3(...middenVan(m));
  licht(sc, mid);
  const nu = new Float32Array(p0.length);
  return {
    sc,
    mesh,
    rand: randMateriaal,
    zet(t: number) {
      const p = puntenBij(m, t, nu);
      for (let i = 0; i < n; i++) {
        const s = tri[i]! * 3;
        pos[i * 3] = p[s]!;
        pos[i * 3 + 1] = p[s + 1]!;
        pos[i * 3 + 2] = p[s + 2]!;
      }
      g.attributes.position!.needsUpdate = true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
      for (let i = 0; i < rand.length; i++) {
        const s = rand[i]! * 3;
        rp[i * 3] = p[s]!;
        rp[i * 3 + 1] = p[s + 1]!;
        rp[i * 3 + 2] = p[s + 2]!;
      }
      rg.attributes.position!.needsUpdate = true;
      rg.computeBoundingSphere();
    },
  };
}

const getal = (x: number) => String(Math.round(x * 1000) / 1000);

/** Eén kaart: een 2D-canvas dat de gedeelde renderer vult. */
export class Kaart {
  private readonly ts: Tafereel;
  private readonly cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10000, 10000);
  private groot: Kader | null = null;
  private klein: Kader | null = null;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private loopt = 0;
  private stand = { t: 0, k: 0 };
  private readonly themaAf: () => void;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly m: KaartModel,
    kleurVan: (blok: number) => string = (b) => kleurVanGroep(m.groepen[b] ?? ""),
  ) {
    this.ts = maakTafereel(m, kleurVan);
    const mid = new THREE.Vector3(...middenVan(m));
    this.cam.position.copy(mid).addScaledVector(new THREE.Vector3(...RICHTING), 1000);
    this.cam.up.set(0, 1, 0);
    this.cam.lookAt(mid);
    this.cam.updateMatrixWorld();
    canvas.dataset.speelt = "nee";
    // Playwright (TK10 a, b): een beeld bij (t, k) en de zichtbaarheid van een blok, zonder de kaart te veranderen
    Object.defineProperty(canvas, "__kaart", { value: { beeldBij: (t: number, k: number) => this.beeldBij(t, k), zichtbaarBij: (t: number, k: number, id: string) => this.zichtbaarBij(t, k, id) }, configurable: true });
    // IN4 (U3): bij een wissel van het thema krijgen de randen de nieuwe inkt en tekent de kaart opnieuw; stop() meldt af
    this.themaAf = themaGewijzigd(() => {
      this.ts.rand.color.copy(inkt());
      try {
        this.teken();
      } catch {
        // geen WebGL: de kaart blijft leeg; de andere luisteraars en de titelbalk (TK4) gaan door
      }
    });
  }

  get beweegt(): boolean {
    return this.m.beweegt;
  }

  /** TK4: scherp op devicePixelRatio; TK1: de kaders volgen de maat van de kaart. */
  private maat(): boolean {
    const cw = this.canvas.clientWidth;
    const ch = this.canvas.clientHeight;
    if (!cw || !ch) return false;
    const d = Math.min(3, window.devicePixelRatio || 1);
    if (cw !== this.w || ch !== this.h || d !== this.dpr || !this.groot) {
      this.w = cw;
      this.h = ch;
      this.dpr = d;
      this.canvas.width = Math.round(cw * d);
      this.canvas.height = Math.round(ch * d);
      // TK1: groot = de dichte stand, marge 6 %; klein = de hele beweging, marge 4 %
      this.groot = kader(this.m, cw, ch, 0.06, true);
      this.klein = kader(this.m, cw, ch, 0.04, false);
    }
    return true;
  }

  private zetCamera(k: number) {
    const q = tussenKader(this.groot!, this.klein!, k);
    this.cam.left = q.links;
    this.cam.right = q.rechts;
    this.cam.bottom = q.onder;
    this.cam.top = q.boven;
    this.cam.updateProjectionMatrix();
  }

  /** Teken stand t in kader k. */
  teken(t = this.stand.t, k = this.stand.k) {
    if (!this.maat()) return;
    this.stand = { t, k };
    const r = renderer();
    this.zetCamera(k);
    r.setSize(this.canvas.width, this.canvas.height, false);
    this.ts.zet(t);
    r.render(this.ts.sc, this.cam);
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(r.domElement, 0, 0);
    this.canvas.dataset.t = getal(t);
    this.canvas.dataset.k = getal(k);
    this.canvas.dataset.getekend = "ja";
  }

  /** TK3: krimpen → openen → stil → dichten → groeien. TK13: een model zonder beweging blijft stil. */
  speel() {
    if (!this.m.beweegt || this.canvas.dataset.speelt === "ja") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      this.teken(1, 1);
      return;
    }
    const duur = duurVan(this.m.stappen);
    const start = performance.now();
    this.canvas.dataset.speelt = "ja";
    const stap = (nu: number) => {
      const f = faseBij(nu - start, duur);
      this.teken(f.t, f.k);
      if (f.klaar) {
        this.canvas.dataset.speelt = "nee";
        this.loopt = 0;
      } else this.loopt = requestAnimationFrame(stap);
    };
    this.loopt = requestAnimationFrame(stap);
  }

  /** TK3: met prefers-reduced-motion terug naar dicht als de muis weggaat (anders speelt de reeks zelf uit). */
  laat() {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches && this.canvas.dataset.speelt !== "ja") this.teken(0, 0);
  }

  stop() {
    this.themaAf(); // IN4: geen luisteraar die achterblijft
    if (this.loopt) cancelAnimationFrame(this.loopt);
    this.loopt = 0;
    this.canvas.dataset.speelt = "nee";
  }

  private beeldBij(t: number, k: number): string {
    const was = this.stand;
    this.teken(t, k);
    const url = this.canvas.toDataURL();
    this.teken(was.t, was.k);
    return url;
  }

  /** TK10 (b): is het midden van het bovenvlak van blok `id` in stand (t, k) te zien (het eerste dat de straal raakt)? */
  private zichtbaarBij(t: number, k: number, id: string): boolean {
    const was = this.stand;
    this.teken(t, k);
    const blok = this.m.ids.indexOf(id);
    const pos = this.ts.mesh.geometry.attributes.position!;
    const triBlok = this.ts.mesh.userData.triBlok as number[];
    // het midden van de driehoeken van het blok die het hoogst liggen (het bovenvlak)
    let boven = -Infinity;
    for (let i = 0; i < triBlok.length; i++) if (triBlok[i] === blok) for (let j = 0; j < 3; j++) boven = Math.max(boven, pos.getY(i * 3 + j));
    const midden = new THREE.Vector3();
    let n = 0;
    for (let i = 0; i < triBlok.length; i++) {
      if (triBlok[i] !== blok) continue;
      const ys = [0, 1, 2].map((j) => pos.getY(i * 3 + j));
      if (ys.every((y) => Math.abs(y - boven) < 0.01))
        for (let j = 0; j < 3; j++) {
          midden.add(new THREE.Vector3(pos.getX(i * 3 + j), pos.getY(i * 3 + j), pos.getZ(i * 3 + j)));
          n++;
        }
    }
    if (!n) {
      this.teken(was.t, was.k);
      return false;
    }
    midden.divideScalar(n);
    const ndc = midden.clone().project(this.cam);
    const straal = new THREE.Raycaster();
    straal.setFromCamera(new THREE.Vector2(ndc.x, ndc.y), this.cam);
    const raak = straal.intersectObject(this.ts.mesh)[0];
    this.teken(was.t, was.k);
    return !!raak && raak.faceIndex !== undefined && raak.faceIndex !== null && triBlok[raak.faceIndex] === blok;
  }
}
